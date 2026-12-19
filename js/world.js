const World={cols:[],doors:[],lights:[],items:[],
tex(c1,c2,lines){const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.fillStyle=c1;g.fillRect(0,0,128,128);for(let i=0;i<6200;i++){g.fillStyle=Math.random()<.5?c2:'rgba(0,0,0,.14)';g.fillRect(Math.random()*128,Math.random()*128,2,2)}
if(lines){g.strokeStyle='rgba(0,0,0,.4)';for(let i=0;i<=128;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.moveTo(0,i);g.lineTo(128,i);g.stroke()}}
const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},
mat(t,rx,ry,col){const x=t.clone();x.needsUpdate=true;x.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:x,bumpMap:x,bumpScale:.22,roughness:.82,metalness:.04,color:col||0xffffff})},
box(x,y,z,w,h,d,m){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;this.scene.add(b);return b},
wall(x1,z1,x2,z2){const w=Math.abs(x2-x1)||.3,d=Math.abs(z2-z1)||.3,cx=(x1+x2)/2,cz=(z1+z2)/2;this.box(cx,1.5,cz,w,3,d,this.mat(this.tw,Math.max(w,d)/3,1));this.cols.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,on:true})},
door(x,z,ax,w,locked,type){const sz=ax==='z'?[.15,2.6,w]:[w,2.6,.15],m=this.box(x,1.3,z,sz[0],sz[1],sz[2],this.mat(this.td,1,1,0x9a8f80));
const c={x0:x-sz[0]/2,x1:x+sz[0]/2,z0:z-sz[2]/2,z1:z+sz[2]/2,on:true,door:true};this.cols.push(c);
const d={m,c,x,z,ax,w,locked,open:false,t:0,type};this.doors.push(d);return d},
openDoor(d){if(d.open)return;d.open=true;d.c.on=false;Snd.door()},
light(x,y,z,col,i,dist,fl){const l=new THREE.PointLight(col,i,dist);l.position.set(x,y,z);this.scene.add(l);const o={l,base:i,fl};this.lights.push(o);return o},
item(x,y,z,col,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6}));m.position.set(x,y,z);this.scene.add(m);return m},
resolve(p,r,ign){for(const c of this.cols){if(!c.on||(ign&&c.door))continue;const cx=Math.max(c.x0,Math.min(p.x,c.x1)),cz=Math.max(c.z0,Math.min(p.z,c.z1)),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d)}else p.x+=r}}},
los(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.4);for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;for(const c of this.cols)if(c.on&&x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1)return false}return true},
build(scene){this.scene=scene;this.tw=this.tex('#4d5750','#6b756d');this.td=this.tex('#5a4a38','#7a6a58');const tf=this.tex('#3a3d3b','#555',true);
const fl=new THREE.Mesh(new THREE.PlaneGeometry(22,34),this.mat(tf,9,14));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,-4);fl.receiveShadow=true;scene.add(fl);
const ce=new THREE.Mesh(new THREE.PlaneGeometry(22,34),this.mat(this.tex('#2c2f2d','#444'),8,12));ce.rotation.x=Math.PI/2;ce.position.set(0,3,-4);scene.add(ce);
[[-8,12,8,12],[-8,0,-8,12],[8,0,8,12],[-8,0,-2,0],[2,0,8,0],[-2,-20,-2,-8],[-2,-6,-2,0],[2,-20,2,-14],[2,-12,2,0],[-2,-20,2,-20],[-10,-4,-2,-4],[-10,-10,-2,-10],[-10,-10,-10,-4],[10,-16,10,-10],[2,-16,10,-16],[2,-10,10,-10]].forEach(w=>this.wall(...w));
this.dSec=this.door(-2,-7,'z',2,true);this.dPat=this.door(2,-13,'z',2,false);this.dExit=this.door(0,-20,'x',4,true,'exit');this.dFront=this.door(0,11.85,'x',3,true);
const wd=this.mat(this.td,1,1,0x6a5a48),mt=new THREE.MeshStandardMaterial({color:0x777f84,roughness:.4,metalness:.8}),bed=new THREE.MeshStandardMaterial({color:0xb9b4a6,roughness:.9});
// resepsiyon
this.box(-3,.55,4,5,1.1,1,wd);this.cols.push({x0:-5.5,x1:-.5,z0:3.5,z1:4.5,on:true});
for(let i=0;i<3;i++){this.box(-6.5+i*1.2,.25,9,1,.5,.5,wd);}this.box(5,.25,9.5,3,.5,.6,wd);this.cols.push({x0:3.5,x1:6.5,z0:9.2,z1:9.8,on:true});
this.box(-7.3,1.2,6,.4,2.4,1.2,mt);this.cols.push({x0:-7.5,x1:-7.1,z0:5.4,z1:6.6,on:true});
// guvenlik
this.box(-6,.5,-9,5,1,1,mt);this.cols.push({x0:-8.5,x1:-3.5,z0:-9.5,z1:-8.5,on:true});
for(let i=0;i<4;i++)this.box(-8+i*1.4,1.3,-9.2,1,.7,.1,new THREE.MeshStandardMaterial({color:0x111,emissive:0x2a6a4a,emissiveIntensity:.5}));
// hasta odasi
for(let i=0;i<2;i++){this.box(7,.5,-11.5-i*2.6,2,.5,1,bed);this.cols.push({x0:6,x1:8,z0:-12-i*2.6,z1:-11-i*2.6,on:true})}
this.box(9.5,.8,-15,.8,1.6,1.2,mt);this.cols.push({x0:9.1,x1:9.9,z0:-15.6,z1:-14.4,on:true});
const gur=this.box(4,.45,-14,.8,.1,2,mt);gur.rotation.z=.15;
const bl=new THREE.Mesh(new THREE.CircleGeometry(1,16),new THREE.MeshBasicMaterial({color:0x2a0505}));bl.rotation.x=-Math.PI/2;bl.position.set(0,.01,-9);scene.add(bl);
// isiklar
this.light(0,2.6,6,0xffe2b0,.7,14,true);this.light(0,2.6,-4,0xaac8ff,.12,10,true).cor=1;this.light(0,2.6,-12,0xaac8ff,.12,10,true).cor=1;this.light(-6,2.6,-7,0x9fffd0,.5,9);
this.light(6,2.6,-13,0xff3a30,.35,9,true);this.light(0,2.6,-17,0xffffff,0,9).cor=2;this.light(0,2.6,11,0xff2200,.4,8);
scene.add(new THREE.HemisphereLight(0x405060,0x101010,.12));},
update(dt,time){for(const d of this.doors){const tgt=d.open?1:0;d.t+=(tgt-d.t)*Math.min(1,dt*3);const s=d.t*(d.type==='exit'?2.7:d.w-.1);
if(d.type==='exit')d.m.position.y=1.3+s;else if(d.ax==='z')d.m.position.z=d.z+s;else d.m.position.x=d.x+s}
for(const o of this.lights){if(o.cor===1&&Story.power)o.base=.9;if(o.cor===2&&Story.power)o.base=.8;let f=1;if(o.fl&&Math.random()<.04+(o.force?.5:0))f=Math.random()*.3;o.l.intensity=o.base*f}}};
