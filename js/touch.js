const TouchCtl={on:false,mode:'auto',coarse:false,touched:false,vis:null,joy:{x:0,y:0},run:false,crouch:false,jid:null,lid:null,lx:0,ly:0,cx:0,cy:0,R:50,
init(){const $=UI.$,zl=$('zl'),zr=$('zr');this.jb=$('joy');this.kn=this.jb.firstElementChild;
this.coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!this.touched){this.touched=true;if(this.mode==='auto')this.apply(this.want())}},true);
addEventListener('contextmenu',e=>e.preventDefault());['gesturestart','gesturechange'].forEach(g=>document.addEventListener(g,e=>e.preventDefault()));
addEventListener('blur',()=>this.release());
// sol bölge: yüzen joystick (yalnızca hareket)
zl.addEventListener('pointerdown',e=>{if(this.jid!==null)return;this.jid=e.pointerId;zl.setPointerCapture(e.pointerId);const s=this.jb.offsetWidth,l=Math.max(0,Math.min(innerWidth-s,e.clientX-s/2)),t=Math.max(0,Math.min(innerHeight-s,e.clientY-s/2));
this.jb.style.left=l+'px';this.jb.style.top=t+'px';this.jb.style.bottom='auto';this.cx=l+s/2;this.cy=t+s/2;this.R=s*.4;this.jb.classList.add('act');this.moveJoy(e)});
zl.addEventListener('pointermove',e=>{if(e.pointerId===this.jid)this.moveJoy(e)});
['pointerup','pointercancel'].forEach(n=>zl.addEventListener(n,e=>{if(e.pointerId===this.jid)this.relJoy()}));
// sağ bölge: kamera (yalnızca bakış)
zr.addEventListener('pointerdown',e=>{if(this.lid!==null)return;this.lid=e.pointerId;zr.setPointerCapture(e.pointerId);this.lx=e.clientX;this.ly=e.clientY});
zr.addEventListener('pointermove',e=>{if(e.pointerId!==this.lid)return;const dx=e.clientX-this.lx,dy=e.clientY-this.ly;this.lx=e.clientX;this.ly=e.clientY;
if(typeof Game!=='undefined'&&Game.playing()&&!Cut.active){Player.yaw-=dx*.0055*Player.sens;Player.pitch=Math.max(-1.4,Math.min(1.4,Player.pitch-dy*.0055*Player.sens))}});
['pointerup','pointercancel'].forEach(n=>zr.addEventListener(n,e=>{if(e.pointerId===this.lid)this.lid=null}));
// butonlar
const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();fn(e)});
const hold=(id,on,off)=>{const b=$(id),end=()=>{b.classList.remove('act');off()};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('act');on()});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,end))};
tap('tE',()=>{if(Game.playing())Inter.use()});tap('tF',()=>{if(Game.playing())Player.toggleFl()});
tap('tC',()=>{this.crouch=!this.crouch;$('tC').classList.toggle('on',this.crouch)});tap('tP',()=>Game.pause());
hold('tR',()=>this.run=true,()=>this.run=false);
this.setMode('auto')},
want(){return this.mode==='on'||(this.mode==='auto'&&(this.coarse||this.touched))},
setMode(m){this.mode=m;this.apply(this.want())},
apply(v){this.on=v;if(typeof Game!=='undefined')Game.isTouch=v;document.body.classList.toggle('touch',v);if(!v)this.release();this.vis=null;
const h=UI.$('hint');if(h)h.textContent=v?'Sol taraf: hareket · Sağ taraf: bakış · E: etkileşim · F: fener · KOŞ: basılı tut · EĞİL: aç/kapat':'WASD hareket · Fare bakış · E etkileşim · F fener · Shift koş · Ctrl eğil · Esc duraklat'},
moveJoy(e){let dx=(e.clientX-this.cx)/this.R,dy=(e.clientY-this.cy)/this.R;const d=Math.hypot(dx,dy),m=Math.min(1,d),a=Math.atan2(dy,dx);
const dz=.12;this.joy.x=d<dz?0:Math.cos(a)*m;this.joy.y=d<dz?0:Math.sin(a)*m;this.kn.style.transform=`translate(${Math.cos(a)*m*this.R}px,${Math.sin(a)*m*this.R}px)`},
relJoy(){this.jid=null;this.joy.x=this.joy.y=0;this.kn.style.transform='';this.jb.style.left=this.jb.style.top=this.jb.style.bottom='';this.jb.classList.remove('act')},
release(){this.relJoy();this.lid=null;this.run=false;UI.$('tR').classList.remove('act')},
refresh(){const v=this.on&&Game.started&&!Cut.active&&!Game.paused&&!Game.over&&!Game.modal;if(v===this.vis)return;this.vis=v;UI.$('touch').classList.toggle('hide',!v);if(!v)this.release()},
fs(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;try{if(f)f.call(d)}catch(e){}}};
