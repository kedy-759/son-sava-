const Inter={list:[],inited:false,
add(mesh,pos,label,fn){const o={mesh,pos,label,fn,done:false};this.list.push(o);return o},
init(){if(this.inited)return;this.inited=true;const W=World,S=Story,take=(o)=>{o.done=true;o.mesh.visible=false;Snd.pick()};
this.add(W.item(-3.5,1.15,4,0x33ddff,.3,.02,.2),[-3.5,1.15,4],'Erişim kartını al',o=>{take(o);S.hasKey=true;W.dSec.locked=false;S.advance(1);UI.toast('Güvenlik Odası erişim kartı.')});
this.add(W.item(-2,1.12,4.2,0xeeeecc,.3,.02,.4),[-2,1.12,4.2],'Defteri oku',()=>UI.note(...S.notes.lobby));
this.add(W.item(5,.6,9.5,0xffd040,.15,.2,.15),[5,.6,9.5],'Pil al',o=>{take(o);Player.bat=Math.min(100,Player.bat+50);UI.toast('Fener pili +50%')});
this.add(W.item(-8,1.02,-9.6,0xeeeecc,.3,.02,.4),[-8,1.02,-9.6],'Notu oku',()=>UI.note(...S.notes.sec));
this.add(W.item(-4.5,1.05,-9,0xffffff,.2,.05,.12),[-4.5,1.05,-9],'Kaseti izle',o=>{if(S.step<2){UI.toast('Önce ne bulduğuna bak.')}if(o.done)return;o.done=true;Cut.run()});
this.add(W.item(9.5,1.7,-15,0xffcc00,.1,.1,.35),[9.5,1.7,-15],'Sigortayı al',o=>{take(o);S.hasFuse=true;if(S.step>=3)S.advance(4);UI.toast('Sigorta alındı.')});
this.add(W.item(4,.65,-11.5,0xffd040,.15,.2,.15),[4,.65,-11.5],'Pil al',o=>{take(o);Player.bat=Math.min(100,Player.bat+50);UI.toast('Fener pili +50%')});
const lamp=this.lamp=W.item(1.85,1.8,-4,0xff2200,.05,.1,.1);
this.add(W.item(1.9,1.4,-4,0x444444,.1,.7,.6),[1.9,1.4,-4],'Elektrik panosu',()=>{if(!S.hasFuse||S.step<4){UI.toast(S.hasFuse?'Önce kaydı izlemelisin.':'Sigorta eksik.');return}if(S.power)return;S.power=true;S.advance(5);W.dExit.locked=false;lamp.material.color.set(0x22ff44);lamp.material.emissive.set(0x22ff44);Snd.tone(80,1.5,'sawtooth',.2,400);UI.toast('Elektrik geri geldi.')}).keep=true;
this.add(W.dSec.m,[-2,1.3,-7],'Güvenlik kapısı',()=>{if(W.dSec.locked){UI.toast('Kilitli. Erişim kartı gerekli.');Snd.tone(150,.2,'square',.08);return}W.openDoor(W.dSec)}).keep=true;
this.add(W.dPat.m,[2,1.3,-13],'Hasta odası kapısı',()=>W.openDoor(W.dPat)).keep=true;
this.add(W.dExit.m,[0,1.3,-20],'Servis kapısı',()=>{if(W.dExit.locked){UI.toast('Elektrik yok. Kapı çalışmıyor.');return}W.openDoor(W.dExit);setTimeout(()=>Game.nextChapter(),3500)}).keep=true;
this.add(W.dFront.m,[0,1.3,12],'Ana giriş',()=>UI.toast('Arkandan kilitlendi. Geri dönüş yok.')).keep=true},
cur:null,
update(){let b=null,bd=2.3;const c=Game.camera,fwd=new THREE.Vector3();c.getWorldDirection(fwd);for(const o of this.list){if(o.done&&!o.keep)continue;const dx=o.pos[0]-c.position.x,dz=o.pos[2]-c.position.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fwd.x+dz*fwd.z)/d>.55){bd=d;b=o}
if(!o.keep&&!o.done)o.mesh.position.y+=Math.sin(performance.now()/400)*.0004}this.cur=b;UI.prompt(b&&!Cut.active?(Game.isTouch?'● ':'[E] ')+b.label:'');UI.$('tE').classList.toggle('rdy',!!b&&!Cut.active)},
use(){if(this.cur&&!Cut.active)this.cur.fn(this.cur)}};
