// ---------- filtres ----------
function visible(r){return!ecarts().some(([t,s])=>contient(r,t,s))}
const NORM=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const STOPW=new Set(['avec','pour','des','les','une','quelque','chose','dans','sans','faire','fais','moi','envie','manger','soir','recette','recettes','qui','que','quoi','minutes','minute','min','max','moins','plus','rapide','vite']);
function qParse(q){const n=NORM(q);const m=n.match(/(\d+)\s*(?:min|minutes|mn|')/);const max=m?+m[1]:/rapide|vite/.test(n)?15:0;const w=n.replace(/\d+\s*(min\w*|mn|')?/g,' ').split(/[^a-z]+/).filter(x=>x.length>2&&!STOPW.has(x)).map(x=>x.replace(/(x|s)$/,''));return{max,w}}
function qMatch(r,Q){if(Q.max&&r.tm>Q.max)return false;if(!Q.w.length)return true;const hay=NORM(r.t+' '+r.d+(r.pan?' tout dans le panier un seul bac':'')+' '+(CU[r.cu]||'')+' '+r.a.map(a=>AP[a]).join(' ')+' '+r.i.map(x=>x[2]).join(' '));return Q.w.every(w=>hay.includes(w))}
const zeroEffort=r=>r.fz||FZ.has(r.id)||(ta(r)<=5&&vx(r)<=2);

// Rien de noté à la maison : « Il manque 6 » partout n'apprendrait rien, on montre comment ça se cuit
const stockVide=()=>!Object.values(home).some(Boolean);
function card(r){const f=favs.includes(r.id),m=stockScore(r).miss.length;return`<div class="card"><button class="cdo" data-o="${r.id}" aria-label="${esc(r.t)}"><div class="ph">${pic(r)}<span class="bdgs">${likedBy(r).map(p=>`<span class="bper p${p}">${esc(pn(p))}</span>`).join('')}${r.pan?`<span class="bpan">Un seul bac</span>`:''}${r.bx?'<span class="bgam">Gamelle</span>':''}</span></div><span class="tm">${fmtT(r.tm)}</span><h3>${esc(r.t)}</h3><div class="mt">${m?stockVide()?AP[r.a[0]]||'':`<span>Il manque ${m}</span>`:'<span class="ok">✓ À la maison</span>'}</div></button><button class="fav" data-f="${r.id}" aria-pressed="${f}" aria-label="Favori">${IC.heart(f)}</button></div>`}

function showInst(){return /iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches&&!LS.get('instX',0)}
