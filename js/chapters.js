const B=0xb9b4a6,M=0x777f84,WD=0x6a5a48,ST=0x8fa4a8,G3=[0x111111,0x2a8a5a],TK=[0x1a5a3a,0x1a8a4a],S=14,GAP={w:12,o:7.2,d:4.2,l:4.2};
const PR={hall:[[-3.5,-3.5,.6,3,.6,0x555555],[3.5,-3.5,.6,3,.6,0x555555],[-3.5,3.5,.6,3,.6,0x555555],[3.5,3.5,.6,3,.6,0x555555]],
ward:[[-3.2,-3,2.4,.5,1,B],[-3.2,3,2.4,.5,1,B],[3.2,-3,2.4,.5,1,B],[3.2,3,2.4,.5,1,B],[-4.4,-4.4,.8,1.6,.8,M]],
child:[[-3,-3,1.4,.35,.8,B],[-3,3,1.4,.35,.8,B],[3,-3,1.4,.35,.8,B],[3,3,1.4,.35,.8,B],[-2.2,3.9,.5,.5,.5,0xcc4444],[-1.6,4,.5,.5,.5,0x4466cc]],
nurse:[[-3.2,-3.8,3.2,1,.9,WD],[3.6,-4.3,2.6,2.2,.5,M],[-3.2,-3.8,.1,.5,.5,0x111111,0x2a6a4a,1.3]],
op:[[0,0,2.8,.9,1.2,ST],[0,0,.4,.05,.4,0xffffff,0xffffff,2.7],[-3.5,3.5,1,.8,.6,M],[3.5,-3.5,1,.8,.6,M]],
icu:[[-3.2,-3,2.4,.5,1,B],[3.2,-3,2.4,.5,1,B],[-3.2,3,2.4,.5,1,B],[3.2,3,2.4,.5,1,B],[-4.6,-3,.1,.6,.6,...G3],[4.6,-3,.1,.6,.6,...G3]],
xray:[[3,-3,1.6,2.2,2.8,0xcfd4d6],[-3.5,3.5,.8,.9,.8,M]],
doc:[[-3.2,-3.8,2.6,1,1,WD],[3.4,-4.3,2.6,2.2,.5,M],[-4.3,3,.5,2.2,2.4,M]],
rec:[[-3.2,3,2.4,.5,1,B],[3.2,-3,2.4,.5,1,B]],
gen:[[-3,-3,2.8,1.6,2.2,0x4a5a3a],[0,4,6,.3,.3,M,0,2.4],[3.5,3.5,1,1,1,WD]],
morgue:[[-4.4,-3.2,.7,2,1.6,M],[-4.4,3.2,.7,2,1.6,M],[3,-3,2.2,.8,1,ST]],
pipes:[[-3,-3,1.4,1.4,1.4,WD],[3,3,1.4,1.4,1.4,WD],[3.4,-3.4,1,1,1,WD],[0,4,6,.3,.3,M,0,2.4]],
lab:[[-3.5,-3.2,.9,2.4,.9,...TK],[-3.5,3.2,.9,2.4,.9,...TK],[3.5,-3.2,.9,2.4,.9,...TK],[0,0,.8,.9,2.4,ST]],
arch:[[-3.4,-3,.5,2.4,3,WD],[3.4,-3,.5,2.4,3,WD],[-3.4,3,.5,2.4,3,WD],[3.4,3,.5,2.4,3,WD]],
vault:[[3.6,-3.6,1.6,1.8,1.6,0x333a3d]],cell:[[-3.2,-3,2.4,.5,1,B]],final:[[0,0,1.4,1,1.4,0x2a2a33,0x663322]],
tunnel:[[-3,-3,1.4,1,1.4,0x4a4640],[3,3,1.4,.8,1.2,0x4a4640]],store:[[-3.4,-3.5,.5,2.2,2.6,M],[3.4,-3.5,.5,2.2,2.6,M],[3,3,1.4,1,1.4,WD]],
pharm:[[-3.4,-3.5,.5,2.2,2.6,M],[3.4,-3.5,.5,2.2,2.6,M],[3,3,3,1,.8,WD]]};
const N=(t,b)=>[t,b],L=(f,n)=>({f,n});
const CH={
2:{name:'BÖLÜM 2 — PATIENT FLOORS',th:{w:['#5d665f','#79857b'],f:['#2a2d2b','#444'],fog:0x070909,lc:0xbfd8ff},g:['ahn','bhc','sHp','dxe'],st:[0,1],ex:[3,1],mh:[3,2],
goals:[{f:'key',n:1,t:'Hemşire istasyonundan servis anahtarını bul'},{f:'file',n:3,t:'Kayıp hastaların dosyalarını bul'},{f:'fuse',n:1,t:'Depodan asansör sigortasını al'},{f:'pan',n:1,t:'Asansör panelini onar'}],
cn:[[0,1,1,1,'w'],[1,1,2,1,'w'],[2,1,3,1,'w'],[0,0,0,1,'d'],[0,1,0,2,'d'],[1,0,1,1,'d'],[1,1,1,2,'l',L('key',1),'Kilitli. Servis anahtarı gerekli.'],[2,0,2,1,'d'],[2,1,2,2,'d'],[3,0,3,1,'d'],[3,1,3,2,'d'],[0,0,1,0,'d'],[1,0,2,0,'o'],[2,2,3,2,'d']],
cells:{a:{k:'ward',it:[{t:'note',f:'file',n:N('Hasta Dosyası #114 — Melek Aras','Kabul: 11 Şubat. Şikâyet: uykusuzluk. 3. hafta: "koridorda biri adımı fısıldıyor" diyor. 4. hafta: yatağı boş bulundu. Dr. Arda "taburcu edildi" yazmamı istedi.')}]},
b:{k:'ward',it:[{t:'bat'}]},n:{k:'nurse',it:[{t:'pick',f:'key',l:'Servis anahtarını al',d:[0,-2]},{t:'note',n:N('Hemşire İstasyonu — Not','Dr. Elif Kaya, Arda\'nın deneylerini bildireceğini söyledi. Son görüldüğü yer: ameliyathane katı. Kameraların yedeğini aldım. — Sevgi'),d:[2,2]}]},
c:{k:'child',it:[{t:'note',f:'file',n:N('Çocuk Servisi Defteri','Dört çocuk bir gecede kayboldu. Duvara kömürle hep aynı çizim yapılmış: uzun kollu bir gölge. Hemşire Sevgi, Arda\'nın "özel tedavi" listesini gördü; ertesi gün işten çıkarıldı.')}]},
s:{k:'store',it:[{t:'pick',f:'fuse',l:'Asansör sigortasını al'},{t:'bat',d:[2,2]}]},p:{k:'pharm',it:[{t:'note',n:N('Eczane Kayıtları','Her gece aynı sipariş: yüksek doz sakinleştirici ve "Denek 0" yazan bir kutu. Faturayı Dr. Arda imzalıyor.')}]},
d:{k:'ward',it:[{t:'note',f:'file',n:N('Hasta Listesi — Gece Vardiyası','Listedeki on iki hastanın yedisi çizilmiş. Yanına el yazısıyla: "Üçüncü kat. Bodruma indirildi."')}]},
e:{k:'ward',it:[{t:'bat'}]},x:{k:'hall',it:[{t:'use',r:'fuse',rl:'sigorta',f:'pan',l:'Asansör panelini onar',d:[3.6,-3.2]}]}}},
3:{name:'BÖLÜM 3 — THE OPERATION',th:{w:['#4a6a6a','#6a8a8a'],f:['#22302f','#3c4f4d'],fog:0x050a0a,lc:0x9fffe0},g:['oH.','iHr','.Hx','.Hd'],st:[0,1],ex:[3,1],mh:[3,2],
goals:[{f:'sw',n:3,t:'Üç elektrik anahtarını etkinleştir'},{f:'dia',n:2,t:'Doktor odasında Arda\'nın günlüklerini oku'}],
cn:[[0,1,1,1,'w'],[1,1,2,1,'w'],[2,1,3,1,'w'],[0,0,0,1,'d'],[1,0,1,1,'d'],[1,1,1,2,'d'],[2,1,2,2,'d'],[3,1,3,2,'l',L('sw',3),'Elektrik yok, kapı kilitli.'],[0,0,1,0,'d'],[1,2,2,2,'d']],
cells:{o:{k:'op',it:[{t:'sw',f:'sw',d:[3.5,3.5]}]},i:{k:'icu',it:[{t:'sw',f:'sw',d:[0,3.6]},{t:'bat',d:[0,-3.6]}]},x:{k:'xray',it:[{t:'sw',f:'sw',d:[0,3.6]}]},
r:{k:'rec',it:[{t:'note',n:N('Ameliyat Raporu','Hastanın kalp atışı durdu; yine de gözleri açıktı. Dr. Arda "devam edin" dedi. Anestezi uzmanı odayı terk etti.')}]},
d:{k:'doc',it:[{t:'note',f:'dia',d:[0,2],n:N('Dr. Arda\'nın Günlüğü I','Denek 0, sinir dokusunu çoğaltan serum karşısında dayandı. Beden artık acıyı tanımıyor. Ama akıl da onunla birlikte gidiyor.')},{t:'note',f:'dia',d:[0,-2],n:N('Dr. Arda\'nın Günlüğü II','Elif Kaya her şeyi öğrendi. Onu bodrumdaki laboratuvara indirdiler. Denek 0 onu görünce ilk kez sakinleşti. Kimse nedenini açıklayamıyor.')}]}}},
4:{name:'BÖLÜM 4 — BELOW THE HOSPITAL',th:{w:['#3a3a40','#55555d'],f:['#1c1c20','#333338'],fog:0x040405,lc:0xffb070},g:['gHm','pHb','HHH','lXc'],st:[0,1],ex:[3,1],mh:[3,0],
goals:[{f:'fuel',n:1,t:'Morgdan jeneratör yakıtını bul'},{f:'gen',n:1,t:'Jeneratörü çalıştır'},{f:'valve',n:2,t:'Soğutma vanalarını kapat'},{f:'rec',n:2,t:'Laboratuvar kayıtlarını oku'}],
cn:[[0,1,1,1,'w'],[1,1,2,1,'w'],[2,1,3,1,'w'],[2,0,2,1,'w'],[2,1,2,2,'w'],[0,0,0,1,'d'],[0,1,0,2,'d'],[1,0,1,1,'d'],[1,1,1,2,'d'],[1,0,2,0,'d'],[1,2,2,2,'d'],[3,0,3,1,'l',L('valve',2),'Soğutma sistemi açık. Vanalar kapatılmalı.'],[3,1,3,2,'d'],[2,2,3,2,'o']],
cells:{g:{k:'gen',it:[{t:'use',r:'fuel',rl:'yakıt bidonu',f:'gen',l:'Jeneratörü çalıştır'}]},m:{k:'morgue',it:[{t:'pick',f:'fuel',l:'Yakıt bidonunu al'},{t:'note',d:[3.5,3.5],n:N('Morg Kayıt Defteri','Son altı ay: 31 kayıt, 0 gömü. Cesetler gece teslim alınıyor. Defterin kenarında bir not: "Bodrum laboratuvarının kapısı soğutma yüzünden kilitli."')}]},
p:{k:'pipes',it:[{t:'sw',f:'valve',l:'Vanayı kapat'}]},b:{k:'pipes',it:[{t:'sw',f:'valve',l:'Vanayı kapat'}]},c:{k:'store',it:[{t:'bat'}]},
l:{k:'lab',it:[{t:'note',f:'rec',d:[-2.5,0],n:N('Laboratuvar Kaydı','Serum hafızayı bozuyor, bedeni değiştiriyor. Denek 0 aslında Dr. Arda\'nın kendi kardeşi Halil. Önce ona uyguladı.')},{t:'note',f:'rec',d:[2.5,0],n:N('Elif\'in Notu','Beni kardeşim arayıp bulursa: Son Koğuş\'ta bir seçim yapman gerekecek. Bütün kanıtları topla; kayıtlar ancak o zaman herkesi ikna eder.')}]}}},
5:{name:'BÖLÜM 5 — THE TRUTH',th:{w:['#3d3328','#5a4c3a'],f:['#1d1812','#352d22'],fog:0x050403,lc:0xffcc88},g:['KHT','AHA','THT','VXt'],st:[0,1],ex:[3,1],mh:[3,0],
goals:[{f:'cart',n:1,t:'Arşiv anahtarını bul'},{f:'dig',n:3,t:'Kasa şifresinin rakamlarını bul'},{f:'vault',n:1,t:'Kasanın şifresini çöz'}],
cn:[[0,1,1,1,'w'],[1,1,2,1,'w'],[2,1,3,1,'w'],[0,0,0,1,'d'],[0,1,0,2,'d'],[1,0,1,1,'l',L('cart',1),'Arşiv kilitli. Anahtar gerekli.'],[1,1,1,2,'l',L('cart',1),'Arşiv kilitli. Anahtar gerekli.'],[2,0,2,1,'o'],[2,1,2,2,'o'],[3,0,3,1,'d'],[3,1,3,2,'o'],[2,0,3,0,'o']],
cells:{K:{k:'doc',it:[{t:'pick',f:'cart',l:'Arşiv anahtarını al'}]},T:{k:'tunnel',it:[]},A:{k:'arch',it:[]},t:{k:'tunnel',it:[{t:'note',n:N('Duvar Yazısı','"Yedi gece boyunca ses geldi. Yedinci gece Halil bağırmayı bıraktı."')}]},
V:{k:'vault',it:[{t:'code',c:'472',f:'vault',n:N('Kasa — Elif\'in Dosyası','Tüm deney kayıtları ve Son Koğuş\'un yeri burada. Elif son satıra yazmış: "Halil kötü biri değil. Onu durdurma, uyandır."')}]}},
over:{'0,2':[{t:'note',f:'dig',n:N('Tünel Duvarı','Duvara çizilmiş: kasa şifresi üç haneli. Bu, ikinci hane: 7.')}],'2,0':[{t:'bat',d:[0,3.6]}],'1,0':[{t:'note',f:'dig',n:N('Arşiv Kartı A','Kasa şifresi üç haneli. Hasta koğuşlarında dört kat vardı. Birinci hane: 4.')}],'1,2':[{t:'note',f:'dig',n:N('Arşiv Kartı B','Elif şifreyi böldü. Son hane, doğum yılının son rakamı gibi: 2.')},{t:'bat',d:[2,3]}]}},
6:{name:'BÖLÜM 6 — THE LAST WARD',th:{w:['#5a3a3a','#7a4f4f'],f:['#241515','#3d2626'],fog:0x080304,lc:0xff6655},g:['cHw','H.H','rXf'],st:[0,1],ex:[2,1],mh:[2,2],
goals:[{f:'rd',n:3,t:'Son koğuştaki üç kaydı oku'},{f:'choice',n:1,t:'Son kararını ver'}],
cn:[[0,0,0,1,'o'],[0,1,0,2,'o'],[0,0,1,0,'w'],[1,0,2,0,'w'],[0,2,1,2,'w'],[1,2,2,2,'w'],[2,0,2,1,'o'],[2,1,2,2,'o']],
cells:{c:{k:'cell',it:[{t:'note',f:'rd',n:N('Elif\'in Yatağı','Yatağın başında kardeşinin el yazısı: "Seni bulacağını biliyordum. Uyanık kalmaya çalışıyorum ama serum güçlü."')}]},
w:{k:'ward',it:[{t:'note',f:'rd',n:N('Son Koğuş Kaydı','Hasta 0: Halil Arda. Hasta 1: Elif Kaya (uyutuldu). Serum durdurulamadı. Hasta 0 geceleri Elif\'in yanında nöbet tutuyor.')}]},
r:{k:'child',it:[{t:'note',f:'rd',n:N('Halil\'in Odası','Duvardaki çizimlerin hepsi aynı kadını gösteriyor: Elif. Altında çocuk yazısıyla: "Ağabey kötü değil."')}]},f:{k:'final',it:[{t:'choice',d:[2.5,2.5]}]}}}};
const Chapters={init(){let n=0;for(const k in CH){const C=CH[k];Object.values(C.cells).forEach(c=>c.it.forEach(i=>{if(i.t==='note'||i.t==='code')n++}));for(const q in C.over||{})C.over[q].forEach(i=>{if(i.t==='note')n++})}Story.total=n},
load(n){const C=CH[n],W=World,Sc=W.scene,t=C.th,R=C.g.length,Co=C.g[0].length;
Sc.children.slice().forEach(c=>{if(c!==Game.camera&&c!==Monster.g)Sc.remove(c)});W.cols=[];W.doors=[];W.lights=[];Inter.list=[];
W.tw=W.tex(t.w[0],t.w[1]);W.td=W.tex('#4a3f33','#6a5d4d');Sc.fog.color.set(t.fog);Sc.background.set(t.fog);
const X=c=>(c-(Co-1)/2)*S,Z=r=>-r*S,has=(r,c)=>r>=0&&r<R&&c>=0&&c<Co&&C.g[r][c]!=='.',cn={};
C.cn.forEach(([a,b,c,d,ty,lk,lt])=>{cn[a+','+b+'|'+c+','+d]=cn[c+','+d+'|'+a+','+b]={ty,lk,lt}});
[[0,W.tex(t.f[0],t.f[1],true),1],[3,W.tex('#2c2f2d','#444'),0]].forEach(([y,tx,f])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(Co*S+4,R*S+4),W.mat(tx,Co*3,R*3));p.rotation.x=f?-Math.PI/2:Math.PI/2;p.position.set(0,y,-(R-1)*S/2);p.receiveShadow=true;Sc.add(p)});
const door=(x,z,ax,e)=>{const d=W.door(x,z,ax,GAP[e.ty],e.ty==='l');Inter.add(d.m,[x,1.3,z],'Kapı',()=>{if(d.locked){if(e.lk&&(Story.flags[e.lk.f]||0)>=e.lk.n)d.locked=false;else{UI.toast(e.lt||'Kilitli.');Snd.tone(150,.2,'square',.08);return}}W.openDoor(d)}).keep=true};
const half=S/2;const hz=(x,z,e)=>{if(!e){W.wall(x-half,z,x+half,z);return}const g=GAP[e.ty];W.wall(x-half,z,x-g/2,z);W.wall(x+g/2,z,x+half,z);if(g<=3.2)door(x,z,'x',e)};
const vt=(x,z,e)=>{if(!e){W.wall(x,z-half,x,z+half);return}const g=GAP[e.ty];W.wall(x,z+half,x,z+g/2);W.wall(x,z-g/2,x,z-half);if(g<=3.2)door(x,z,'z',e)};
const flag=f=>{if(f){Story.flags[f]=(Story.flags[f]||0)+1;Story.refreshObj()}},nodes=[],ni={};
for(let r=0;r<R;r++)for(let c=0;c<Co;c++){if(!has(r,c))continue;const x=X(c),z=Z(r),df=C.cells[C.g[r][c]]||{k:'hall',it:[]};ni[r+','+c]=nodes.length;nodes.push([x,z]);
hz(x,z+5,has(r-1,c)?cn[r+','+c+'|'+(r-1)+','+c]:null);vt(x-5,z,has(r,c-1)?cn[r+','+c+'|'+r+','+(c-1)]:null);if(!has(r,c+1))vt(x+5,z,null);
if(!has(r+1,c)){if(C.ex[0]===r&&C.ex[1]===c){const zz=z-5;W.wall(x-5,zz,x-2,zz);W.wall(x+2,zz,x+5,zz);W.wall(x-2,zz,x-2,zz-3);W.wall(x+2,zz,x+2,zz-3);W.wall(x-2,zz-3,x+2,zz-3);
const ex=W.dExit=W.door(x,zz,'x',4,true,'exit');W.dFront=null;Inter.add(ex.m,[x,1.3,zz],'Çıkış kapısı',()=>{if(!Story.goalsDone()){UI.toast('Henüz değil: '+C.goals.find(g=>(Story.flags[g.f]||0)<g.n).t);return}if(ex.open)return;ex.locked=false;W.openDoor(ex);setTimeout(()=>Game.nextChapter(),6000)}).keep=true}else hz(x,z-5,null)}
(PR[df.k]||[]).forEach(([dx,dz,w,h,dd,col,em,y])=>{W.box(x+dx,y||h/2,z+dz,w,h,dd,new THREE.MeshStandardMaterial({color:col,roughness:.7,metalness:.2,emissive:em||0,emissiveIntensity:em?.7:0}));if(!y)W.cols.push({x0:x+dx-w/2,x1:x+dx+w/2,z0:z+dz-dd/2,z1:z+dz+dd/2,on:true})});
W.light(x,2.7,z,df.lc||t.lc,df.k==='hall'?.3:.6,15,true);
const fixtureMat=new THREE.MeshStandardMaterial({color:0x9eabb0,emissive:df.k==='hall'?0x15212a:0x34434a,emissiveIntensity:.55,roughness:.38,metalness:.22});
W.box(x,2.91,z,2.8,.08,.62,fixtureMat);
df.it.concat((C.over||{})[r+','+c]||[]).forEach(it=>{const d=it.d||[0,0],ix=x+d[0],iz=z+d[1],col={note:0xeeeecc,code:0xff8844,bat:0xffd040,pick:0xffd040,sw:0x44ff66,use:0x55aaff,choice:0xff44aa}[it.t],sz=it.t==='note'?[.3,.03,.4]:[.2,.25,.2],m=W.item(ix,.95,iz,col,...sz);
const o=Inter.add(m,[ix,.95,iz],{note:'Oku',code:'Kasayı aç',bat:'Pil al',pick:it.l,sw:it.l||'Anahtarı etkinleştir',use:it.l,choice:'Son kararı ver'}[it.t],o=>{
if(it.t==='note'){UI.note(...it.n);if(!o.seen){o.seen=true;Story.seen++;flag(it.f)}}
else if(it.t==='bat'){o.done=true;m.visible=false;Snd.pick();Player.bat=Math.min(100,Player.bat+50);UI.toast('Fener pili +50%')}
else if(it.t==='pick'||it.t==='sw'){o.done=true;m.visible=false;Snd.pick();flag(it.f);UI.toast(it.t==='sw'?(it.l||'Anahtar açıldı')+' ✓ ('+Story.flags[it.f]+')':it.l.replace(' al','')+' alındı.')}
else if(it.t==='use'){if(!(Story.flags[it.r]>0)){UI.toast('Gerekli: '+it.rl);return}if(o.done)return;o.done=true;Snd.tone(80,1.2,'sawtooth',.2,400);flag(it.f);UI.toast(it.l+' ✓')}
else if(it.t==='code'){if(o.done){UI.note(...it.n);return}UI.keypad(3,v=>{if(v===it.c){o.done=true;Snd.pick();Story.seen++;flag(it.f);UI.note(...it.n)}else{UI.toast('Yanlış şifre.');Snd.tone(150,.3,'square',.1)}})}
else if(it.t==='choice'){const all=Story.seen>=Story.total,trusted=(Story.flags.phoneTrust||0)>=2,op=[['publish','Kanıtları polise ve basına ver'],['flee','Elif\'i bırak, kaç']];if(all||trusted)op.push(['free',trusted&&!all?'Elif\'i uyandır, Halil\'i serbest bırak (gizemli adam sana yardım edecek)':'Elif\'i uyandır, Halil\'i serbest bırak']);UI.choice('SON KARAR','Topladığın kanıt: '+Story.seen+'/'+Story.total+(all?'':' — bazı kayıtlar eksik.'),op,id=>{Story.flags.choiceId=id;flag('choice');UI.toast('Kararın verildi.')})}
});if(it.t==='note'||it.t==='code'||it.t==='choice')o.keep=true})}
// Red emergency spill light gives the corridor a cinematic, reference-like focal point.
const exitCell=nodes[ni[C.ex[0]+','+C.ex[1]]];
if(exitCell){const alarm=new THREE.PointLight(0xb52b24,.85,24,1.8);alarm.position.set(exitCell[0],2.35,exitCell[1]-3);Sc.add(alarm);W.lights.push({l:alarm,base:.85,fl:true})}
Sc.add(new THREE.HemisphereLight(0x405060,0x101010,.16));
const A=nodes.map(()=>[]);C.cn.forEach(([a,b,c,d])=>{const i=ni[a+','+b],j=ni[c+','+d];A[i].push(j);A[j].push(i)});
Monster.N=nodes;Monster.A=A;const mh=ni[C.mh[0]+','+C.mh[1]];Monster.home=nodes[mh];Monster.homeN=mh;
const sp=nodes[ni[C.st[0]+','+C.st[1]]];
 // Each chapter receives a clearly interactable emergency battery near its entrance.
 const supply=W.item(sp[0]+1.8,.28,sp[1]+1.4,0xffc94d,.28,.38,.28);
 supply.material.emissive.set(0x8a4b08);supply.material.emissiveIntensity=.65;
 Inter.add(supply,[sp[0]+1.8,.28,sp[1]+1.4],'Acil fener pili al',o=>{o.done=true;o.mesh.visible=false;Player.bat=Math.min(100,Player.bat+65);Snd.pick();UI.toast('Acil pil +65%')});
 Story.cp=[sp[0],sp[1]];Story.flags={};Monster.enabled=true;Monster.reset();Player.pos.set(sp[0],0,sp[1]);Player.yaw=0;Player.pitch=0}};
