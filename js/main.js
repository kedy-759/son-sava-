const Game={started:false,modal:false,paused:false,over:false,isTouch:false,
playing(){return this.started&&!this.modal&&!this.paused&&!this.over},
lock(){if(!this.isTouch&&this.started&&this.canvas.requestPointerLock)try{this.canvas.requestPointerLock()}catch(e){}},
init(){if(typeof THREE==='undefined'){document.body.innerHTML='<div style="padding:40px;color:#ccc">Three.js yüklenemedi. İnternet bağlantısını kontrol edip sayfayı yenileyin.</div>';return}
const cv=this.canvas=UI.$('c'),r=this.renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.22;r.outputEncoding=THREE.sRGBEncoding;
r.physicallyCorrectLights=true;r.sortObjects=true;
const sc=this.scene=new THREE.Scene();sc.background=new THREE.Color(0x030405);sc.fog=new THREE.FogExp2(0x050709,.07);
this.camera=new THREE.PerspectiveCamera(76,1,.05,90);this.q=1.15;this.resize();addEventListener('resize',()=>this.resize());
World.build(sc);Player.init(this.camera,sc);Monster.init(sc);Inter.init();UI.init();TouchCtl.init();Cheat.init();Chapters.init();this.bind();this.clock=new THREE.Clock();this.reset();r.setAnimationLoop(()=>this.loop())},
resize(){this.renderer.setPixelRatio(Math.min(devicePixelRatio,2)*this.q);this.renderer.setSize(innerWidth,innerHeight);this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix()},
reset(){const s=Story.ch>1?Story.cp:(Story.spawn[Story.step]||[0,10]);Player.pos.set(s[0],0,s[1]);Player.yaw=Story.step>0?0:0;Monster.reset();this.over=false},
bind(){const $=UI.$;const start=()=>{Snd.init();this.started=true;UI.hide('menu');UI.show('hud');UI.chap('BÖLÜM 1 — ARRIVAL');UI.obj(Story.objs[0]);this.lock();UI.toast('2008. St. Mary Hastanesi. Elif burada kayboldu.',5000);World.dFront.locked=true};
$('play').onclick=start;$('setb').onclick=()=>{UI.hide('menu');UI.show('settings');this.from='menu'};$('setb2').onclick=()=>{UI.hide('pause');UI.show('settings');this.from='pause'};
$('back').onclick=()=>{UI.hide('settings');UI.show(this.from)};$('resume').onclick=()=>{UI.hide('pause');this.paused=false;this.lock()};$('nc').onclick=()=>UI.closeNote();$('stouch').onchange=e=>TouchCtl.setMode(e.target.value);$('fsb').onclick=()=>TouchCtl.fs();['menub','menub3'].forEach(i=>$(i).onclick=()=>location.reload());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause()});
$('retry').onclick=()=>{UI.hide('over');this.reset();this.lock()};
$('svol').oninput=e=>Snd.setVol(+e.target.value);$('ssens').oninput=e=>Player.sens=+e.target.value;$('sshad').onchange=e=>{Player.spot.castShadow=e.target.checked};$('squal').onchange=e=>{this.q=+e.target.value;this.resize()};
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&this.started&&!this.modal&&!this.over&&!Cut.active&&!this.isTouch){this.paused=true;UI.show('pause')}});
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&this.isTouch&&this.started){this.paused=!this.paused;this.paused?UI.show('pause'):UI.hide('pause')}});
this.canvas.addEventListener('click',()=>{if(this.playing()&&!document.pointerLockElement)this.lock()})},
pause(){if(!this.playing())return;this.paused=true;UI.show('pause');TouchCtl.release()},
nextChapter(){const n=Story.ch+1;if(!CH[n]){Story.finish();return}Story.ch=n;UI.card(CH[n].name);Chapters.load(n);UI.chap(CH[n].name);Story.refreshObj();UI.toast(CH[n].name.split('— ')[1],4000)},
caught(){if(this.over||Cheat.god)return;TouchCtl.release();this.over=true;Snd.growl(1);UI.show('over');document.exitPointerLock&&document.exitPointerLock()},
loop(){TouchCtl.refresh();const dt=Math.min(this.clock.getDelta(),.05),t=this.clock.elapsedTime;if(this.started&&!this.paused&&!this.modal&&!this.over){if(Cut.active)Cut.update(dt);else{Player.update(dt);Monster.update(dt);Inter.update()}World.update(dt,t)}
this.renderer.render(this.scene,this.camera)}};

