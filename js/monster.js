const Monster={home:[0,-18],homeN:4,enabled:false,state:'patrol',pos:null,yaw:0,anim:0,timer:0,goal:null,last:null,lost:0,wait:0,pn:4,path:[],pt:0,stepPh:0,
N:[[0,8],[0,-1],[0,-7],[0,-13],[0,-18],[-6,-7],[6,-13]],A:[[1],[0,2],[1,3,5],[2,4,6],[3],[2],[3]],
init(scene){const g=this.g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x2b2523,roughness:.7}),sk=new THREE.MeshStandardMaterial({color:0x8a8078,roughness:.5});
const body=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,1.1,8),m);body.position.y=1.15;body.rotation.x=.3;const head=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),sk);head.position.set(0,1.8,.2);
for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.03,6,6),new THREE.MeshBasicMaterial({color:0xff2200}));e.position.set(s*.08,1.82,.38);g.add(e)}
const limb=(x,y,len,r)=>{const p=new THREE.Group();p.position.set(x,y,0);const l=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.7,len,6),m);l.position.y=-len/2;p.add(l);g.add(p);return p};
this.aL=limb(-.35,1.55,1.3,.06);this.aR=limb(.35,1.55,1.3,.06);this.lL=limb(-.15,.8,.8,.09);this.lR=limb(.15,.8,.8,.09);
g.add(body,head);const el=new THREE.PointLight(0xff2200,.25,4);el.position.set(0,1.8,.5);g.add(el);g.traverse(o=>o.castShadow=true);g.visible=false;scene.add(g);this.pos=g.position;this.pos.set(0,0,-18)},
near(x,z,need){let b=0,bd=1e9;this.N.forEach((n,i)=>{const d=Math.hypot(n[0]-x,n[1]-z);if(d<bd&&(!need||World.los(x,z,n[0],n[1])||d<2.5)){bd=d;b=i}});return b},
bfs(a,b){const prev={[a]:-1},q=[a];while(q.length){const c=q.shift();if(c===b)break;for(const n of this.A[c])if(!(n in prev)){prev[n]=c;q.push(n)}}const p=[];for(let c=b;c!==-1&&c!==undefined;c=prev[c])p.unshift(c);return p},
moveTo(tx,tz,sp,dt){const dx=tx-this.pos.x,dz=tz-this.pos.z,d=Math.hypot(dx,dz);if(d<.05)return;this.pos.x+=dx/d*sp*dt;this.pos.z+=dz/d*sp*dt;World.resolve(this.pos,.4,true);this.yaw+=(((Math.atan2(dx,dz)-this.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*6)},
goTo(gx,gz,sp,dt){if(World.los(this.pos.x,this.pos.z,gx,gz)&&Math.hypot(gx-this.pos.x,gz-this.pos.z)<9){this.moveTo(gx,gz,sp,dt);return}
const a=this.near(this.pos.x,this.pos.z,true),b=this.near(gx,gz,true),p=this.bfs(a,b),n=this.N[p.length>1&&Math.hypot(this.N[p[0]][0]-this.pos.x,this.N[p[0]][1]-this.pos.z)<1.2?p[1]:p[0]];this.moveTo(n[0],n[1],sp,dt)},
sees(){const P=Player.pos,dx=P.x-this.pos.x,dz=P.z-this.pos.z,d=Math.hypot(dx,dz),rng=(Player.fl?17:13)*(Player.crouch?.6:1);if(d>rng&&d>2.5)return false;
const f=Math.sin(this.yaw)*dx/d+Math.cos(this.yaw)*dz/d;return(f>.3||d<2)&&World.los(this.pos.x,this.pos.z,P.x,P.z)},
update(dt){const g=this.g;g.visible=this.enabled;if(!this.enabled)return;if(Cheat.freeze){Snd.dread(0);return}
const P=Player.pos,dist=Math.hypot(P.x-this.pos.x,P.z-this.pos.z);let sp=0;
this.memory=this.memory||{x:P.x,z:P.z,vx:0,vz:0,age:99,search:0,turn:1};
if(this.sees()){
 const m=this.memory,oldX=m.x,oldZ=m.z;
 m.vx=(P.x-oldX)/Math.max(dt,.001);m.vz=(P.z-oldZ)/Math.max(dt,.001);
 m.x=P.x;m.z=P.z;m.age=0;m.search=0;
 if(this.state!=='chase')Snd.growl(Math.max(.3,1-dist/20));
 this.state='chase';this.lost=0;this.last=[P.x,P.z];
}else{
 this.memory.age+=dt;
 if(this.state!=='chase'&&Player.noise>0&&dist<Math.max(8,Player.noise*1.7)){
  this.state='investigate';this.last=[P.x,P.z];this.memory.x=P.x;this.memory.z=P.z;this.memory.age=0;this.timer=0;
 }
}
if(this.state==='chase'){
 // Predict a short distance ahead instead of blindly following the player's current position.
 const m=this.memory,lead=Math.min(1.25,dist/5),tx=P.x+Math.max(-2,Math.min(2,m.vx*.35))*lead,tz=P.z+Math.max(-2,Math.min(2,m.vz*.35))*lead;
 sp=4.15;this.goTo(tx,tz,sp,dt);
 if(!this.sees()){this.lost+=dt;if(this.lost>2.2){this.state='investigate';this.timer=0;this.last=[m.x,m.z]}}
 if(dist<1.05)Game.caught();
}else if(this.state==='investigate'){
 const target=this.last||[this.memory.x,this.memory.z],d=Math.hypot(target[0]-this.pos.x,target[1]-this.pos.z);
 if(d>.8){sp=2.9;this.goTo(target[0],target[1],sp,dt)}
 else{this.timer+=dt;this.memory.search+=dt;this.yaw+=Math.sin(this.timer*1.9)*dt*1.25;
  // A methodical sweep: inspect nearby connected rooms before giving up.
  if(this.timer>1.7){const here=this.near(this.pos.x,this.pos.z),opts=this.A[here]||[];if(opts.length){const next=opts[(Math.floor(this.memory.search/1.7)+this.memory.turn)%opts.length];const n=this.N[next];this.goTo(n[0],n[1],2.0,dt)}}
  if(this.timer>7.5){this.state='patrol';this.pn=this.near(this.pos.x,this.pos.z);this.wait=0}
 }
}else{
 const n=this.N[this.pn],d=Math.hypot(n[0]-this.pos.x,n[1]-this.pos.z);
 if(d>.8){sp=1.7;this.goTo(n[0],n[1],sp,dt)}
 else{this.wait+=dt;if(this.wait>2.3){this.wait=0;const o=this.A[this.pn]||[];if(o.length)this.pn=o[Math.floor(Math.random()*o.length)]}this.yaw+=Math.sin(this.wait*2)*dt*.8}
}
if(Math.random()<dt*.05&&dist<30)Snd.growl(Math.max(.15,1-dist/30)*.5);
for(const d of World.doors)if(!d.open&&!d.locked&&!d.type&&Math.hypot(d.x-this.pos.x,d.z-this.pos.z)<1.8)World.openDoor(d);
this.anim+=dt*sp*3;const sw=Math.sin(this.anim)*(sp>0?.7:0);this.lL.rotation.x=sw;this.lR.rotation.x=-sw;this.aL.rotation.x=-sw*.6-.2;this.aR.rotation.x=sw*.6-.2;g.rotation.y=this.yaw;
if(sp>0&&Math.sin(this.anim)*Math.sin(this.stepPh)<0)Snd.step(Math.max(0,1-dist/25)*1.5);this.stepPh=this.anim;
Snd.dread(this.state==='chase'?1:this.state==='investigate'?.7:Math.max(0,1-dist/22)*.6)},

reset(){this.pos.set(this.home[0],0,this.home[1]);this.state='patrol';this.pn=this.homeN;this.lost=0;this.timer=0;this.memory={x:this.pos.x,z:this.pos.z,vx:0,vz:0,age:99,search:0,turn:1}}};
