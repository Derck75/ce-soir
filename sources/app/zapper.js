let zq=[],zi=0;
function zapOpen(){const L=list().filter(r=>r.cu!=='dessert');zq=L.slice().sort(()=>Math.random()-.5);zi=0;$('zap').classList.add('on');document.body.style.overflow='hidden';zapDraw()}
function zapClose(){$('zap').classList.remove('on');document.body.style.overflow='';render()}
function zcard(r,back){return`<div class="zc${back?' back':''}"${back?'':' id="zc"'}><div class="ph">${pic(r)}</div><span class="stamp y">GARDÉ</span><span class="stamp n">SUIVANT</span><div class="ov"><div class="tg2"><span>${LV[r.l].n}</span><span>${fmtT(r.tm)}</span><span>${r.a.map(a=>AP[a]).join(' · ')}</span></div><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p></div></div>`}
function zapDraw(){const r=zq[zi],n=zq[zi+1];$('zap').innerHTML=`<div class="zh"><button id="zX" aria-label="Fermer">×</button><b>Zapper</b><span class="sm" style="color:#fff;opacity:.7;width:44px;text-align:right">${zq.length?Math.min(zi+1,zq.length)+'/'+zq.length:''}</span></div>
 <div class="zs">${r?(n?zcard(n,1):'')+zcard(r):`<div class="empty" style="margin-top:40px;background:#2a2420;color:#fff">Plus rien dans cette sélection. Tes ♥ sont dans Favoris.</div>`}</div>
 ${r?`<div class="zb2"><button id="zN" aria-label="Suivant">✕</button><button class="v" id="zV">Voir la recette</button><button id="zY" aria-label="Garder en favori">♥</button></div><p class="zt">Glisse à droite pour garder, à gauche pour passer</p>`:''}`;
 const c=$('zc');if(!c)return;let x0=null,dx=0;
 c.addEventListener('pointerdown',e=>{x0=e.clientX;c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;c.style.transform=`translateX(${dx}px) rotate(${dx/20}deg)`;c.querySelector('.y').style.opacity=Math.max(0,dx/120);c.querySelector('.n').style.opacity=Math.max(0,-dx/120)});
 c.addEventListener('pointerup',()=>{if(x0===null)return;x0=null;if(Math.abs(dx)>100)zapDecide(dx>0);else if(Math.abs(dx)<6){openR(r.id)}else{c.style.transform='';c.querySelectorAll('.stamp').forEach(s=>s.style.opacity=0)}dx=0})}
function zapDecide(keep){const r=zq[zi],c=$('zc');if(!r)return;if(keep&&!favs.includes(r.id)){favs=[...favs,r.id];LS.set('favs',favs)}
 if(c&&!matchMedia('(prefers-reduced-motion: reduce)').matches){c.style.transition='transform .25s';c.style.transform=`translateX(${keep?600:-600}px) rotate(${keep?25:-25}deg)`;setTimeout(()=>{zi++;zapDraw()},220)}else{zi++;zapDraw()}}
let actx;function beep(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,actx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+t+.3);o.connect(g).connect(actx.destination);o.start(actx.currentTime+t);o.stop(actx.currentTime+t+.3)})}catch(e){}}

