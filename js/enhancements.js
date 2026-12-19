/* THE LAST WARD — Cinematic Director Upgrade
   Procedural hospital set dressing, playable Turkish cassette recordings,
   investigative creature AI, inventory, and a new story finale. */

const Tape = {
  entries: [
    null,
    {title:'KASET 01 — GECE VARDİYASI',speaker:'Hemşire Sevgi',text:'Burası St. Mary Hastanesi. Ben hemşire Sevgi. Üç gecedir üçüncü kattaki hastalar aynı kişiyi tarif ediyor. Uzun boylu, yüzü karanlıkta. Ama kamera kayıtlarında koridor bomboş. Bu kaydı silinmeden önce birinin duymasını istiyorum.'},
    {title:'KASET 02 — KAYIP DOSYALAR',speaker:'Dedektif Mert',text:'Dosyalar değiştirildi. Hastalar taburcu gösterilmiş ama hiçbirinin çıkış kaydı yok. Aynı imza her belgede: Doktor Arda. Bu bir kaza değil. Birileri hastanenin içinde izleri sistemli olarak siliyor.'},
    {title:'KASET 03 — DENEK SIFIR',speaker:'Dr. Arda',text:'Denek sıfırın adı Halil Arda. Serum kasları güçlendiriyor, hafızayı parçalıyor. Fakat beklenmedik bir şey oldu. Halil, Elif’in sesini duyduğunda sakinleşiyor. Onu bir canavar olarak görmemeliydim. Onu ben bu hale getirdim.'},
    {title:'KASET 04 — BENİ BUL',speaker:'Elif Kaya',text:'Mert, eğer bu kaydı dinliyorsan bodrum laboratuvarındayım. Halil beni tanıyor. Bazen gözlerindeki korkuyu görebiliyorum. Lütfen onu öldürme. Serumun ana vanası kapatılırsa bedenindeki değişim durabilir. Ama jeneratörü aşırı yüklemek zorundayız.'},
    {title:'KASET 05 — İTİRAF',speaker:'Dr. Arda',text:'Bütün kayıtları sakladım. Hastaneyi boşaltmadım çünkü deneyleri durdurmak istemedim. Elif gerçeği öğrendi. Halil’i korumaya çalıştı. Ben ikisini de kaybettim. Ana jeneratör patlatılırsa laboratuvarla birlikte bütün deneyler bitecek. Çıkış asansörü eksi iki kata iniyor. Yukarı çıkmayın. Üst katlar çökecek.'},
    {title:'KASET 06 — SON KOĞUŞ',speaker:'Elif Kaya',text:'Mert, buradayım. Halil’in yanında. Eğer jeneratörü çalıştırdıysan geri dönüş yok. Onu durdurmanın tek yolu çekirdeği patlatmak. Asansörün aşağı inmesi gerekiyor; yukarıdaki merdivenler çökecek. Kapılar kapanınca sakın açmaya çalışma. Bu hastaneden birlikte çıkacağız. Söz veriyorum.'}
  ],
  current:null,
  addCassette(x,z,n){
    const g=new THREE.Group();
    const shell=new THREE.Mesh(new THREE.BoxGeometry(.78,.13,.52),new THREE.MeshStandardMaterial({color:0x17191b,roughness:.52,metalness:.18}));shell.castShadow=true;g.add(shell);
    const label=new THREE.Mesh(new THREE.BoxGeometry(.52,.012,.19),new THREE.MeshStandardMaterial({color:0xd2c6a3,roughness:.9}));label.position.set(0,.073,-.08);g.add(label);
    for(const px of [-.18,.18]){const reel=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.025,20),new THREE.MeshStandardMaterial({color:0x9b9da0,metalness:.75,roughness:.28}));reel.position.set(px,.085,.09);g.add(reel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.028,12),new THREE.MeshStandardMaterial({color:0x222528,metalness:.7}));hub.position.copy(reel.position);g.add(hub)}
    const tape=new THREE.Mesh(new THREE.BoxGeometry(.24,.018,.018),new THREE.MeshStandardMaterial({color:0x654f3b,metalness:.45}));tape.position.set(0,.085,.19);g.add(tape);
    g.position.set(x,.93,z);g.rotation.y=.14;World.scene.add(g);
    const item=Inter.add(g,[x,.93,z],`Kaset ${String(n).padStart(2,'0')} — dinle`,()=>{Tape.collected=Tape.collected||{};if(!Tape.collected[n]){Bag.add('kaset','Kaset',1);Tape.collected[n]=true}Tape.play(n)});item.keep=true;return item;
  },
  play(n){
    const entry=this.entries[n];if(!entry)return;
    if(this.current){this.current.pause();this.current=null}
    const old=document.getElementById('tapeScreen');if(old)old.remove();
    Game.modal=true;if(document.exitPointerLock)document.exitPointerLock();
    const panel=document.createElement('div');panel.id='tapeScreen';
    panel.innerHTML=`<div class="tape-shell"><div class="tape-head"><span class="tape-dot"></span><div><small>ST. MARY / SES ARŞİVİ</small><h2>${entry.title}</h2><p>${entry.speaker}</p></div></div><div class="tape-body">${entry.text}</div><div class="tape-controls"><span id="tapeTime">00:00</span><div class="tape-track"><i id="tapeProgress"></i></div><span id="tapeDur">--:--</span></div><div class="tape-buttons"><button id="tapePlay">DURAKLAT</button><button id="tapeClose">KAYDI KAPAT</button></div><small class="tape-clean">Temiz dijital arşiv aktarımı · Kayıt anlaşılır şekilde korunmuştur.</small></div>`;
    document.body.appendChild(panel);
    const audio=new Audio(`assets/audio/tape_${String(n).padStart(2,'0')}.mp3`);audio.preload='auto';audio.volume=Snd.vol;this.current=audio;
    const playBtn=panel.querySelector('#tapePlay'),time=panel.querySelector('#tapeTime'),dur=panel.querySelector('#tapeDur'),prog=panel.querySelector('#tapeProgress');
    const fmt=v=>{if(!Number.isFinite(v))return'00:00';return String(Math.floor(v/60)).padStart(2,'0')+':'+String(Math.floor(v%60)).padStart(2,'0')};
    audio.addEventListener('loadedmetadata',()=>dur.textContent=fmt(audio.duration));
    audio.addEventListener('timeupdate',()=>{time.textContent=fmt(audio.currentTime);prog.style.width=(audio.duration?audio.currentTime/audio.duration*100:0)+'%'});
    audio.addEventListener('ended',()=>{playBtn.textContent='TEKRAR OYNAT'});
    audio.addEventListener('error',()=>{playBtn.textContent='SES DOSYASI AÇILAMADI';panel.querySelector('.tape-clean').textContent='Metin kaydı korunuyor. Tarayıcı ses dosyasını açamadı.'});
    const start=()=>audio.play().then(()=>playBtn.textContent='DURAKLAT').catch(()=>{playBtn.textContent='TEKRAR DENE'});
    playBtn.onclick=()=>{if(audio.paused){if(audio.ended)audio.currentTime=0;start()}else{audio.pause();playBtn.textContent='DEVAM ET'}};
    panel.querySelector('#tapeClose').onclick=()=>{audio.pause();audio.currentTime=0;this.current=null;panel.remove();Game.modal=false;Game.lock()};
    start();
  }
};

