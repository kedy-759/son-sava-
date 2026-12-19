/* THE LAST WARD — V5: organized locations, morgue, scares, phone choices,
   I-key medkit, lean cinematic audio, and WebSocket co-op client. */
(() => {
  'use strict';
  const T = window.THREE;
  if (!T) return;

  // ---------- UI: phone, map, health and jumpscare ----------
  const style = document.createElement('style');
  style.textContent = `
    #healthHud{position:absolute;left:18px;bottom:36px;width:126px;height:7px;border:1px solid #9b8880;background:#100c0c99;box-shadow:0 1px 8px #000}
    #healthHud i{display:block;width:100%;height:100%;background:linear-gradient(90deg,#7b2524,#d06a55);transition:width .2s}
    #healthLabel{position:absolute;left:18px;bottom:48px;color:#d5c7bd;font:10px 'Courier New',monospace;letter-spacing:.16em;text-shadow:0 1px 5px #000}
    #mapHud{position:absolute;right:16px;top:16px;width:190px;height:150px;opacity:.83;border:1px solid #74818866;background:rgba(3,8,11,.62);box-shadow:0 5px 22px #0008;pointer-events:none}
    #mapHud canvas{width:100%;height:100%;display:block}
    #mapHud .mapTag{position:absolute;left:7px;top:5px;font:9px 'Courier New',monospace;color:#a9bbc0;letter-spacing:.16em}
    #coopHudButton{position:absolute;right:16px;top:194px;z-index:8;min-width:0;padding:7px 10px;font:10px 'Courier New',monospace;letter-spacing:.12em;background:#091317cc;border:1px solid #53676e;color:#bdc9c7;pointer-events:auto}
    body.map-open #mapHud{position:fixed;z-index:25;left:50%;top:50%;right:auto;transform:translate(-50%,-50%);width:min(78vw,700px);height:min(76vh,500px);opacity:1;border:1px solid #809198;background:rgba(2,6,9,.95);box-shadow:0 0 0 100vmax #000c;pointer-events:auto}
    body.map-open #mapHud .mapTag{font-size:12px;left:14px;top:12px}
    #mapHint{position:absolute;right:14px;top:172px;color:#a4b1b3;font:9px 'Courier New',monospace;letter-spacing:.1em;text-shadow:0 1px 5px #000}
    #phonePanel{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(ellipse at center,#1b292dF2,#020507F7);backdrop-filter:blur(7px)}
    .phoneShell{width:min(590px,95vw);border:1px solid #6c7b7c;background:linear-gradient(145deg,#172226,#060b0e);padding:clamp(20px,4vw,34px);box-shadow:0 25px 90px #000;color:#dce1dc}
    .phoneTop{display:flex;justify-content:space-between;gap:20px;align-items:center;border-bottom:1px solid #435257;padding-bottom:15px}
    .phoneTop small{display:block;color:#8fa7ad;font:10px 'Courier New',monospace;letter-spacing:.2em}.phoneTop h2{font:21px Georgia;margin:7px 0 0;letter-spacing:.1em}
    #phoneWave{font:10px 'Courier New',monospace;color:#b45b50;animation:phonePulse 1s infinite}
    @keyframes phonePulse{50%{opacity:.35}}
    #phoneText{font:16px/1.8 Georgia;color:#d2d7d2;min-height:98px;padding:22px 0;white-space:pre-wrap}
    #phoneChoices{display:grid;gap:9px}.phoneChoice{width:100%;text-align:left;min-height:44px;letter-spacing:.04em;border-color:#57686e;background:#10191c;padding:12px 16px}.phoneChoice:hover{background:#263439;border-color:#9eb4b8}
    .phoneFoot{display:flex;justify-content:space-between;align-items:center;margin-top:16px;color:#71858b;font:10px 'Courier New',monospace}
    #phoneClose{min-height:38px;padding:8px 16px;min-width:0;font-size:10px}
    #jumpscare{position:fixed;inset:0;z-index:60;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;pointer-events:none;opacity:0}
    #jumpscare img{width:100%;height:100%;object-fit:cover;transform:scale(.24);filter:contrast(1.25) saturate(.72) brightness(.66);transition:none}
    #jumpscare.show{opacity:1;animation:jsFlash 1.05s steps(2,end) both}
    #jumpscare.show img{animation:jsLunge .78s cubic-bezier(.12,.78,.18,1) both}
    @keyframes jsFlash{0%{background:#f1e9dd}7%{background:#a21c17}17%{background:#020202}31%{background:#e8e2d8}42%{background:#070707}100%{background:#000}}
    @keyframes jsLunge{0%{transform:scale(.24);filter:brightness(2.4) contrast(1.8)}18%{transform:scale(1.22)}42%{transform:scale(1.08)}70%{transform:scale(1.16)}100%{transform:scale(1.1);filter:brightness(.68) contrast(1.35)}}
    #jsText{position:absolute;bottom:8vh;color:#eee;font:12px 'Courier New',monospace;letter-spacing:.32em;text-shadow:0 2px 12px #000;opacity:0}
    #jumpscare.show #jsText{animation:jsCaption .9s .12s both}@keyframes jsCaption{20%,75%{opacity:1}100%{opacity:0}}
    #onlineBtn{border-color:#51646c;color:#b8cbd0}
    #onlinePanel{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;padding:18px;background:#020507ed}
    .onlineShell{width:min(480px,94vw);padding:28px;background:#10191d;border:1px solid #53656b;box-shadow:0 20px 80px #000}
    .onlineShell h2{font-size:24px;letter-spacing:.16em}.onlineShell label{display:block;text-align:left;margin:12px 0;color:#9fb1b4;font:11px 'Courier New',monospace;letter-spacing:.12em}
    .onlineShell input{display:block;width:100%;margin-top:6px;padding:11px;background:#05090b;border:1px solid #435157;color:#e0e4df;font:14px 'Courier New',monospace;touch-action:auto;user-select:text}
    #netStatus{min-height:28px;color:#93b4ad;font:11px 'Courier New',monospace;margin:15px 0}
    #netPeers{color:#8fa0a5;font:10px 'Courier New',monospace;margin-bottom:12px}
    .morgSign{font:12px 'Courier New',monospace}
    @media(max-width:700px){#mapHud{width:124px;height:98px;right:8px;top:8px}#mapHint{top:110px;right:8px;font-size:8px}#coopHudButton{right:8px;top:128px}#healthHud{bottom:34px}#phoneText{font-size:14px}}
  `;
  document.head.appendChild(style);

  const hud = document.getElementById('hud');
  const coopHudButton = document.createElement('button'); coopHudButton.id='coopHudButton'; coopHudButton.textContent='CO-OP'; coopHudButton.onclick=()=>GameNet.open(); hud.appendChild(coopHudButton);
  const healthLabel = document.createElement('div'); healthLabel.id = 'healthLabel'; healthLabel.textContent = 'SAĞLIK'; hud.appendChild(healthLabel);
  const healthHud = document.createElement('div'); healthHud.id = 'healthHud'; healthHud.innerHTML = '<i></i>'; hud.appendChild(healthHud);
  const mapHud = document.createElement('div'); mapHud.id = 'mapHud'; mapHud.innerHTML = '<span class="mapTag">ST. MARY / KAT PLANI</span><canvas width="700" height="500"></canvas>'; hud.appendChild(mapHud);
  const mapHint = document.createElement('div'); mapHint.id = 'mapHint'; mapHint.textContent = '[M] HARİTA · [I] İLK YARDIM · [T] TELEFON'; hud.appendChild(mapHint);
  const scare = document.createElement('div'); scare.id = 'jumpscare'; scare.innerHTML = '<img src="assets/jumpscare_nurse.webp" alt=""><span id="jsText">ELİF?</span>'; document.body.appendChild(scare);

  // ---------- Low-cost cinematic ambience and original stingers ----------
  const _sndInit = Snd.init.bind(Snd);
  Snd.init = function() {
    _sndInit();
    if (!this.ctx || this.v5Audio) return;
    this.v5Audio = true;
    const c = this.ctx;
    // Lower the old flat hum so the new score has dynamic range.
    if (this.dg) this.dg.gain.setTargetAtTime(.012, c.currentTime, .6);
    const bus = this.musicBus = c.createGain(); bus.gain.value = .23; bus.connect(this.m);
    const filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 330; filter.Q.value = .7; filter.connect(bus);
    this.scoreOsc = [];
    [41.2, 43.65, 61.74, 82.4].forEach((hz,i)=>{
      const o=c.createOscillator(),g=c.createGain();o.type=i===2?'sine':'triangle';o.frequency.value=hz;g.gain.value=[.13,.10,.045,.025][i];o.connect(g).connect(filter);o.start();this.scoreOsc.push(o);
    });
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.075;lg.gain.value=45;lfo.connect(lg).connect(filter.frequency);lfo.start();
    const air=c.createBufferSource();air.buffer=this.n?.buffer||null;air.loop=true;const af=c.createBiquadFilter();af.type='bandpass';af.frequency.value=410;af.Q.value=.5;const ag=c.createGain();ag.gain.value=.012;air.connect(af).connect(ag).connect(bus);if(air.buffer)air.start();
    this.heartBus=c.createGain();this.heartBus.gain.value=0;this.heartBus.connect(this.m);
  };
  Snd.setMood = function(level=0) { if(this.musicBus && this.ctx) this.musicBus.gain.setTargetAtTime(.16 + Math.max(0,Math.min(1,level))*.18,this.ctx.currentTime,.8); };
  Snd.phoneRing = function(){ if(!this.ctx)return;const c=this.ctx;[0,.42,.84].forEach((t)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=740;g.gain.setValueAtTime(.0001,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.12,c.currentTime+t+.025);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t+.25);o.connect(g).connect(this.m);o.start(c.currentTime+t);o.stop(c.currentTime+t+.27)}) };
  Snd.scareSting = function(){if(!this.ctx)return;const c=this.ctx,now=c.currentTime;this.noise(.85,900,.55);[54,81,162,330].forEach((hz,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=i===0?'sawtooth':'triangle';o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(hz*.47,now+.72);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.2/(i+1),now+.018);g.gain.exponentialRampToValueAtTime(.0001,now+.9);o.connect(g).connect(this.m);o.start(now);o.stop(now+.92)});};

  // ---------- Higher-detail procedural surfaces without large texture downloads ----------
  function makeWallTexture() {
    const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
    const grad=g.createLinearGradient(0,0,1024,1024);grad.addColorStop(0,'#718083');grad.addColorStop(.38,'#526166');grad.addColorStop(1,'#26353a');g.fillStyle=grad;g.fillRect(0,0,1024,1024);
    // Ceramic tile grid and worn grout.
    for(let y=0;y<1024;y+=128){for(let x=0;x<1024;x+=128){const shade=18+Math.random()*18;g.fillStyle=`rgba(${shade},${shade+13},${shade+15},.18)`;g.fillRect(x+4,y+4,120,120);g.strokeStyle='rgba(5,12,15,.48)';g.lineWidth=5;g.strokeRect(x+1,y+1,126,126);g.strokeStyle='rgba(205,216,212,.12)';g.lineWidth=2;g.strokeRect(x+5,y+5,118,118)}}
    // Moisture trails, mineral deposits, chipped paint and scuffs.
    for(let i=0;i<160;i++){const x=Math.random()*1024,y=Math.random()*820,h=25+Math.random()*210,w=3+Math.random()*20;const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.28,`rgba(9,15,17,${.05+Math.random()*.12})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x,y,w,h)}
    for(let i=0;i<4200;i++){const a=Math.random()*.13;g.fillStyle=Math.random()<.55?`rgba(210,219,214,${a})`:`rgba(0,0,0,${a})`;const s=.4+Math.random()*3;g.fillRect(Math.random()*1024,Math.random()*1024,s,s)}
    for(let i=0;i<26;i++){let x=Math.random()*1024,y=Math.random()*1024;g.strokeStyle=`rgba(8,14,16,${.12+Math.random()*.2})`;g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){x+=(Math.random()-.5)*14;y+=6+Math.random()*14;g.lineTo(x,y)}g.stroke()}
    const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return tex;
  }
  const wallTex=makeWallTexture();
  const wallMat=new T.MeshStandardMaterial({map:wallTex,bumpMap:wallTex,bumpScale:.045,roughness:.94,metalness:.025,side:T.DoubleSide});
  const _worldTex=World.tex.bind(World);
  const _worldMat=World.mat.bind(World);
  World.mat=function(t,rx,ry,col){const m=_worldMat(t,rx,ry,col);m.bumpScale=.065;m.roughness=Math.max(m.roughness||.8,.72);return m};
  World.tex=function(c1,c2,lines){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const g=canvas.getContext('2d');
    const grad=g.createLinearGradient(0,0,1024,1024);grad.addColorStop(0,c1);grad.addColorStop(1,c2);g.fillStyle=grad;g.fillRect(0,0,1024,1024);
    const step=lines?128:256;
    for(let y=0;y<=1024;y+=step)for(let x=0;x<=1024;x+=step){g.fillStyle='rgba(255,255,255,.018)';g.fillRect(x+3,y+3,step-6,step-6);g.strokeStyle='rgba(0,0,0,.31)';g.lineWidth=5;g.strokeRect(x+1,y+1,step-2,step-2);}
    for(let i=0;i<9000;i++){const a=Math.random()*.10;g.fillStyle=Math.random()<.5?`rgba(215,220,214,${a})`:`rgba(0,0,0,${a})`;g.fillRect(Math.random()*1024,Math.random()*1024,1+Math.random()*3,1+Math.random()*3)}
    const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
  };
  const _wallBuild=World.wall.bind(World);
  World.wall=function(x1,z1,x2,z2){
    const before=this.scene.children.length;const result=_wallBuild(x1,z1,x2,z2);
    const w=Math.abs(x2-x1)||.3,d=Math.abs(z2-z1)||.3,len=Math.max(w,d);
    // Replace the tall face overlay from the V4 wall pass with a tiled, damp ceramic finish.
    const added=this.scene.children.slice(before);
    for(const m of added){if(!m.isMesh)continue;const p=m.geometry?.parameters;if(!p)continue;const boxY=p.height||0,depth=p.depth||0,width=p.width||0;
      if(boxY>2.1&&Math.min(width,depth)<.08){const tex=wallTex.clone();tex.needsUpdate=true;tex.repeat.set(Math.max(1,len/2.4),1.1);m.material=wallMat.clone();m.material.map=tex;m.material.bumpMap=tex;}
    }
    return result;
  };

  // ---------- Expanded, navigable gasilhane attached to the original arrival wing ----------
  const Gasilhane={door:null,ready:false,build(scene){
    if(this.ready)return;this.ready=true;
    const wall=(a,b,c,d)=>World.wall(a,b,c,d);
    // 10x10m annex, doorway facing the service corridor.
    const floor=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshStandardMaterial({map:World.tex('#303a3e','#566064',true),roughness:.84,metalness:.12}));floor.rotation.x=-Math.PI/2;floor.position.set(-15,.012,-18);floor.receiveShadow=true;scene.add(floor);
    const ceil=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshStandardMaterial({color:0x21292c,roughness:.95}));ceil.rotation.x=Math.PI/2;ceil.position.set(-15,3,-18);scene.add(ceil);
    wall(-20,-23,-10,-23);wall(-20,-13,-10,-13);wall(-20,-23,-20,-13);wall(-10,-23,-10,-19.5);wall(-10,-16.5,-10,-13);
    this.door=World.door(-10,-18,'z',3,true,'morgue');this.door.locked=false;
    const steel=new T.MeshStandardMaterial({color:0x68777b,metalness:.82,roughness:.33}),dark=new T.MeshStandardMaterial({color:0x20292c,metalness:.52,roughness:.55}),porcelain=new T.MeshStandardMaterial({color:0x9aa4a2,roughness:.55,metalness:.28}),sheet=new T.MeshStandardMaterial({color:0x243033,roughness:.96});
    const box=(x,y,z,w,h,d,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
    const cyl=(x,y,z,r1,r2,h,mat)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,18),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m};
    // Three refrigerated drawers with individual handles and warning lamps.
    for(let i=0;i<3;i++){const z=-21+i*3;box(-18.9,1.12,z,1.65,2.12,2.45,dark);box(-18.02,1.12,z,0.09,1.9,2.2,steel);for(let j=0;j<2;j++){const y=.65+j*.92;box(-17.94,y,z,0.06,.76,2.05,porcelain);box(-17.87,y+.06,z,0.035,.07,.42,dark);box(-17.86,y+.42,z-.82,.025,.055,.06,steel);}}
    // Washing/slab table, legs, drainage tray and a covered body with visible feet.
    box(-14.5,.95,-17.1,3.15,.18,4.1,steel);box(-14.5,1.06,-17.1,2.95,.08,3.9,porcelain);
    for(const x of [-15.75,-13.25])for(const z of [-18.6,-15.6]){box(x,.48,z,.09,.95,.09,steel);cyl(x,.12,z,.11,.11,.12,dark)}
    box(-14.5,1.13,-17.0,1.55,.12,2.65,sheet);
    const feet=new T.Group();feet.position.set(-14.5,1.25,-15.56);scene.add(feet);
    for(let i=0;i<2;i++){const leg=cyl(-.23+i*.46,0,0,.12,.15,.48,porcelain);leg.rotation.z=.1;feet.add(leg);const toes=new T.Mesh(new T.SphereGeometry(.15,10,8),porcelain);toes.position.set(-.23+i*.46,-.06,.19);toes.scale.set(.8,.55,1.35);feet.add(toes)}
    // Stainless wash sink, hose, overhead rail and hanging privacy curtain.
    box(-11.8,.92,-20.4,1.45,.16,1.55,porcelain);box(-11.8,.75,-20.4,1.25,.24,1.35,dark);cyl(-11.8,1.18,-19.75,.045,.045,.55,steel);
    box(-14.5,2.55,-18.3,7.8,.08,.08,steel);for(let i=0;i<8;i++){const ring=cyl(-18+i*.9,2.38,-18.3,.035,.035,.16,steel);ring.rotation.x=Math.PI/2}
    for(let i=0;i<7;i++){const curtain=new T.Mesh(new T.PlaneGeometry(.84,2.2),new T.MeshStandardMaterial({color:0x526d6e,roughness:.95,side:T.DoubleSide,transparent:true,opacity:.78}));curtain.position.set(-17.5+i*.54,1.32,-18.28);curtain.rotation.y=(i%2?-.035:.035);scene.add(curtain)}
    // Floor drain, ceramic wall tiles, exposed pipes and a cold fluorescent fixture.
    box(-15,.026,-18,.68,.025,.68,dark);for(let i=0;i<5;i++)box(-15,.042,-18+i*.09,.55,.012,.025,steel);
    for(const x of [-19.85,-10.15]){cyl(x,2.55,-18,.08,.08,9,steel);cyl(x+.22,2.42,-18,.045,.045,9,porcelain)}
    box(-15,2.88,-18,3.8,.09,.75,steel);box(-15,2.82,-18,3.45,.035,.52,porcelain);
    const lamp=new T.PointLight(0xa9d5d8,.8,13,1.6);lamp.position.set(-15,2.58,-18);scene.add(lamp);this.lamp=lamp;
    const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const sg=signCanvas.getContext('2d');sg.fillStyle='#101a1e';sg.fillRect(0,0,512,128);sg.strokeStyle='#93a4a7';sg.lineWidth=5;sg.strokeRect(5,5,502,118);sg.fillStyle='#d7ded8';sg.font='bold 45px Arial';sg.textAlign='center';sg.fillText('GASILHANE',256,82);const signTex=new T.CanvasTexture(signCanvas);const sign=new T.Mesh(new T.PlaneGeometry(3.1,.78),new T.MeshBasicMaterial({map:signTex}));sign.position.set(-15,2.36,-12.94);sign.material.side=T.DoubleSide;scene.add(sign);
    World.cols.push({x0:-16.2,x1:-12.8,z0:-19.15,z1:-15.05,on:true});
  },init(){if(this._init)return;this._init=true;
    if(this.door){Inter.add(this.door.m,[-10,1.3,-18],'Gasilhane kapısı',()=>{if(!Story.hasKey){UI.toast('Kapıda eski tip kart okuyucu var. Önce personel kartını bul.');return;}this.door.locked=false;World.openDoor(this.door);UI.toast('Gasilhane açıldı. İçeride bir kayıt defteri var.');}).keep=true;}
    const book=new T.Group();const cover=new T.Mesh(new T.BoxGeometry(.7,.08,.9),new T.MeshStandardMaterial({color:0x51463a,roughness:.94}));book.add(cover);const pages=new T.Mesh(new T.BoxGeometry(.66,.025,.82),new T.MeshStandardMaterial({color:0xd8d0b8}));pages.position.y=.052;book.add(pages);book.position.set(-11.8,1.1,-20.4);World.scene.add(book);
    const note=Inter.add(book,[-11.8,1.1,-20.4],'Gasilhane kayıt defterini oku',o=>{if(!o.done){o.done=true;UI.note('GASILHANE / 14 MART 2008','03:12 — Soğuk oda 03 teslim alındı. Çekmece kodu: 031. Kimlik etiketi yok. Bileğinde yalnızca “H.A.” yazıyor. Çekmeceyi açtığımızda ceset yoktu. Islak ayak izleri koridora doğru gidiyordu. — Gece personeli');Bag.add('evidence','Gasilhane kaydı');Story.seen=(Story.seen||0)+1;o.seen=true;Story.flags.morgueRecord=1;GameNet.event({kind:'story',story:GameNet.storySnapshot()});} });note.keep=true;
    const drawer=Inter.add(null,[-18,1.15,-21],'03 numaralı morg çekmecesini aç',o=>{if(o.done)return;if(!Story.flags.morgueRecord){UI.toast('Çekmece etiketi eksik. Önce gasilhane kayıt defterini oku.');return;}UI.keypad(3,v=>{if(v!=='031'){UI.toast('Yanlış çekmece kodu.');Snd.tone(130,.25,'square',.08);return;}o.done=true;Snd.slam();Snd.noise(.7,150,.38);UI.toast('Çekmece açıldı… içerisi boş.');const pulse=new T.PointLight(0xb22a25,1.2,5);pulse.position.set(-18,1.5,-21);World.scene.add(pulse);setTimeout(()=>{pulse.intensity=0;},700);Bag.add('evidence','Boş morg etiketi');Story.flags.morgueDrawer=1;GameNet.event({kind:'story',story:GameNet.storySnapshot()});});});drawer.keep=true;
  }};
  const ArrivalSet={built:false,build(scene){if(this.built)return;this.built=true;const B=(x,y,z,w,h,d,m,ry=0)=>RoomDecor.box(scene,x,y,z,w,h,d,m,ry);const M=(n,c,r=.7,me=.1)=>RoomDecor.mat(n,c,r,me);
    const steel=M('arrivalSteel',0x455258,.45,.75),wood=M('arrivalLaminate',0x514c41,.72,.12),top=M('arrivalDeskTop',0x777a72,.62,.22),paper=M('arrivalPaper',0xc8c2ae,.95,.02),white=M('arrivalWhite',0xc6c9c2,.86,.04),red=M('arrivalRed',0x9c3029,.48,.15,0x380906),screen=M('arrivalScreen',0x10262a,.32,.18,0x0c4145);
    // Evidence desk in the main corridor: envelopes and incident paperwork sit on a visible work surface.
    B(-5.4,.43,-1.7,2.35,.78,1.32,wood);B(-5.4,.86,-1.7,2.5,.12,1.46,top);for(const dx of [-.85,.85])B(-5.4+dx,.22,-1.7,.09,.42,.09,steel);B(-4.75,.97,-1.55,.42,.035,.52,paper,.08);B(-6.0,.97,-1.66,.36,.035,.48,white,-.05);B(-5.28,1.22,-1.25,.52,.48,.08,steel);B(-5.28,1.23,-1.20,.42,.36,.025,screen);
    // Wall-mounted first-aid cabinet in the security room.
    B(-9.35,1.35,-6.4,.42,.9,.76,white);B(-9.1,1.35,-6.4,.045,.55,.035,red);B(-9.1,1.35,-6.4,.24,.07,.035,red);B(-9.1,1.35,-6.82,.24,.045,.05,steel);
    // Battery shelf beside the CCTV console.
    B(-5.0,.55,-8.5,1.4,1.0,.9,steel);B(-5.0,1.08,-8.5,1.48,.1,.98,top);B(-5.0,1.16,-8.5,.7,.035,.5,paper);
    // Patient side table and a small medical trolley for Elif's bracelet and the replacement fuse.
    B(4.65,.42,-11.5,.9,.78,.82,white);B(4.65,.84,-11.5,1.0,.1,.9,steel);B(4.65,.45,-11.08,.62,.42,.04,steel);
    B(5.2,.49,-14.8,1.05,.1,1.35,steel);for(const dx of [-.42,.42])for(const dz of [-.54,.54]){RoomDecor.cyl(scene,5.2+dx,.14,-14.8+dz,.1,.1,.14,M('arrivalWheel',0x171b1d,.9,.12));B(5.2+dx,.34,-14.8+dz,.04,.52,.04,steel)}B(5.2,.78,-14.8,1.18,.1,1.5,white);
  }};
  const _worldBuild=World.build.bind(World);
  World.build=function(scene){const r=_worldBuild(scene);Gasilhane.build(scene);ArrivalSet.build(scene);return r};

  // Add a purpose-built mortuary set to the later morgue chapter as well.
  const _roomDecor=RoomDecor.room.bind(RoomDecor);
  RoomDecor.room=function(scene,x,z,kind,lightColor){const r=_roomDecor(scene,x,z,kind,lightColor);if(kind==='morgue'){
    const steel=RoomDecor.mat('v5MorgueSteel',0x647277,.36,.84),enamel=RoomDecor.mat('v5MorgueEnamel',0xa5afad,.58,.24),dark=RoomDecor.mat('v5MorgueDark',0x20292d,.8,.38),sheet=RoomDecor.mat('v5MorgueSheet',0x394346,.96,.02),red=RoomDecor.mat('v5MorgueRed',0x902d29,.44,.2,0x380604);
    const B=(px,py,pz,w,h,d,m)=>RoomDecor.box(scene,px,py,pz,w,h,d,m);
    for(let i=0;i<3;i++){const zz=z-3+i*2.35;B(x-5.25,1.22,zz,2.35,2.25,1.82,dark);for(let j=0;j<2;j++){const yy=.68+j*.98;B(x-4.02,yy,zz,.075,.78,1.68,enamel);B(x-3.96,yy+.08,zz,.04,.07,.32,steel);B(x-4.0,yy+.39,zz-.62,.035,.04,.05,red)}}
    B(x+1.2,.95,z+3.5,3.25,.18,4.1,steel);B(x+1.2,1.06,z+3.5,3.05,.07,3.9,enamel);for(const sx of [x-.05,x+2.45])for(const sz of [z+1.8,z+5.2])B(sx,.47,sz,.08,.92,.08,steel);
    B(x+1.2,1.14,z+3.55,1.4,.12,2.65,sheet);const toes=RoomDecor.mat('morguePale',0xb8ada0,.82,.02);for(let i=0;i<2;i++){const foot=RoomDecor.cyl(scene,x+.83+i*.72,1.25,z+5.1,.11,.14,.38,toes);foot.rotation.x=Math.PI/2}
    B(x+5.8,2.76,z,2.2,.08,.72,steel);const l=new T.PointLight(0xb5c9c8,.7,12,1.7);l.position.set(x+5.8,2.48,z);scene.add(l);
  }return r};

  // ---------- Physical pickup models and deterministic room-aware placement ----------
  const PickupModels={
    material(color,metal=.1,rough=.65,em=0){return new T.MeshStandardMaterial({color,metalness:metal,roughness:rough,emissive:em,emissiveIntensity:em?.35:0})},
    rebuild(o,kind){if(!o||!o.mesh)return;let g=o.mesh;if(!g.isGroup){const n=new T.Group();if(g.parent)g.parent.remove(g);g=n;World.scene.add(g);o.mesh=n;}for(const child of [...g.children]){g.remove(child);child.geometry?.dispose?.();if(Array.isArray(child.material))child.material.forEach(m=>m.dispose?.());else child.material?.dispose?.()}
      const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
      const steel=this.material(0x56666b,.78,.36),white=this.material(0xd6d9d3,.12,.7),red=this.material(0x982b26,.12,.55,0x310605),gold=this.material(0x9a8154,.76,.28),paper=this.material(0xc8bd9e,.02,.92),glass=new T.MeshPhysicalMaterial({color:0x9bc6bc,roughness:.12,metalness:.05,transparent:true,opacity:.56,transmission:.18,emissive:0x0c3d31,emissiveIntensity:.2});
      if(kind==='medkit'){add(new T.BoxGeometry(.48,.24,.34),white,0,0,0);add(new T.BoxGeometry(.5,.035,.36),steel,0,.135,0);add(new T.BoxGeometry(.075,.23,.035),red,0,.018,.181);add(new T.BoxGeometry(.22,.07,.035),red,0,.018,.184);add(new T.BoxGeometry(.18,.05,.025),steel,0,.16,-.12)}
      else if(kind==='serum'){add(new T.CylinderGeometry(.105,.12,.38,18),glass,0,.03,0);add(new T.CylinderGeometry(.09,.09,.065,16),steel,0,.252,0);add(new T.BoxGeometry(.14,.055,.015),paper,0,.01,.115);add(new T.CylinderGeometry(.04,.04,.055,12),red,0,-.1,0)}
      else if(kind==='evidence'){add(new T.BoxGeometry(.48,.055,.34),paper,0,0,0);add(new T.BoxGeometry(.43,.012,.04),gold,0,.034,-.12);add(new T.BoxGeometry(.16,.012,.16),white,-.11,.036,.04);add(new T.BoxGeometry(.08,.014,.04),red,.14,.035,.1)}
      else if(kind==='battery'){add(new T.BoxGeometry(.19,.38,.16),steel,0,0,0);add(new T.BoxGeometry(.12,.03,.13),gold,0,.21,0);add(new T.BoxGeometry(.06,.12,.018),red,0,0,.09)}
      else if(kind==='wristband'){const ring=add(new T.TorusGeometry(.17,.026,8,24),white,0,0,0,Math.PI/2);add(new T.BoxGeometry(.2,.055,.11),this.material(0x2e6e9a,.26,.42),.17,.015,0);add(new T.BoxGeometry(.07,.012,.045),gold,.18,.05,0)}
      else if(kind==='fuse'){const glass=new T.MeshPhysicalMaterial({color:0x9dc0b6,roughness:.13,metalness:.12,transparent:true,opacity:.65});add(new T.CylinderGeometry(.075,.075,.38,16),glass,0,0,0,0,0,Math.PI/2);add(new T.CylinderGeometry(.09,.09,.06,16),gold,-.22,0,0,0,0,Math.PI/2);add(new T.CylinderGeometry(.09,.09,.06,16),gold,.22,0,0,0,0,Math.PI/2);add(new T.BoxGeometry(.035,.04,.22),red,0,0,0)}
      else if(kind==='key'){add(new T.BoxGeometry(.38,.025,.24),this.material(0x1d5b8d,.35,.4),0,0,0);add(new T.BoxGeometry(.06,.036,.09),gold,.1,.025,0);add(new T.BoxGeometry(.17,.012,.07),white,-.05,.018,0)}
      else {add(new T.BoxGeometry(.22,.12,.22),gold,0,0,0)}
      return g;
    },
    itemKind(o){const s=(o.label||'').toLocaleLowerCase('tr-TR');if(s.includes('ilk yardım')||s.includes('kit'))return'medkit';if(s.includes('serum'))return'serum';if(s.includes('kanıt')||s.includes('delil')||s.includes('etiket'))return'evidence';if(s.includes('pil'))return'battery';if(s.includes('bileklik'))return'wristband';if(s.includes('sigorta'))return'fuse';if(s.includes('kart')||s.includes('anahtar'))return'key';return'generic'},
    repositionArrivalItems(){
      for(const o of Inter.list){const label=o.label||'';let p=null;if(label.includes('Erişim kartını'))p=[-3.65,1.02,4.02];else if(label.includes('Acil fener pili')||label==='Pil al')p=[-5.0,1.25,-8.5];else if(label.includes('İlk yardım kitini'))p=[-9.0,1.35,-6.4];else if(label.includes('bilekliğini'))p=[4.65,.98,-11.5];else if(label.includes('Tıbbi kayıt zarfını'))p=[-5.4,1.04,-1.7];else if(label.includes('Yedek sigortayı'))p=[5.2,.99,-14.8];if(!p)continue;o.pos=p;if(o.mesh?.position)o.mesh.position.set(...p);const kind=this.itemKind(o);if(kind!=='generic')this.rebuild(o,kind);}
    },
    repositionChapterPickups(n){
      const C=CH[n];if(!C)return;
      const cols=C.g[0].length,rows=C.g.length,X=c=>(c-(cols-1)/2)*14,Z=r=>-r*14;
      for(const o of Inter.list){const label=o.label||'';if(!/Delil zarfını al|İlk yardım kitini al|Serum şişesini al/.test(label))continue;
        const old=o.pos||[0,0,0];const c=Math.max(0,Math.min(cols-1,Math.round((old[0]+4.2)/14+(cols-1)/2)));const r=Math.max(0,Math.min(rows-1,Math.round(-(old[2]-3.8)/14)));const def=C.cells[C.g[r]?.[c]]||{k:'hall'};const x=X(c),z=Z(r),kind=this.itemKind(o);let px=x+4.6,pz=z+4.3,py=.56;
        if(['ward','child','cell'].includes(def.k)){px=x+5.15;pz=z+4.65;py=.88}
        else if(['nurse','doc','rec'].includes(def.k)){px=x-5.1;pz=z+3.45;py=1.18}
        else if(['store','pharm'].includes(def.k)){px=x;pz=z+.8;py=.72}
        else if(def.k==='morgue'){px=x+3.4;pz=z+3.55;py=.78}
        else if(['lab','gen'].includes(def.k)){px=x-1.2;pz=z+3.7;py=1.02}
        else if(['arch','vault','tunnel'].includes(def.k)){px=x;pz=z+4.15;py=1.05}
        o.pos=[px,py,pz];if(o.mesh?.position)o.mesh.position.set(px,py,pz);this.rebuild(o,kind);
      }
    }
  };
  const _interInit=Inter.init.bind(Inter);
  Inter.init=function(){const r=_interInit();Gasilhane.init();PickupModels.repositionArrivalItems();return r};
  const _chapInit=Chapters.init.bind(Chapters);
  Chapters.init=function(){const r=_chapInit();Story.total=(Story.total||0)+1;return r};

  // ---------- Clean tape playback: Google Cloud Chirp 3 HD proxy, then local voice ----------
  function voiceFor(entry){const voices=window.speechSynthesis?.getVoices?.()||[];const tr=voices.filter(v=>/^tr([_-]|$)/i.test(v.lang||''));if(!tr.length)return null;const google=tr.filter(v=>/google/i.test(v.name+' '+v.voiceURI));const female=/Elif|Sevgi|hemşire/i.test(entry.speaker||'');const list=google.length?google:tr;return list.find(v=>female?/female|kadın|woman/i.test(v.name):/male|erkek|man/i.test(v.name))||list[0]}
  Tape.heard=Tape.heard||{};
  function tapeComplete(n){Tape.heard[n]=true;Story.flags=Story.flags||{};Story.flags['tape'+n]=1;if(n===1){Story.advance(3);Phone.unlocked=true;UI.toast('Güvenlik kaydı tamamlandı. Telefon hattı açıldı.',4200);Snd.phoneRing()}else UI.toast(`Kaset ${String(n).padStart(2,'0')} tamamlandı.`,2600);GameNet.event({kind:'tape',n,story:GameNet.storySnapshot()});}
  Tape.play=function(n){
    const entry=({
      1:{title:'KASET 01 — GECE VARDİYASI',speaker:'Hemşire Sevgi',text:'Burası St. Mary Hastanesi. Ben hemşire Sevgi. Üç gecedir aynı koridordan sesler geliyor. Önce tekerlek sesi sandım. Sonra ayak sesleri duydum. Kamera kayıtlarında kimse yok. Ama her gece, tam üçü on iki geçe, morg çekmecelerinden biri açılıyor. Bu kaydı bulduysan... sakın tek başına aşağı inme.'},
      2:{title:'KASET 02 — KAYIP DOSYALAR',speaker:'Dedektif Mert',text:'Saat iki on yedi. Dosyaların tamamı değiştirilmiş. Hastalar taburcu edilmiş görünüyor ama çıkış kayıtları yok. Aynı doktor imzası her belgede: Arda. Hastane yönetimi binanın boş olduğunu söylüyor. O hâlde bu jeneratör neden hâlâ çalışıyor? Birisi kayıtları tek tek siliyor. Ben de kopyalarını sakladım. Bu artık kayıp şahıs dosyası değil. Bu, örtbas edilmiş bir suç.'},
      3:{title:'KASET 03 — DENEK SIFIR',speaker:'Dr. Arda',text:'Denek sıfırın adı Halil Arda. Serum kas gücünü artırdı... ama hafızasını parçaladı. Bazen bizi tanımıyor. Bazen de çocuk gibi korkuyor. Elif içeri girdiğinde sakinleşiyor. Ona saldırmadı. Sadece adını söyledi. Ben onu bir canavara dönüştürmedim demek isterdim. Ama gerçek bu. Bunu ben yaptım.'},
      4:{title:'KASET 04 — BENİ BUL',speaker:'Elif Kaya',text:'Mert... Eğer bu kaydı dinliyorsan, bodrum laboratuvarındayım. Halil burada. Bazen beni tanıyor. Gözlerinde hâlâ korkan bir insan var. Lütfen onu hemen öldürme. Serumun ana vanasını kapatırsan değişim yavaşlayabilir. Jeneratörün soğutma vanalarını bul. Dikkatli ol. Doktor Arda gerçeği senden sakladı.'},
      5:{title:'KASET 05 — İTİRAF',speaker:'Dr. Arda',text:'Bu kayıt benim itirafım. Hastaneyi boşaltmadım. Deneyleri durdurmak istemedim. Elif gerçeği öğrendiğinde onu bodruma indirdiler. Halil onu korumaya çalıştı. Jeneratör çekirdeği aşırı yüklenirse laboratuvarla birlikte her şey yok olacak. Asansör eksi iki kata iniyor. Sakın yukarı çıkmayın. Üst katlar çökecek.'},
      6:{title:'KASET 06 — SON KOĞUŞ',speaker:'Elif Kaya',text:'Mert, buradayım. Halil de yanımda. Eğer çekirdeği çalıştırdıysan artık geri dönüş yok. Asansörün aşağı inmesi gerekiyor. Yukarıdaki merdivenler çökecek. Kapılar kapandıktan sonra sakın geri dönmeye çalışma. Korkuyorum. Ama bu kez yalnız değilim. Beni buldun. Şimdi birlikte buradan çıkacağız. Söz veriyorum.'}
    })[n]||this.entries[n];
    if(!entry)return;
    if(this.current?.stop)this.current.stop();window.speechSynthesis?.cancel?.();document.getElementById('tapeScreen')?.remove();
    if(n===1&&Story.step<2)Story.advance(2);
    Game.modal=true;document.exitPointerLock?.();
    const panel=document.createElement('div');panel.id='tapeScreen';panel.innerHTML=`<div class="tape-shell"><div class="tape-head"><span class="tape-dot"></span><div><small>ST. MARY / SES ARŞİVİ</small><h2>${entry.title}</h2><p>${entry.speaker}</p></div></div><div class="tape-body">${entry.text}</div><div class="tape-source" id="tapeSource">SES KAYNAĞI ARANIYOR…</div><div class="tape-controls"><span id="tapeTime">00:00</span><div class="tape-track"><i id="tapeProgress"></i></div><span id="tapeDur">--:--</span></div><div class="tape-buttons"><button id="tapePlay">DURAKLAT</button><button id="tapeClose">KAYDI KAPAT</button></div><small class="tape-clean">Kayıt metni senkron altyazıyla gösterilir. Ses kaynağı: Google Chirp 3 HD (sunucu yapılandırılmışsa) veya Türkçe cihaz sesi.</small></div>`;document.body.appendChild(panel);
    const source=panel.querySelector('#tapeSource'),btn=panel.querySelector('#tapePlay'),time=panel.querySelector('#tapeTime'),dur=panel.querySelector('#tapeDur'),prog=panel.querySelector('#tapeProgress');const fmt=s=>{s=Math.max(0,s||0);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')};let media=null,utter=[],idx=0,paused=false,stopped=false,googleTried=false;let startAt=0;let estimate=Math.max(12,entry.text.length/12);dur.textContent=fmt(estimate);
    const stop=()=>{stopped=true;media?.pause();window.speechSynthesis?.cancel?.();this.current=null};
    const ctl={stop,pause(){paused=true;if(media)media.pause();else window.speechSynthesis?.pause?.()},resume(){paused=false;if(media)media.play().catch(()=>{});else{window.speechSynthesis?.resume?.();if(idx===0)speakNext()}},set volume(v){if(media)media.volume=v;this._v=v},get volume(){return this._v??Snd.vol},_v:Snd.vol};this.current=ctl;
    const close=()=>{stop();panel.remove();Game.modal=false;Game.lock()};panel.querySelector('#tapeClose').onclick=close;
    btn.onclick=()=>{if(paused){ctl.resume();btn.textContent='DURAKLAT'}else{ctl.pause();btn.textContent='DEVAM ET'}};
    const finish=()=>{prog.style.width='100%';time.textContent=fmt(estimate);tapeComplete(n);btn.textContent='KAYIT TAMAMLANDI';btn.disabled=true;this.current=null};
    const playMp3=()=>{if(stopped)return;media=new Audio(`assets/audio/tape_${String(n).padStart(2,'0')}.mp3`);media.preload='auto';media.volume=ctl.volume;media.addEventListener('loadedmetadata',()=>{estimate=media.duration;dur.textContent=fmt(estimate)});media.addEventListener('timeupdate',()=>{time.textContent=fmt(media.currentTime);prog.style.width=(media.duration?media.currentTime/media.duration*100:0)+'%'});media.addEventListener('ended',finish);media.addEventListener('error',()=>{if(voice&&window.speechSynthesis){source.textContent='Kayıt dosyası açılamadı; Türkçe cihaz sesi yedeğine geçiliyor.';utter=entry.text.match(/[^.!?…]+[.!?…]*/g)||[entry.text];idx=0;speakNext()}else{source.textContent='Ses kaynağı açılamadı. Metin kaydını tamamlayarak bulmacaya devam edebilirsin.';btn.disabled=false;btn.textContent='METİNDEN TAMAMLA';btn.onclick=finish;}});media.play().catch(()=>{source.textContent='Ses oynatılamadı; oynat düğmesine tekrar bas.'})};
    const voice=voiceFor(entry);
    const speakNext=()=>{if(stopped||paused)return;if(idx>=utter.length){finish();return;}const line=utter[idx];const u=new SpeechSynthesisUtterance(line);u.lang=voice?.lang||'tr-TR';if(voice)u.voice=voice;u.rate=.9;u.pitch=/Elif|Sevgi|hemşire/i.test(entry.speaker)?1.01:.94;u.volume=ctl.volume;u.onend=()=>{idx++;prog.style.width=(idx/utter.length*100)+'%';time.textContent=fmt(estimate*idx/utter.length);setTimeout(speakNext,420)};u.onerror=()=>{if(!stopped){source.textContent='Cihaz sesi kesildi; kayıt dosyasına geçiliyor.';playMp3()}};window.speechSynthesis.speak(u)};
    const ttsCloud=async()=>{if(location.protocol==='file:'||googleTried)return false;googleTried=true;try{const status=await fetch('/api/tts/status',{cache:'no-store'});if(!status.ok)return false;const st=await status.json();if(!st.available)return false;const speaker=/Elif|Sevgi|hemşire/i.test(entry.speaker)?'tr-TR-Chirp3-HD-Aoede':'tr-TR-Chirp3-HD-Achird';const res=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:entry.text,voice:speaker})});if(!res.ok)return false;const blob=await res.blob();if(!blob.size)return false;media=new Audio(URL.createObjectURL(blob));media.volume=ctl.volume;media.addEventListener('loadedmetadata',()=>{estimate=media.duration;dur.textContent=fmt(estimate)});media.addEventListener('timeupdate',()=>{time.textContent=fmt(media.currentTime);prog.style.width=(media.duration?media.currentTime/media.duration*100:0)+'%'});media.addEventListener('ended',finish);await media.play();source.textContent='SES: GOOGLE CLOUD CHIRP 3 HD · '+speaker;return true}catch(e){if(media){try{media.pause();if(media.src?.startsWith('blob:'))URL.revokeObjectURL(media.src)}catch(_){}media=null;}return false}};
    (async()=>{if(await ttsCloud())return;source.textContent='SES: ST. MARY KASET ARŞİVİ · TEMİZ KAYIT';playMp3()})();
  };

  // ---------- Medkit: I key restores health; it is no longer a flashlight battery ----------
  Player.health=100;Player.maxHealth=100;
  function updateHealth(){const el=healthHud.querySelector('i');el.style.width=Math.max(0,Player.health)+'%';el.style.background=Player.health<35?'linear-gradient(90deg,#6c0e14,#d73a37)':'linear-gradient(90deg,#6f2824,#b86a58)';healthLabel.textContent='SAĞLIK  '+Math.ceil(Player.health)+'%'}
  Bag.useMedkit=function(){if(!(this.counts.medkit>0)){UI.toast('İlk yardım kiti yok.');return}if(Player.health>=100){UI.toast('Sağlığın zaten dolu.');return}this.counts.medkit--;Player.health=Math.min(100,Player.health+55);Player.bat=Math.min(100,Player.bat+8);updateHealth();Snd.pick();UI.toast('İlk yardım kullanıldı: +55 sağlık.');this.render()};
  const _useSerum=Bag.useSerum.bind(Bag);
  Bag.useSerum=function(){const before=this.counts.serum||0;_useSerum();if((this.counts.serum||0)<before)window.GameNet?.event?.({kind:'monster-stun',seconds:8})};
  const _monsterUpdate=Monster.update.bind(Monster);
  Monster.update=function(dt){
    const net=window.GameNet;
    if(net?.connected&&!net.isHost){const s=net.monsterState;if(s&&s.ch===Story.ch){const ox=this.pos.x,oz=this.pos.z;this.pos.x+=(s.x-this.pos.x)*.42;this.pos.z+=(s.z-this.pos.z)*.42;const moved=Math.hypot(this.pos.x-ox,this.pos.z-oz);this.yaw=s.yaw||0;this.state=s.state||'patrol';this.enabled=s.enabled!==false;this.anim=(this.anim||0)+dt*(moved>.006?8:1);const sw=Math.sin(this.anim)*(moved>.006?.55:0);if(this.lL)this.lL.rotation.x=sw;if(this.lR)this.lR.rotation.x=-sw;if(this.aL)this.aL.rotation.x=-sw*.62-.16;if(this.aR)this.aR.rotation.x=sw*.62-.16;if(this.g){this.g.visible=this.enabled&&!s.stunned;this.g.position.x=this.pos.x;this.g.position.z=this.pos.z;this.g.rotation.y=this.yaw}}return}
    let targetId=net?.id||null,saved=null;
    if(net?.connected&&net.isHost){const candidates=[{id:net.id,state:{x:Player.pos.x,z:Player.pos.z,yaw:Player.yaw,ch:Story.ch,playing:true,crouch:Player.crouch,run:Player.tRun,noise:Player.noise,fl:Player.fl}}];for(const p of net.peers.values())if(p.state?.playing&&p.state.ch===Story.ch)candidates.push({id:p.id,state:p.state});let best=candidates[0],bestD=Math.hypot(best.state.x-this.pos.x,best.state.z-this.pos.z);for(const c of candidates.slice(1)){const d=Math.hypot(c.state.x-this.pos.x,c.state.z-this.pos.z);if(d<bestD){best=c;bestD=d}}targetId=best.id;net.aiTargetId=targetId;if(targetId!==net.id){saved={pos:Player.pos.clone(),yaw:Player.yaw,crouch:Player.crouch,tRun:Player.tRun,noise:Player.noise,fl:Player.fl};Player.pos.set(best.state.x,0,best.state.z);Player.yaw=Number(best.state.yaw)||0;Player.crouch=!!best.state.crouch;Player.tRun=!!best.state.run;Player.noise=Number(best.state.noise)||0;Player.fl=!!best.state.fl}}
    const _caught=Game.caught;Game.__v5Hit=false;Game.caught=function(){Game.__v5Hit=true};_monsterUpdate(dt);Game.caught=_caught;
    if(saved){Player.pos.copy(saved.pos);Player.yaw=saved.yaw;Player.crouch=saved.crouch;Player.tRun=saved.tRun;Player.noise=saved.noise;Player.fl=saved.fl}
    if(Game.__v5Hit){const now=performance.now()/1000;if(now>=(this.nextAttack||0)){this.nextAttack=now+1.45;if(net?.connected&&net.isHost&&targetId&&targetId!==net.id){net.event({kind:'monster-hit',targetId,damage:34,ch:Story.ch})}else{Player.health=Math.max(0,Player.health-34);updateHealth();document.body.classList.add('hurtFlash');setTimeout(()=>document.body.classList.remove('hurtFlash'),180);Snd.slam();UI.toast('Yaratık sana saldırdı! [I] İlk yardım kullan.',1600);const dx=Player.pos.x-this.pos.x,dz=Player.pos.z-this.pos.z,d=Math.hypot(dx,dz)||1;Player.pos.x+=dx/d*.8;Player.pos.z+=dz/d*.8;if(Player.health<=0)_caught.call(Game)}}}
  };
  const hurtStyle=document.createElement('style');hurtStyle.textContent='.hurtFlash #fx{background:rgba(110,0,0,.32)!important;mix-blend-mode:screen}';document.head.appendChild(hurtStyle);
  document.addEventListener('keydown',e=>{if(e.code==='KeyI'&&Game.started&&!Game.modal&&!Game.paused&&!Game.over){e.preventDefault();Bag.useMedkit()}if(e.code==='KeyM'&&Game.started&&!Game.paused&&!Game.over){e.preventDefault();const open=!document.body.classList.contains('map-open');document.body.classList.toggle('map-open',open);Game.modal=open;if(open)document.exitPointerLock?.();else Game.lock()}if(e.code==='Escape'&&document.body.classList.contains('map-open')){document.body.classList.remove('map-open');Game.modal=false;Game.lock()}});

  // ---------- Phone calls and branching dialogue ----------
  const Phone={unlocked:false,open:false,stage:0,choice:null,trust:0,panel:null,lines:{
    1:{intro:'[HAT CIZIRTISI] Mert… Beni duyabiliyor musun? Elif’i arıyorsan, yönetimin söylediklerine inanma. Bu binada hâlâ birileri var.',choices:[['Sen kimsin?','İsimler önemli değil. Bu gece burada olmaman gerekiyordu.'],['Elif nerede?','Önce hemşire istasyonuna bak. Bir şey sakladılar.'],['Bana neden yardım ediyorsun?','Çünkü ben de birini burada bıraktım. Aynı hatayı yapma.']]},
    2:{intro:'Tekrar ben. Güvenlik kayıtlarını buldun. Şimdi dinle: aşağıdaki kapıların hepsi aynı anahtarla açılmıyor.',choices:[['Bana güvenmiyorsun.','Güvenmek için çok geç. Ama sana bir geçiş kodu bırakacağım.'],['Neden polisi aramıyorsun?','Hatlar hastanenin santraline bağlı. Aradığın her numara buraya düşüyor.'],['Elif’i kurtaracağım.','O zaman morg defterini bul. Orada bir isim eksik.']]},
    3:{intro:'[DERİN NEFES] Çekirdeğe yaklaştın. Arda seni fark etti. Elif’in yanında bir hemşire var… ama o hemşire yıllar önce öldü.',choices:[['Bu bir şaka mı?','Keşke. Ameliyathaneye giden koridorda sakın arkanı dönme.'],['Elif’e dokunmayın.','Ben onu korumaya çalıştım. Kapıyı açacak kişi sensin.'],['Sen Arda mısın?','…Bu konuşmayı burada bitirmeliyiz.']]}
  },
  init(){const p=document.createElement('div');p.id='phonePanel';p.className='hide';p.innerHTML='<div class="phoneShell"><div class="phoneTop"><div><small>GELEN ARAMA / NUMARA GİZLİ</small><h2>ST. MARY — SANTRAL</h2></div><span id="phoneWave">● CANLI HAT</span></div><div id="phoneText"></div><div id="phoneChoices"></div><div class="phoneFoot"><span id="phoneHint">T / ARAMAYI AÇ</span><button id="phoneClose">KAPAT</button></div></div>';document.body.appendChild(p);this.panel=p;p.querySelector('#phoneClose').onclick=()=>this.close();},
    show(){if(!this.unlocked&&Story.ch===1&&!Tape.heard?.[1]){UI.toast('Telefon hattı henüz açılmadı. Önce ilk kaseti dinle.');return}if(!this.panel)this.init();if(this.open){this.close();return}this.open=true;this.stage=Math.max(1,Math.min(3,Story.ch));Game.modal=true;document.exitPointerLock?.();this.panel.classList.remove('hide');this.panel.querySelector('#phoneText').textContent=this.lines[this.stage].intro;this.renderChoices();Snd.phoneRing();this.speak(this.lines[this.stage].intro);},
    renderChoices(){const wrap=this.panel.querySelector('#phoneChoices');wrap.innerHTML='';this.lines[this.stage].choices.forEach(([q,a],i)=>{const b=document.createElement('button');b.className='phoneChoice';b.textContent=`${i+1}. ${q}`;b.onclick=()=>this.answer(i,a);wrap.appendChild(b)});},
    speak(text){window.speechSynthesis?.cancel?.();if(this.audio){this.audio.pause();this.audio=null;}const fallback=()=>{if(!window.SpeechSynthesisUtterance||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(text);u.lang='tr-TR';u.rate=.88;const vs=window.speechSynthesis.getVoices?.()||[];u.voice=vs.find(v=>/^tr/i.test(v.lang)&&/google/i.test(v.name))||vs.find(v=>/^tr/i.test(v.lang))||null;try{window.speechSynthesis.speak(u)}catch(e){}};(async()=>{try{if(location.protocol==='file:')return fallback();const st=await fetch('/api/tts/status');if(!st.ok||!(await st.json()).available)return fallback();const r=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:'tr-TR-Chirp3-HD-Achird'})});if(!r.ok)return fallback();const b=await r.blob();const a=this.audio=new Audio(URL.createObjectURL(b));a.onended=()=>{URL.revokeObjectURL(a.src);if(this.audio===a)this.audio=null};await a.play()}catch(e){fallback()}})()},
    answer(i,a){this.choice=i;const response=a;this.panel.querySelector('#phoneText').textContent=response;this.panel.querySelector('#phoneChoices').innerHTML='';Story.flags['phone_'+this.stage]=i+1;if(i===1)this.trust=Math.min(5,this.trust+1);Story.flags.phoneTrust=this.trust;const chosen={kind:'phone',stage:this.stage,choice:i,story:GameNet.storySnapshot()};GameNet.event(chosen);if(this.trust>=2)UI.toast('Gizemli adam sana güvenmeye başladı. Bu seçim finali etkileyebilir.',3200);Snd.tone(480,.08,'sine',.06,320);this.speak(response);const next=document.createElement('button');next.className='phoneChoice';next.textContent='GÖRÜŞMEYİ BİTİR';next.onclick=()=>this.close();this.panel.querySelector('#phoneChoices').appendChild(next);},
    close(){if(!this.open)return;this.open=false;window.speechSynthesis?.cancel?.();if(this.audio){this.audio.pause();this.audio=null;}this.panel?.classList.add('hide');Game.modal=false;Game.lock();}
  };
  Phone.init();
  document.addEventListener('keydown',e=>{if(e.code==='KeyT'&&Game.started&&!Game.paused&&!Game.over&&(!Game.modal||Phone.open)){e.preventDefault();if(Phone.open)Phone.close();else Phone.show()}if(Phone.open&&/^Digit[1-3]$/.test(e.code)){const i=Number(e.code.slice(-1))-1;const opt=Phone.lines[Phone.stage]?.choices?.[i];if(opt){e.preventDefault();Phone.answer(i,opt[1])}}});

  // ---------- Jumpscare when Elif is discovered in chapter 6 ----------
  const Jumpscare={active:false,used:false,timer:null,trigger(done){if(this.used||this.active){done?.();return}this.used=true;this.active=true;Game.modal=true;document.exitPointerLock?.();Player.keys={};scare.classList.add('show');Snd.scareSting();setTimeout(()=>{scare.classList.remove('show');this.active=false;Game.modal=false;Game.lock();done?.()},1120);}};
  const _chapterLoad=Chapters.load.bind(Chapters);
  Chapters.load=function(n){if(World.scene){for(const child of [...World.scene.children]){if(child!==Game.camera&&child!==Monster.g)child.traverse?.(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose?.()})}}const r=_chapterLoad(n);if(Phone.trust>0){Story.flags.phoneTrust=Phone.trust}if(n===6){const elifNote=Inter.list.find(o=>o.label==='Oku'&&Math.hypot(o.pos[0]+14,o.pos[2])<2);if(elifNote){const orig=elifNote.fn;elifNote.fn=function(o){if(!Story.flags.elifFound){Jumpscare.trigger(()=>{Story.flags.elifFound=1;orig(o);GameNet.event({kind:'elif-found'});});}else orig(o)}}}
    PickupModels.repositionChapterPickups(n);if(MapUI.ready)MapUI.draw();return r;};

  // ---------- Small local map and floor-plan view ----------
  const MapUI={ready:false,canvas:mapHud.querySelector('canvas'),last:0,init(){this.ready=true;this.draw()},
    data(){if(Story.ch===1)return {minX:-21,maxX:11,minZ:-24,maxZ:13,rooms:[{x:-3,z:5,w:10,h:7,n:'RESEPSİYON',c:'#69787c'},{x:-6,z:-7,w:8,h:6,n:'GÜVENLİK',c:'#475e62'},{x:6,z:-13,w:8,h:7,n:'HASTA ODASI',c:'#62756f'},{x:0,z:-13,w:4,h:12,n:'SERVİS',c:'#52666b'},{x:-15,z:-18,w:10,h:10,n:'GASILHANE',c:'#65716f'}],path:[[-3,6],[-3,-5],[-6,-7],[-3,-11],[0,-13],[6,-13],[-3,-13],[-15,-18]],exit:[0,-20]};const C=CH[Story.ch];if(!C)return null;const rows=C.g.length,cols=C.g[0].length;return {minX:-((cols-1)*7+7),maxX:(cols-1)*7+7,minZ:-(rows*14),maxZ:7,grid:C.g,rooms:null,exit:[(C.ex[1]-(cols-1)/2)*14,-C.ex[0]*14]};},
    draw(){if(!this.canvas)return;const c=this.canvas,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle='#071014';g.fillRect(0,0,c.width,c.height);const d=this.data();if(!d)return;const pad=46,scale=Math.min((c.width-pad*2)/(d.maxX-d.minX),(c.height-pad*2)/(d.maxZ-d.minZ));const sx=x=>pad+(x-d.minX)*scale,sy=z=>pad+(d.maxZ-z)*scale;
      if(d.rooms){for(const r of d.rooms){g.fillStyle=r.c;g.globalAlpha=.55;g.fillRect(sx(r.x-r.w/2),sy(r.z+r.h/2),r.w*scale,r.h*scale);g.globalAlpha=1;g.strokeStyle='#8ba3a5';g.lineWidth=2;g.strokeRect(sx(r.x-r.w/2),sy(r.z+r.h/2),r.w*scale,r.h*scale);g.fillStyle='#c5d0ca';g.font='12px monospace';g.textAlign='center';g.fillText(r.n,sx(r.x),sy(r.z));}g.strokeStyle='#8da0a1';g.lineWidth=7;g.beginPath();d.path.forEach(([x,z],i)=>{if(i===0)g.moveTo(sx(x),sy(z));else g.lineTo(sx(x),sy(z))});g.stroke();g.fillStyle='#af3b35';g.fillRect(sx(-15)-4,sy(-18)-4,8,8);
      }else{const C=d.grid,cols=C[0].length,rows=C.length;for(let r=0;r<rows;r++)for(let col=0;col<cols;col++)if(C[r][col]!=='.'){const x=(col-(cols-1)/2)*14,z=-r*14;g.fillStyle='#425359';g.globalAlpha=.85;g.fillRect(sx(x-6.2),sy(z+6.2),12.4*scale,12.4*scale);g.globalAlpha=1;g.strokeStyle='#91a4a7';g.lineWidth=2;g.strokeRect(sx(x-6.2),sy(z+6.2),12.4*scale,12.4*scale);}g.fillStyle='#a13c35';g.fillRect(sx(d.exit[0])-5,sy(d.exit[1])-5,10,10);}
      const px=Player.pos?.x||0,pz=Player.pos?.z||0;g.save();g.translate(sx(px),sy(pz));g.fillStyle='#e5e7d5';g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.fill();g.strokeStyle='#d4c37c';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(Player.yaw)*17,-Math.cos(Player.yaw)*17);g.stroke();g.restore();g.fillStyle='#cbd6d0';g.font='11px monospace';g.textAlign='left';g.fillText('MERT',sx(px)+10,sy(pz)-9);
    },update(){const now=performance.now();if(now-this.last>180){this.last=now;this.draw()}}};

  // ---------- Online co-op: WebSocket room client (server bundled separately) ----------
  const GameNet={socket:null,connected:false,room:'',name:'Oyuncu',id:null,hostId:null,isHost:false,monsterState:null,aiTargetId:null,peers:new Map(),pendingSnapshot:null,lastSend:0,ui:null,
    event(payload){if(this.connected&&this.socket?.readyState===1)this.socket.send(JSON.stringify({type:'event',payload}))},
    storySnapshot(){return {ch:Story.ch,step:Story.step,flags:Story.flags,phoneTrust:Phone.trust,seen:Story.seen,discovered:Story.discoveredNotes||[],hasKey:Story.hasKey,hasFuse:Story.hasFuse,power:Story.power,objects:Inter.list.filter(o=>o.done).map(o=>this.objectId(o)).slice(0,120)}},
    applyStory(s){if(!s)return;if(s.ch&&s.ch!==Story.ch&&CH[s.ch]){Story.ch=s.ch;Chapters.load(s.ch);UI.chap(CH[s.ch].name)}Story.flags=Object.assign({},Story.flags||{},s.flags||{});Phone.trust=Math.max(Phone.trust||0,s.phoneTrust||s.flags?.phoneTrust||0);Story.flags.phoneTrust=Phone.trust;Story.discoveredNotes=[...new Set([...(Story.discoveredNotes||[]),...(s.discovered||[])])].slice(0,160);Story.seen=Math.max(Story.seen||0,s.seen||0,Story.discoveredNotes.length);for(const o of Inter.list)if(Story.discoveredNotes.includes(this.objectId(o)))o.seen=true;Story.hasKey=!!(Story.hasKey||s.hasKey);Story.hasFuse=!!(Story.hasFuse||s.hasFuse);Story.power=!!(Story.power||s.power);Story.step=Math.max(Story.step||0,s.step||0);for(const id of s.objects||[]){const o=Inter.list.find(q=>this.objectId(q)===id);if(o){o.done=true;if(o.mesh)o.mesh.visible=false}}Story.refreshObj?.()},
    open(){if(Game.started){Game.modal=true;document.exitPointerLock?.()}const p=document.createElement('div');p.id='onlinePanel';p.innerHTML='<div class="onlineShell"><h2>ÇEVRİM İÇİ OYUN</h2><p>Arkadaşlarınla aynı hastane oturumuna katıl.</p><label>Sunucu adresi<input id="netUrl" value=""></label><label>ODA KODU<input id="netRoom" value="WARD-01" maxlength="16"></label><label>OYUNCU ADI<input id="netName" value="Mert" maxlength="18"></label><div id="netStatus">Sunucuya bağlanılmadı. Önce sunucuyu çalıştırmalısın.</div><div id="netPeers">Maksimum 4 oyuncu / oda</div><button id="netConnect">BAĞLAN</button><button id="netClose">GERİ</button><small>Bu paket kendi WebSocket sunucusunu içerir. İnternetten oynamak için sunucuyu bir makineye/hostinge dağıtman gerekir.</small></div>';document.body.appendChild(p);this.ui=p;
      const protocol=location.protocol==='https:'?'wss:':'ws:';const host=location.host||'localhost:8080';p.querySelector('#netUrl').value=`${protocol}//${host}/ws`;
      p.querySelector('#netClose').onclick=()=>{p.remove();if(Game.started){Game.modal=false;Game.lock()}};p.querySelector('#netConnect').onclick=()=>this.connect(p.querySelector('#netUrl').value.trim(),p.querySelector('#netRoom').value.trim(),p.querySelector('#netName').value.trim(),p.querySelector('#netStatus'),p.querySelector('#netPeers'));},
    connect(url,room,name,status,peers){if(this.connected){status.textContent='Zaten bağlısın: '+this.room;return}if(!url||!room){status.textContent='Sunucu adresi ve oda kodu gerekli.';return}status.textContent='Sunucuya bağlanılıyor…';this.room=room.toUpperCase();this.name=name||'Oyuncu';let ws;try{ws=new WebSocket(url)}catch(e){status.textContent='Sunucu adresi geçersiz.';return}this.socket=ws;ws.onopen=()=>{ws.send(JSON.stringify({type:'join',room:this.room,name:this.name,state:this.currentState()}));status.textContent='Odaya katılma isteği gönderildi…'};ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.type==='welcome'){this.connected=true;this.id=m.id;this.hostId=m.peers[0]?.id||m.id;this.isHost=this.hostId===this.id;this.peers.textContent=`Oda ${this.room} · ${m.peers.length+1}/4 oyuncu`;m.peers.forEach(p=>{if(p.state)this.upsertPeer(p.id,p.name,p.state)});this.pendingSnapshot=m.peers.find(p=>p.state?.playing)?.state||null;status.textContent=Game.started?'Odaya katıldın.':'Bağlandın. OYNA düğmesine bas.';this.ui?.remove();if(Game.started){Game.modal=false;this.applyPending();Game.lock()}}else if(m.type==='peer_joined'){if(m.state)this.upsertPeer(m.id,m.name,m.state);status.textContent=`${m.name} odaya katıldı.`}else if(m.type==='peer_state'){this.upsertPeer(m.id,m.name,m.state)}else if(m.type==='peer_left'){this.removePeer(m.id);if(m.newHostId){this.hostId=m.newHostId;this.isHost=this.id===this.hostId;if(this.isHost&&this.monsterState?.stunned)Monster.stunUntil=performance.now()/1000+3}}else if(m.type==='event'){this.applyEvent(m.payload)}else if(m.type==='error'){status.textContent=m.message||'Bağlantı hatası';}};ws.onerror=()=>{status.textContent='Bağlantı kurulamadı. Adresi ve sunucu durumunu kontrol et.'};ws.onclose=()=>{this.connected=false;this.id=null;status.textContent='Bağlantı kapandı.';};},
    currentState(){return {x:Player.pos?.x||0,z:Player.pos?.z||0,yaw:Player.yaw||0,ch:Story.ch||1,playing:!!Game.started,story:this.storySnapshot(),health:Player.health||100,crouch:!!Player.crouch,run:!!Player.tRun,noise:Number(Player.noise)||0,fl:!!Player.fl,monster:this.isHost?{x:Monster.pos?.x||0,z:Monster.pos?.z||0,yaw:Monster.yaw||0,state:Monster.state||'patrol',ch:Story.ch,enabled:!!Monster.enabled,stunned:performance.now()/1000<(Monster.stunUntil||0)}:undefined}},
    upsertPeer(id,name,state){if(!id||id===this.id)return;let p=this.peers.get(id);if(!p){p={id,name,state:{},group:null};this.peers.set(id,p)}p.name=name||p.name;p.state=state||p.state;if(id===this.hostId&&state?.monster)this.monsterState=state.monster;if(Game.scene&&!p.group)this.createAvatar(p);},
    createAvatar(p){const g=new T.Group();const mat=new T.MeshStandardMaterial({color:0x31474b,roughness:.82});const skin=new T.MeshStandardMaterial({color:0x927d70,roughness:.8});const torso=new T.Mesh(new T.CylinderGeometry(.28,.32,.95,10),mat);torso.position.y=1.15;g.add(torso);const head=new T.Mesh(new T.SphereGeometry(.21,12,10),skin);head.position.y=1.82;g.add(head);const nameCanvas=document.createElement('canvas');nameCanvas.width=256;nameCanvas.height=64;const q=nameCanvas.getContext('2d');q.fillStyle='rgba(4,8,10,.7)';q.fillRect(0,0,256,64);q.fillStyle='#dbe7e1';q.font='bold 28px Arial';q.textAlign='center';q.fillText(p.name.slice(0,18),128,42);const tex=new T.CanvasTexture(nameCanvas);const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sprite.scale.set(1.7,.42,1);sprite.position.y=2.35;g.add(sprite);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});Game.scene.add(g);p.group=g;},
    removePeer(id){const p=this.peers.get(id);if(p?.group)Game.scene.remove(p.group);this.peers.delete(id)},
    applyEvent(p){if(!p)return;if(p.kind==='story')this.applyStory(p.story);else if(p.kind==='tape'){Tape.heard[p.n]=true;this.applyStory(p.story);if(p.n===1)Phone.unlocked=true}else if(p.kind==='phone'){Story.flags['phone_'+p.stage]=p.choice+1;this.applyStory(p.story)}else if(p.kind==='elif-found'){Story.flags.elifFound=1;Jumpscare.trigger()}else if(p.kind==='monster-hit'&&p.targetId===this.id){Player.health=Math.max(0,Player.health-(p.damage||34));updateHealth();Snd.slam();UI.toast('Yaratık sana saldırdı! [I] İlk yardım kullan.',1800);const dx=Player.pos.x-Monster.pos.x,dz=Player.pos.z-Monster.pos.z,d=Math.hypot(dx,dz)||1;Player.pos.x+=dx/d*.8;Player.pos.z+=dz/d*.8;if(Player.health<=0)Game.caught()}else if(p.kind==='monster-stun'){Monster.stunUntil=performance.now()/1000+Math.max(1,Math.min(12,p.seconds||8));}else if(p.kind==='chapter'&&p.n&&CH[p.n]){Story.ch=p.n;Chapters.load(p.n);UI.chap(CH[p.n].name)}else if(p.kind==='object'){const o=Inter.list.find(q=>this.objectId(q)===p.id);if(o){o.done=true;if(o.mesh)o.mesh.visible=false;}this.applyStory(p.story)}} ,
    objectId(o){const p=o.pos||[0,0,0];return `${Story.ch}|${o.label||'item'}|${Math.round(p[0]*10)}|${Math.round(p[2]*10)}`},
    update(){const now=performance.now();for(const p of this.peers.values()){if(!p.group&&Game.scene)this.createAvatar(p);if(p.group&&p.state){const s=p.state;p.group.position.x+=(s.x-p.group.position.x)*.35;p.group.position.z+=(s.z-p.group.position.z)*.35;p.group.rotation.y=s.yaw||0;p.group.visible=!Game.started||s.playing&&s.ch===Story.ch;}}if(!this.connected||!Game.started||now-this.lastSend<65)return;this.lastSend=now;const state=this.currentState();if(this.socket?.readyState===1)this.socket.send(JSON.stringify({type:'state',state}));},
    applyPending(){if(!this.pendingSnapshot)return;const s=this.pendingSnapshot;if(s.story)this.applyStory(s.story);else if(s.ch&&s.ch>1&&CH[s.ch]){Story.ch=s.ch;Chapters.load(s.ch);UI.chap(CH[s.ch].name)}if(Number.isFinite(s.x)&&Number.isFinite(s.z)){Player.pos.set(s.x+1.7,0,s.z+1.5);World.resolve(Player.pos,.45,false);Player.yaw=s.yaw||0;}this.pendingSnapshot=null;},
    disconnect(){try{this.socket?.close()}catch(e){}this.connected=false;this.peers.forEach(p=>{if(p.group)Game.scene.remove(p.group)});this.peers.clear()}
  };
  const menu=document.getElementById('menu');const onlineBtn=document.createElement('button');onlineBtn.id='onlineBtn';onlineBtn.textContent='ÇEVRİM İÇİ';menu.insertBefore(onlineBtn,document.getElementById('setb'));onlineBtn.onclick=()=>GameNet.open();

  // ---------- Stable co-op event hooks ----------
  const _use=Inter.use.bind(Inter);
  Story.discoveredNotes=Story.discoveredNotes||[];
  Inter.use=function(){const o=this.cur;const wasDone=o?.done,wasSeen=o?.seen;const result=_use();if(o){if(o.seen&&!wasSeen){const id=GameNet.objectId(o);if(!Story.discoveredNotes.includes(id))Story.discoveredNotes.push(id);Story.seen=Math.max(Story.seen||0,Story.discoveredNotes.length)}GameNet.event({kind:'story',story:GameNet.storySnapshot()});if(!wasDone&&o.done||o.mesh&&!o.mesh.visible)GameNet.event({kind:'object',id:GameNet.objectId(o),story:GameNet.storySnapshot()})}return result};
  const _next=Game.nextChapter.bind(Game);Game.nextChapter=function(){const r=_next();GameNet.event({kind:'chapter',n:Story.ch});return r};
  const _caught=Game.caught.bind(Game);Game.caught=function(){GameNet.event({kind:'story',story:GameNet.storySnapshot()});_caught()};
  const _resize=Game.resize.bind(Game);
  Game.resize=function(){if(!this.renderer)return;this.q=Math.min(this.q||1,1);this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35)*this.q);this.renderer.setSize(innerWidth,innerHeight);this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix()};
  const _init=Game.init.bind(Game);
  Game.init=function(){const r=_init();if(this.renderer){this.q=Math.min(this.q||1,1);this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.scene.traverse(o=>{if(o.isMesh){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const radius=o.geometry.boundingSphere?.radius||1;if(radius<.38){o.castShadow=false;o.receiveShadow=false}else if(radius<.82){o.castShadow=false}}});if(Player.spot?.shadow?.mapSize)Player.spot.shadow.mapSize.set(1024,1024);this.resize()}MapUI.init();updateHealth();return r};
  const _bind=Game.bind.bind(Game);
  Game.bind=function(){_bind();const play=UI.$('play');const orig=play.onclick;play.onclick=()=>{orig?.();GameNet.applyPending()};};
  const _loop=Game.loop.bind(Game);
  Game.loop=function(){GameNet.update();MapUI.update();AmbientDirector.update();const now=performance.now();if(now-(this._v5MoodAt||0)>600){this._v5MoodAt=now;const d=Monster.state==='chase'?.9:Monster.state==='investigate'?.55:.16;Snd.setMood?.(d)}_loop()};
  const _worldUpdate=World.update.bind(World);
  World.update=function(dt,time){const r=_worldUpdate(dt,time);if(Gasilhane.lamp)Gasilhane.lamp.intensity=.7+(Math.random()>.996?.3:0);return r};

  // Sparse environmental events: knocks, ventilation groans and distant metal impacts.
  const AmbientDirector={next:0,update(){if(!Game.started||Game.paused||Game.modal||Game.over)return;const now=performance.now()/1000;if(now<this.next)return;const chase=Monster.state==='chase';this.next=now+(chase?13:24)+Math.random()*20;if(Math.random()<.48){Snd.noise(.48,170+Math.random()*140,.12);Snd.tone(58+Math.random()*24,.42,'triangle',.045,44)}else{Snd.noise(.85,420+Math.random()*260,.075);Snd.tone(130,.22,'sine',.035,92)}if(Math.random()<.18)UI.toast('Uzakta metal bir şey devrildi…',1700)}};

  // Expose small helpers for server-driven state and tests.
  window.GameNet=GameNet;window.Phone=Phone;window.MapUI=MapUI;window.Gasilhane=Gasilhane;window.PickupModels=PickupModels;
})();
