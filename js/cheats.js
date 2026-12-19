const Cheat={god:false,noclip:false,inf:false,fast:false,freeze:false,open:false,keys:{},lk:false,tg:[],
init(){const d=document,mk=(t,txt,fn)=>{const e=d.createElement(t);if(txt)e.textContent=txt;if(fn)e.onclick=fn;return e};
const p=this.p=mk('div');p.id='cheat';p.className='scr hide';p.style.zIndex=20;p.appendChild(mk('h2','HİLELER'));
const g=mk('div');g.style.cssText='display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:760px';p.appendChild(g);
[['god','Ölümsüzlük'],['noclip','Noclip (duvardan geç)'],['inf','Sınırsız fener'],['fast','Hızlı koşu'],['freeze','Yaratığı dondur']].forEach(([k,n])=>{const b=mk('button','',()=>{this[k]=!this[k];this.sync()});b._k=k;b._n=n;g.appendChild(b);this.tg.push(b)});
const act=[['Pil doldur',()=>{Player.bat=100}],
['Kart + sigorta al',()=>Inter.list.filter(o=>!o.done&&/Erişim kartını|Sigortayı/.test(o.label)).forEach(o=>o.fn(o))],
['Elektriği aç',()=>{Story.hasFuse=true;Story.power=true;World.dExit.locked=false;Story.advance(5);const l=Inter.lamp;if(l){l.material.color.set(0x22ff44);l.material.emissive.set(0x22ff44)}}],
['Tüm kapıları aç',()=>World.doors.forEach(x=>{if(x!==World.dExit&&x!==World.dFront){x.locked=false;World.openDoor(x)}})],
['Yaratığı etkinleştir',()=>{Monster.enabled=true;Monster.reset()}],['Yaratığı gizle',()=>{Monster.enabled=false;Monster.g.visible=false}],
['Sinematiği geç',()=>{if(Cut.active)Cut.end()}],['Sonraki bölüm',()=>Game.nextChapter()],
['Işınlan: Giriş',()=>Player.pos.set(0,0,10)],['Işınlan: Güvenlik',()=>Player.pos.set(-6,0,-6)],['Işınlan: Koridor',()=>Player.pos.set(0,0,-5)],['Işınlan: Hasta odası',()=>Player.pos.set(6,0,-13)],['Işınlan: Servis kapısı',()=>Player.pos.set(0,0,-18)]];
act.forEach(([n,f])=>g.appendChild(mk('button',n,()=>{f();UI.toast(n,1500)})));
this.chapterBox=mk('div');this.chapterBox.style.cssText='display:flex;flex-direction:column;align-items:center;gap:8px;margin:10px auto;max-width:760px';p.appendChild(this.chapterBox);
p.appendChild(mk('button','KAPAT',()=>this.close()));p.appendChild(mk('small','O + K tuşlarıyla aç/kapat'));d.body.appendChild(p);
const bd=this.bd=mk('div','HİLE AÇIK');bd.style.cssText='position:fixed;right:8px;bottom:6px;z-index:6;color:#a33;font:11px monospace;display:none;pointer-events:none';d.body.appendChild(bd);

d.addEventListener('keydown',e=>{this.keys[e.code]=true;if(this.keys.KeyO&&this.keys.KeyK&&!this.lk){this.lk=true;this.open?this.close():this.show()}});
d.addEventListener('keyup',e=>{delete this.keys[e.code];if(!(this.keys.KeyO&&this.keys.KeyK))this.lk=false});
addEventListener('blur',()=>{this.keys={};this.lk=false});this.sync()},

refreshChapter(){
 if(!this.chapterBox)return;
 const box=this.chapterBox;box.innerHTML='';
 const h=document.createElement('h3');h.textContent='BÖLÜM '+Story.ch+' — ÖZEL HİLELER';h.style.cssText='margin:8px 0;color:#c98b83;letter-spacing:.12em';box.appendChild(h);
 const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center';box.appendChild(row);
 const add=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();UI.toast(label,1800)};row.appendChild(b)};
 const C=CH[Story.ch];
 add('Bu bölümün görevlerini tamamla',()=>{if(C){C.goals.forEach(g=>Story.flags[g.f]=g.n);Story.refreshObj();if(World.dExit)World.dExit.locked=false}else{Story.step=5;Story.hasKey=Story.hasFuse=Story.power=true;World.dSec.locked=false;World.dExit.locked=false;Story.refreshObj()}});
 add('Bu bölümdeki eşyaları vurgula',()=>{Inter.list.forEach(o=>{if(o.mesh&&o.mesh.material){o.mesh.visible=true;o.mesh.material.emissive=new THREE.Color(0x6b2b18);o.mesh.material.emissiveIntensity=.9}})});
 add('Bölüm başlangıcına dön',()=>{if(!C){Player.pos.set(0,0,10)}else{const s=C.st,x=(s[1]-(C.g[0].length-1)/2)*14,z=-s[0]*14;Player.pos.set(x,0,z)}Player.yaw=0});
 add('Yaratığı yanıma çağır',()=>{Monster.pos.set(Player.pos.x+3,0,Player.pos.z+3);Monster.state='investigate';Monster.last=[Player.pos.x,Player.pos.z];Monster.enabled=true});
},
sync(){let any=false;this.tg.forEach(b=>{const on=this[b._k];any=any||on;b.textContent=b._n+': '+(on?'AÇIK':'KAPALI')});this.bd.style.display=any?'block':'none'},
show(){if(!Game.started||Game.over||this.open)return;this.refreshChapter();this.open=true;Game.paused=false;UI.hide('pause');Game.modal=true;this.p.classList.remove('hide');if(document.exitPointerLock)document.exitPointerLock()},
close(){if(!this.open)return;this.open=false;this.p.classList.add('hide');Game.modal=false;Game.lock()}};