const Bag = {
  counts:{},labels:{},el:null,
  init(){const hud=document.getElementById('hud');this.el=document.createElement('div');this.el.id='inventory';this.el.innerHTML='<span class="bag-title">KANIT ÇANTASI</span><div id="bagItems">Henüz eşya yok</div><button id="useSerum" class="bag-use">SERUM KULLAN</button><button id="useMedkit" class="bag-use">İLK YARDIM KULLAN</button>';hud.appendChild(this.el);this.el.querySelector('#useSerum').onclick=()=>this.useSerum();this.el.querySelector('#useMedkit').onclick=()=>this.useMedkit();this.render()},
  add(id,label,n=1){this.counts[id]=(this.counts[id]||0)+n;this.labels[id]=label;this.render()},
  render(){if(!this.el)return;const target=this.el.querySelector('#bagItems');const rows=Object.keys(this.counts).filter(k=>this.counts[k]>0);target.textContent=rows.length?rows.map(k=>`${this.labels[k]} ×${this.counts[k]}`).join('  /  '):'Henüz eşya yok';this.el.querySelector('#useSerum').style.display=(this.counts.serum||0)>0?'inline-block':'none';this.el.querySelector('#useMedkit').style.display=(this.counts.medkit||0)>0?'inline-block':'none'},
  useMedkit(){if(!(this.counts.medkit>0)){UI.toast('İlk yardım kiti yok.');return}this.counts.medkit--;Player.bat=Math.min(100,Player.bat+38);UI.bat(Player.bat);Snd.pick();UI.toast('İlk yardım kullanıldı: fener pili +38%.');this.render()},
  useSerum(){if(!(this.counts.serum>0)){UI.toast('Kullanılabilir serum yok.');return}this.counts.serum--;Monster.stunUntil=performance.now()/1000+8;Monster.g.visible=false;Snd.noise(.8,520,.18);Snd.tone(210,.5,'sine',.08,80);UI.toast('Yaratık 8 saniyeliğine etkisiz.');this.render()}
};

