'use strict';
// THE LAST WARD V6 — dependency-light HTTP + WebSocket co-op server.
// Core multiplayer works on stock Node.js 18+; Google Cloud TTS is optional.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { EventEmitter } = require('events');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8080);
const MAX_PLAYERS = Math.max(2, Math.min(4, Number(process.env.MAX_PLAYERS || 4)));
const MAX_PAYLOAD = 16 * 1024;
const WS_OPEN = 1;
const WS_CLOSED = 3;
const rooms = new Map();
let googleClientPromise = null;

const mime = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.mp3':'audio/mpeg',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml',
  '.ico':'image/x-icon'
};

function frame(opcode, payload = Buffer.alloc(0)) {
  const body = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
  let header;
  if (body.length < 126) {
    header = Buffer.from([0x80 | opcode, body.length]);
  } else if (body.length <= 0xffff) {
    header = Buffer.alloc(4); header[0] = 0x80 | opcode; header[1] = 126; header.writeUInt16BE(body.length, 2);
  } else {
    header = Buffer.alloc(10); header[0] = 0x80 | opcode; header[1] = 127; header.writeBigUInt64BE(BigInt(body.length), 2);
  }
  return Buffer.concat([header, body]);
}

class WebSocketPeer extends EventEmitter {
  constructor(socket, head) {
    super();
    this.socket = socket;
    this.readyState = WS_OPEN;
    this.buffer = Buffer.alloc(0);
    this.fragmentOpcode = 0;
    this.fragments = [];
    socket.setNoDelay(true);
    socket.on('data', chunk => this.read(chunk));
    socket.on('close', () => this.finish());
    socket.on('error', () => this.finish());
    if (head && head.length) this.read(head);
  }
  send(data) {
    if (this.readyState !== WS_OPEN || this.socket.destroyed) return;
    const payload = Buffer.from(String(data));
    if (payload.length > MAX_PAYLOAD) return;
    this.socket.write(frame(0x1, payload));
  }
  close(code = 1000, reason = '') {
    if (this.readyState !== WS_OPEN) return;
    const msg = Buffer.from(String(reason).slice(0, 100));
    const payload = Buffer.alloc(2 + msg.length); payload.writeUInt16BE(code, 0); msg.copy(payload, 2);
    try { this.socket.write(frame(0x8, payload)); } catch (_) {}
    this.readyState = WS_CLOSED;
    this.socket.end();
  }
  finish() {
    if (this._finished) return;
    this._finished = true;
    this.readyState = WS_CLOSED;
    this.emit('close');
  }
  read(chunk) {
    if (this.readyState !== WS_OPEN) return;
    this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk]) : chunk;
    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0], b1 = this.buffer[1];
      const fin = !!(b0 & 0x80), opcode = b0 & 0x0f, masked = !!(b1 & 0x80);
      if ((b0 & 0x70) !== 0 || !masked) { this.close(1002, 'Protocol error'); return; }
      let length = b1 & 0x7f, offset = 2;
      if (length === 126) { if (this.buffer.length < 4) return; length = this.buffer.readUInt16BE(2); offset = 4; }
      else if (length === 127) {
        if (this.buffer.length < 10) return;
        const big = this.buffer.readBigUInt64BE(2);
        if (big > BigInt(MAX_PAYLOAD)) { this.close(1009, 'Message too large'); return; }
        length = Number(big); offset = 10;
      }
      if (length > MAX_PAYLOAD) { this.close(1009, 'Message too large'); return; }
      const control = opcode >= 0x8;
      if (control && (!fin || length > 125)) { this.close(1002, 'Invalid control frame'); return; }
      if (this.buffer.length < offset + 4 + length) return;
      const mask = this.buffer.subarray(offset, offset + 4); offset += 4;
      const data = Buffer.from(this.buffer.subarray(offset, offset + length));
      this.buffer = this.buffer.subarray(offset + length);
      for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
      if (opcode === 0x8) { this.close(1000, ''); this.finish(); return; }
      if (opcode === 0x9) { if (this.readyState === WS_OPEN) this.socket.write(frame(0xA, data)); continue; }
      if (opcode === 0xA) continue;
      if (opcode === 0x1 || opcode === 0x2) {
        if (this.fragmentOpcode) { this.close(1002, 'Nested fragments'); return; }
        if (fin) this.emit('message', data);
        else { this.fragmentOpcode = opcode; this.fragments = [data]; }
      } else if (opcode === 0x0) {
        if (!this.fragmentOpcode) { this.close(1002, 'Unexpected continuation'); return; }
        this.fragments.push(data);
        const total = this.fragments.reduce((n, p) => n + p.length, 0);
        if (total > MAX_PAYLOAD) { this.close(1009, 'Message too large'); return; }
        if (fin) { const complete = Buffer.concat(this.fragments); const op = this.fragmentOpcode; this.fragmentOpcode = 0; this.fragments = []; if (op === 0x1) this.emit('message', complete); }
      } else { this.close(1002, 'Unsupported opcode'); return; }
    }
  }
}

