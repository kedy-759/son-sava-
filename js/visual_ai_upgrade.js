/* THE LAST WARD — Visual & Creature Perception Upgrade
   Adds detailed procedural hospital props, brighter cinematic lighting,
   clearer material response, and a fairer sound/vision model. */

(() => {
  const T = THREE;
  const sceneProps = new WeakMap();

  const Mat = {
    steel: new T.MeshStandardMaterial({color:0x7c898e, metalness:.78, roughness:.28}),
    steelDark: new T.MeshStandardMaterial({color:0x303b40, metalness:.72, roughness:.34}),
    enamel: new T.MeshStandardMaterial({color:0xd8dedc, metalness:.12, roughness:.42}),
    linen: new T.MeshStandardMaterial({color:0xcbd0cd, roughness:.96}),
    linenShadow: new T.MeshStandardMaterial({color:0x879397, roughness:.98}),
    rubber: new T.MeshStandardMaterial({color:0x161c1f, roughness:.9}),
    glass: new T.MeshPhysicalMaterial({color:0x8eb6bd, metalness:.18, roughness:.12, transmission:.25, transparent:true, opacity:.7}),
    greenGlass: new T.MeshStandardMaterial({color:0x5a9483, metalness:.12, roughness:.2, transparent:true, opacity:.82, emissive:0x102a21}),
    amber: new T.MeshStandardMaterial({color:0x927044, metalness:.16, roughness:.4}),
    wood: new T.MeshStandardMaterial({color:0x55483d, roughness:.72}),
    wall: new T.MeshStandardMaterial({color:0x9ba8aa, roughness:.9}),
    dark: new T.MeshStandardMaterial({color:0x182126, roughness:.74}),
    red: new T.MeshStandardMaterial({color:0x7d2925, roughness:.52, emissive:0x4c0906, emissiveIntensity:.45}),
    blueGlow: new T.MeshStandardMaterial({color:0x9dc8d4, roughness:.25, emissive:0x4f9cae, emissiveIntensity:1.25}),
    screen: new T.MeshStandardMaterial({color:0x0a151b, roughness:.26, metalness:.18, emissive:0x143d4a, emissiveIntensity:.7}),
    curtain: new T.MeshStandardMaterial({color:0x829b9c, roughness:.95, side:T.DoubleSide, transparent:true, opacity:.72})
  };

  function addMesh(parent, geo, mat, x=0,y=0,z=0, rx=0,ry=0,rz=0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x,y,z); m.rotation.set(rx,ry,rz);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function box(parent, mat, x,y,z,w,h,d, rot=0) {
    return addMesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z,0,rot,0);
  }
  function cyl(parent, mat, x,y,z, rTop,rBot,h, seg=18, rx=0, rz=0) {
    return addMesh(parent,new T.CylinderGeometry(rTop,rBot,h,seg),mat,x,y,z,rx,0,rz);
  }
  function groupAt(scene,x,z) { const g=new T.Group(); g.position.set(x,0,z); scene.add(g); return g; }
  function wheel(g,x,y,z,r=.12) {
    cyl(g,Mat.rubber,x,y,z,r,r,.12,16,Math.PI/2,0);
    cyl(g,Mat.steelDark,x,y,z,.035,.035,.14,12,Math.PI/2,0);
    const fork=box(g,Mat.steel,x,y+.12,z,.055,.22,.055);
    fork.rotation.z=.08;
  }
  function bed(scene,x,z,angle=0) {
    const g=groupAt(scene,x,z); g.rotation.y=angle;
    // Hydraulic chassis and four independent caster assemblies.
    box(g,Mat.steelDark,0,.39,0,2.28,.16,3.85);
    box(g,Mat.steel,0,.27,0,1.9,.11,3.42);
    for(const sx of [-.92,.92]) for(const sz of [-1.58,1.58]) {
      cyl(g,Mat.steel,sx,.24,sz,.055,.075,.38,12);
      wheel(g,sx,.13,sz,.12);
    }
    // Mattress, fitted sheet, raised pillow, stitched edge and folded blanket.
    box(g,Mat.linen,0,.62,0,2.04,.34,3.52);
    box(g,Mat.enamel,0,.804,.34,1.96,.055,2.48);
    box(g,Mat.linenShadow,0,.837,-1.12,1.86,.025,.34);
    box(g,Mat.linen,0,.91,-1.48,1.12,.17,.55);
    box(g,Mat.linenShadow,0,.999,-1.48,.86,.012,.018);
    for(const sx of [-1.035,1.035]) {
      box(g,Mat.steel,sx,.68,0,.065,.34,3.5);
      box(g,Mat.steel,sx,.91,-1.72,.09,.76,.09);
      box(g,Mat.steel,sx,.91,1.72,.09,.76,.09);
      for(const sz of [-1.25,-.62,0,.62,1.25]) cyl(g,Mat.steel,sx,.83,sz,.025,.025,.15,8,Math.PI/2,0);
    }
    box(g,Mat.steel,0,.96,-1.91,2.28,.12,.12);
    box(g,Mat.steel,0,.96,1.91,2.28,.12,.12);
    // Under-bed chart holder and brake pedal.
    box(g,Mat.dark,.72,.42,.72,.38,.22,.04);
    box(g,Mat.red,-.92,.18,1.72,.25,.06,.18);
    return g;
  }
  function monitor(scene,x,z,angle=0) {
    const g=groupAt(scene,x,z); g.rotation.y=angle;
    box(g,Mat.steelDark,0,.76,0,1.62,.12,.88);
    box(g,Mat.steel,0,.84,-.08,.18,.12,.2);
    cyl(g,Mat.steel,0,1.18,-.08,.06,.08,.62,16);
    box(g,Mat.steelDark,0,1.56,-.12,1.08,.9,.16);
    box(g,Mat.dark,0,1.57,-.025,.93,.72,.025);
    // Fine ECG trace and medical readouts are drawn into a crisp display texture.
    const c=document.createElement('canvas'); c.width=512;c.height=320;const q=c.getContext('2d');
    q.fillStyle='#06141a';q.fillRect(0,0,512,320);q.strokeStyle='rgba(77,150,156,.22)';q.lineWidth=1;
    for(let xx=0;xx<512;xx+=32){q.beginPath();q.moveTo(xx,0);q.lineTo(xx,320);q.stroke()}
    for(let yy=0;yy<320;yy+=32){q.beginPath();q.moveTo(0,yy);q.lineTo(512,yy);q.stroke()}
    q.fillStyle='#9ce3c6';q.font='bold 30px monospace';q.fillText('ST MARY  /  ICU',20,34);
    q.fillStyle='#f0d6a0';q.font='bold 54px monospace';q.fillText('72',24,112);
    q.fillStyle='#80c7d8';q.font='24px monospace';q.fillText('BPM',104,110);q.fillText('SpO2  97%',24,148);
    q.strokeStyle='#62e6bd';q.lineWidth=4;q.beginPath();q.moveTo(18,220);
    for(let i=0;i<475;i+=5){const y=220+Math.sin(i*.055)*5+((i%95)<10?-Math.sin((i%95)/10*Math.PI)*55:0);q.lineTo(18+i,y)}q.stroke();
    const tex=new T.CanvasTexture(c);tex.anisotropy=8;
    const display=new T.MeshBasicMaterial({map:tex});
    box(g,display,0,1.57,-.007,.87,.67,.012);
    for(let i=0;i<4;i++) cyl(g,Mat.blueGlow,-.36+i*.23,.91,-.12,.025,.025,.025,10);
    box(g,Mat.steelDark,0,.9,.43,.9,.035,.22);
    box(g,Mat.dark,0,.945,.43,.62,.025,.14);
    return g;
  }
  function bottle(g,x,y,z,color=0x719a8f) {
    const glassMat = color===0x719a8f ? Mat.greenGlass : new T.MeshStandardMaterial({color,roughness:.25,metalness:.12,transparent:true,opacity:.86,emissive:0x101b14});
    cyl(g,glassMat,x,y,z,.085,.105,.32,16);
    cyl(g,glassMat,x,y+.19,z,.055,.085,.1,14);
    cyl(g,Mat.steelDark,x,y+.255,z,.058,.058,.055,12);
    box(g,Mat.enamel,x,y-.02,z+.106,.12,.09,.012);
  }
  function cabinet(scene,x,z,drawers=4,angle=0) {
    const g=groupAt(scene,x,z);g.rotation.y=angle;
    box(g,Mat.steelDark,0,.92,0,1.38,1.84,.72);
    for(let i=0;i<drawers;i++){
      const y=.22+i*.43;
      box(g,Mat.enamel,0,y,.38,1.23,.37,.045);
      box(g,Mat.steel,-.42,y,.414,.12,.035,.025);
      box(g,Mat.steel,.42,y,.414,.12,.035,.025);
      box(g,Mat.dark,0,y+.11,.42,.12,.025,.012);
    }
    box(g,Mat.steel,0,1.9,0,1.46,.07,.8);
    return g;
  }
  function trolley(scene,x,z,angle=0) {
    const g=groupAt(scene,x,z);g.rotation.y=angle;
    for(const sx of [-.58,.58]) for(const sz of [-.78,.78]){cyl(g,Mat.steel,sx,.48,sz,.035,.035,.78);wheel(g,sx,.13,sz,.09)}
    box(g,Mat.steel,0,.5,0,1.42,.1,1.92);
    box(g,Mat.enamel,0,.59,0,1.32,.075,1.82);
    box(g,Mat.steel,0,1.03,0,1.38,.08,1.86);
    box(g,Mat.enamel,0,1.11,0,1.28,.055,1.76);
    for(const sx of [-.48,.48]){box(g,Mat.steel,sx,1.26,-.76,.07,.38,.07);box(g,Mat.steel,sx,1.26,.76,.07,.38,.07)}
    // Supplies: sealed packs, dressing tray, ampoules and a small instrument box.
    box(g,Mat.enamel,-.25,.72,-.34,.48,.13,.42);
    box(g,Mat.amber,.28,.73,.35,.38,.16,.3);
    for(let i=0;i<3;i++)bottle(g,-.42+i*.22,.83,.3,0x719a8f);
    box(g,Mat.dark,.02,1.2,.08,.42,.08,.28);
    return g;
  }
  function shelf(scene,x,z,angle=0) {
    const g=groupAt(scene,x,z);g.rotation.y=angle;
    for(const sx of [-.68,.68])for(const sz of [-1.06,1.06])box(g,Mat.steel,sx,1,sz,.075,2,.075);
    for(const y of [.22,.75,1.28,1.81]){
      box(g,Mat.steelDark,0,y,0,1.48,.07,2.25);
      for(let i=0;i<5;i++){
        const zz=-.86+i*.43;
        if((i+y*10)%3===0)box(g,Mat.enamel,-.18,y+.16,zz,.3,.28,.24);
        else bottle(g,-.22,y+.19,zz,i%2?0x719a8f:0x9c8060);
      }
      box(g,Mat.steel,0,y+.04,1.1,1.48,.09,.06);
    }
    return g;
  }
  function sign(scene,x,z,text) {
    const c=document.createElement('canvas');c.width=768;c.height=180;const q=c.getContext('2d');
    q.fillStyle='#15252b';q.fillRect(0,0,768,180);q.fillStyle='#203941';q.fillRect(8,8,752,164);
    q.strokeStyle='#aabdc0';q.lineWidth=5;q.strokeRect(10,10,748,160);
    q.fillStyle='#dce6e2';q.font='bold 56px Arial';q.textAlign='center';q.fillText(text.toLocaleUpperCase('tr-TR'),384,112);
    q.fillStyle='#83b5bd';q.fillRect(34,135,700,4);
    const tex=new T.CanvasTexture(c);tex.anisotropy=8;
    const m=addMesh(scene,new T.PlaneGeometry(4.6,1.08),new T.MeshStandardMaterial({map:tex,roughness:.58,emissive:0x18292d,emissiveIntensity:.24}),x,2.35,z);
    return m;
  }
  function clock(scene,x,z) {
    const g=groupAt(scene,x,z);
    cyl(g,Mat.steelDark,0,2.12,0,.42,.42,.1,32,Math.PI/2,0);
    cyl(g,Mat.enamel,0,2.12,.06,.35,.35,.025,32,Math.PI/2,0);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;box(g,Mat.dark,Math.sin(a)*.27,2.12+Math.cos(a)*.27,.08,.025,.07,.012)}
    box(g,Mat.red,.02,2.12,.09,.012,.27,.012,.12);
    box(g,Mat.dark,0,2.12,.1,.22,.012,.012,-.28);
  }
  function wallLamp(scene,x,z,color=0xc7e8ed) {
    const g=groupAt(scene,x,z);
    box(g,Mat.steelDark,0,2.32,0,.34,.52,.22);
    box(g,Mat.blueGlow,0,2.32,.13,.26,.34,.035);
    const l=new T.PointLight(color,1.1,9,1.5);l.position.set(x,2.25,z+.45);scene.add(l);
  }

  // Replace the primitive room dressing with recognisable, multi-part medical assets.
  RoomDecor.room = function(scene,x,z,kind,lightColor) {
    const trim=RoomDecor.mat('upgTrim',0x637177,.54,.48);
    const warm=RoomDecor.mat('upgWood',0x4a4038,.82,.08);
    const fixture=RoomDecor.mat('upgFixture',0xc5d7d9,.24,.25,0x9cc5d4);
    // Ceiling panel with layered diffuser and a bright, soft point-light source.
    box(scene,trim,x,2.91,z,3.2,.12,.82);
    box(scene,fixture,x,2.83,z,2.84,.045,.56);
    const key=new T.PointLight(lightColor||0xb8d5df,2.0,19,1.35);key.position.set(x,2.62,z+.25);scene.add(key);
    const fill=new T.PointLight(0x92b9ca,.72,13,1.6);fill.position.set(x-4.8,1.9,z-2.4);scene.add(fill);
    // Wall service rails, cable conduits, switch plate and skirting.
    for(const side of [-1,1]){
      box(scene,Mat.steel, x+side*6.72,.32,z,.12,.22,12.7);
      box(scene,trim,x+side*6.65,1.02,z,.11,.08,11.8);
      box(scene,Mat.steelDark,x+side*6.55,1.25,z,.12,.58,.78);
      box(scene,Mat.enamel,x+side*6.48,1.3,z,.025,.34,.5);
    }
    box(scene,Mat.dark,x-5.7,1.08,z+5.65,.78,.55,.08);
    box(scene,Mat.red,x-5.7,1.32,z+5.6,.14,.08,.035);

    if(['ward','child','cell'].includes(kind)){
      bed(scene,x-3.25,z+2.5,.04);bed(scene,x+3.1,z-2.2,Math.PI);
      monitor(scene,x+5.2,z-4.65,Math.PI);
      cabinet(scene,x-5.35,z-4.5,3,.04);
      trolley(scene,x+.3,z+4.15,.15);
      // Privacy curtain with top rail, rings, pleats and weighted hem.
      box(scene,Mat.steel,x+.2,2.45,z-.1,.07,.08,5.4);
      for(let i=0;i<10;i++){
        const cx=x-2.3+i*.48;
        const panel=box(scene,Mat.curtain,cx,1.5,z-.08,.46,1.72,.035);
        panel.rotation.y=.035*Math.sin(i*2.1);
        cyl(scene,Mat.steel,cx,2.37,z-.08,.035,.035,.1,8,Math.PI/2,0);
      }
      sign(scene,x,z-6.45,kind==='child'?'Çocuk Servisi':'Yataklı Servis');
    } else if(['nurse','doc','rec'].includes(kind)){
      box(scene,warm,x-3.3,.78,z+3.55,3.7,.16,1.26);
      box(scene,Mat.wood,x-3.3,1.45,z+3.0,3.7,1.2,.14);
      monitor(scene,x-3.25,z+2.62,.04);
      cabinet(scene,x+5.3,z-3.7,5,Math.PI/2);
      shelf(scene,x+5.1,z+2.1,Math.PI/2);
      trolley(scene,x+1.0,z+.45,-.18);
      clock(scene,x-5.75,z-5.5);
      // Paper files and a desk lamp.
      for(let i=0;i<4;i++)box(scene,i%2?Mat.enamel:Mat.amber,x-4.35+i*.62,.89,z+3.2,.48,.045,.34);
      cyl(scene,Mat.steel,x-1.8,1.65,z+3.3,.045,.045,.72,12);
      box(scene,fixture,x-1.8,2.02,z+3.3,.32,.045,.28);
      sign(scene,x,z-6.45,kind==='nurse'?'Hemşire İstasyonu':'Personel / Arşiv');
    } else if(['op','icu','xray'].includes(kind)){
      bed(scene,x,z+1.1);
      monitor(scene,x+4.5,z-3.7,Math.PI);
      trolley(scene,x-4.25,z+2.85,.12);
      // Surgical light: articulated arm, circular housing and six bright lenses.
      box(scene,Mat.steel,x+2.4,2.52,z-1.0,.09,.08,1.9,.32);
      cyl(scene,Mat.steel,x+2.0,2.27,z-1.55,.56,.56,.16,32);
      cyl(scene,Mat.enamel,x+2.0,2.17,z-1.55,.46,.46,.045,32);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;const lens=addMesh(scene,new T.CircleGeometry(.085,16),Mat.blueGlow,x+2+Math.cos(a)*.29,2.14,z-1.55+Math.sin(a)*.29,-Math.PI/2,0,0);}
      const surgical=new T.PointLight(0xe4f5ff,2.8,12,1);surgical.position.set(x+2,2.1,z-1.5);scene.add(surgical);
      cyl(scene,Mat.greenGlass,x+5.35,1.1,z+3.3,.31,.31,1.55,20);
      cyl(scene,Mat.steelDark,x+5.35,1.95,z+3.3,.36,.36,.1,20);
      sign(scene,x,z-6.45,kind==='op'?'Ameliyathane':kind==='icu'?'Yoğun Bakım':'Radyoloji');
    } else if(['store','pharm'].includes(kind)){
      shelf(scene,x-4.9,z-3.3);shelf(scene,x+4.9,z-3.3,Math.PI);
      shelf(scene,x-4.9,z+3.4);cabinet(scene,x+4.9,z+3.45,5,Math.PI);
      box(scene,warm,x,.62,z,2.3,1.18,1.55);
      for(let i=0;i<4;i++)box(scene,Mat.enamel,x-.72+i*.48,1.25,z,.34,.08,.42);
      sign(scene,x,z-6.45,kind==='pharm'?'Eczane':'Tıbbi Malzeme');
    } else if(kind==='morgue'){
      for(let i=0;i<3;i++){
        const zz=z-3.6+i*3.2;
        box(scene,Mat.steelDark,x-4.7,1.02,zz,3.1,1.95,1.95);
        for(let d=0;d<3;d++){
          const yy=.42+d*.58;
          box(scene,Mat.steel,x-4.7,yy,zz+.99,2.84,.49,.08);
          box(scene,Mat.dark,x-4.7,yy+.05,zz+1.04,.48,.06,.025);
          box(scene,Mat.enamel,x-3.5,yy,zz+1.05,.05,.08,.025);
        }
      }
      trolley(scene,x+3.9,z+3.7);sign(scene,x,z-6.45,'Morg / Soğuk Oda');
    } else if(['lab','gen'].includes(kind)){
      shelf(scene,x-5.0,z-3.2);
      box(scene,Mat.steelDark,x+.8,.82,z+3.9,5.7,.16,1.25);
      box(scene,Mat.enamel,x+.8,.94,z+3.9,5.45,.08,1.08);
      for(let i=0;i<4;i++){
        const xx=x-1.25+i*1.35;
        cyl(scene,Mat.greenGlass,xx,1.35,z+3.75,.22,.22,.78,20);
        cyl(scene,Mat.steelDark,xx,1.78,z+3.75,.24,.24,.08,20);
        box(scene,Mat.enamel,xx,1.22,z+3.98,.22,.13,.025);
      }
      monitor(scene,x-1.0,z-3.6);
      for(let i=0;i<3;i++){
        cyl(scene,Mat.steel,x+4.8,1.2,z-3+i*2,.36,.36,1.85,24);
        cyl(scene,Mat.steelDark,x+4.8,2.16,z-3+i*2,.39,.39,.08,24);
        cyl(scene,Mat.greenGlass,x+4.8,2.23,z-3+i*2,.11,.11,.12,16);
      }
      sign(scene,x,z-6.45,kind==='lab'?'Araştırma Laboratuvarı':'Jeneratör Odası');
    } else if(['arch','vault','tunnel'].includes(kind)){
      cabinet(scene,x-5,z-3.35,5);cabinet(scene,x+5,z-3.35,5,Math.PI);
      shelf(scene,x-5,z+3.4);trolley(scene,x,z+3.7);
      sign(scene,x,z-6.45,kind==='vault'?'Güvenlik Kasası':'Arşiv / Servis Tüneli');
    } else {
      trolley(scene,x+4.2,z+3.45);
      cabinet(scene,x-5.2,z-3.7,3);
      sign(scene,x,z-6.45,'St. Mary / Servis Koridoru');
    }
    if(['hall','ward','child'].includes(kind)){
      wallLamp(scene,x-6.42,z-1.8,0xc4e5f4);
      wallLamp(scene,x+6.42,z+2.0,0xc4e5f4);
    }
    const alarm=box(scene,Mat.red,x+6.47,2.18,z+5.2,.16,.24,.42);
    alarm.material=Mat.red;
  };

  // Upgrade the initial reception/corridor layout as well as later chapter rooms.
  const oldBase=RoomDecor.buildBase.bind(RoomDecor);
  RoomDecor.buildBase=function(scene){
    oldBase(scene);
    monitor(scene,-3,3.15,.02);cabinet(scene,5.7,6.0,4,Math.PI/2);
    trolley(scene,5.2,-2.3,.15);shelf(scene,-6.7,-3.8);
    sign(scene,0,11.55,'St. Mary / Acil Servis');clock(scene,7.55,3.8);
    for(const z of [8,3,-2,-7,-12,-17]){
      const l=new T.PointLight(0xc4e2f0,1.2,13,1.4);l.position.set(-5.7,2.35,z);scene.add(l);
      box(scene,Mat.blueGlow,-7.83,2.26,z,.04,.35,1.1);
    }
  };

  // Brighter, softer room lights and gentler fog preserve horror contrast without hiding props.
  const oldWorldLight=World.light.bind(World);
  World.light=function(x,y,z,color,intensity,distance,fl){
    const o=oldWorldLight(x,y,z,color,Math.max(.3,intensity)*2.15,Math.max(distance,10)*1.22,fl);
    if(o && o.l){o.l.decay=1.35;o.l.distance=Math.max(distance,10)*1.22;}
    return o;
  };

  // Player-generated sound: walking is subtle, crouching is very quiet, sprinting is audible nearby.
  const oldPlayerUpdate=Player.update.bind(Player);
  Player.update=function(dt){oldPlayerUpdate(dt);const moving=(this.keys.KeyW||this.keys.KeyA||this.keys.KeyS||this.keys.KeyD||this.keys.ArrowUp||this.keys.ArrowDown||this.keys.ArrowLeft||this.keys.ArrowRight||this.joy.x||this.joy.y);
    this.tRun=!!((this.keys.ShiftLeft||TouchCtl.run)&&!this.crouch&&moving);
    this.noise=!moving?0:(this.crouch?.35:this.tRun?7.2:2.0);
  };

  // The creature needs sustained sight to identify Mert; flashlight use increases risk.
  Monster.canSeePlayer=function(){
    const dx=Player.pos.x-this.pos.x,dz=Player.pos.z-this.pos.z,d=Math.hypot(dx,dz);
    const maxRange=(Player.fl?14.5:8.2)*(Player.crouch?.66:1);
    if(d<.001||d>maxRange)return false;
    const forward=(Math.sin(this.yaw)*dx+Math.cos(this.yaw)*dz)/d;
    const fov=Player.crouch?.58:.43; // narrower cone than the previous near-180 degree awareness
    return forward>fov && World.los(this.pos.x,this.pos.z,Player.pos.x,Player.pos.z);
  };
  Monster.update=function(dt){
    if(!this.enabled||!this.g)return;
    const now=performance.now()/1000,P=Player.pos,dx=P.x-this.pos.x,dz=P.z-this.pos.z,dist=Math.hypot(dx,dz);
    if(Cheat.freeze||now<(this.stunUntil||0)){this.g.visible=false;Snd.dread(0);return;}
    this.g.visible=true;
    const m=this.memory||(this.memory={x:this.pos.x,z:this.pos.z,vx:0,vz:0,age:99,search:0,visual:0,hearCooldown:0});
    m.hearCooldown=Math.max(0,(m.hearCooldown||0)-dt);
    const seen=this.canSeePlayer();
    if(seen){
      m.visual=(m.visual||0)+dt;
      if(m.visual>.78){
        const vx=(P.x-m.x)/Math.max(dt,.001),vz=(P.z-m.z)/Math.max(dt,.001);
        m.vx=m.vx*.72+vx*.28;m.vz=m.vz*.72+vz*.28;
        m.x=P.x;m.z=P.z;m.age=0;this.last=[P.x,P.z];
        if(this.state!=='chase')Snd.growl(Math.max(.2,1-dist/22));
        this.state='chase';this.lost=0;
      }
    } else {
      m.visual=Math.max(0,(m.visual||0)-dt*1.35);m.age+=dt;
      // Sound only gives an approximate location. Walls muffle footsteps and repeated updates are throttled.
      const soundRadius=Player.crouch?1.6:Player.tRun?11.5:3.6;
      const muffled=World.los(this.pos.x,this.pos.z,P.x,P.z)?1:.56;
      if(Player.noise>.15&&dist<soundRadius*muffled&&m.hearCooldown<=0&&this.state!=='chase'){
        this.state='investigate';
        const jitter=(Math.random()-.5)*(Player.tRun?2.8:1.5);
        this.last=[P.x+jitter,P.z+(Math.random()-.5)*1.8];
        m.x=this.last[0];m.z=this.last[1];m.age=0;m.hearCooldown=1.75;this.timer=0;
      }
    }
    let speed=0;
    if(this.state==='chase'){
      // Pursuit is deliberately slower than a sprinting detective and no longer predicts far ahead.
      const lead=Math.min(.65,dist/10),tx=m.x+Math.max(-.65,Math.min(.65,m.vx*.09))*lead,tz=m.z+Math.max(-.65,Math.min(.65,m.vz*.09))*lead;
      speed=seen?2.55:2.2;this.travel(tx,tz,speed,dt);
      if(!seen){this.lost=(this.lost||0)+dt;if(this.lost>3.5){this.state='investigate';this.last=[m.x,m.z];this.timer=0;m.search=0}}
      else this.lost=0;
      if(dist<.88&&World.los(this.pos.x,this.pos.z,P.x,P.z))Game.caught();
    } else if(this.state==='investigate'){
      const target=this.last||[m.x,m.z],d=Math.hypot(target[0]-this.pos.x,target[1]-this.pos.z);
      if(d>1.05){speed=1.85;this.travel(target[0],target[1],speed,dt)}
      else {
        this.timer=(this.timer||0)+dt;m.search=(m.search||0)+dt;
        this.yaw+=Math.sin(this.timer*.8)*dt*.56;
        const node=this.nearestNode(this.pos.x,this.pos.z),neighbors=this.A[node]||[];
        if(this.timer>2.8&&neighbors.length){
          const interval=Math.floor((this.timer-2.8)/3.5),next=neighbors[interval%neighbors.length],p=this.N[next];
          if(this.timer%3.5<1.6)this.travel(p[0],p[1],1.45,dt);
        }
        // Give the player a real escape window after losing sight.
        if(this.timer>12.5){this.state='patrol';this.pn=node;this.wait=0;this.timer=0;this.lost=0;}
      }
    } else {
      const node=this.N[this.pn]||this.N[0],d=Math.hypot(node[0]-this.pos.x,node[1]-this.pos.z);
      if(d>.95){speed=1.35;this.travel(node[0],node[1],speed,dt)}
      else {
        this.wait=(this.wait||0)+dt;
        if(this.wait>4.2){this.wait=0;const opts=this.A[this.pn]||[];
          if(opts.length){let best=opts[0],score=Infinity;for(const v of opts){const visits=(this.visits&&this.visits[v])||0,dd=Math.hypot(this.N[v][0]-P.x,this.N[v][1]-P.z);const s=visits*4+Math.abs(dd-7);if(s<score){score=s;best=v}}
            this.visits=this.visits||{};this.visits[best]=(this.visits[best]||0)+1;this.pn=best;}}
        this.yaw+=Math.sin(this.wait*.8)*dt*.32;
      }
    }
    // It can open only nearby ordinary, unlocked doors; no distant awareness or magical tracking.
    for(const d of World.doors){if(!d.open&&!d.locked&&!d.type&&Math.hypot(d.x-this.pos.x,d.z-this.pos.z)<1.35)World.openDoor(d)}
    this.anim=(this.anim||0)+dt*Math.max(.4,speed)*2.7;
    const sw=Math.sin(this.anim)*(speed>0?.48:0);
    if(this.lL)this.lL.rotation.x=sw;if(this.lR)this.lR.rotation.x=-sw;
    if(this.aL)this.aL.rotation.x=-sw*.55-.1;if(this.aR)this.aR.rotation.x=sw*.55-.1;
    this.g.rotation.y=this.yaw;
    if(speed>0&&Math.sin(this.anim)*Math.sin(this.stepPh||0)<0)Snd.step(Math.max(.08,1-dist/25)*.75);
    this.stepPh=this.anim;
    Snd.dread(this.state==='chase'?.7:this.state==='investigate'?.42:Math.max(0,1-dist/26)*.3);
  };
  const oldMonsterReset=Monster.reset.bind(Monster);
  Monster.reset=function(){oldMonsterReset();this.memory={x:this.pos.x,z:this.pos.z,vx:0,vz:0,age:99,search:0,visual:0,hearCooldown:0};this.visits={};this.lost=0;this.timer=0;};

  // Renderer: lift mid-tones, use softer fog and a more stable shadow budget.
  const oldGameInit=Game.init.bind(Game);
  Game.init=function(){this.q=1.25;oldGameInit();if(this.renderer){this.renderer.toneMappingExposure=1.58;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)*this.q);this.renderer.shadowMap.autoUpdate=true;}
    if(this.scene){this.scene.fog=new T.FogExp2(0x101a20,.026);this.scene.background=new T.Color(0x101a20);
      const hemi=new T.HemisphereLight(0xb6d7e8,0x38434a,.58);this.scene.add(hemi);
      const ambient=new T.AmbientLight(0x93aab5,.42);this.scene.add(ambient);
      const key=new T.DirectionalLight(0xc8e0ed,1.0);key.position.set(-7,12,9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-25;key.shadow.camera.right=25;key.shadow.camera.top=25;key.shadow.camera.bottom=-25;this.scene.add(key);
    }
  };


  // Turn the remaining floating placeholder cubes into readable 3D interactable props.
  function makePickup(label,pos) {
    const g=new T.Group(),x=pos[0],y=pos[1],z=pos[2];
    const add=(geo,mat,px,py,pz,rx=0,ry=0,rz=0)=>addMesh(g,geo,mat,px,py,pz,rx,ry,rz);
    const low=String(label||'').toLocaleLowerCase('tr-TR');
    const paper=low.includes('oku')||low.includes('not')||low.includes('defter')||low.includes('dosya')||low.includes('zarf')||low.includes('kanıt');
    const battery=low.includes('pil')||low.includes('batarya');
    const medicine=low.includes('serum')||low.includes('ilk yardım')||low.includes('kit');
    const key=low.includes('anahtar')||low.includes('kart')||low.includes('erişim');
    const switcher=low.includes('vana')||low.includes('jeneratör')||low.includes('panel')||low.includes('pano')||low.includes('sigorta')||low.includes('çalıştır')||low.includes('etkinleştir')||low.includes('son kararı');
    const keypad=low.includes('kasa')||low.includes('şifre');
    const fuel=low.includes('yakıt')||low.includes('bidon');
    if(paper){
      box(g,Mat.steelDark,0,.035,0,.66,.07,.86,.035);
      box(g,Mat.enamel,0,.08,0,.58,.018,.76,.035);
      box(g,Mat.amber,0,.096,-.34,.22,.012,.06);
      for(let i=0;i<6;i++)box(g,Mat.linenShadow,-.02,.098,-.23+i*.095,.43-(i%3)*.04,.008,.012);
      box(g,Mat.steel,0,.13,-.39,.16,.045,.035);
      box(g,Mat.red,.22,.103,.3,.07,.012,.07);
    } else if(battery){
      cyl(g,Mat.steelDark,0,.18,0,.17,.17,.38,24);
      cyl(g,Mat.enamel,0,.18,0,.145,.145,.34,24);
      cyl(g,Mat.steel,0,.39,0,.09,.09,.05,18);
      box(g,Mat.red,0,.2,.149,.19,.09,.012);
      box(g,Mat.dark,0,.08,.152,.13,.025,.012);
    } else if(medicine){
      if(low.includes('kit')||low.includes('yardım')){
        box(g,Mat.enamel,0,.11,0,.56,.22,.42);
        box(g,Mat.red,0,.235,0,.11,.035,.44);
        box(g,Mat.red,0,.235,0,.56,.035,.11);
        box(g,Mat.steelDark,0,.25,-.17,.2,.025,.05);
      } else {
        cyl(g,Mat.greenGlass,0,.18,0,.11,.14,.34,20);
        cyl(g,Mat.enamel,0,.37,0,.07,.07,.07,16);
        cyl(g,Mat.steelDark,0,.43,0,.075,.075,.07,16);
        box(g,Mat.enamel,0,.15,.13,.14,.09,.012);
        box(g,Mat.red,0,.15,.139,.025,.065,.012);
      }
    } else if(key){
      box(g,Mat.enamel,0,.12,0,.48,.045,.3);
      box(g,Mat.blueGlow,-.12,.15,-.02,.13,.012,.1);
      cyl(g,Mat.steel,0,.16,.2,.09,.09,.035,20,Math.PI/2,0);
      box(g,Mat.steel,.02,.16,.34,.045,.045,.25);
      for(let i=0;i<3;i++)box(g,Mat.steel,.05+i*.07,.13,.43,.025,.04,.06);
    } else if(fuel){
      cyl(g,Mat.amber,0,.2,0,.18,.21,.42,24);
      cyl(g,Mat.steelDark,0,.43,0,.08,.08,.06,16);
      box(g,Mat.steel,0,.48,-.01,.28,.045,.09);
      box(g,Mat.red,0,.19,.19,.2,.1,.02);
    } else if(keypad){
      box(g,Mat.steelDark,0,.22,0,.58,.44,.18);
      box(g,Mat.dark,0,.26,.105,.46,.25,.025);
      box(g,Mat.blueGlow,0,.35,.125,.3,.07,.014);
      for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++)cyl(g,Mat.steel,-.14+xx*.14,.17-yy*.055,.14,.025,.025,.025,10,Math.PI/2,0);
      box(g,Mat.red,.22,.17,.14,.055,.055,.025);
    } else if(switcher){
      box(g,Mat.steelDark,0,.2,0,.62,.4,.22);
      box(g,Mat.enamel,0,.22,.12,.5,.27,.025);
      for(let i=0;i<3;i++){
        cyl(g,i===0?Mat.red:Mat.blueGlow,-.17+i*.17,.27,.16,.045,.045,.025,16,Math.PI/2,0);
        cyl(g,Mat.steelDark,-.17+i*.17,.38,.16,.018,.018,.16,12,0,0);
      }
      box(g,Mat.red,.2,.22,.16,.07,.07,.025);
    } else {
      box(g,Mat.steelDark,0,.12,0,.42,.24,.34);
      box(g,Mat.enamel,0,.25,0,.34,.035,.27);
      box(g,Mat.amber,0,.28,-.03,.18,.02,.1);
    }
    g.position.set(x,y-.08,z);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
    return g;
  }
  function upgradeInteractionItems(){
    if(!Inter||!Inter.list)return;
    for(const o of Inter.list){
      if(o.keep||!o.mesh||!o.pos||o._visualUpgraded)continue;
      const label=o.label||'';
      if(!/oku|not|defter|dosya|zarf|kanıt|pil|batarya|serum|ilk yardım|kit|anahtar|kart|erişim|vana|jeneratör|panel|pano|sigorta|etkinleştir|son kararı|kasa|şifre|yakıt|bidon/i.test(label))continue;
      const old=o.mesh,model=makePickup(label,o.pos);
      if(old.parent)old.parent.remove(old);
      World.scene.add(model);o.mesh=model;o._visualUpgraded=true;
      const fn=o.fn;
      o.fn=function(...args){const result=fn.apply(this,args);if(o.done)model.visible=false;return result};
    }
  }
  const oldInterInit=Inter.init.bind(Inter);
  Inter.init=function(){oldInterInit();upgradeInteractionItems()};
  const oldChapterLoad=Chapters.load.bind(Chapters);
  Chapters.load=function(n){
    oldChapterLoad(n);upgradeInteractionItems();
    // Chapter loading rebuilds scene children, so restore the global fill/key lights.
    const hemi=new T.HemisphereLight(0xb6d7e8,0x38434a,.52);World.scene.add(hemi);
    const ambient=new T.AmbientLight(0x93aab5,.36);World.scene.add(ambient);
    const key=new T.DirectionalLight(0xc8e0ed,.86);key.position.set(-7,12,9);key.castShadow=true;
    key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-25;key.shadow.camera.right=25;key.shadow.camera.top=25;key.shadow.camera.bottom=-25;World.scene.add(key);
    if(World.scene.fog)World.scene.fog.density=.026;
  };

  // Less opaque vignette keeps the stronger practical lights and detailed props visible.
  const style=document.createElement('style');
  style.textContent=`
    #fx{opacity:.52!important;background:radial-gradient(ellipse at 50% 46%,rgba(2,7,11,0) 22%,rgba(2,7,11,.08) 58%,rgba(0,0,0,.58) 100%),linear-gradient(90deg,rgba(42,77,99,.10),transparent 26%,transparent 74%,rgba(42,77,99,.10))!important}
    canvas#c{filter:brightness(1.10) contrast(1.055) saturate(1.06)}
    #hud{text-shadow:0 2px 8px #000,0 0 15px #000}
  `;
  document.head.appendChild(style);
})();