const RoomDecor = {
  mats:{},
  mat(name,color,rough=.72,metal=.08,em=0){if(!this.mats[name])this.mats[name]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive:em,emissiveIntensity:em?0.6:0});return this.mats[name]},
  box(scene,x,y,z,w,h,d,mat,rot=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=rot;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m},
  cyl(scene,x,y,z,r1,r2,h,mat,rot=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),mat);m.position.set(x,y,z);m.rotation.z=rot;m.castShadow=true;scene.add(m);return m},
  bed(scene,x,z){const metal=this.mat('steel',0x56636a,.35,.78),linen=this.mat('linen',0xc2c7c5,.94),dark=this.mat('rubber',0x242a2d,.88),pillow=this.mat('pillow',0xd8d9d3,.9);
    this.box(scene,x,.27,z,2.8,.16,4.5,metal);this.box(scene,x,.53,z,2.62,.32,4.3,linen);this.box(scene,x,.72,z-1.65,1.55,.18,.68,pillow);
    for(const dx of [-1.2,1.2]){this.box(scene,x+dx,.67,z, .07,.5,4.28,metal);this.box(scene,x+dx,.72,z-1.95,.09,.7,.09,metal);this.box(scene,x+dx,.72,z+1.95,.09,.7,.09,metal);for(const dz of [-1.85,1.85])this.cyl(scene,x+dx,.13,z+dz,.075,.075,.25,dark)}
    this.box(scene,x,.96,z-2.18,2.9,.12,.12,metal);this.box(scene,x,1.05,z+2.18,2.9,.12,.12,metal);
  },
  monitor(scene,x,z){const steel=this.mat('monitorSteel',0x39464c,.42,.72),screen=this.mat('screen',0x07151a,.32,.25,0x0d6570),glow=this.mat('screenGlow',0x122d32,.35,.2,0x1b707a);
    this.box(scene,x,.78,z,1.5,.13,.72,steel);this.cyl(scene,x,1.12,z,.055,.07,.62,steel);this.box(scene,x,1.62,z-.12,.95,.88,.12,steel);this.box(scene,x,1.64,z-.045,.78,.65,.018,screen);this.box(scene,x-.24,1.72,z-.03,.18,.025,.01,glow);
  },
  shelf(scene,x,z){const steel=this.mat('shelfSteel',0x5d6566,.48,.65),bottle=this.mat('bottle',0x768f89,.4,.28,0x142a26);this.box(scene,x,.95,z,.36,1.9,2.4,steel);for(let y of [.35,.85,1.35,1.8]){this.box(scene,x+.23,y,z,.12,.07,2.25,steel);for(let i=0;i<4;i++)this.cyl(scene,x+.34,y+.13,z-.8+i*.52,.09,.09,.25,bottle)}
  },
  trolley(scene,x,z){const steel=this.mat('trolley',0x68767a,.38,.75),white=this.mat('tray',0xc5c9c5,.7,.12),rubber=this.mat('wheel',0x15191b,.9);this.box(scene,x,.63,z,1.5,.11,2.1,white);for(let dx of [-.62,.62])for(let dz of [-.88,.88]){this.cyl(scene,x+dx,.15,z+dz,.12,.12,.15,rubber);this.cyl(scene,x+dx,.45,z+dz,.035,.035,.65,steel)}this.box(scene,x,.94,z,1.45,.08,2.05,steel);
  },
  sign(scene,x,z,text){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#172329';g.fillRect(0,0,512,128);g.strokeStyle='#9aa9aa';g.lineWidth=6;g.strokeRect(4,4,504,120);g.fillStyle='#d6dcda';g.font='bold 38px Arial';g.textAlign='center';g.fillText(text.toUpperCase(),256,80);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(3.5,.88),new THREE.MeshStandardMaterial({map:tex,emissive:0x26363b,emissiveIntensity:.32,roughness:.6}));m.position.set(x,2.3,z);scene.add(m);
  },
  window(scene,x,z){const frame=this.mat('windowFrame',0x303a41,.42,.72),glass=new THREE.MeshStandardMaterial({color:0x66808f,metalness:.65,roughness:.16,emissive:0x0b1b24,emissiveIntensity:.7,transparent:true,opacity:.62});this.box(scene,x,1.85,z,.2,2.05,3.5,frame);const p=new THREE.Mesh(new THREE.PlaneGeometry(.035,1.78,1),glass);p.position.set(x+.11,1.85,z);p.rotation.y=Math.PI/2;scene.add(p);for(let dz of [-.85,0,.85])this.box(scene,x+.15,1.85,z+dz,.06,1.85,.055,frame);this.box(scene,x+.15,1.85,z,.06,.055,3.3,frame);
  },
  room(scene,x,z,kind,lightColor){
    const trim=this.mat('trim',0x526068,.56,.48),tile=this.mat('floorTile',0x363f43,.86,.12),warm=this.mat('rust',0x4d3430,.86,.08),fixture=this.mat('fixture',0xb8c6c8,.28,.42,0x9dbec8);
    // Architectural trim, ceiling fixture and floor drain turn the empty box into a hospital room.
    this.box(scene,x,3.0,z,3.15,.075,.72,fixture);this.box(scene,x,2.84,z,2.9,.025,.52,trim);
    this.box(scene,x-6.78,.18,z,.14,.22,9.75,trim);this.box(scene,x+6.78,.18,z,.14,.22,9.75,trim);
    this.cyl(scene,x+4.8,.022,z-4.8,.25,.25,.018,tile);
    const red=new THREE.PointLight(lightColor||0x9bb7ca,.12,7);red.position.set(x+5.4,2.3,z-5.2);scene.add(red);
    if(kind==='ward'||kind==='child'||kind==='cell'){this.bed(scene,x-3.1,z+2.45);this.bed(scene,x+3.05,z-2.35);this.monitor(scene,x+5.25,z-4.8);this.box(scene,x-5.7,.75,z-4.2,.55,1.5,.65,trim);this.sign(scene,x,z-6.55,kind==='child'?'Çocuk Servisi':'Hasta Odası')}
    else if(kind==='nurse'||kind==='doc'||kind==='rec'){this.box(scene,x-3.9,.72,z+3.6,3.2,.16,1.15,trim);this.box(scene,x-3.9,1.1,z+3.05,3.2,.65,.08,warm);this.monitor(scene,x-3.9,z+3.1);this.shelf(scene,x+5.3,z-3.5);this.trolley(scene,x+2.5,z+.8);this.sign(scene,x,z-6.55,kind==='nurse'?'Hemşire İstasyonu':'Personel / Arşiv')}
    else if(kind==='op'||kind==='icu'||kind==='xray'){this.bed(scene,x,z);this.trolley(scene,x-4.3,z+2.6);this.monitor(scene,x+4.5,z-3.7);this.cyl(scene,x+5.2,1.3,z+3.3,.36,.36,2.2,trim);this.sign(scene,x,z-6.55,kind==='op'?'Ameliyathane':'Yoğun Bakım')}
    else if(kind==='store'||kind==='pharm'){this.shelf(scene,x-4.7,z-3.6);this.shelf(scene,x+4.8,z-3.6);this.shelf(scene,x-4.7,z+3.7);this.box(scene,x,.55,z,2.1,1.1,1.6,warm);this.sign(scene,x,z-6.55,kind==='pharm'?'Eczane':'Malzeme Deposu')}
    else if(kind==='morgue'){for(let i=0;i<3;i++){const zz=z-3+i*3;this.box(scene,x-4.5,.95,zz,2.9,.22,1.7,trim);this.box(scene,x-4.5,1.75,zz,2.75,1.2,1.55,metalDummy);this.box(scene,x-4.5,1.75,zz-.81,2.55,.22,.04,fixture)}this.sign(scene,x,z-6.55,'Morg')}
    else if(kind==='lab'||kind==='gen'){this.shelf(scene,x-5,z-3);for(let i=0;i<3;i++){this.cyl(scene,x+3.5,1.05,z-3+i*2,.42,.42,1.9,this.mat('tank',0x668c91,.22,.42,0x164e59));this.cyl(scene,x+3.5,2.05,z-3+i*2,.45,.45,.08,trim)}this.monitor(scene,x-1,z+3.6);this.sign(scene,x,z-6.55,kind==='lab'?'Deney Laboratuvarı':'Jeneratör')}
    else if(kind==='arch'||kind==='vault'||kind==='tunnel'){this.shelf(scene,x-4.9,z-3.3);this.shelf(scene,x+4.9,z-3.3);this.trolley(scene,x,z+3.5);this.sign(scene,x,z-6.55,kind==='vault'?'Güvenlik Kasası':'Arşiv / Tünel')}
    else {this.trolley(scene,x+4.8,z+3.8);this.box(scene,x-5,.65,z-3.8,1,.95,.8,trim)}
    // A scratched wall window with cold reflected light adds depth at the side of the corridor.
    if(kind==='hall'||kind==='ward'||kind==='child')this.window(scene,x-6.6,z-1.3);
    // Small emergency lamps blink independently from the main room light.
    const redMesh=this.box(scene,x+6.72,2.25,z+5.1,.12,.2,.42,this.mat('emergency',0x9f251e,.4,.15,0xd51f16));
    redMesh.rotation.z=.06;
  },
  buildBase(scene){const metal=this.mat('baseMetal',0x58636b,.5,.55),white=this.mat('baseWhite',0xc3c4bb,.86,.08);this.box(scene,-8,.2,1.5,.16,.36,24,metal);this.box(scene,8,.2,-3,.16,.36,28,metal);for(let z=10;z>-18;z-=4){this.box(scene,0,2.92,z,3.8,.07,.75,white);const l=new THREE.PointLight(0xadc9dc,.16,11);l.position.set(0,2.65,z);scene.add(l)}this.sign(scene,0,11.7,'St. Mary / Acil Servis');this.trolley(scene,6,1);this.shelf(scene,-7,-4)}
};
const metalDummy = new THREE.MeshStandardMaterial({color:0x5d666a,metalness:.75,roughness:.4});