function send(ws, obj) { if (ws.readyState === WS_OPEN) ws.send(JSON.stringify(obj)); }
function roomFor(name) { if (!rooms.has(name)) rooms.set(name, new Map()); return rooms.get(name); }
function broadcast(room, obj, except) { for (const peer of room.values()) if (peer.ws !== except) send(peer.ws, obj); }
function safeName(v, fallback) { return String(v || fallback).replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0,18) || fallback; }
function sanitizeState(s) {
  if (!s || typeof s !== 'object') return null;
  const num = (v,d=0) => Number.isFinite(Number(v)) ? Math.max(-10000,Math.min(10000,Number(v))) : d;
  const out = {x:num(s.x),z:num(s.z),yaw:num(s.yaw),ch:Math.max(1,Math.min(6,Math.round(num(s.ch,1)))),playing:!!s.playing,health:Math.max(0,Math.min(100,num(s.health,100))),crouch:!!s.crouch,run:!!s.run,noise:Math.max(0,Math.min(30,num(s.noise))),fl:!!s.fl};
  if (s.monster && typeof s.monster==='object') out.monster={x:num(s.monster.x),z:num(s.monster.z),yaw:num(s.monster.yaw),state:['patrol','investigate','chase'].includes(s.monster.state)?s.monster.state:'patrol',ch:Math.max(1,Math.min(6,Math.round(num(s.monster.ch,1)))),enabled:!!s.monster.enabled,stunned:!!s.monster.stunned};
  if (s.story && typeof s.story === 'object') {
    const flags={};
    for (const [k,v] of Object.entries(s.story.flags||{}).slice(0,80)) if (/^[A-Za-z0-9_-]{1,40}$/.test(k)) flags[k]=typeof v==='string'?v.slice(0,48):Math.max(0,Math.min(999,Number(v)||0));
    out.story={ch:out.ch,step:Math.max(0,Math.min(20,num(s.story.step))),flags,seen:Math.max(0,Math.min(100,num(s.story.seen))),hasKey:!!s.story.hasKey,hasFuse:!!s.story.hasFuse,power:!!s.story.power,objects:Array.isArray(s.story.objects)?s.story.objects.filter(v=>typeof v==='string'&&v.length<160).slice(0,140):[],discovered:Array.isArray(s.story.discovered)?s.story.discovered.filter(v=>typeof v==='string'&&v.length<160).slice(0,160):[]};
  }
  return out;
}

function attachPeer(ws) {
  ws.meta = {room:null,id:null,name:'Oyuncu',state:null,lastMessage:0};
  ws.on('message', raw => {
    const now = Date.now();
    if (now - ws.meta.lastMessage < 20) return;
    ws.meta.lastMessage = now;
    let msg; try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'join') {
      if (ws.meta.room) return;
      const roomName = String(msg.room || '').toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,16);
      if (!roomName) { send(ws,{type:'error',message:'Oda kodu geçersiz.'}); return; }
      const room = roomFor(roomName);
      if (room.size >= MAX_PLAYERS) { send(ws,{type:'error',message:'Oda dolu. En fazla '+MAX_PLAYERS+' oyuncu.'}); return; }
      const id = crypto.randomUUID();
      ws.meta.room = roomName; ws.meta.id = id; ws.meta.name = safeName(msg.name,'Oyuncu'); ws.meta.state = sanitizeState(msg.state);
      const peers = [...room.values()].map(p => ({id:p.id,name:p.name,state:p.state}));
      room.set(id,{id,name:ws.meta.name,ws,state:ws.meta.state});
      send(ws,{type:'welcome',id,room:roomName,peers,maxPlayers:MAX_PLAYERS});
      broadcast(room,{type:'peer_joined',id,name:ws.meta.name,state:ws.meta.state},ws);
      return;
    }
    if (!ws.meta.room || !ws.meta.id) return;
    const room = rooms.get(ws.meta.room); if (!room) return;
    if (msg.type === 'state') {
      const state = sanitizeState(msg.state); ws.meta.state = state;
      const me = room.get(ws.meta.id); if (me) me.state = state;
      broadcast(room,{type:'peer_state',id:ws.meta.id,name:ws.meta.name,state},ws);
    } else if (msg.type === 'event') {
      const payload = msg.payload;
      if (!payload || typeof payload !== 'object') return;
      let serialized; try { serialized = JSON.stringify(payload); } catch { return; }
      if (serialized.length > 8000) return;
      broadcast(room,{type:'event',from:ws.meta.id,payload},ws);
    }
  });
  ws.on('close', () => {
    const {room:roomName,id} = ws.meta; if (!roomName || !id) return;
    const room = rooms.get(roomName); if (!room) return;
    room.delete(id);
    const newHostId = [...room.keys()][0] || null;
    broadcast(room,{type:'peer_left',id,newHostId});
    if (!room.size) rooms.delete(roomName);
  });
}

