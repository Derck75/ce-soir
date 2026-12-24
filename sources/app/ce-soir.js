// ---------- Ce soir : niveau puis une proposition à faire glisser ----------
let deckK='',deck=[];
function homeL(){return R.filter(r=>r.l===S.lv&&r.cu!=='dessert'&&(S.lv!==1||!S.fz||(S.fz==='zero')===!!zeroEffort(r))&&visible(r)&&!isHidden(r))}
const SESS=Math.random()*1e9|0;
function cuiLike(){return new Set(pf.flatMap(p=>p.cui||[]))}
function eqOk(r){const q=LS.get('eq',{});return!(r.a==='four'&&q.four===0)&&!(r.a==='air'&&q.air===0&&!r.alts)}
const deckKey=()=>[S.lv,S.fz,hidden.length,R.length,ecarts().join(),SESS,S.shuf||0,[...cuiLike()].join(),JSON.stringify(LS.get('eq',{}))].join('|');
const deckM={};
function getDeck(){const CL=cuiLike(),k=deckKey();
 if(k!==deckK&&deckM[k]){deck=deckM[k];delete deckM[k];deckK=k;S.pi=0;seenAdd(deck[0]);return deck}
 if(k!==deckK){const L=homeL().filter(eqOk),seen=LS.get('seenD',[]),pos=new Map(seen.map((id,i)=>[id,i]));const min=isoJ(jourPlus(-14)),ate=new Set(hist.filter(x=>x.d>=min).map(x=>x.id));
  const w=r=>Math.random()+.35*Math.min(stockScore(r).miss.length,2)+(pos.has(r.id)?1.2+pos.get(r.id)/Math.max(seen.length,1)*.8:0)+(ate.has(r.id)?3:0)-(CL.has(r.cu)?.3:0);
  deck=L.map(r=>[r,w(r)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);deckK=k;S.pi=0;seenAdd(deck[0])}
 return deck}
// Prépare en avance le paquet des autres niveaux et charge leurs premières photos : changer de niveau devient instantané
function deckWarm(){const o={lv:S.lv,fz:S.fz,pi:S.pi},k0=deckK,d0=deck;
 for(const l of [1,2,3]){if(l===o.lv&&!o.fz)continue;S.lv=l;S.fz='';const k=deckKey();if(deckM[k])continue;deckK='';const sa=seenAdd;seenAdd=()=>{};try{getDeck()}finally{seenAdd=sa}deckM[k]=deck;
  deck.slice(0,3).forEach(r=>{const u=phUrl(r,1);if(u){const im=new Image();if(/^https?:/.test(u))im.crossOrigin='anonymous';im.decoding='async';im.src=u}})}
 S.lv=o.lv;S.fz=o.fz;S.pi=o.pi;deckK=k0;deck=d0}
function seenAdd(r){if(!r)return;const L=LS.get('seenD',[]).filter(x=>x!==r.id);L.push(r.id);LS.set('seenD',L.slice(-60))}
const FZL={'':'Flemme',zero:'Zéro effort',petit:'Petit effort'};
function lvSeg(){const fl=S.lv===1;return`<div class="lvseg" role="group" aria-label="Niveau" style="--i:${S.lv-1}"><i class="thumb" aria-hidden="true"></i>${[1,2,3].map(l=>`<button data-l="${l}" aria-pressed="${S.lv===l}"${l===1?' aria-haspopup="menu"':''}>${l===1?`<span>${FZL[S.fz||'']}</span><svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`:LV[l].n}</button>`).join('')}</div>`}
function fzPop(btn){let m=$('fzp');if(m){m.remove();return}m=document.createElement('div');m.id='fzp';m.setAttribute('role','menu');
 m.innerHTML=[['','Toute la flemme','Tout ce qui est rapide'],['zero','Zéro effort','On ne coupe rien'],['petit','Petit effort','Un peu de préparation']].map(([k,n,sm])=>`<button role="menuitemradio" data-fz="${k}" aria-checked="${(S.fz||'')===k}"><span><b>${n}</b><small>${sm}</small></span><i>${(S.fz||'')===k?IC.check:''}</i></button>`).join('');
 document.body.append(m);const r=btn.getBoundingClientRect();m.style.left=Math.max(12,r.left)+'px';m.style.top=(r.bottom+8)+'px';requestAnimationFrame(()=>m.classList.add('on'));haptic()}
document.addEventListener('click',e=>{const m=$('fzp');if(!m)return;const b=e.target.closest('[data-fz]');if(b){S.fz=b.dataset.fz;m.classList.remove('on');setTimeout(()=>m.remove(),180);haptic();render();return}if(!e.target.closest('#fzp')&&!e.target.closest('[data-l="1"]')){m.classList.remove('on');setTimeout(()=>m.remove(),180)}},true);
function vHome(){const D=getDeck(),n=D.length,i=((S.pi||0)%Math.max(n,1)+n)%Math.max(n,1),r=D[i];
 const now=new Date(),jour=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 const miss=r?stockScore(r).miss.length:0;
 return`<header class="hd"><div class="wrap"><div class="hello"><span>${jour.charAt(0).toUpperCase()+jour.slice(1)}</span><button class="rbtn" id="goSet" aria-label="Réglages">${IC.gear}</button></div>
 <h1 class="ttl">Ce soir, on mange quoi&nbsp;?</h1>
 ${lvSeg()}</div></header>
 <div class="wrap">
 ${showInst()?`<div class="inst"><span>Pour l'avoir comme une vraie app : bouton Partager, puis « Sur l'écran d'accueil ».</span><button id="instX" aria-label="Masquer">×</button></div>`:''}
 ${r?`<div class="deck" id="deck">${[3,2,1,0].filter(k=>k<n).map(k=>deckCard(D[deckIdx(k)],k)).join('')}</div>
 <div class="pact"><button class="btn s dz" id="pNext"><i class="die" aria-hidden="true">${IC.die}</i>Autre idée</button><button class="btn" data-o="${r.id}" id="pGo">${IC.play} Cuisiner ça</button></div>`:`<div class="empty">Aucune recette pour ce niveau avec vos goûts. Change de niveau ou regarde les réglages.</div>`}
 <div class="tiles"><button class="tile" id="vfGo"><i class="te">🥕</i><b>J'ai que ça</b><span>Un plat avec ce qui reste</span></button><button class="tile" id="wkGo"><i class="te">🗓️</i><b>La semaine</b><span>Planifier les dîners</span></button></div>
 </div>`}
