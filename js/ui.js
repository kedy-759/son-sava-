const UI={ready:false,$:id=>document.getElementById(id),
init(){if(this.ready)return this;this.ready=true;['hud','pause','settings','note','over','end','touch','rec'].forEach(i=>this.$(i)&&this.$(i).classList.add('hide'));this.$('menu').classList.remove('hide');return this},
show(id){this.$(id).classList.remove('hide')},hide(id){this.$(id).classList.add('hide')},
toast(t,ms=3500){const e=this.$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(this.tt);this.tt=setTimeout(()=>e.style.opacity=0,ms)},
obj(t){this.$('obj').textContent='▸ '+t},chap(t){this.$('chap').textContent=t},prompt(t){this.$('prompt').textContent=t||''},
bat(p){this.$('batf').style.width=p+'%'},
note(t,b){this.$('nt').textContent=t;this.$('nb').textContent=b;this.show('note');Game.modal=true;if(document.exitPointerLock)document.exitPointerLock()},
card(t){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:12;background:#000;color:#cfd3d0;display:flex;align-items:center;justify-content:center;font:26px Georgia;letter-spacing:.2em;text-align:center;transition:opacity 1.5s;pointer-events:none';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.style.opacity=0,4200);setTimeout(()=>d.remove(),6200)},
end(t,b){const e=this.$('end');e.querySelector('h2').textContent=t;e.querySelector('p').textContent=b;this.show('end');Game.modal=true;if(document.exitPointerLock)document.exitPointerLock()},
panel(h,p,btns){const d=document.createElement('div');d.className='scr';d.style.zIndex=15;const a=document.createElement('h2');a.textContent=h;d.appendChild(a);if(p){const q=document.createElement('p');q.textContent=p;q.style.maxWidth='520px';d.appendChild(q)}
const g=document.createElement('div');g.style.cssText='display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:420px';d.appendChild(g);btns.forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>f(d);g.appendChild(b)});
document.body.appendChild(d);Game.modal=true;if(document.exitPointerLock)document.exitPointerLock();Player.keys={};return d},
close(d){d.remove();Game.modal=false;Game.lock()},
choice(h,p,o,cb){this.panel(h,p,o.map(([id,t])=>[t,d=>{this.close(d);cb(id)}]))},
keypad(len,cb){let v='';const b=[...'1234567890'].map(n=>[n,d=>{if(v.length<len){v+=n;d.firstChild.textContent='ŞİFRE: '+v.padEnd(len,'-')}}]);b.push(['SİL',d=>{v='';d.firstChild.textContent='ŞİFRE: '+''.padEnd(len,'-')}],['TAMAM',d=>{this.close(d);cb(v)}],['İPTAL',d=>this.close(d)]);this.panel('ŞİFRE: '+''.padEnd(len,'-'),'',b)},
closeNote(){this.hide('note');Game.modal=false;Game.lock()}};