function likelyGoogleCredentials() {
  const home = os.homedir();
  const candidates = [process.env.GOOGLE_APPLICATION_CREDENTIALS,
    path.join(home,'.config','gcloud','application_default_credentials.json'),
    path.join(home,'AppData','Roaming','gcloud','application_default_credentials.json')].filter(Boolean);
  return candidates.some(p => { try { return fs.existsSync(p); } catch (_) { return false; } }) || !!(process.env.K_SERVICE || process.env.GCE_METADATA_HOST);
}
function getGoogleAuthClass() { try { return require('google-auth-library').GoogleAuth; } catch (_) { return null; } }
async function getGoogleAccessToken() {
  const GoogleAuth = getGoogleAuthClass();
  if (!GoogleAuth) throw new Error('Optional package google-auth-library is not installed');
  if (!googleClientPromise) googleClientPromise = new GoogleAuth({scopes:['https://www.googleapis.com/auth/cloud-platform']}).getClient();
  const client = await googleClientPromise; const result = await client.getAccessToken();
  const token = typeof result === 'string' ? result : result?.token;
  if (!token) throw new Error('Google ADC token unavailable');
  return token;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/healthz') {
    res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify({status:'ok',service:'THE LAST WARD',http:true,websocket:true,rooms:rooms.size,maxPlayers:MAX_PLAYERS,node:process.version})); return;
  }
  if (url.pathname === '/api/tts/status') {
    const available = likelyGoogleCredentials() && !!getGoogleAuthClass();
    res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify({available,provider:'Google Cloud Text-to-Speech / Chirp 3 HD',reason:available?'ready':'Google ADC credentials or optional google-auth-library package not configured'})); return;
  }
  if (url.pathname === '/api/tts' && req.method === 'POST') {
    if (!likelyGoogleCredentials() || !getGoogleAuthClass()) { res.writeHead(503, {'Content-Type':'text/plain; charset=utf-8'}); res.end('Google Cloud TTS not configured. Co-op server is still available.'); return; }
    let body=''; let tooLarge=false;
    req.on('data', chunk => { body += chunk; if (body.length > 16000) { tooLarge=true; res.writeHead(413); res.end('Request too large'); req.destroy(); } });
    req.on('end', async () => {
      if (tooLarge) return;
      try {
        const input = JSON.parse(body || '{}');
        const text = String(input.text || '').slice(0,4500);
        const voice = String(input.voice || 'tr-TR-Chirp3-HD-Aoede');
        if (!text || !/^tr-TR-Chirp3-HD-[A-Za-z]+$/.test(voice)) { res.writeHead(400); res.end('Invalid text or voice'); return; }
        const token = await getGoogleAccessToken();
        const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},
          body:JSON.stringify({input:{text},voice:{languageCode:'tr-TR',name:voice},audioConfig:{audioEncoding:'MP3',speakingRate:.93,pitch:0}})
        });
        const data = await response.json();
        if (!response.ok || !data.audioContent) { res.writeHead(502, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:data.error?.message || 'Google TTS failed'})); return; }
        const audio = Buffer.from(data.audioContent, 'base64');
        res.writeHead(200, {'Content-Type':'audio/mpeg','Content-Length':audio.length,'Cache-Control':'no-store'}); res.end(audio);
      } catch (err) { res.writeHead(502, {'Content-Type':'text/plain; charset=utf-8'}); res.end('TTS request failed: '+String(err.message||err).slice(0,180)); }
    }); return;
  }

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { res.writeHead(400); res.end('Bad path'); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT,'index.html')) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type':mime[path.extname(file).toLowerCase()] || 'application/octet-stream','Content-Length':stat.size,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
    fs.createReadStream(file).pipe(res);
  });
});

server.on('upgrade', (req, socket, head) => {
  const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const key = req.headers['sec-websocket-key'];
  if (u.pathname !== '/ws' || req.headers.upgrade?.toLowerCase() !== 'websocket' || req.headers['sec-websocket-version'] !== '13' || !key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept+'\r\n\r\n');
  const peer = new WebSocketPeer(socket, head);
  attachPeer(peer);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`THE LAST WARD server READY: http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/healthz`);
  console.log(`WebSocket co-op: ws://localhost:${PORT}/ws (max ${MAX_PLAYERS} players / room)`);
  console.log(`Google Cloud TTS: ${likelyGoogleCredentials() && !!getGoogleAuthClass() ? 'ready' : 'optional / not configured'}`);
});

server.on('error', err => { console.error('Server error:', err.message); process.exitCode = 1; });