// Replace the coarse noise texture with a higher-resolution layered hospital surface.
const _oldTex=World.tex;
World.tex=function(c1,c2,lines){const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const g=canvas.getContext('2d');const grad=g.createLinearGradient(0,0,512,512);grad.addColorStop(0,c1);grad.addColorStop(1,c2);g.fillStyle=grad;g.fillRect(0,0,512,512);
  for(let i=0;i<14500;i++){const a=Math.random()*.18;g.fillStyle=Math.random()<.5?`rgba(210,220,218,${a*.45})`:`rgba(0,0,0,${a})`;const s=Math.random()*3+0.4;g.fillRect(Math.random()*512,Math.random()*512,s,s)}
  if(lines){g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(let i=0;i<=512;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.moveTo(0,i);g.lineTo(512,i);g.stroke()}g.strokeStyle='rgba(180,190,190,.05)';for(let i=0;i<22;i++){const x=Math.random()*512,y=Math.random()*512;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*90-45,y+Math.random()*6-3);g.stroke()}}
  const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const _oldBuild=World.build;
World.build=function(scene){_oldBuild.call(this,scene);RoomDecor.buildBase(scene)};

// Add room-specific furniture and atmospheric set dressing to every later chapter.
const _chapterLoad=Chapters.load;
Chapters.load=function(n){_chapterLoad.call(this,n);const C=CH[n],cols=C.g[0].length,rows=C.g.length,X=c=>(c-(cols-1)/2)*14,Z=r=>-r*14;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const ch=C.g[r][c];if(ch==='.')continue;const def=C.cells[ch]||{k:'hall'};RoomDecor.room(World.scene,X(c),Z(r),def.k,def.lc||C.th.lc)}
  const sr=C.st[0],sc=C.st[1],sx=X(sc),sz=Z(sr);Tape.addCassette(sx+2.5,sz+2.5,n);
  // Utility pickups and physical evidence are spread across each chapter, not hidden in the menu.
  const candidate=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const ch=C.g[r][c];if(ch!=='.'&&!(r===sr&&c===sc))candidate.push({r,c,ch,def:C.cells[ch]||{k:'hall'}})}
  const useful=candidate.filter(q=>['ward','nurse','store','pharm','doc','lab','rec','arch','cell'].includes(q.def.k));
  const addPickup=(q,kind,label)=>{if(!q)return;const x=X(q.c)-4.2,z=Z(q.r)+3.8;const group=new THREE.Group();const mat=kind==='serum'?new THREE.MeshStandardMaterial({color:0xa9ddd0,metalness:.22,roughness:.22,transparent:true,opacity:.9,emissive:0x1e6555,emissiveIntensity:.7}):new THREE.MeshStandardMaterial({color:kind==='medkit'?0xd8d9d4:0xc7a45c,metalness:.15,roughness:.62,emissive:kind==='evidence'?0x4b3010:0x121212,emissiveIntensity:.35});
    const body=new THREE.Mesh(new THREE.BoxGeometry(kind==='evidence'?.48:.32,kind==='medkit'?.25:.42,kind==='evidence'?.34:.23),mat);body.castShadow=true;group.add(body);if(kind==='medkit'){const cross=new THREE.Mesh(new THREE.BoxGeometry(.06,.27,.025),new THREE.MeshBasicMaterial({color:0x9d2825}));cross.position.y=.14;group.add(cross)}if(kind==='serum'){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.09,12),new THREE.MeshStandardMaterial({color:0x41484a,metalness:.7}));cap.position.y=.24;group.add(cap)}group.position.set(x,.72,z);World.scene.add(group);const io=Inter.add(group,[x,.72,z],label,()=>{io.done=true;group.visible=false;Snd.pick();if(kind==='serum')Bag.add('serum','Serum');else if(kind==='medkit'){Bag.add('medkit','İlk yardım');Player.bat=Math.min(100,Player.bat+18);UI.toast('İlk yardım kiti: +18 pil')}else{Bag.add('evidence','Kanıt zarfı');Story.seen++;UI.toast('Yeni fiziksel kanıt bulundu.')} });};
  addPickup(useful[0],'evidence','Delil zarfını al');addPickup(useful[1],'medkit','İlk yardım kitini al');addPickup(useful[2],'serum','Serum şişesini al');
  // A separate emergency battery is always placed near the entrance and remains collectible.
  Bag.render();
};

