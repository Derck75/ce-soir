// ---------- filtres ----------
function visible(r){const ex=excluded();return !r.x.some(t=>ex.includes(t))}
const NORM=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const STOPW=new Set(['avec','pour','des','les','une','quelque','chose','dans','sans','faire','fais','moi','envie','manger','soir','recette','recettes','qui','que','quoi','minutes','minute','min','max','moins','plus','rapide','vite']);
function qParse(q){const n=NORM(q);const m=n.match(/(\d+)\s*(?:min|minutes|mn|')/);const max=m?+m[1]:/rapide|vite/.test(n)?15:0;const w=n.replace(/\d+\s*(min\w*|mn|')?/g,' ').split(/[^a-z]+/).filter(x=>x.length>2&&!STOPW.has(x)).map(x=>x.replace(/(x|s)$/,''));return{max,w}}
function qMatch(r,Q){if(Q.max&&r.tm>Q.max)return false;if(!Q.w.length)return true;const hay=NORM(r.t+' '+r.d+(r.pan?' tout dans le panier un seul bac':'')+' '+(CU[r.cu]||'')+' '+r.a.map(a=>AP[a]).join(' ')+' '+r.i.map(x=>x[2]).join(' '));return Q.w.every(w=>hay.includes(w))}
function list(){const q=S.q.trim().toLowerCase();const Q=qParse(q);
 const zf=r=>r.fz||FZ.has(r.id)||(ta(r)<=5&&vx(r)<=2);
 return R.filter(r=>(q?true:r.l===S.lv)&&(q||S.lv!==1||!S.fz||(S.fz==='zero'?zf(r):!zf(r)))&&(!S.ap||(S.ap==='quick'?r.tm<=15:r.a.includes(S.ap)))&&(!S.cu||r.cu===S.cu)&&visible(r)&&!isHidden(r)&&(!q||qMatch(r,Q))).map(r=>[r,S.home?stockScore(r).miss.length:0]).filter(x=>x[1]<=1).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
function dayPick(L){if(!L.length)return null;const rec=new Set(hist.filter(x=>Date.now()-new Date(x.d)<4*864e5).map(x=>x.id));const L1=L.filter(r=>!rec.has(r.id));if(L1.length>=3)L=L1;const L0=L.filter(r=>!stockScore(r).miss.length);if(L0.length>=3)L=L0;const d=new Date();const k=d.getFullYear()*400+d.getMonth()*32+d.getDate()+S.lv*7+(S.reroll||0);return L[k%L.length]}

function card(r){const f=favs.includes(r.id);return`<div class="card"><button data-o="${r.id}" style="display:block;width:100%;text-align:left" aria-label="${esc(r.t)}"><div class="ph" style="position:relative">${pic(r)}<span class="bdgs">${likedBy(r).map(p=>`<span class="bper p${p}">${esc(pn(p))}</span>`).join('')}${r.pan?`<span class="bpan">Un seul bac</span>`:''}${r.bx?'<span class="bgam">Gamelle</span>':''}</span></div><span class="tm">${fmtT(r.tm)}</span><h3>${esc(r.t)}</h3><div class="mt">${(()=>{const m=stockScore(r).miss.length;return m?`<span>Il manque ${m}</span> · `:'<span class="ok">✓ À la maison</span> · '})()}${AP[r.a[0]]||''}</div></button><button class="fav" data-f="${r.id}" aria-pressed="${f}" aria-label="Favori">${IC.heart(f)}</button></div>`}

function showInst(){return /iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches&&!LS.get('instX',0)}
function vRec(){
 const L=list(),hid=R.filter(r=>(S.q||r.l===S.lv)&&!visible(r)).length,h=S.q?null:dayPick(L);
 const now=new Date(),jour=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 return`<header class="hd"><div class="wrap"><div class="hello"><span>${jour.charAt(0).toUpperCase()+jour.slice(1)}</span><button class="hplus" id="impR" aria-label="Importer une recette">＋ Importer</button></div><h1>On mange quoi ce soir&nbsp;?</h1>
 <div class="seg3" role="group" aria-label="Niveau">${[1,2,3].map(l=>`<button data-l="${l}" aria-pressed="${S.lv===l&&!S.q}">${LV[l].n}</button>`).join('')}</div>
${S.lv===1&&!S.q?`<div class="seg2" role="group" aria-label="Niveau de flemme">${[['','Toute la flemme'],['zero','Zéro effort'],['petit','Petit effort']].map(([k,n])=>`<button data-z="${k}" aria-pressed="${S.fz===k}">${n}</button>`).join('')}</div>`:''}
 <label class="srch">${IC.srch}<input id="q" type="search" placeholder="« saumon 15 min », « riz poulet »…" value="${esc(S.q)}" aria-label="Chercher une recette" autocomplete="off"></label><div class="hmr"><button class="hm" id="homeT" aria-pressed="${!!S.home}">${S.home?"✓ ":""}Avec ce qu'on a</button><button class="hm" id="vfGo">Partir de mes ingrédients</button></div></div></header>
 <div class="wrap">
 ${vAsk()}
 ${showInst()?`<div class="inst"><span>Pour l'avoir comme une vraie app, en plein écran : bouton Partager, puis « Sur l'écran d'accueil ».</span><button id="instX" aria-label="Masquer">×</button></div>`:''}
 ${h?`<div class="sec"><h2>L'idée du soir</h2></div><div style="position:relative"><button class="hero" data-o="${h.id}"><div class="ph">${pic(h)}</div><div class="ov"><small>${fmtT(h.tm)} · ${h.a.map(a=>AP[a]).join(' · ')}</small><h3>${esc(h.t)}</h3></div></button><div class="dice"><button id="reroll">↻ Autre idée</button><button id="zapGo">${IC.zap} Zapper</button></div></div>`:''}
 <div class="sec"><h2>${S.q?'Résultats':'Toutes les recettes'}</h2><span>${L.length} recette${L.length>1?'s':''}</span></div>
 <div class="grid">${L.length?L.map(card).join(''):`<div class="empty">Rien avec ces filtres. Essaie un autre appareil ou une autre cuisine.</div>`}</div>
 ${hid?`<p class="hid">${hid} recette${hid>1?'s':''} masquée${hid>1?'s':''} selon vos goûts (Réglages)</p>`:''}</div>`}

function vFav(){const L=R.filter(r=>favs.includes(r.id));const seg=`<div class="mode" role="group" aria-label="Vue">${[['fav','Favoris'],['mine','Recettes perso']].map(([k,n])=>`<button data-fv="${k}" aria-pressed="${(S.fv||'fav')===k}">${n}</button>`).join('')}</div>`;
 if(S.fv==='mine')return`<div class="wrap pg"><h1>Recettes perso</h1>${seg}${vMine()}</div>`;
 return`<div class="wrap pg"><h1>Favoris</h1>${seg}<div class="grid">${L.length?L.map(card).join(''):'<div class="empty"><b>Gardez vos meilleurs repas sous la main.</b><br>Touchez le ♥ sur une recette, ou faites défiler les idées.<div class="rw" style="justify-content:center;margin-top:12px"><button class="btn" id="zapGo">Zapper des idées</button><button class="btn s" id="impR">Importer une recette</button></div></div>'}</div></div>`}

