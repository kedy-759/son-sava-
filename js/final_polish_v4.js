/* THE LAST WARD — V4 puzzle, wall-surface, lighting and voice polish.
   This file is loaded after the previous upgrades and before Game.init(). */
(() => {
  'use strict';
  const T = window.THREE;
  if (!T) return;

  // ---------- Layered, aged hospital wall finish ----------
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 1024; wallCanvas.height = 1024;
  const wg = wallCanvas.getContext('2d');
  const wallGrad = wg.createLinearGradient(0, 0, 1024, 1024);
  wallGrad.addColorStop(0, '#7b8586');
  wallGrad.addColorStop(.45, '#626e70');
  wallGrad.addColorStop(1, '#4b585c');
  wg.fillStyle = wallGrad; wg.fillRect(0, 0, 1024, 1024);
  // Uneven paint, moisture streaks, old scrub marks and small plaster losses.
  for (let i = 0; i < 24000; i++) {
    const a = Math.random() * .15;
    wg.fillStyle = Math.random() < .48 ? `rgba(220,226,221,${a})` : `rgba(4,12,17,${a})`;
    const s = Math.random() * 4 + .3;
    wg.fillRect(Math.random() * 1024, Math.random() * 1024, s, s);
  }
  for (let i = 0; i < 34; i++) {
    const x = Math.random() * 1024, y = Math.random() * 780;
    const h = 60 + Math.random() * 220;
    const g = wg.createLinearGradient(x, y, x + Math.random() * 12 - 6, y + h);
    g.addColorStop(0, 'rgba(15,25,29,0)');
    g.addColorStop(.35, 'rgba(18,27,30,.10)');
    g.addColorStop(1, 'rgba(13,21,23,0)');
    wg.fillStyle = g; wg.fillRect(x, y, 12 + Math.random() * 18, h);
  }
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * 1024, y = 80 + Math.random() * 850;
    wg.strokeStyle = `rgba(22,30,32,${.08 + Math.random() * .12})`;
    wg.lineWidth = .5 + Math.random() * 1.8;
    wg.beginPath(); wg.moveTo(x, y); wg.lineTo(x + Math.random() * 36 - 18, y + Math.random() * 8 - 4); wg.stroke();
  }
  const wallTex = new T.CanvasTexture(wallCanvas);
  wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping;
  wallTex.anisotropy = 8;
  const wallPaint = new T.MeshStandardMaterial({map: wallTex, bumpMap: wallTex, bumpScale: .065, color: 0xffffff, roughness: .96, metalness: .015});
  const wallLower = new T.MeshStandardMaterial({color: 0x39484e, roughness: .78, metalness: .12});
  const wallTrim = new T.MeshStandardMaterial({color: 0x28343a, roughness: .52, metalness: .48});
  const wallRail = new T.MeshStandardMaterial({color: 0x78868a, roughness: .45, metalness: .62});
  let wallDetailCount = 0;
  function addWallPart(geo, mat, x, y, z, rx=0, ry=0, rz=0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x,y,z); m.rotation.set(rx,ry,rz);
    m.castShadow = true; m.receiveShadow = true;
    World.scene.add(m); wallDetailCount++;
    return m;
  }
  const _wall = World.wall.bind(World);
  World.wall = function(x1,z1,x2,z2) {
    const result = _wall(x1,z1,x2,z2);
    const w = Math.abs(x2-x1) || .3, d = Math.abs(z2-z1) || .3;
    const cx=(x1+x2)/2, cz=(z1+z2)/2;
    const horizontal = w >= d;
    const length = Math.max(w,d);
    if (length < .38 || !this.scene) return result;
    const faces = horizontal
      ? [{x:cx,z:cz+d/2+.016,rx:0,rz:.036},{x:cx,z:cz-d/2-.016,rx:0,rz:.036}]
      : [{x:cx+w/2+.016,z:cz,rx:.036,rz:0},{x:cx-w/2-.016,z:cz,rx:.036,rz:0}];
    for (const f of faces) {
      const surfaceGeo = horizontal ? new T.BoxGeometry(Math.max(.25,w-.06),2.38,.026) : new T.BoxGeometry(.026,2.38,Math.max(.25,d-.06));
      addWallPart(surfaceGeo,wallPaint,f.x,1.50,f.z);
      const lowerGeo = horizontal ? new T.BoxGeometry(Math.max(.25,w-.04),.70,.036) : new T.BoxGeometry(.036,.70,Math.max(.25,d-.04));
      addWallPart(lowerGeo,wallLower,f.x,.66,f.z+(horizontal?0:0));
      const railGeo = horizontal ? new T.BoxGeometry(Math.max(.25,w-.02),.045,.055) : new T.BoxGeometry(.055,.045,Math.max(.25,d-.02));
      addWallPart(railGeo,wallRail,f.x,1.04,f.z);
      const baseGeo = horizontal ? new T.BoxGeometry(Math.max(.25,w-.02),.18,.075) : new T.BoxGeometry(.075,.18,Math.max(.25,d-.02));
      addWallPart(baseGeo,wallTrim,f.x,.16,f.z);
      const capGeo = horizontal ? new T.BoxGeometry(Math.max(.25,w-.02),.09,.07) : new T.BoxGeometry(.07,.09,Math.max(.25,d-.02));
      addWallPart(capGeo,wallTrim,f.x,2.72,f.z);
      const steps = Math.max(1, Math.floor(length/1.25));
      for (let i=1;i<steps;i++) {
        const offset = -length/2 + (length/steps)*i;
        const seamGeo = horizontal ? new T.BoxGeometry(.028,2.28,.045) : new T.BoxGeometry(.045,2.28,.028);
        addWallPart(seamGeo,wallTrim,cx+(horizontal?offset:0),1.50,cz+(horizontal?0:offset));
      }
      // A small recessed service plate makes the corridor read as a real clinical building.
      if (length > 2.2) {
        const px = horizontal ? cx - length*.28 : f.x;
        const pz = horizontal ? f.z : cz - length*.28;
        const plateGeo = horizontal ? new T.BoxGeometry(.42,.30,.035) : new T.BoxGeometry(.035,.30,.42);
        const faceGeo = horizontal ? new T.BoxGeometry(.32,.20,.012) : new T.BoxGeometry(.012,.20,.32);
        addWallPart(plateGeo,wallTrim,px,2.10,pz);
        addWallPart(faceGeo,wallRail,px,2.10,pz+(horizontal?.021:0));
      }
    }
    return result;
  };

  // ---------- Controlled darkness: readable pools of light, deep negative space ----------
  const _worldLight = World.light.bind(World);
  World.light = function(x,y,z,color,intensity,distance,fl) {
    const o = _worldLight(x,y,z,color,intensity,distance,fl);
    if (o && o.l) {
      o.base = intensity <= 0 ? 0 : Math.max(.045, intensity * .78);
      o.l.intensity = o.base;
      o.l.distance = distance || o.l.distance;
      o.l.decay = 1.7;
      o._v4Balanced = true;
    }
    return o;
  };
  function balanceScene(scene) {
    if (!scene) return;
    for (const light of scene.children) {
      if (light.isHemisphereLight) light.intensity = Math.min(light.intensity, .16);
      else if (light.isAmbientLight) light.intensity = Math.min(light.intensity, .095);
      else if (light.isDirectionalLight) light.intensity = Math.min(light.intensity, .34);
      else if (light.isPointLight && !light._v4Balanced && !light.userData?.v4Balanced) {
        light.intensity *= .55;
        light.userData = light.userData || {};
        light.userData.v4Balanced = true;
      }
    }
    if (scene.fog) scene.fog.density = .038;
  }
  const _room = RoomDecor.room.bind(RoomDecor);
  RoomDecor.room = function(...args) {
    const before = World.scene ? World.scene.children.length : 0;
    const result = _room(...args);
    if (World.scene) {
      for (const light of World.scene.children.slice(before)) {
        if (light.isPointLight && !light.userData?.v4Balanced) {
          light.intensity *= .48; light.userData = light.userData || {}; light.userData.v4Balanced = true;
        }
      }
    }
    return result;
  };
  const _baseDecor = RoomDecor.buildBase.bind(RoomDecor);
  RoomDecor.buildBase = function(scene) {
    const before = scene.children.length;
    const result = _baseDecor(scene);
    for (const light of scene.children.slice(before)) {
      if (light.isPointLight && !light.userData?.v4Balanced) {
        light.intensity *= .5; light.userData = light.userData || {}; light.userData.v4Balanced = true;
      }
    }
    return result;
  };
  const _gameInit = Game.init.bind(Game);
  Game.init = function() {
    const result = _gameInit();
    if (this.renderer) {
      this.renderer.toneMappingExposure = 1.10;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    }
    balanceScene(this.scene);
    return result;
  };
  const _worldUpdate = World.update.bind(World);
  World.update = function(dt,time) {
    const result = _worldUpdate(dt,time);
    for (const o of World.lights || []) {
      if (o.cor===1 && Story.power) { o.base=.34; o.l.intensity=.34; }
      if (o.cor===2 && Story.power) { o.base=.42; o.l.intensity=.42; }
    }
    return result;
  };
  const _chapterLoad = Chapters.load.bind(Chapters);
  Chapters.load = function(n) {
    const result = _chapterLoad(n);
    balanceScene(World.scene);
    return result;
  };

  // ---------- Better tape voice delivery (prefer Google Turkish browser voices) ----------
  const voiceList = () => (window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => window.speechSynthesis.getVoices());
  }
  function chooseTurkishVoice(entry) {
    const voices = voiceList();
    const tr = voices.filter(v => /^tr([_-]|$)/i.test(v.lang || ''));
    if (!tr.length) return null;
    const google = tr.filter(v => /google/i.test(v.name+' '+v.voiceURI));
    const speaker = (entry.speaker || '').toLocaleLowerCase('tr-TR');
    const female = /elif|sevgi|hemşire/.test(speaker);
    const candidates = google.length ? google : tr;
    const genderMatch = candidates.find(v => female ? /female|kadın|woman/i.test(v.name) : /male|erkek|man/i.test(v.name));
    return genderMatch || candidates[0];
  }
  const tapeCopy = {
    1: {title:'KASET 01 — GECE VARDİYASI',speaker:'Hemşire Sevgi',text:'Burası St. Mary Hastanesi. Ben, hemşire Sevgi. Üç gecedir aynı şeyi görüyorum. Üçüncü kattaki hastalar, gece koridorda uzun boylu bir adamın dolaştığını söylüyor. Yüzünü tarif edemiyorlar. Çünkü... yüzü yok gibi. Güvenlik kameralarını kontrol ettim. Görüntülerde koridor bomboş. Ama ses kaydında ayak sesleri var. Tam arkamda. Bu kaseti biri bulursa, lütfen kaydı silmeyin. Burada bir şey var.'},
    2: {title:'KASET 02 — KAYIP DOSYALAR',speaker:'Dedektif Mert',text:'Saat, gece iki on yedi. Dosyaların tamamı değiştirilmiş. Hastalar taburcu edilmiş görünüyor ama çıkış kayıtları yok. Aynı doktor imzası her belgede: Arda. Hastane yönetimi binanın boş olduğunu söylüyor. O hâlde bu jeneratör neden hâlâ çalışıyor? Birisi kayıtları tek tek siliyor. Ben de kopyalarını sakladım. Bu artık kayıp şahıs dosyası değil. Bu, örtbas edilmiş bir suç.'},
    3: {title:'KASET 03 — DENEK SIFIR',speaker:'Dr. Arda',text:'Denek sıfırın adı Halil Arda. Serum kas gücünü artırdı... ama hafızasını parçaladı. Bazen bizi tanımıyor. Bazen de çocuk gibi korkuyor. Elif içeri girdiğinde sakinleşiyor. Ona saldırmadı. Sadece adını söyledi. Ben onu bir canavara dönüştürmedim demek isterdim. Ama gerçek bu. Bunu ben yaptım.'},
    4: {title:'KASET 04 — BENİ BUL',speaker:'Elif Kaya',text:'Mert... Eğer bu kaydı dinliyorsan, bodrum laboratuvarındayım. Halil burada. Bazen beni tanıyor. Gözlerinde hâlâ korkan bir insan var. Lütfen onu hemen öldürmeye çalışma. Serumun ana vanasını kapatırsan değişim yavaşlayabilir. Ama jeneratörü aşırı yüklemen gerekecek. Dikkatli ol. Doktor Arda, gerçeği senden sakladı.'},
    5: {title:'KASET 05 — İTİRAF',speaker:'Dr. Arda',text:'Bu kayıt... benim itirafım. Hastaneyi boşaltmadım. Deneyleri durdurmak istemedim. Elif gerçeği öğrendiğinde onu bodruma indirdiler. Halil onu korumaya çalıştı. Jeneratör çekirdeği aşırı yüklenirse laboratuvarla birlikte her şey yok olacak. Asansör eksi iki kata iniyor. Sakın yukarı çıkmayın. Üst katlar çökecek.'},
    6: {title:'KASET 06 — SON KOĞUŞ',speaker:'Elif Kaya',text:'Mert, buradayım. Halil de yanımda. Eğer çekirdeği çalıştırdıysan... artık geri dönüş yok. Asansörün aşağı inmesi gerekiyor. Yukarıdaki merdivenler çökecek. Kapılar kapandıktan sonra sakın geri dönmeye çalışma. Korkuyorum. Ama bu kez yalnız değilim. Beni buldun. Şimdi... birlikte buradan çıkacağız. Söz veriyorum.'}
  };
  Tape.heard = Tape.heard || {};
  Tape.voiceUsed = null;
  function completeTape(n) {
    if (Tape.heard[n]) return;
    Tape.heard[n] = true;
    Story.flags = Story.flags || {};
    Story.flags['tape'+n] = 1;
    if (n === 1) {
      Story.advance(3);
      UI.toast('Güvenlik kaydı tamamlandı. Yedek sigortanın yeri açığa çıktı.', 5000);
    } else {
      UI.toast(`${tapeCopy[n]?.title || 'Kaset'} tamamlandı.`, 3200);
    }
  }
  Tape.play = function(n) {
    const entry = tapeCopy[n] || this.entries[n];
    if (!entry) return;
    if (this.current && this.current.stop) this.current.stop();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    const previous = document.getElementById('tapeScreen'); if (previous) previous.remove();
    if (n === 1 && Story.step < 2) Story.advance(2);
    Game.modal = true;
    if (document.exitPointerLock) document.exitPointerLock();
    const panel = document.createElement('div'); panel.id = 'tapeScreen';
    panel.innerHTML = `<div class="tape-shell"><div class="tape-head"><span class="tape-dot"></span><div><small>ST. MARY / SES ARŞİVİ</small><h2>${entry.title}</h2><p>${entry.speaker}</p></div></div><div class="tape-body">${entry.text}</div><div class="tape-source" id="tapeSource">SES KAYNAĞI KONTROL EDİLİYOR…</div><div class="tape-controls"><span id="tapeTime">00:00</span><div class="tape-track"><i id="tapeProgress"></i></div><span id="tapeDur">--:--</span></div><div class="tape-buttons"><button id="tapePlay">DURAKLAT</button><button id="tapeClose">KAYDI KAPAT</button></div><small class="tape-clean">Ses net tutulur; konuşmanın anlaşılmasını bozan parazit eklenmez.</small></div>`;
    document.body.appendChild(panel);
    const playBtn=panel.querySelector('#tapePlay'), time=panel.querySelector('#tapeTime'), dur=panel.querySelector('#tapeDur'), prog=panel.querySelector('#tapeProgress'), source=panel.querySelector('#tapeSource');
    const fmt=v=>{if(!Number.isFinite(v))return'00:00';return String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0')};
    let stopped=false, paused=false, timer=null, currentChar=0, totalChars=entry.text.length, utterances=[], utterIndex=0, elapsed=0;
    const estDuration=Math.max(10, entry.text.length/12.4);
    dur.textContent=fmt(estDuration);
    const updateProgress=(ratio)=>{const p=Math.max(0,Math.min(1,ratio));prog.style.width=(p*100)+'%';time.textContent=fmt(estDuration*p)};
    let audio=null;
    const stop=()=>{stopped=true;if(timer)clearInterval(timer);if(window.speechSynthesis)window.speechSynthesis.cancel();if(audio){audio.pause();audio.currentTime=0;}Tape.current=null;};
    const ctl={stop,pause(){paused=true;if(audio)audio.pause();else if(window.speechSynthesis)window.speechSynthesis.pause()},resume(){paused=false;if(audio)audio.play().catch(()=>{});else if(window.speechSynthesis)window.speechSynthesis.resume()},set volume(v){if(audio)audio.volume=v;this._volume=v},get volume(){return this._volume??Snd.vol},_volume:Snd.vol};
    Tape.current=ctl;
    const close=()=>{stop();panel.remove();Game.modal=false;Game.lock()};
    panel.querySelector('#tapeClose').onclick=close;
    playBtn.onclick=()=>{if(paused){ctl.resume();playBtn.textContent='DURAKLAT'}else{ctl.pause();playBtn.textContent='DEVAM ET'}};
    function playFallback(){
      if(stopped||audio)return;
      if(window.speechSynthesis)window.speechSynthesis.cancel();
      audio=new Audio(`assets/audio/tape_${String(n).padStart(2,'0')}.mp3`);audio.preload='auto';audio.volume=ctl.volume;Tape.current=ctl;
      audio.addEventListener('loadedmetadata',()=>dur.textContent=fmt(audio.duration));
      audio.addEventListener('timeupdate',()=>{time.textContent=fmt(audio.currentTime);prog.style.width=(audio.duration?audio.currentTime/audio.duration*100:0)+'%'});
      audio.addEventListener('ended',()=>{completeTape(n);playBtn.textContent='KAYIT TAMAMLANDI';playBtn.disabled=true;Tape.current=null});
      audio.addEventListener('error',()=>{source.textContent='Ses dosyası açılamadı. Metin kaydı kullanılabilir.';playBtn.textContent='SES DOSYASI AÇILAMADI'});
      audio.play().then(()=>playBtn.textContent='DURAKLAT').catch(()=>{playBtn.textContent='TEKRAR DENE'});
    }
    const voice=chooseTurkishVoice(entry);
    if (voice && window.speechSynthesis && window.SpeechSynthesisUtterance) {
      Tape.voiceUsed=voice.name;
      source.textContent=/google/i.test(voice.name+' '+voice.voiceURI) ? `SES KAYNAĞI: GOOGLE · ${voice.lang}` : `SES KAYNAĞI: ${voice.name} · ${voice.lang}`;
      // Separate sentence utterances create natural pauses and prevent one long monotone read.
      utterances=entry.text.match(/[^.!?…]+[.!?…]*/g)||[entry.text];
      let charOffset=0;
      function speakNext(){
        if(stopped||paused)return;
        if(utterIndex>=utterances.length){updateProgress(1);completeTape(n);playBtn.textContent='KAYIT TAMAMLANDI';playBtn.disabled=true;return;}
        const line=utterances[utterIndex].trim();
        const offset=charOffset;
        const u=new SpeechSynthesisUtterance(line);
        u.voice=voice;u.lang=voice.lang||'tr-TR';u.rate=.88;u.pitch=/elif|sevgi|hemşire/i.test(entry.speaker)?1.02:.94;u.volume=ctl.volume;
        u.onboundary=e=>{if(stopped)return;const count=offset+Math.min(line.length,e.charIndex||0);updateProgress(count/totalChars)};
        u.onend=()=>{if(stopped)return;charOffset+=utterances[utterIndex].length;utterIndex++;updateProgress(charOffset/totalChars);setTimeout(speakNext,360)};
        u.onerror=e=>{if(stopped||e.error==='canceled'||e.error==='interrupted')return;source.textContent='Türkçe sistem sesi kesildi; kayıt dosyasına geçiliyor.';playFallback()};
        window.speechSynthesis.speak(u);
      }
      speakNext();
    } else {
      source.textContent='SES KAYNAĞI: KAYIT DOSYASI · Bu tarayıcıda Türkçe sistem/Google sesi bulunamadı.';
      playFallback();
    }
  };
  const _setVol = Snd.setVol.bind(Snd);
  Snd.setVol = function(v) { _setVol(v); if (Tape.current) Tape.current.volume=v; };

  // ---------- Repair the first chapter fuse puzzle ----------
  function addFuseModel(parent, x=0, y=0, z=0) {
    const g=new T.Group();
    const ceramic=new T.MeshStandardMaterial({color:0xd8d0b7,roughness:.48,metalness:.08});
    const brass=new T.MeshStandardMaterial({color:0x8b7754,roughness:.3,metalness:.82});
    const glass=new T.MeshPhysicalMaterial({color:0x8ab4b2,roughness:.18,metalness:.12,transparent:true,opacity:.48});
    const core=new T.Mesh(new T.CylinderGeometry(.095,.095,.52,24),ceramic);core.rotation.z=Math.PI/2;g.add(core);
    const left=new T.Mesh(new T.CylinderGeometry(.105,.105,.10,24),brass);left.rotation.z=Math.PI/2;left.position.x=-.30;g.add(left);
    const right=left.clone();right.position.x=.30;g.add(right);
    const tube=new T.Mesh(new T.CylinderGeometry(.112,.112,.42,24,1,true),glass);tube.rotation.z=Math.PI/2;g.add(tube);
    const band=new T.Mesh(new T.BoxGeometry(.17,.022,.12),new T.MeshStandardMaterial({color:0x913d31,roughness:.65}));band.position.set(0,.11,0);g.add(band);
    g.position.set(x,y,z);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});parent.add(g);return g;
  }
  function buildPanel(parent) {
    const g=new T.Group();
    const body=new T.MeshStandardMaterial({color:0x303a3e,metalness:.62,roughness:.46});
    const inner=new T.MeshStandardMaterial({color:0x1c2529,metalness:.38,roughness:.64});
    const labelMat=new T.MeshStandardMaterial({color:0xd5d0b9,roughness:.8});
    const ledRed=new T.MeshStandardMaterial({color:0x9b332d,emissive:0x5c100b,emissiveIntensity:.7});
    const ledGreen=new T.MeshStandardMaterial({color:0x426c50,emissive:0x08180e,emissiveIntensity:.4});
    const box=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
    box(new T.BoxGeometry(.72,1.12,.16),body,0,0,0);
    box(new T.BoxGeometry(.59,.98,.025),inner,0,0,.094);
    box(new T.BoxGeometry(.47,.12,.02),labelMat,0,.39,.114);
    const led=box(new T.SphereGeometry(.035,12,12),ledRed,-.19,.2,.125);led.name='powerLed';
    box(new T.BoxGeometry(.27,.43,.05),body,0,-.10,.14);
    box(new T.BoxGeometry(.18,.29,.018),inner,0,-.10,.171);
    const socket=box(new T.BoxGeometry(.10,.24,.028),ledGreen,0,-.10,.185);socket.name='fuseSocket';socket.visible=true;
    const switchHandle=box(new T.BoxGeometry(.09,.24,.07),body,.21,-.32,.16);switchHandle.rotation.z=-.35;switchHandle.name='powerSwitch';
    const fuse=addFuseModel(g,0,-.10,.23);fuse.name='insertedFuse';fuse.rotation.z=0;fuse.visible=false;
    const textCanvas=document.createElement('canvas');textCanvas.width=512;textCanvas.height=128;const ctx=textCanvas.getContext('2d');
    ctx.fillStyle='#c9c4ac';ctx.fillRect(0,0,512,128);ctx.fillStyle='#182126';ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.fillText('FUSE  /  220V',256,83);
    const tex=new T.CanvasTexture(textCanvas);const textMesh=box(new T.PlaneGeometry(.46,.11),new T.MeshBasicMaterial({map:tex}),0,.39,.127);textMesh.name='panelLabel';
    g.position.set(1.90,1.43,-4.15);g.rotation.y=-Math.PI/2;parent.add(g);return g;
  }
  const _interInit = Inter.init.bind(Inter);
  Inter.init = function() {
    _interInit();
    const fuseObj=this.list.find(o=>o.label==='Sigortayı al');
    if(fuseObj) {
      if(fuseObj.mesh?.parent) fuseObj.mesh.parent.remove(fuseObj.mesh);
      const fuseGroup=new T.Group();
      const tray=new T.Mesh(new T.BoxGeometry(.78,.08,.58),new T.MeshStandardMaterial({color:0x3b464a,metalness:.65,roughness:.45}));tray.position.y=-.08;fuseGroup.add(tray);
      const model=addFuseModel(fuseGroup,0,.18,0);model.rotation.y=Math.PI/2;
      fuseGroup.position.set(5.15,.72,-14.55);World.scene.add(fuseGroup);
      fuseObj.mesh=fuseGroup;fuseObj.pos=[5.15,.72,-14.55];fuseObj.done=false;
      fuseObj.label='Yedek sigortayı al';
      fuseObj.fn=()=>{
        if(fuseObj.done)return;
        if(!Tape.heard[1]){UI.toast('Önce güvenlik kasetini tamamen dinle.');return;}
        fuseObj.done=true;fuseGroup.visible=false;Story.hasFuse=true;Story.flags.fuseFound=1;Story.advance(4);Snd.pick();UI.toast('Yedek sigorta alındı. Elektrik panosuna tak.');
      };
    }
    const panelObj=this.list.find(o=>o.label==='Elektrik panosu');
    if (this.lamp) { this.lamp.position.set(1.82,2.12,-4.15); this.lamp.material.emissiveIntensity=.4; }
    if(panelObj) {
      if(panelObj.mesh?.parent) panelObj.mesh.parent.remove(panelObj.mesh);
      const panel=buildPanel(World.scene);panelObj.mesh=panel;panelObj.pos=[1.62,1.43,-4.15];panelObj.keep=true;panelObj.label='Sigortayı tak ve elektriği aç';panelObj.done=false;
      panelObj.fn=()=>{
        if(!Tape.heard[1]){UI.toast('Önce güvenlik kaydını tamamen dinle.');return;}
        if(!Story.hasFuse){UI.toast('Sigorta yuvası boş. Hasta odasındaki yedek sigortayı bul.');return;}
        if(Story.power){UI.toast('Elektrik zaten çalışıyor.');return;}
        const fuse=panel.getObjectByName('insertedFuse');if(fuse)fuse.visible=true;
        const socket=panel.getObjectByName('fuseSocket');if(socket)socket.material.color.set(0x58a16b);
        const led=panel.getObjectByName('powerLed');if(led){led.material.color.set(0x4cba70);led.material.emissive.set(0x1d7a38)}
        const sw=panel.getObjectByName('powerSwitch');if(sw)sw.rotation.z=.35;
        Story.flags.fuseInstalled=1;Story.hasFuse=false;Story.power=true;Story.advance(5);
        World.dExit.locked=false;Snd.tone(80,1.5,'sawtooth',.16,400);Snd.pick();UI.toast('Sigorta yerine oturdu. Koridor ışıkları yeniden yandı.',4500);
      };
    }
  };

  // Stronger interaction stability: use the physical fuse/panel positions and prevent false prompts.
  const _interUpdate = Inter.update.bind(Inter);
  Inter.update = function() {
    _interUpdate();
    if (this.cur && this.cur.label==='Yedek sigortayı al' && this.cur.done) this.cur=null;
  };

  // More restrained post-processing: preserve darkness, pools of warm light and black corners.
  const style=document.createElement('style');
  style.id='lastward-v4-style';
  style.textContent=`
    canvas#c{filter:brightness(.97) contrast(1.10) saturate(.91)!important}
    #fx{opacity:.76!important;background:radial-gradient(ellipse at 50% 45%,rgba(1,5,9,0) 15%,rgba(1,5,9,.20) 52%,rgba(0,0,0,.82) 100%),linear-gradient(90deg,rgba(14,35,51,.20),transparent 35%,transparent 65%,rgba(50,8,7,.14))!important}
    .tape-source{margin:0 0 12px;color:#9db0b4;font:10px 'Courier New',monospace;letter-spacing:.13em;text-align:center;}
    .tape-clean{color:#65777c!important}
    .tape-shell{border-color:#4e5b60!important;background:linear-gradient(145deg,#151f23,#070b0e)!important}
    #prompt{color:#d6d7ce!important}
  `;
  document.head.appendChild(style);
})();