// Rewrite the first chapter's evidence and make its old recorder play a clean voice archive.
Story.objs=['Resepsiyonda Elif Kaya\'nın kayıp dosyasını bul.','Güvenlik odasına erişim kartıyla gir.','Güvenlik kasetini dinle.','Hasta odasındaki yedek sigortayı bul.','Elektrik panosunu yeniden çalıştır.','Servis kapısından alt kata in.'];
Story.notes.lobby=['Kayıp Şahıs Dosyası — Elif Kaya','Dedektif Mert\'in notu: Elif Kaya, St. Mary Hastanesi\'nde çalışan bir doktordu. Yetmiş iki saattir kayıp. Hastane yönetimi binanın boşaltıldığını söylüyor; ancak gece vardiyasında hâlâ elektrik tüketimi var. Güvenlik odasına girip son kamera kaydını bulmalıyım.'];
Story.notes.sec=['Güvenlik Günlüğü — 02:17','Kamera 03, koridorun sonunda uzun boylu bir siluet gösteriyor. Görüntüde yüz seçilemiyor. Kapı sensörleri aynı anda içeriden açılmış. Bu bir kayıt hatası değil: hareket sensörleri, koridor boşken bile birinin nefes aldığını kaydetmiş.'];
const _interInit=Inter.init;
Inter.init=function(){_interInit.call(this);const rec=this.list.find(o=>o.label==='Kaseti izle');if(rec){rec.done=true;rec.keep=false;World.scene.remove(rec.mesh)}Bag.init();Tape.addCassette(-4.9,-8.7,1);
  const addFirst=(x,y,z,label,kind)=>{const m=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.42,.22,.34),new THREE.MeshStandardMaterial({color:kind==='evidence'?0xb99a5e:0xe0e2dc,roughness:.65}));m.add(body);m.position.set(x,y,z);World.scene.add(m);const o=Inter.add(m,[x,y,z],label,()=>{o.done=true;m.visible=false;Snd.pick();if(kind==='evidence'){Bag.add('evidence','Kanıt zarfı');Story.seen++}else{Bag.add(kind,kind==='serum'?'Serum':'İlk yardım');if(kind==='serum'){}else Player.bat=Math.min(100,Player.bat+16)}})};
  addFirst(2,.8,-3.4,'Elif\'in hasta bilekliğini al','evidence');addFirst(-6,.8,-5.5,'İlk yardım kitini al','medkit');};

// Make the monster look like a damaged but recognisably human hospital patient.
const _playerUpdate=Player.update;
Player.update=function(dt){_playerUpdate.call(this,dt);this.tRun=!!((this.keys.ShiftLeft||TouchCtl.run)&&!this.crouch)};

const _monsterInit=Monster.init;
Monster.init=function(scene){_monsterInit.call(this,scene);const gown=new THREE.MeshStandardMaterial({color:0x27383a,roughness:.94,metalness:.02});const pale=new THREE.MeshStandardMaterial({color:0xa39c91,roughness:.7});const dark=new THREE.MeshStandardMaterial({color:0x111719,roughness:.88});
  const chest=new THREE.Mesh(new THREE.CylinderGeometry(.27,.38,1.22,12,1,true),gown);chest.position.set(0,1.12,-.015);this.g.add(chest);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,.25,10),pale);neck.position.set(0,1.78,.08);this.g.add(neck);
  const jaw=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.2),pale);jaw.position.set(0,1.64,.23);this.g.add(jaw);
  for(const side of [-1,1]){const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),gown);shoulder.position.set(side*.31,1.52,0);this.g.add(shoulder);for(let f=0;f<3;f++){const finger=new THREE.Mesh(new THREE.CylinderGeometry(.018,.012,.22,6),pale);finger.position.set(side*(.39+f*.035),.2,-.11+f*.08);finger.rotation.z=side*.12;this.g.add(finger)}
    const tendon=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,.68,8),pale);tendon.position.set(side*.37,1.04,.02);tendon.rotation.z=side*.08;this.g.add(tendon)}
  const tag=new THREE.Mesh(new THREE.BoxGeometry(.18,.09,.018),new THREE.MeshStandardMaterial({color:0xc5c4b9}));tag.position.set(.16,1.3,.31);this.g.add(tag);
  this.g.scale.set(1.08,1.04,1.08);this.stunUntil=0;this.memory={x:0,z:-18,vx:0,vz:0,age:99,search:0};
};

