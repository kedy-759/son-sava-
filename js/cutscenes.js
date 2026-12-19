const Cut={active:false,t:0,init(){this.active=false;this.t=0;return this},run(){this.active=true;this.t=0;UI.show('rec');UI.hide('hud');Snd.tone(300,.3,'square',.05);World.lights.forEach(o=>{if(o.cor)o.force=true;if(o.cor===1)o.base=.8});Monster.g.visible=true;Monster.enabled=false;Monster.pos.set(0,0,-18);Monster.yaw=0},
update(dt){this.t+=dt;const c=Game.camera,t=this.t;c.position.set(0,2.7,-1.2);c.lookAt(0,1.3,-18);
if(t>1.5&&t<5.5){Monster.pos.z=-18+(t-1.5)*3;Monster.anim+=dt*9;const s=Math.sin(Monster.anim)*.7;Monster.lL.rotation.x=s;Monster.lR.rotation.x=-s;Monster.aL.rotation.x=-s*.5;Monster.aR.rotation.x=s*.5;Monster.g.visible=true;if(Math.floor(t*2)!==Math.floor((t-dt)*2))Snd.step(.5)}
Monster.g.visible=t>1.5;if(Math.abs(t-5.5)<dt)Snd.growl(1);if(Math.abs(t-5.6)<dt)Snd.slam();
if(t>6.4)this.end()},
end(){this.active=false;UI.hide('rec');UI.show('hud');World.lights.forEach(o=>o.force=false);Monster.reset();Monster.enabled=true;Story.advance(3);UI.toast('Bir şey bu koridorda dolaşıyor...',4500)}};
