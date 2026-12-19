const Player={pos:null,yaw:0,pitch:0,keys:{},crouch:false,tRun:false,bat:100,fl:false,sens:1,stepT:0,noise:0,bob:0,joy:TouchCtl.joy,h:1.7,
init(cam,scene){this.cam=cam;this.pos=new THREE.Vector3(0,0,10);cam.rotation.order='YXZ';scene.add(cam);
this.spot=new THREE.SpotLight(0xfff0d0,1.6,22,.5,.5,1.2);this.spot.castShadow=true;this.spot.shadow.mapSize.set(2048,2048);this.spot.visible=false;cam.add(this.spot);cam.add(this.spot.target);this.spot.target.position.set(0,0,-5);
document.addEventListener('keydown',e=>{this.keys[e.code]=true;if(e.code==='KeyE'&&Game.playing())Inter.use();if(e.code==='KeyF'&&Game.playing())this.toggleFl();if(e.code==='ControlLeft')e.preventDefault()});
document.addEventListener('keyup',e=>this.keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement&&Game.playing()){this.yaw-=e.movementX*.0022*this.sens;this.pitch=Math.max(-1.4,Math.min(1.4,this.pitch-e.movementY*.0022*this.sens))}});},
toggleFl(){if(this.bat<=0&&!this.fl){UI.toast('Pil bitti.');return}this.fl=!this.fl;this.spot.visible=this.fl;Snd.tone(1200,.05,'square',.05)},
update(dt){const k=this.keys;this.crouch=!!(k.ControlLeft||k.KeyC||TouchCtl.crouch);
let fw=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-this.joy.y,st=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+this.joy.x;
const mag=Math.hypot(fw,st),mv=mag>.05;if(mag>1){fw/=mag;st/=mag}
const run=(k.ShiftLeft||TouchCtl.run)&&!this.crouch&&mv,sp=(this.crouch?1.45:run?5.15:2.95)*(Cheat.fast?2.2:1);
const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);this.pos.x+=(-sy*fw+cy*st)*sp*dt;this.pos.z+=(-cy*fw-sy*st)*sp*dt;if(!Cheat.noclip)World.resolve(this.pos,.35,false);
this.noise=!mv?0:this.crouch?1.5:run?13:5;this.h+=((this.crouch?1.05:1.7)-this.h)*Math.min(1,dt*8);
if(mv){this.bob+=dt*sp*2.4;this.stepT-=dt*sp;if(this.stepT<=0){this.stepT=1.6;Snd.step(run?1.2:.6)}}
this.cam.position.set(this.pos.x,this.h+(mv?Math.sin(this.bob)*.04:0),this.pos.z);this.cam.rotation.set(this.pitch,this.yaw,0);
if(this.fl){this.bat=Cheat.inf?100:Math.max(0,this.bat-dt*.35);if(this.bat<=0){this.fl=false;this.spot.visible=false;UI.toast('Fener söndü.')}this.spot.intensity=this.bat<15?1.6*(Math.random()<.2?.3:1):1.6}UI.bat(this.bat)}};