// Navigation and perception are upgraded to reason about sight, sound, routes and hiding.
Monster.pathTo=function(start,end){const prev=new Map([[start,-1]]),queue=[start];for(let qi=0;qi<queue.length;qi++){const v=queue[qi];if(v===end)break;for(const u of (this.A[v]||[])){if(!prev.has(u)){prev.set(u,v);queue.push(u)}}}if(!prev.has(end))return[];const path=[];for(let v=end;v!==-1;v=prev.get(v))path.unshift(v);return path};
Monster.nearestNode=function(x,z){let best=0,bd=Infinity;this.N.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;best=i}});return best};
Monster.travel=function(tx,tz,speed,dt){const d=Math.hypot(tx-this.pos.x,tz-this.pos.z);if(d<.08)return;const from=this.nearestNode(this.pos.x,this.pos.z),to=this.nearestNode(tx,tz);let waypoint=[tx,tz];if(from!==to){const path=this.pathTo(from,to);if(path.length>1){const p=this.N[path[1]];waypoint=[p[0],p[1]]}}
  const wd=Math.hypot(waypoint[0]-this.pos.x,waypoint[1]-this.pos.z);if(wd<.9&&waypoint[0]===tx&&waypoint[1]===tz)return;const vx=waypoint[0]-this.pos.x,vz=waypoint[1]-this.pos.z,l=Math.hypot(vx,vz)||1;this.pos.x+=vx/l*speed*dt;this.pos.z+=vz/l*speed*dt;World.resolve(this.pos,.42,true);
  const targetYaw=Math.atan2(vx,vz),delta=((targetYaw-this.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;this.yaw+=delta*Math.min(1,dt*5.5);
};
Monster.canSeePlayer=function(){const dx=Player.pos.x-this.pos.x,dz=Player.pos.z-this.pos.z,d=Math.hypot(dx,dz),range=Player.fl?20:15; if(d<.001||d>range)return false;const f=(Math.sin(this.yaw)*dx+Math.cos(this.yaw)*dz)/d;const threshold=Player.crouch?.58:.12;if(f<threshold)return d<2.3&&World.los(this.pos.x,this.pos.z,Player.pos.x,Player.pos.z);return World.los(this.pos.x,this.pos.z,Player.pos.x,Player.pos.z)};
Monster.update=function(dt){if(!this.enabled||!this.g)return;const now=performance.now()/1000,P=Player.pos,dx=P.x-this.pos.x,dz=P.z-this.pos.z,dist=Math.hypot(dx,dz);if(Cheat.freeze||now<(this.stunUntil||0)){this.g.visible=false;Snd.dread(0);return}this.g.visible=true;
  const m=this.memory||(this.memory={x:this.pos.x,z:this.pos.z,vx:0,vz:0,age:99,search:0});const visible=this.canSeePlayer();
  if(visible){const vx=(P.x-m.x)/Math.max(dt,.001),vz=(P.z-m.z)/Math.max(dt,.001);m.vx=m.vx*.4+vx*.6;m.vz=m.vz*.4+vz*.6;m.x=P.x;m.z=P.z;m.age=0;m.search=0;this.last=[P.x,P.z];if(this.state!=='chase')Snd.growl(Math.max(.25,1-dist/24));this.state='chase';this.lost=0;}
  else {m.age+=dt;if(Player.noise>(Player.crouch?2.2:5)&&dist<Math.max(9,Player.noise*1.45)){if(this.state!=='chase')this.state='investigate';const lead=Player.tRun?3.2:1.5;this.last=[P.x+Math.sin(Player.yaw)*lead,P.z-Math.cos(Player.yaw)*lead];m.x=this.last[0];m.z=this.last[1];m.age=0;}}
  let speed=0;
  if(this.state==='chase'){
    // Predict the route the detective is taking, then cut across the next connected room.
    const lead=Math.min(2.2,dist/3.5),tx=P.x+Math.max(-2.6,Math.min(2.6,m.vx*.28))*lead,tz=P.z+Math.max(-2.6,Math.min(2.6,m.vz*.28))*lead;
    speed=visible?4.65:3.65;this.travel(tx,tz,speed,dt);
    if(!visible){this.lost+=dt;if(this.lost>1.8){this.state='investigate';this.last=[m.x,m.z];this.timer=0;m.search=0}}
    if(dist<.93&&World.los(this.pos.x,this.pos.z,P.x,P.z))Game.caught();
  }else if(this.state==='investigate'){
    const target=this.last||[m.x,m.z],d=Math.hypot(target[0]-this.pos.x,target[1]-this.pos.z);
    if(d>1.0){speed=3.05;this.travel(target[0],target[1],speed,dt)}
    else {this.timer=(this.timer||0)+dt;m.search+=dt;this.yaw+=Math.sin(this.timer*1.6)*dt*1.1;
      // Search the room methodically: inspect the last known point, then branch into nearby rooms.
      const node=this.nearestNode(this.pos.x,this.pos.z),neighbors=this.A[node]||[];if(this.timer>1.5&&neighbors.length){const idx=Math.floor((this.timer-1.5)/2.0)%neighbors.length,p=this.N[neighbors[idx]];if(this.timer%2<1.2){this.travel(p[0],p[1],1.75,dt)}}
      if(this.timer>9){this.state='patrol';this.pn=node;this.wait=0;this.timer=0}
    }
  }else{
    const node=this.N[this.pn]||this.N[0],d=Math.hypot(node[0]-this.pos.x,node[1]-this.pos.z);
    if(d>.9){speed=1.95;this.travel(node[0],node[1],speed,dt)}else{this.wait=(this.wait||0)+dt;if(this.wait>2.8){this.wait=0;const opts=this.A[this.pn]||[];if(opts.length){let best=opts[0],score=Infinity;for(const v of opts){const visits=(this.visits&&this.visits[v])||0,dd=Math.hypot(this.N[v][0]-P.x,this.N[v][1]-P.z);const s=visits*4+Math.abs(dd-7);if(s<score){score=s;best=v}}this.visits=this.visits||{};this.visits[best]=(this.visits[best]||0)+1;this.pn=best}}this.yaw+=Math.sin(this.wait*1.4)*dt*.55}
  }
  // The creature opens ordinary doors, but will not magically pass locked doors.
  for(const d of World.doors){if(!d.open&&!d.locked&&!d.type&&Math.hypot(d.x-this.pos.x,d.z-this.pos.z)<1.8)World.openDoor(d)}
  this.anim=(this.anim||0)+dt*Math.max(1,speed)*3.1;const sw=Math.sin(this.anim)*(speed>0?.72:0);if(this.lL)this.lL.rotation.x=sw;if(this.lR)this.lR.rotation.x=-sw;if(this.aL)this.aL.rotation.x=-sw*.62-.16;if(this.aR)this.aR.rotation.x=sw*.62-.16;this.g.rotation.y=this.yaw;
  if(speed>0&&Math.sin(this.anim)*Math.sin(this.stepPh||0)<0)Snd.step(Math.max(.1,1-dist/26)*1.25);this.stepPh=this.anim;Snd.dread(this.state==='chase'?1:this.state==='investigate'?.72:Math.max(0,1-dist/24)*.5);
};
const _monsterReset=Monster.reset;
Monster.reset=function(){_monsterReset.call(this);this.stunUntil=0;this.visits={};this.timer=0;this.wait=0;this.memory={x:this.pos.x,z:this.pos.z,vx:0,vz:0,age:99,search:0};};

// Add film-grade treatment, subtle letterboxing, dust, camera impact and title cards.
const CinematicUI={
  init(){if(document.getElementById('cinemaBars'))return;const bars=document.createElement('div');bars.id='cinemaBars';bars.innerHTML='<div class="bar top"></div><div class="bar bottom"></div><div id="cineCaption"></div><div id="cineFade"></div>';document.body.appendChild(bars)},
  caption(t){this.init();const e=document.getElementById('cineCaption');e.textContent=t;e.classList.add('show')},
  clear(){const e=document.getElementById('cineCaption');if(e)e.classList.remove('show')},
  fade(v){this.init();document.getElementById('cineFade').style.opacity=v}
};

// Replace the old short scare with a paced intro and a new multi-stage ending.
Cut.mode='';Cut.finaleData=null;
Cut.intro=function(){if(this.active)return;CinematicUI.init();this.active=true;this.mode='intro';this.t=0;UI.hide('hud');document.body.classList.add('cinematic');if(document.exitPointerLock)document.exitPointerLock();this.startPos=Game.camera.position.clone();this.startYaw=Player.yaw;CinematicUI.fade(1);CinematicUI.caption('ST. MARY HASTANESİ  /  02:17');setTimeout(()=>CinematicUI.fade(0),80)};
Cut.finale=function(){if(this.active)return;this.active=true;this.mode='finale';this.t=0;UI.hide('hud');document.body.classList.add('cinematic');if(document.exitPointerLock)document.exitPointerLock();Game.modal=false;CinematicUI.init();CinematicUI.fade(0);Bag.render();
  const scene=Game.scene,p=Player.pos.clone();this.finaleData={origin:p.clone(),debris:[],sparks:[],shake:0,elif:null,lift:null,doors:[],lights:[]};
  // Bring the monster to the last ward so its defeat is visible in the final sequence.
  Monster.enabled=true;Monster.pos.set(p.x+1.8,0,p.z-4.5);Monster.yaw=0;Monster.g.visible=true;
  const figure=new THREE.Group(),skin=new THREE.MeshStandardMaterial({color:0xc7a995,roughness:.82}),coat=new THREE.MeshStandardMaterial({color:0xe2e2d9,roughness:.94}),hair=new THREE.MeshStandardMaterial({color:0x252126,roughness:.95}),black=new THREE.MeshStandardMaterial({color:0x171a1d,roughness:.9});
  const part=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;figure.add(m);return m};
  part(new THREE.CylinderGeometry(.19,.28,.82,12),coat,0,1.14,0);part(new THREE.SphereGeometry(.19,14,12),skin,0,1.72,.04);part(new THREE.SphereGeometry(.2,12,8),hair,0,1.83,-.02);
  for(const s of [-1,1]){part(new THREE.CylinderGeometry(.075,.055,.78,10),coat,s*.31,1.18,0).rotation.z=s*.12;part(new THREE.CylinderGeometry(.07,.055,.76,10),black,s*.13,.38,0).rotation.z=s*.03}
  const armL=part(new THREE.CylinderGeometry(.055,.075,.72,10),coat,-.29,1.18,0);armL.rotation.z=-.35;const armR=part(new THREE.CylinderGeometry(.055,.075,.72,10),coat,.29,1.18,0);armR.rotation.z=.35;
  figure.position.set(p.x-1.15,0,p.z-2.2);scene.add(figure);this.finaleData.elif=figure;
  // Detailed elevator car: frame, interior wall panels, floor, lights and two moving doors.
  const lift=new THREE.Group();const steel=new THREE.MeshStandardMaterial({color:0x4a555b,metalness:.72,roughness:.34}),wall=new THREE.MeshStandardMaterial({color:0x29343a,metalness:.55,roughness:.56}),floor=new THREE.MeshStandardMaterial({color:0x60696b,metalness:.48,roughness:.45});
  const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;lift.add(m);return m};
  add(new THREE.BoxGeometry(4.4,.18,4.2),floor,0,0,0);add(new THREE.BoxGeometry(4.4,3.5,.18),wall,0,1.75,-2.05);add(new THREE.BoxGeometry(.18,3.5,4.2),wall,-2.1,1.75,0);add(new THREE.BoxGeometry(.18,3.5,4.2),wall,2.1,1.75,0);add(new THREE.BoxGeometry(4.4,.12,4.2),steel,0,3.48,0);const ceilLight=add(new THREE.BoxGeometry(1.4,.035,.6),new THREE.MeshStandardMaterial({color:0xd5e0dc,emissive:0x9bbac4,emissiveIntensity:1.1}),0,3.37,-.3);
  const dl=add(new THREE.BoxGeometry(1.95,3.2,.12),steel,-1.78,1.62,2.02),dr=add(new THREE.BoxGeometry(1.95,3.2,.12),steel,1.78,1.62,2.02);this.finaleData.doors=[dl,dr];lift.position.set(p.x+.4,0,p.z-8);scene.add(lift);this.finaleData.lift=lift;
  const point=new THREE.PointLight(0xff3d28,0,32,2);point.position.set(p.x,p.y+2,p.z-4);scene.add(point);this.finaleData.lights.push(point);
  // Falling plaster, sparks and fragments are generated once and animated during the collapse.
  for(let i=0;i<64;i++){const s=.12+Math.random()*.42,mat=new THREE.MeshStandardMaterial({color:[0x41494c,0x77746c,0x292e30,0x8b5542][i%4],roughness:.9});const m=new THREE.Mesh(new THREE.BoxGeometry(s,s*(.4+Math.random()),s),mat);m.position.set(p.x+(Math.random()-.5)*18,2+Math.random()*8,p.z-7-Math.random()*15);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);scene.add(m);this.finaleData.debris.push({m,v:new THREE.Vector3((Math.random()-.5)*2,-1-Math.random()*2,(Math.random()-.5)*2),spin:(Math.random()-.5)*4})}
  for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),new THREE.MeshBasicMaterial({color:i%3?0xffa05a:0xffe0a0}));m.position.set(p.x+(Math.random()-.5)*8,1+Math.random()*3,p.z-4-Math.random()*7);scene.add(m);this.finaleData.sparks.push({m,v:new THREE.Vector3((Math.random()-.5)*3,Math.random()*2,(Math.random()-.5)*3)})}
  CinematicUI.caption('ELİF: “MERT! JENERATÖRÜ ŞİMDİ PATLAT!”');Snd.slam();
};
Cut.update=function(dt){this.t+=dt;const t=this.t,c=Game.camera;
  if(this.mode==='intro'){
    const p=this.startPos||new THREE.Vector3(0,1.7,10);c.position.set(p.x+Math.sin(t*.4)*.12,1.7+Math.sin(t*.8)*.025,p.z-t*.72);c.lookAt(0,1.3,-7-t*.25);
    if(t>1.1)CinematicUI.caption('DEDEKTİF MERT  /  KAYIP ŞAHIS: ELİF KAYA');
    if(t>3.4)CinematicUI.caption('“BU HASTANEDE BİRİLERİ HÂLÂ ÇALIŞIYOR.”');
    if(t>6.2){this.active=false;this.mode='';document.body.classList.remove('cinematic');CinematicUI.clear();CinematicUI.fade(0);UI.show('hud');Game.lock();UI.toast('Elif’i bul. Güvenlik kayıtlarıyla başla.',4200)}
    return;
  }
  if(this.mode==='finale'){
    const d=this.finaleData,p=d.origin;
    const look=(x,y,z)=>c.lookAt(x,y,z);
    if(t<3.2){const q=t/3.2;c.position.set(p.x+.5+q*.6,1.7,p.z+1-q*2.5);look(Monster.pos.x,1.25,Monster.pos.z);if(t>1.4&&t<1.5)CinematicUI.caption('ELİF: “HALİL… BENİ DUYUYOR MUSUN?”')}
    if(t>=3.2&&t<6.4){if(t===0||t<3.25){}Monster.g.visible=true;Monster.g.rotation.x=Math.min(1.4,(t-3.2)*.65);Monster.g.position.y=Math.max(-.6,1.2-(t-3.2)*.8);Monster.g.scale.multiplyScalar(1);d.lights[0].intensity=18+Math.sin(t*20)*7;d.shake=.14;CinematicUI.caption('HALİL SERUMUN ETKİSİNDEN KURTULUYOR…');if(t>3.3&&t<3.4)Snd.slam()}
    if(t>=6.4&&t<8){Monster.g.visible=false;d.lights[0].intensity=4;if(t<6.48){Snd.slam();Snd.noise(1.1,95,.7)}CinematicUI.fade(Math.min(1,(t-6.4)/1.1));CinematicUI.caption('ÇEKİRDEK PATLADI  /  TAHLİYE BAŞLIYOR');d.shake=.22}
    if(t>=8&&t<11){CinematicUI.fade(.12);const q=(t-8)/3;d.elif.position.x=p.x-1.15+q*.9;d.elif.position.z=p.z-2.2-q*2.0;d.elif.rotation.y=.2;d.lift.visible=true;c.position.set(p.x+.2,1.7,p.z-2.8);look(p.x,1.5,p.z-8);CinematicUI.caption('ELİF: “YUKARI DEĞİL! ASANSÖR AŞAĞI İNECEK!”')}
    if(t>=11&&t<14){const q=Math.min(1,(t-11)/2.5);d.doors[0].position.x=-1.78+q*.76;d.doors[1].position.x=1.78-q*.76;d.elif.position.set(p.x-.2,0,p.z-7.1);c.position.set(p.x+.2,1.65,p.z-6.8);look(p.x,1.45,p.z-9);CinematicUI.caption('KAPI KAPANIYOR…  /  SİSTEM: -02 KAT')}
    if(t>=14&&t<19){const q=(t-14)/5;d.lift.position.y=-q*8.5;c.position.y=1.65-q*8.5;d.shake=.1+q*.13;d.lights[0].intensity=1.5+Math.random()*2;for(const b of d.debris){b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*b.spin;b.m.rotation.z+=dt*b.spin*.7;b.v.y-=dt*1.5}for(const b of d.sparks){b.m.position.addScaledVector(b.v,dt);b.v.y-=dt*2.3}CinematicUI.caption('ÜST KATLAR ÇÖKÜYOR  /  ASANSÖR AŞAĞI İNİYOR')}
    if(t>=19&&t<22){d.lights[0].intensity=0;CinematicUI.fade(Math.min(1,(t-19)/2));CinematicUI.caption('ELİF: “BU DAHA BİTMEDİ…”')}
    if(t>=22){this.active=false;this.mode='';document.body.classList.remove('cinematic');CinematicUI.clear();CinematicUI.fade(1);Monster.enabled=false;Monster.g.visible=false;UI.end('DEVAM EDECEK','St. Mary Hastanesi çöktü. Halil’in öldüğü sanılıyor. Mert ve Elif, asansörle eksi iki kata indi. Fakat aşağıda onları neyin beklediği hâlâ bilinmiyor.');const h=document.querySelector('#end h2');if(h)h.classList.add('end-title');}
    if(d.shake>0){const s=d.shake;c.position.x+=(Math.random()-.5)*s;c.position.y+=(Math.random()-.5)*s;d.shake=Math.max(0,d.shake-dt*.12)}
  }
};
Cut.end=function(){if(this.mode==='intro'){this.t=6.3;return}if(this.mode==='finale'){this.t=22;return}this.active=false;this.mode='';UI.show('hud')};

