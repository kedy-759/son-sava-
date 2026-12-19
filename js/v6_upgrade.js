/* THE LAST WARD V6 — grounded pickups, branching phone calls, detailed live map, supplied score. */
(() => {
  'use strict';
  const T = window.THREE;
  if (!T) return;

  // ---------- The player's supplied soundtrack ----------
  const theme = document.createElement('audio');
  theme.id = 'wardMainTheme';
  theme.src = 'assets/audio/the_final_footstep.mp3';
  theme.preload = 'auto';
  theme.loop = true;
  theme.volume = .34;
  theme.setAttribute('playsinline', '');
  document.body.appendChild(theme);
  const themeTag = document.createElement('div');
  themeTag.id = 'themeTag';
  themeTag.textContent = '♪ THE FINAL FOOTSTEP';
  document.getElementById('hud')?.appendChild(themeTag);
  const setThemeVolume = () => { theme.volume = Math.max(0, Math.min(1, .49 * (Number(Snd.vol) || .7))); };
  function playTheme() {
    setThemeVolume();
    const p = theme.play();
    if (p && typeof p.catch === 'function') p.catch(() => {
      if (Game.started) UI.toast('Arka plan müziği başlatılamadı. Tarayıcı ses iznini kontrol et.', 3000);
    });
  }
  const previousSndInit = Snd.init.bind(Snd);
  Snd.init = function() {
    previousSndInit();
    // Keep the generated drone very quiet under the actual supplied soundtrack.
    if (this.musicBus && this.ctx) this.musicBus.gain.setTargetAtTime(.018, this.ctx.currentTime, .4);
    playTheme();
  };
  const previousSetVol = Snd.setVol.bind(Snd);
  Snd.setVol = function(v) { previousSetVol(v); setThemeVolume(); };
  const previousMood = Snd.setMood?.bind(Snd);
  Snd.setMood = function() {
    if (this.musicBus && this.ctx) this.musicBus.gain.setTargetAtTime(.018, this.ctx.currentTime, .5);
  };
  theme.addEventListener('error', () => UI.toast('THE FINAL FOOTSTEP ses dosyası yüklenemedi.', 3500));
  const previousPause = Game.pause.bind(Game);
  Game.pause = function() { const r = previousPause(); theme.pause(); return r; };
  const previousBind = Game.bind.bind(Game);
  Game.bind = function() {
    previousBind();
    UI.$('resume')?.addEventListener('click', () => { if (Game.started) playTheme(); });
  };
  const previousCaught = Game.caught.bind(Game);
  Game.caught = function() { theme.pause(); previousCaught(); };
  window.addEventListener('pagehide', () => theme.pause());
  window.addEventListener('pageshow', () => { if (Game.started && !Game.paused && !Game.over) playTheme(); });

  // ---------- Place every pickup on the actual top surface beneath it ----------
  function groundPickups() {
    if (!World.scene || !Inter?.list) return;
    // The V5 coordinate put the kit half outside its shelf. Centre it over the shelf first.
    for (const item of Inter.list) {
      if ((item.label || '').includes('İlk yardım kitini') && item.mesh?.position) {
        item.mesh.position.set(-8.45, 1.35, -6.4);
        item.pos = [-8.45, 1.35, -6.4];
      }
    }
    const ignored = new Set();
    for (const o of Inter.list) if (o.mesh?.traverse) o.mesh.traverse(part => ignored.add(part));
    const ray = new T.Raycaster();
    const down = new T.Vector3(0, -1, 0);
    const labels = /(al$|al\b|oku|defter|kaset|pil|kayıt|bileklik|sigorta|kit|zarf|serum|kart|yakıt|notu|belge|anahtar|delil|kanıt)/i;
    const skip = /(kapı|çıkış|pano|asansör|vanayı|jeneratör|çekmece|son kararı|gasilhane kapısı)/i;
    for (const o of Inter.list) {
      if (!o.mesh?.position || !o.pos || !labels.test(o.label || '') || skip.test(o.label || '')) continue;
      const root = o.mesh;
      root.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(root);
      if (!Number.isFinite(bounds.min.y) || !Number.isFinite(bounds.max.y)) continue;
      ray.set(new T.Vector3(root.position.x, 3.35, root.position.z), down);
      const hits = ray.intersectObjects(World.scene.children, true);
      let supportY = 0;
      for (const hit of hits) {
        if (ignored.has(hit.object) || !hit.face || hit.point.y < -.04 || hit.point.y > 1.72) continue;
        const normal = hit.face.normal.clone().applyMatrix3(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld)).normalize();
        if (normal.y > .84) { supportY = hit.point.y; break; }
      }
      const delta = supportY - bounds.min.y;
      if (Math.abs(delta) > .002) {
        root.position.y += delta;
        root.updateMatrixWorld(true);
      }
      o.pos[0] = root.position.x;
      o.pos[1] = root.position.y;
      o.pos[2] = root.position.z;
    }
  }
  // A small shelf gives the security-room first-aid kit a believable support surface.
  function addMedkitShelf() {
    if (!World.scene || World.scene.getObjectByName('v6MedkitShelf')) return;
    const shelf = new T.Mesh(new T.BoxGeometry(.92,.065,.62), new T.MeshStandardMaterial({color:0x65747a,metalness:.72,roughness:.38}));
    shelf.name = 'v6MedkitShelf'; shelf.position.set(-8.45,.99,-6.4); shelf.castShadow = true; shelf.receiveShadow = true; World.scene.add(shelf);
  }
  const previousGameInit = Game.init.bind(Game);
  Game.init = function() { const r = previousGameInit(); addMedkitShelf(); groundPickups(); window.setTimeout(groundPickups, 80); return r; };
  const previousChapterLoad = Chapters.load.bind(Chapters);
  Chapters.load = function(n) { const r = previousChapterLoad(n); window.setTimeout(groundPickups, 30); window.setTimeout(() => window.MapUI?.draw?.(), 50); return r; };
  // Remove the old cumulative bobbing update; a pickup should rest on its shelf/floor.
  Inter.update = function() {
    let best = null, bestDistance = 2.3;
    const camera = Game.camera, forward = new T.Vector3(); camera.getWorldDirection(forward);
    for (const o of this.list) {
      if (o.done && !o.keep) continue;
      if (!o.pos) continue;
      const dx = o.pos[0] - camera.position.x, dz = o.pos[2] - camera.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance > .001 && distance < bestDistance && (dx * forward.x + dz * forward.z) / distance > .55) {
        bestDistance = distance; best = o;
      }
    }
    this.cur = best;
    UI.prompt(best && !Cut.active ? (Game.isTouch ? '● ' : '[E] ') + best.label : '');
    UI.$('tE')?.classList.toggle('rdy', !!best && !Cut.active);
  };

  // Keep the running flag current for footsteps, co-op state and monster hearing.
  const previousPlayerUpdate = Player.update.bind(Player);
  Player.update = function(dt) {
    previousPlayerUpdate(dt);
    this.tRun = !!(this.keys.ShiftLeft || TouchCtl.run) && !this.crouch && this.noise > 5;
  };

  // ---------- Branching calls: every call advances and remembers the chosen answer ----------
  const callScripts = {
    1: [
      {intro:'[HAT CIZIRTISI] Mert… Beni duyabiliyor musun? Elif’i arıyorsan, yönetimin söylediklerine inanma. Bu binada hâlâ birileri var.',choices:[['Sen kimsin?','İsim vermem. Santral kayıtlarını dinliyor olabilirler.',0],['Elif nerede?','Hemşire istasyonuna bak. Vardiya defterinde silinmiş bir satır var.',1,'nurse'],['Bana neden yardım ediyorsun?','Çünkü ben de birini burada bıraktım. Aynı hatayı yapma.',1]]},
      {intro:last=>last===1?'Hemşire istasyonuna gittin mi? Kameranın görmediği bir çekmece var.':last===2?'Beni suçlayabilirsin. Ama Elif’i bulmak istiyorsan önce kayıtları görmelisin.':'Hâlâ hatta mısın? Kim olduğumu öğrenmek için acele etme.',choices:[['Kameraları kim kapattı?','Gece teknisyeni. Adı Cem. Anahtarını güvenlik odasında saklardı.',1,'security'],['Bana emir verme.','Haklısın. Bir daha yönlendirmeyeceğim. Ama koridorun sonundaki ışığa güvenme.',-1],['Cem’i tanıyor musun?','Onun vardiyası kayıtlardan silinmiş. Bir kaset bulursan sesini tanırsın.',1,'tape'] ]},
      {intro:'Arka planda metal bir kapı çarpıyor. [ADAM FISILDAR] Üçüncü koridor… sakın tek başına aşağı inme.',choices:[['Bu kez bana gerçeği söyle.','Elif bodruma inmedi. Onu morgdan geçirdiler.',1,'morgue'],['Sana güvenmiyorum.','Öyle olsun. Yine de personel kartını kaybetme; aşağıdaki kapı onu tanıyor.',0,'card'],['Hattı açık tut.','Tutamam. Santral dinleniyor. Sonraki aramada sana bir isim vereceğim.',1]]}
    ],
    2: [
      {intro:'Servis katına ulaştın. Kapı sensörleri hâlâ çalışıyor. Benim sesimi duyuyorsan, sakın koridor ışıklarını aynı anda yakma.',choices:[['Sen nereden biliyorsun?','Ben de bu katta çalıştım. Acil durum panosunun arkasında bir kayıt var.',1,'panel'],['Elif’in dosyasını buldum.','Dosyadaki tarih yanlış. Elif o gün hastaneden çıkmadı.',1,'file'],['Beni takip mi ediyorsun?','Hayır. Ama o seni takip ediyor.',0]]},
      {intro:last=>last===1?'Dosyayı gördüğünü biliyorum. Kenarındaki mavi damgayı kontrol et.':last===2?'Sana kızgın değilim. Burada kimse birbirine güvenemiyor.':'Bir şey duydun mu? Üst katta tekerlekler kendi kendine hareket ediyor.',choices:[['Mavi damga ne demek?','Deney servisine sevk. Hastanın adı yerine sıfır yazılır.',1,'experiment'],['Beni neden uyarmadın?','Uyardım. İlk kasette. O sırada beni duyamadın.',-1],['Yardım et, kapı kilitli.','Kartı okuyucuya yaklaştır, sonra üç saniye bekle. Kilit gecikmeli açılıyor.',1,'door'] ]},
      {intro:'[ÜÇ KISA VURUŞ] Bu ses telefonun içinden gelmiyor. Birisi benim odama girdi.',choices:[['Kapatma!','Güvenlik dolabında ikinci pil var. Fenerini açık bırakma.',1,'battery'],['Kim girdi?','Beyaz önlüklü biri. Yüzünü görmedim.',0],['Konumunu söyle.','Söyleyemem. Beni de bulabilirler. Sana sonraki katta ulaşacağım.',1]]}
    ],
    3: [
      {intro:'Ameliyathane katı. Burada duyduğun seslerin hepsi canlı değil. Bazıları eski kayıtların hoparlörlerden tekrar çalınması.',choices:[['Arda nerede?','Doktor odasının arkasındaki arşivde. Ama oraya giren herkes geri dönmedi.',1,'doctor'],['Hemşireyi gördüm.','O hemşire 1999’da öldü. Fotoğrafı personel panosunda asılı.',1,'nurseGhost'],['Bana tuzak kuruyorsun.','Tuzak olsaydı şimdiye kadar kapı kapanırdı.',-1]]},
      {intro:last=>last===1?'Personel panosundaki fotoğrafı gördün mü? Üniformanın cebindeki numarayı oku.':last===2?'Bana inanmak zorunda değilsin. Ama Arda’nın deney defterini bul.':'Söyleyeceklerim hoşuna gitmeyecek. Ameliyathaneden gelen ses Elif’in sesi değil.',choices:[['Numara ne anlama geliyor?','O, morg çekmecesinin numarası. Üç sıfır bir değil; sıfır üç bir.',1,'031'],['Elif yaşıyor mu?','Nabzını son gördüğümde vardı. Ama zamanımız azalıyor.',1,'elifAlive'],['Neden sesini değiştiriyorsun?','Hat üzerinden konuşan tek kişi ben değilim.',0]]},
      {intro:'Bir süre sessizlik olur. Sonra adam çok yakından konuşur: “Beni dinle. Arda’yı görünce hemen ateş etme.”',choices:[['Halil mi o?','Evet. Deneyin ilk hastası. Ama hâlâ insan tarafı var.',1,'halil'],['Bunun bedelini ödeyecek.','Belki. Ama Elif ondan korkmuyor.',0],['Bana yardım et.','Aşağı inerken sağ koridoru kullan. Sol tarafta zemin çökmüş.',1,'rightPath'] ]}
    ],
    4: [
      {intro:'Bodrum hattı… Sesim yankılanıyor mu? Jeneratörün yanındaki soğutma panelini gördüysen, iki vanayı aynı anda kapatma.',choices:[['Neden?','Basınç geri teper. Önce morg tarafındaki vanayı kapat.',1,'valveOrder'],['Yakıtı buldum.','Bidonun kapağındaki numarayı not et. Arda aynı kodu laboratuvar kasasında kullanmış.',1,'fuelCode'],['Artık yeter.','Keşke ben de çıkabilsem. Bu hattın ucunda kalmak zorundayım.',0]]},
      {intro:last=>last===1?'Vanayı doğru sırayla kapatabildin mi? Basınç göstergesini dinle.':last===2?'Bidonun üzerindeki kod laboratuvar kapısında da işe yarayacak.':'Senden bir şey istemeyeceğim. Sadece dinle.',choices:[['Basınç düşmüyor.','Kırmızı vanayı yarım tur geri al. Boru titremeyi bırakınca devam et.',1,'pressure'],['Arda’nın kodu ne?','Dört-yedi-iki. Ama kasayı açınca içindekileri herkese gösterme.',1,'vaultCode'],['Elif’i duyuyorum.','O da seni duyuyor. Kasetlerden birinde sana mesaj bırakmış.',1,'elifTape'] ]},
      {intro:'[UZAKTA ALARM] Çekirdek ısınıyor. Bu noktadan sonra hiçbir kapı eskisi gibi açılmayacak.',choices:[['Bana çıkış yolunu söyle.','Asansör. Ama güç geri gelmeden çağırma.',1,'elevator'],['Halil’i kurtarabilir miyiz?','Serum vanasını kapatırsan belki. Ona yaklaşırken feneri yüzüne tutma.',1,'serum'],['Hat kapanırsa?','Telefonu bırakma. Bir kez daha arayacağım.',0]]}
    ],
    5: [
      {intro:'Arşive girdin. Belgelerdeki imzaların hepsi aynı elden çıkmış. Arda yalnızca deneyleri saklamadı; hastanenin kayıtlarını da değiştirdi.',choices:[['Kanıtları nereye götüreyim?','Önce üçüncü kasayı aç. İçinde orijinal hasta listesi var.',1,'archive'],['Elif’in adı neden silinmiş?','Çünkü onu denek olarak kaydetmişler. Tarihi ve imzayı karşılaştır.',1,'elifFile'],['Sen kimsin gerçekten?','Bir zamanlar bu hastanede güvenlik görevlisiydim.',1,'guard'] ]},
      {intro:last=>last===1?'Arşiv görevlisi olarak çalışırken gördüğüm şeyleri sakladım.':last===2?'Kim olduğumu öğrenmek istiyorsun. Önce buradan sağ çık.':'Arşivdeki kırmızı klasör hâlâ sende mi?',choices:[['İsmini söyle.','Cem. Kaseti bulan kişi benim sesimi de tanıyacaktır.',1,'cem'],['Bana yalan söyledin.','Evet. Çünkü gerçeği söyleseydim bu binaya gelmezdin.',-1],['Elif’in dosyasını aldım.','O zaman son koğuşa geçebilirsin. Ama üç kaydı da topla.',1,'lastWard'] ]},
      {intro:'Cem’in sesi titrer. “Ben kapıyı açtım. Elif’i içeri ben soktum. Bunu telafi etmenin tek yolu var.”',choices:[['Bana yardım et.','Çekirdek odasının acil durdurma düğmesi kırmızı değil; siyah kapağın altında.',1,'core'],['Seni affetmiyorum.','Affetmeni beklemiyorum. Sadece Elif’i çıkar.',0],['Görüşme bitmedi.','Biliyorum. Son aramada sana gerçeğin tamamını söyleyeceğim.',1]]}
    ],
    6: [
      {intro:'Son koğuşa geldin. Mert… Elif’in yanındaki yaratığın adını biliyorum. Onu Halil diye çağır.',choices:[['Onu durduracağım.','Öldürmek zorunda değilsin. Önce Elif’in bilekliğini bul.',1,'wristband'],['Elif’i kurtaracağım.','O zaman sakin kal. Halil, Elif’in sesini duyunca duruyor.',1,'voice'],['Artık sana güvenmiyorum.','Bunu hak ettim. Ama seni buraya getiren ben değildim.',-1]]},
      {intro:last=>last===1?'Elif’in bilekliği sende mi? Üzerindeki mavi etikette bir doz numarası var.':last===2?'Onun sesini duyduğunda hemen yanına koşma. Önce serum vanasını kapat.':'Bu son arama olabilir. Beni dinle.',choices:[['Doz numarası ne işe yarıyor?','Halil’in serumunu tersine çevirecek miktar. Laboratuvar defterinde yazıyor.',1,'dose'],['Halil’e zarar vermeyeceğim.','O zaman çekirdeği kapatırken Elif’i yanında tut.',1,'saveHalil'],['Bana bir çıkış ver.','Asansör eksi iki kata inecek. Yukarı çıkarsan enkaz altında kalırsın.',1,'liftDown'] ]},
      {intro:'[UZUN SESSİZLİK] “Mert… aradığın gizemli adam benim. Cem. Kapıyı ben açtım. Şimdi son bir karar vermen gerekiyor.”',choices:[['Elif’i birlikte çıkaracağız.','Ben yukarıda kalacağım. Asansör düğmesini sen çalıştır.',1,'sacrifice'],['Bana neden şimdi söyledin?','Çünkü aşağıda bekleyen şeyin tek başına olmadığını bilmeni istedim.',0],['Bu konuşmayı kaydettim.','Kaydet. Biri gerçeği duymalı.',1,'record'] ]}
    ]
  };
  const Phone = window.Phone;
  if (Phone) {
    Phone.progress = Phone.progress || {};
    Phone.show = function() {
      if (!this.unlocked && Story.ch === 1 && !Tape.heard?.[1]) { UI.toast('Telefon hattı henüz açılmadı. Önce ilk kaseti dinle.'); return; }
      if (!this.panel) this.init();
      if (this.open) { this.close(); return; }
      this.open = true;
      this.stage = Math.max(1, Math.min(6, Story.ch));
      const call = Math.max(0, Number(Story.flags['phoneCalls_' + this.stage]) || 0);
      const tree = callScripts[this.stage] || callScripts[6];
      const prevChoice = Number(Story.flags['phoneChoice_' + this.stage + '_' + (call - 1)] ?? -1);
      let node;
      if (call < tree.length) node = tree[call];
      else node = {intro: call===tree.length ? 'Hat yeniden açılır. Cem konuşmaz; yalnızca uzaktan üç kez vurma sesi gelir. Sonra bağlantı kesilir.' : `Cem’in son söylediği söz aklında yankılanıyor: “${Phone.trust>=3?'Sana güveniyorum.':'Artık kendi kararını vermelisin.'}”`, choices:[]};
      const intro = typeof node.intro === 'function' ? node.intro(prevChoice) : node.intro;
      this.currentNode = node; this.currentCall = call;
      this.lines = this.lines || {}; this.lines[this.stage] = {intro, choices:(node.choices||[]).map(c=>[c[0],c[1]])};
      Game.modal = true; document.exitPointerLock?.(); this.panel.classList.remove('hide');
      this.panel.querySelector('#phoneText').textContent = intro;
      this.panel.querySelector('#phoneHint').textContent = `T / ARAMA ${call+1} · BÖLÜM ${this.stage}`;
      this.renderChoices(); Snd.phoneRing(); this.speak(intro);
      if (!(node.choices||[]).length) {
        const close = document.createElement('button'); close.className='phoneChoice'; close.textContent='GÖRÜŞMEYİ BİTİR'; close.onclick=()=>this.close();
        this.panel.querySelector('#phoneChoices').appendChild(close);
      }
    };
    Phone.answer = function(i, legacyAnswer) {
      const node = this.currentNode; const call = Number(this.currentCall)||0;
      const selected = node?.choices?.[i];
      if (!selected) return;
      const response = selected[1] || legacyAnswer || 'Hat cızırtıyla kesiliyor.';
      this.choice = i;
      this.panel.querySelector('#phoneText').textContent = response;
      this.panel.querySelector('#phoneChoices').innerHTML = '';
      Story.flags['phoneChoice_' + this.stage + '_' + call] = i;
      Story.flags['phoneCalls_' + this.stage] = Math.max(Number(Story.flags['phoneCalls_' + this.stage])||0, call+1);
      Story.flags['phone_' + this.stage] = i+1;
      const trustDelta = Number(selected[2]) || 0;
      this.trust = Math.max(0, Math.min(9, (Number(this.trust)||0) + trustDelta));
      Story.flags.phoneTrust = this.trust;
      if (selected[3]) Story.flags['phoneClue_' + selected[3]] = 1;
      window.GameNet?.event?.({kind:'phone',stage:this.stage,choice:i,call,story:window.GameNet?.storySnapshot?.()});
      if (this.trust >= 2) UI.toast('Cem sana daha fazla güveniyor. Bu seçim son kararı etkileyebilir.', 3000);
      Snd.tone(480,.08,'sine',.06,320); this.speak(response);
      const next = document.createElement('button'); next.className='phoneChoice'; next.textContent='GÖRÜŞMEYİ BİTİR'; next.onclick=()=>this.close();
      this.panel.querySelector('#phoneChoices').appendChild(next);
    };
  }

  // ---------- Detailed floor plans: rooms, corridors, doors, player and monster ----------
  const roomNames = {
    hall:'SERVİS KORİDORU',ward:'HASTA KOĞUŞU',child:'ÇOCUK SERVİSİ',nurse:'HEMŞİRE İSTASYONU',op:'AMELİYATHANE',
    icu:'YOĞUN BAKIM',xray:'RÖNTGEN',doc:'DOKTOR ODASI',rec:'KAYIT ODASI',gen:'JENERATÖR',morgue:'MORG',pipes:'TEKNİK ODA',
    lab:'LABORATUVAR',arch:'ARŞİV',vault:'GÜVENLİ KASA',cell:'ELİF\'İN ODASI',final:'SON KOĞUŞ',tunnel:'BAKIM TÜNELİ',store:'DEPO',pharm:'ECZANE'
  };
  const oldMap = window.MapUI;
  if (oldMap) {
    const detailedMap = {
      ready:false, canvas:oldMap.canvas, last:0, currentRoom:'KORİDOR',
      data() {
        if (Story.ch === 1) return {
          minX:-21,maxX:11,minZ:-24,maxZ:13,
          rooms:[
            {x:-3,z:5,w:10,h:7,n:'RESEPSİYON',kind:'rec'},
            {x:-6,z:-7,w:8,h:6,n:'GÜVENLİK',kind:'doc'},
            {x:6,z:-13,w:8,h:7,n:'HASTA ODASI',kind:'ward'},
            {x:0,z:-12,w:4,h:14,n:'SERVİS',kind:'hall'},
            {x:-15,z:-18,w:10,h:10,n:'GASILHANE',kind:'morgue'}
          ],
          corridors:[[-3,1,-3,-3],[-3,-3,-6,-4],[-6,-4,-6,-7],[-3,-3,0,-4],[0,-4,0,-8],[0,-8,6,-9],[6,-9,6,-13],[-10,-18,-10.2,-18]],
          doors:[[-3,-3,'OPEN'],[-6,-5,'KEY'],[0,-8,'OPEN'],[6,-10,'OPEN'],[-10,-18,'CARD']], exit:[0,-20]
        };
        const C = CH[Story.ch]; if (!C) return null;
        const rows = C.g.length, cols = C.g[0].length;
        const centerX = c => (c-(cols-1)/2)*14, centerZ = r => -r*14;
        const rooms=[];
        for (let r=0;r<rows;r++) for(let c=0;c<cols;c++) {
          const symbol=C.g[r][c]; if(symbol==='.') continue;
          const df=C.cells[symbol]||{k:'hall'}; const kind=df.k||'hall';
          rooms.push({x:centerX(c),z:centerZ(r),w:12.2,h:12.2,n:roomNames[kind]||'ODA',kind,row:r,col:c});
        }
        const corridors=(C.cn||[]).map(e=>({x1:centerX(e[1]),z1:centerZ(e[0]),x2:centerX(e[3]),z2:centerZ(e[2]),type:e[4]||'d'}));
        return {minX:-((cols-1)*7+7),maxX:(cols-1)*7+7,minZ:-(rows*14),maxZ:7,rooms,corridors,doors:[],exit:{x:centerX(C.ex[1]),z:centerZ(C.ex[0])}};
      },
      draw() {
        const canvas=this.canvas; if(!canvas)return;
        const g=canvas.getContext('2d'); const w=canvas.width,h=canvas.height;
        g.clearRect(0,0,w,h);
        const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0a151a');bg.addColorStop(1,'#03080b');g.fillStyle=bg;g.fillRect(0,0,w,h);
        const d=this.data();if(!d)return;
        const pad=42,scale=Math.min((w-pad*2)/(d.maxX-d.minX),(h-pad*2)/(d.maxZ-d.minZ));
        const sx=x=>pad+(x-d.minX)*scale, sy=z=>pad+(d.maxZ-z)*scale;
        g.strokeStyle='rgba(150,180,185,.07)';g.lineWidth=1;
        for(let x=pad;x<w-pad;x+=18){g.beginPath();g.moveTo(x,pad);g.lineTo(x,h-pad);g.stroke()}
        for(let y=pad;y<h-pad;y+=18){g.beginPath();g.moveTo(pad,y);g.lineTo(w-pad,y);g.stroke()}
        // Corridors and door thresholds first, so rooms stay clearly outlined.
        g.lineCap='round';
        for(const c of d.corridors||[]){
          const x1=c.x1??c[0],z1=c.z1??c[1],x2=c.x2??c[2],z2=c.z2??c[3];
          g.strokeStyle='rgba(79,101,108,.85)';g.lineWidth=9;g.beginPath();g.moveTo(sx(x1),sy(z1));g.lineTo(sx(x2),sy(z2));g.stroke();
          g.strokeStyle='rgba(178,195,192,.16)';g.lineWidth=1.2;g.beginPath();g.moveTo(sx(x1),sy(z1));g.lineTo(sx(x2),sy(z2));g.stroke();
          if(c.type==='l'){const mx=(sx(x1)+sx(x2))/2,my=(sy(z1)+sy(z2))/2;g.fillStyle='#b94b43';g.fillRect(mx-5,my-3,10,6)}
        }
        const fills={rec:'#44585c',doc:'#3c555b',ward:'#4b625a',hall:'#344a50',morgue:'#556063',child:'#5b5350',op:'#555c61',gen:'#4e5d4e',lab:'#3b5655',vault:'#4e4a42',tunnel:'#353e43'};
        for(const room of d.rooms||[]){
          const x=sx(room.x-room.w/2),y=sy(room.z+room.h/2),rw=room.w*scale,rh=room.h*scale;
          g.fillStyle=fills[room.kind]||'#405158';g.globalAlpha=.74;g.fillRect(x,y,rw,rh);g.globalAlpha=1;
          // Tile seams and room subdivisions make the layout legible at zoom.
          g.strokeStyle='rgba(205,220,215,.10)';g.lineWidth=.8;
          for(let xx=x+rw/4;xx<x+rw;xx+=rw/4){g.beginPath();g.moveTo(xx,y+3);g.lineTo(xx,y+rh-3);g.stroke()}
          for(let yy=y+rh/4;yy<y+rh;yy+=rh/4){g.beginPath();g.moveTo(x+3,yy);g.lineTo(x+rw-3,yy);g.stroke()}
          g.strokeStyle='#a7bab8';g.lineWidth=2;g.strokeRect(x,y,rw,rh);
          g.strokeStyle='rgba(230,239,230,.18)';g.lineWidth=1;g.strokeRect(x+3,y+3,rw-6,rh-6);
          g.fillStyle='#e0e5dc';g.textAlign='center';g.textBaseline='middle';
          const fs=Math.max(18,Math.min(24,scale*1.8));g.font=`bold ${fs}px monospace`;
          const words=room.n.split(' ');if(words.length>1&&rw<125){g.fillText(words.slice(0,Math.ceil(words.length/2)).join(' '),sx(room.x),sy(room.z)-4,rw-8);g.fillText(words.slice(Math.ceil(words.length/2)).join(' '),sx(room.x),sy(room.z)+fs+1,rw-8)}else g.fillText(room.n,sx(room.x),sy(room.z),rw-8);
        }
        for(const door of d.doors||[]){g.fillStyle=door[2]==='KEY'?'#d5a24e':'#91aaa9';g.fillRect(sx(door[0])-4,sy(door[1])-3,8,6)}
        // Exit marker.
        const ex=typeof d.exit?.x==='number'?d.exit.x:d.exit?.[0], ez=typeof d.exit?.z==='number'?d.exit.z:d.exit?.[1];
        if(Number.isFinite(ex)&&Number.isFinite(ez)){g.fillStyle='#d34d43';g.fillRect(sx(ex)-5,sy(ez)-5,10,10);g.fillStyle='#e7b1a8';g.font='17px monospace';g.textAlign='left';g.fillText('ÇIKIŞ',sx(ex)+9,sy(ez)+3)}
        // Player marker and heading.
        const px=Player.pos?.x||0,pz=Player.pos?.z||0,psx=sx(px),psy=sy(pz);
        g.save();g.translate(psx,psy);g.rotate(-(Player.yaw||0));g.fillStyle='#d9e9df';g.beginPath();g.moveTo(0,-16);g.lineTo(11,12);g.lineTo(0,7);g.lineTo(-11,12);g.closePath();g.fill();g.strokeStyle='#15272a';g.lineWidth=1.5;g.stroke();g.restore();
        g.fillStyle='#ecf2e9';g.font='bold 17px monospace';g.textAlign='left';g.fillText('MERT',psx+11,psy-10);
        let mx=Monster.pos?.x??0,mz=Monster.pos?.z??-18;
        if(window.GameNet?.connected&&!window.GameNet.isHost&&window.GameNet.monsterState){mx=window.GameNet.monsterState.x;mz=window.GameNet.monsterState.z;}
        const msx=sx(mx),msy=sy(mz),active=Monster.enabled||!!window.GameNet?.monsterState?.enabled;
        g.save();g.translate(msx,msy);g.rotate(Math.PI/4);g.fillStyle=active?'#d83d35':'#957b48';g.shadowColor=active?'#e33b32':'#b58e4b';g.shadowBlur=active?12:4;g.fillRect(-6,-6,12,12);g.restore();g.shadowBlur=0;
        g.fillStyle=active?'#ff8274':'#d3b77c';g.font='bold 17px monospace';g.textAlign='left';g.fillText(active?'CANAVAR':'CANAVAR / SON İZ',msx+10,msy-9);
        const room=(d.rooms||[]).find(r=>Math.abs(px-r.x)<=r.w/2&&Math.abs(pz-r.z)<=r.h/2);
        this.currentRoom=room?.n||'SERVİS KORİDORU';
        // Header and legend.
        g.fillStyle='rgba(0,0,0,.65)';g.fillRect(8,7,w-16,24);g.fillStyle='#b8cbcb';g.font='bold 18px monospace';g.textAlign='left';g.fillText(`ST. MARY  /  KAT ${String(Story.ch).padStart(2,'0')} PLANI`,17,23);
        g.fillStyle='rgba(0,0,0,.72)';g.fillRect(8,h-31,w-16,23);g.font='17px monospace';g.fillStyle='#d5e2d9';g.fillText(`KONUM: ${this.currentRoom}`,16,h-16);
        g.fillStyle='#e9e5da';g.fillText('● MERT',w-202,h-16);g.fillStyle='#e15a4e';g.fillText('◆ CANAVAR',w-116,h-16);
      },
      update(){const now=performance.now();if(now-this.last>300){this.last=now;this.draw();}}
    };
    window.MapUI=Object.assign(oldMap,detailedMap);
    window.MapUI.init();
    // More useful mini-map footprint; M expands it for a readable full-floor plan.
    const mapStyle=document.createElement('style');mapStyle.textContent=`
      #mapHud{width:252px!important;height:188px!important;opacity:.92!important;border:1px solid #809398!important;background:#03090dcc!important;box-shadow:0 8px 30px #000b!important}
      #mapHud .mapTag{display:none!important}
      #mapHint{top:210px!important;right:16px!important;color:#bac8c5!important}
      body.map-open #mapHud{width:min(92vw,1050px)!important;height:min(86vh,760px)!important;z-index:80!important}
      #mapHud canvas{width:100%;height:100%;image-rendering:auto}
      #themeTag{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);color:#94a5a4;font:9px 'Courier New',monospace;letter-spacing:.18em;text-shadow:0 1px 5px #000;opacity:.62}
      @media(max-width:700px){#mapHud{width:154px!important;height:116px!important;right:7px!important;top:7px!important}#mapHint{top:128px!important;right:7px!important;font-size:8px!important}#themeTag{bottom:8px;font-size:8px}}
    `;document.head.appendChild(mapStyle);
  }

  // ---------- Co-op: include per-call progress and sync soundtrack-friendly states ----------
  if (window.GameNet) {
    const previousStorySnapshot = window.GameNet.storySnapshot.bind(window.GameNet);
    window.GameNet.storySnapshot = function() {
      const s=previousStorySnapshot();
      s.flags=Object.assign({},s.flags||{});
      for(let i=1;i<=6;i++)s.flags['phoneCalls_'+i]=Number(Story.flags['phoneCalls_'+i])||0;
      return s;
    };
  }

  // Report a simple server health check in the co-op dialog, without falsely claiming hosted status.
  const previousOpen = window.GameNet?.open?.bind(window.GameNet);
  if (previousOpen) window.GameNet.open = function() {
    previousOpen();
    const url = document.getElementById('netUrl');
    const status = document.getElementById('netStatus');
    if (url && location.protocol !== 'file:') {
      const base = location.origin;
      fetch(base + '/healthz', {cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(new Error('HTTP '+r.status))).then(info=>{
        if(status && !window.GameNet.connected) status.textContent = `SUNUCU: ${info.status==='ok'?'ÇALIŞIYOR':'YANIT YOK'} · CO-OP ${info.websocket?'HAZIR':'KAPALI'} · ${info.rooms} AKTİF ODA`;
      }).catch(()=>{ if(status && !window.GameNet.connected) status.textContent='SUNUCUYA ULAŞILAMIYOR. Adresi ve sunucuyu kontrol et.'; });
    }
  };

  window.WardV6 = {theme,groundPickups,callScripts};
})();
