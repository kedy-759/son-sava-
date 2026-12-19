const Snd={ctx:null,vol:.7,
resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
init(){if(this.ctx){this.resume();return}if(!(window.AudioContext||window.webkitAudioContext))return;const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.m=c.createGain();this.m.gain.value=this.vol;this.m.connect(c.destination);
const o=c.createOscillator();o.type='sawtooth';o.frequency.value=50;const g=c.createGain();g.gain.value=.008;o.connect(g).connect(this.m);o.start();
const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;
const n=c.createBufferSource();n.buffer=b;n.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=280;const ng=c.createGain();ng.gain.value=.018;n.connect(f).connect(ng).connect(this.m);n.start();
this.dr=c.createOscillator();this.dr.type='sine';this.dr.frequency.value=38;this.dg=c.createGain();this.dg.gain.value=0;this.dr.connect(this.dg).connect(this.m);this.dr.start();},
setVol(v){this.vol=v;if(this.m)this.m.gain.value=v},
noise(dur,fr,v){if(!this.ctx)return;const c=this.ctx,s=c.createBufferSource();s.buffer=this.nb;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fr;const g=c.createGain();g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);s.connect(f).connect(g).connect(this.m);s.start();s.stop(c.currentTime+dur)},
tone(f,dur,type,v,f2){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,c.currentTime);if(f2)o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+dur);const g=c.createGain();g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);o.connect(g).connect(this.m);o.start();o.stop(c.currentTime+dur)},
step(v){this.noise(.12,180+Math.random()*80,.25*v)},door(){this.noise(.9,300,.25);this.tone(90,.8,'sawtooth',.06,60)},
pick(){this.tone(660,.15,'sine',.12,990)},growl(v){this.tone(110,1.2,'sawtooth',.18*v,45);this.noise(1,400,.15*v)},slam(){this.noise(.4,120,.6);this.tone(60,.4,'square',.2,30)},
dread(i){if(this.dg)this.dg.gain.value=i*.35}};

window.GameAudio=Snd;