// Replace the sixth chapter's decision with the requested explosive escape finale.
const _chapterLoadFinal=Chapters.load;
Chapters.load=function(n){_chapterLoadFinal.call(this,n);if(n===6){const finalItem=Inter.list.find(o=>o.label==='Son kararı ver');if(finalItem){finalItem.fn=()=>{if((Story.flags.rd||0)<3){UI.toast('Önce Son Koğuş kayıtlarının üçünü de bul.');return}Story.flags.choice=1;Story.refreshObj();Cut.finale()}}}};

// Cinematic typography and renderer quality are enabled before the first animation frame.
const _gameResize=Game.resize;
Game.resize=function(){if(!this.renderer)return;this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8)*this.q);this.renderer.setSize(innerWidth,innerHeight);this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix()};
const _gameBind=Game.bind;
Game.bind=function(){_gameBind.call(this);const play=UI.$('play');play.addEventListener('click',()=>{setTimeout(()=>{if(Game.started&&!Game.over)Cut.intro()},80)});};
const _gameInit=Game.init;
Game.init=function(){_gameInit.call(this);if(this.renderer){this.renderer.toneMappingExposure=1.32;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));this.resize()}CinematicUI.init();};
const _setVol=Snd.setVol.bind(Snd);
Snd.setVol=function(v){_setVol(v);if(Tape.current)Tape.current.volume=v};
