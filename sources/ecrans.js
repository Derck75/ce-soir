// ---------- Navigation façon app iPhone : Ce soir · Recettes · Assistant · Semaine · Courses ----------
Object.assign(IC,{
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3.5 5 5.2 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.8 2.5-5 .3 1.6 1 2.6 2 3 0-3 .3-5.6.5-8z"/></svg>',
 ai:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
 gear:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 play:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
 share:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
 link:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 fridge:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M6 10h12M9 6v1.5M9 13v3"/></svg>',
 pen:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
 chev:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>'});

// retour haptique (iPhone : astuce de l'interrupteur iOS 18, ailleurs vibrate)
function haptic(){if(LS.get('hapOff',0))return;try{if(navigator.vibrate){navigator.vibrate(8);return}const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.append(i);l.style.cssText='position:fixed;left:-99px;opacity:0;pointer-events:none';document.body.append(l);HPT=1;try{l.click()}finally{HPT=0}l.remove()}catch(e){}}
// Le clic « haptique » (astuce iPhone) ne doit jamais fermer un menu ouvert
let HPT=0;document.addEventListener('click',e=>{if(HPT)e.stopImmediatePropagation()},true);
document.addEventListener('click',e=>{if(e.target.closest('.btn,.seg3 button,.tabs button,[data-f],#addC,.tile,.act,.pcard,.rb,.ib'))haptic()},true);

// ---------- Ce soir : niveau puis une proposition à faire glisser ----------
let deckK='',deck=[];
function homeL(){const q=S.q,h=S.home;S.q='';S.home=false;const L=list().filter(r=>r.cu!=='dessert');S.q=q;S.home=h;return L}
const SESS=Math.random()*1e9|0;
function cuiLike(){return new Set(pf.flatMap(p=>p.cui||[]))}
function eqOk(r){const q=LS.get('eq',{});return!(r.a==='four'&&q.four===0)&&!(r.a==='air'&&q.air===0&&!r.alts)}
const deckKey=()=>[S.lv,S.fz,hidden.length,R.length,excluded().join(),SESS,S.shuf||0,[...cuiLike()].join(),JSON.stringify(LS.get('eq',{}))].join('|');
const deckM={};
function getDeck(){const CL=cuiLike(),k=deckKey();
 if(k!==deckK&&deckM[k]){deck=deckM[k];delete deckM[k];deckK=k;S.pi=0;seenAdd(deck[0]);return deck}
 if(k!==deckK){const L=homeL().filter(eqOk),seen=LS.get('seenD',[]),pos=new Map(seen.map((id,i)=>[id,i]));const ate=new Set(hist.filter(x=>Date.now()-new Date(x.d)<5*864e5).map(x=>x.id));
  const w=r=>Math.random()+.35*Math.min(stockScore(r).miss.length,2)+(pos.has(r.id)?1.2+pos.get(r.id)/Math.max(seen.length,1)*.8:0)+(ate.has(r.id)?3:0)-(CL.has(r.cu)?.3:0);
  deck=L.map(r=>[r,w(r)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);deckK=k;S.pi=0;seenAdd(deck[0])}
 return deck}
// Prépare en avance le paquet des autres niveaux et charge leurs premières photos : changer de niveau devient instantané
function deckWarm(){const o={lv:S.lv,fz:S.fz,pi:S.pi},k0=deckK,d0=deck;
 for(const l of [1,2,3]){if(l===o.lv&&!o.fz)continue;S.lv=l;S.fz='';const k=deckKey();if(deckM[k])continue;deckK='';const sa=seenAdd;seenAdd=()=>{};try{getDeck()}finally{seenAdd=sa}deckM[k]=deck;
  deck.slice(0,3).forEach(r=>{const m=/src="([^"]+)"/.exec(pic(r));if(m){const im=new Image();im.decoding='async';im.src=m[1]}})}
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
// ---------- pile de cartes façon Tinder : la suivante est déjà chargée dessous ----------
function deckIdx(d){const n=getDeck().length||1;return((((S.pi||0)+d)%n)+n)%n}
function deckCard(r,k){const miss=stockScore(r).miss.length;return`<button class="pcard" ${k?'tabindex="-1" aria-hidden="true"':'id="pcard"'} data-o="${r.id}" data-k="${k}" aria-label="${esc(r.t)}"><div class="ph">${pic(r)}</div>
 <div class="ov"><div class="tg3">${r.pan?`<span class="pan">Un seul bac</span>`:''}<span>${fmtT(r.tm)}</span><span>${esc(r.a.map(a=>AP[a]).join(' · '))}</span>${miss?'':'<span class="ok">✓ À la maison</span>'}</div><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p></div></button>`}
function deckMeta(){const D=getDeck(),n=D.length,i=deckIdx(0),r=D[i];seenAdd(r);const g=$('pGo');if(g&&r)g.dataset.o=r.id}
function deckNext(sx,card){const D=getDeck(),n=D.length,deck=$('deck');if(n<2)return;if(!deck){S.pi=(S.pi||0)+1;render();return}card=card||$('pcard');if(!card)return;
 S.pi=(S.pi||0)+1;card.removeAttribute('id');card.dataset.k='out';card.style.pointerEvents='none';
 card.style.transition='transform .42s cubic-bezier(.25,.7,.35,1),opacity .42s ease';card.style.transform=`translateX(${sx*(innerWidth+140)}px) translateY(30px) rotate(${sx*16}deg)`;card.style.opacity='0';setTimeout(()=>card.remove(),450);
 const c1=deck.querySelector('.pcard[data-k="1"]'),c2=deck.querySelector('.pcard[data-k="2"]');
 if(c1){c1.style.transition='';c1.style.transform='';c1.dataset.k='0';c1.id='pcard';c1.removeAttribute('tabindex');c1.removeAttribute('aria-hidden')}
 const c3=deck.querySelector('.pcard[data-k="3"]');if(c2)c2.dataset.k='1';if(c3)c3.dataset.k='2';if(n>3)deck.insertAdjacentHTML('afterbegin',deckCard(D[deckIdx(3)],3));deckMeta()}
function deckPrev(){const D=getDeck(),n=D.length,deck=$('deck');if(n<2)return;if(!deck){S.pi=(S.pi||0)-1;render();return}
 S.pi=(S.pi||0)-1;deck.querySelector('.pcard[data-k="3"]')?.remove();const c0=$('pcard'),c1=deck.querySelector('.pcard[data-k="1"]'),c2p=deck.querySelector('.pcard[data-k="2"]');
 if(c2p)c2p.dataset.k='3';if(c1)c1.dataset.k='2';if(c0){c0.removeAttribute('id');c0.dataset.k='1';c0.setAttribute('tabindex','-1');c0.setAttribute('aria-hidden','true')}
 deck.insertAdjacentHTML('beforeend',deckCard(D[deckIdx(0)],0));const nc=$('pcard');nc.style.transition='none';nc.style.transform=`translateX(${-Math.round(innerWidth*.92)}px) translateY(18px) rotate(-11deg)`;
 nc.getBoundingClientRect();nc.style.transition='transform .46s cubic-bezier(.18,1.12,.32,1)';nc.style.transform='';setTimeout(()=>{nc.style.transition=''},480);deckMeta()}
function deckGo(dir){haptic();dir>0?deckNext(-1):deckPrev()}
(()=>{let c=null,sx=0,sy=0,dx=0,lock=0,lx=0,lt=0,v=0,moved=false;const nx=()=>$('deck')?.querySelector('.pcard[data-k="1"]');
 addEventListener('touchstart',e=>{c=e.target.closest('#pcard');if(!c||e.touches.length>1){c=null;return}const p=e.touches[0];sx=lx=p.clientX;sy=p.clientY;dx=0;v=0;lock=0;moved=false;lt=performance.now()},{passive:true});
 addEventListener('touchmove',e=>{if(!c)return;const p=e.touches[0],x=p.clientX-sx,y=p.clientY-sy;if(!lock){if(Math.abs(x)<12&&Math.abs(y)<12)return;lock=Math.abs(x)>Math.abs(y)?1:2}if(lock!==1)return;
  moved=true;const now=performance.now();v=.7*v+.3*((p.clientX-lx)/Math.max(1,now-lt));lx=p.clientX;lt=now;dx=x;
  c.style.transition='none';c.style.transform=`translateX(${dx}px) translateY(${Math.abs(dx)*.04}px) rotate(${dx/20}deg)`;
  const n=nx();if(n){const pr=Math.min(1,Math.abs(dx)/170);n.style.transition='none';n.style.transform=`translateY(${22*(1-pr)}px) scale(${.94+.06*pr})`}},{passive:true});
 const end=cancel=>{if(!c)return;const card=c;c=null;setTimeout(()=>moved=false,350);if(lock!==1)return;const go=!cancel&&(Math.abs(dx)>95||(Math.abs(v)>.5&&Math.abs(dx)>45));
  if(go){haptic();const n=nx();if(n){n.style.transition='';n.style.transform=''}if(dx>0&&(S.pi||0)>0){card.style.transition='';card.style.transform='';deckPrev()}else deckNext(dx<0?-1:1,card)}
  else{card.style.transition='transform .5s cubic-bezier(.2,.9,.25,1.18)';card.style.transform='';const n=nx();if(n){n.style.transition='transform .5s cubic-bezier(.2,.9,.25,1.18)';n.style.transform=''}}};
 addEventListener('touchend',()=>end(false),{passive:true});addEventListener('touchcancel',()=>end(true),{passive:true});
 document.addEventListener('click',e=>{if(moved&&e.target.closest('#pcard')){e.stopPropagation();e.preventDefault();moved=false}},true)})();

// ---------- Recettes : tout, avec recherche et un seul rang de filtres ----------
const RF0=[['fav','Favoris'],['home','Avec ce qu\'on a'],['quick','15 min max'],['l1','Flemme'],['l2','Intermédiaire'],['l3','Élaboré'],['dessert','Desserts']];
const mineOf=(r,m)=>r.own&&(m<0||r.by==null||r.by===m);
function rfList(){return[['all','Tout'],['p0',pn(0)],['p1',pn(1)],...RF0]}
function defRF(){const m=me();return m>=0&&R.some(r=>!isHidden(r)&&likedBy(r).includes(m))?'p'+m:'all'}
const rfNorm=f=>f==='mine'?(me()>=0?'p'+me():'p0'):f==='other'?(me()>=0?'p'+(1-me()):'p1'):f;
function recList(){const Q=qParse(S.q.trim().toLowerCase()),f=rfNorm(S.rf||defRF()),m=me();
 return R.filter(r=>visible(r)&&!isHidden(r)&&qMatch(r,Q)&&(f==='all'||f==='fav'&&favs.includes(r.id)||(f==='p0'||f==='p1')&&likedBy(r).includes(+f[1])||f==='l1'&&r.l===1&&r.cu!=='dessert'||f==='l2'&&r.l===2&&r.cu!=='dessert'||f==='l3'&&r.l===3&&r.cu!=='dessert'||f==='quick'&&r.tm<=15||f==='home'&&!stockScore(r).miss.length||f==='dessert'&&r.cu==='dessert')).sort((a,b)=>f[0]==='p'?(b.at||0)-(a.at||0):0)}
function vRecipes(){const L=recList(),f=rfNorm(S.rf||defRF()),RF=rfList(),m=me();
 return`<div class="wrap pg"><div class="pgh"><h1>Recettes</h1><button class="hplus trib" id="triGo">${IC.tri}Faire le tri</button></div>
 <label class="srch">${IC.srch}<input id="q" type="search" placeholder="« saumon 15 min », « riz poulet »…" value="${esc(S.q)}" aria-label="Chercher une recette" autocomplete="off"></label>
 <div class="chips" role="group" aria-label="Filtrer">${RF.map(([k,nn])=>`<button class="chip${k[0]==='p'?' c'+k:''}" data-rf="${k}" aria-pressed="${f===k}">${esc(nn)}</button>`).join('')}</div>
 <div class="sec"><h2>${esc((RF.find(x=>x[0]===f)||RF[0])[1])}</h2><span>${L.length} recette${L.length>1?'s':''}</span></div>
 ${f[0]==='p'&&m<0?`<button class="hint" data-sp="profil">Choisis ton profil dans Réglages pour avoir ta propre liste. ${IC.chev}</button>`:''}
 <div class="grid">${L.length?L.map(card).join(''):`<div class="empty">${f==='fav'?'Touche le ♥ d\'une recette pour la retrouver ici.':f==='p'+m?`<b>Ta liste est vide.</b><br>Fais le tri pour garder ce que tu aimes, ou importe tes recettes.<div class="rw" style="justify-content:center;margin-top:12px"><button class="btn" id="triGo">Faire le tri</button></div>`:f[0]==='p'?esc(pn(+f[1]))+' n\'a encore rien gardé.':f==='mine'?`<b>Tes recettes importées arrivent ici.</b><br>Colle le lien d'un post Instagram, d'un TikTok ou d'un site : l'IA remplit tout.<div class="rw" style="justify-content:center;margin-top:12px"><button class="btn" id="impR">Importer une recette</button><button class="btn s" id="newR">L'écrire</button></div>`:f==='other'?esc(pn(1-m))+' n\'a pas encore importé de recette.':'Rien ne correspond. Essaie un autre mot ou un autre filtre.'}</div>`}</div></div>`}

// ---------- Assistant ----------
const QA=[['tonight','🍽️','Idées pour ce soir'],['new','✨','Inventer une recette'],['week','🗓️','Remplir ma semaine'],['fridge','🥕','Cuisiner avec ce que j\'ai']];
const QAQ={tonight:'Propose-moi 3 plats pour ce soir.',week:'Remplis les jours libres de ma semaine.',new:'Invente-moi une nouvelle recette pour ce soir, selon nos goûts et ce qu\'on a à la maison, avec la recette complète.'};
const SOC='<span class="soc"><i style="background:linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)"></i><i style="background:#111"></i><i style="background:#ff0033"></i><i style="background:var(--soft2)"></i></span>';
function vAssistant(){const on=aiOn(),rel=!!(ai.u&&ai.k),CV=chatsList();
 return`<div class="wrap pg hub">
 <section class="hcard add"><small class="hk">${IC.rec}Mes recettes</small><h2>Ajouter une recette</h2>
 <form class="hlf${rel?'':' off'}" id="hubLF" autocomplete="off"><span class="lki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg></span><input id="hubLI" type="url" inputmode="url" placeholder="Lien Instagram, TikTok, site…" aria-label="Lien de la recette" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"${rel?'':' disabled'}><button type="button" class="hlb" id="hubLink"${rel?'':' disabled'}>Coller</button></form>
 <div class="htiles"><label class="ht${on?'':' off'}">${IC.pics}<span>Photos</span><input type="file" id="hubPh" accept="image/*" multiple hidden${on?'':' disabled'}></label><button class="ht" id="impR">${IC.txt}<span>Texte</span></button><button class="ht" id="newR">${IC.pen}<span>À la main</span></button></div>
 ${on?'':'<p class="hnote">Pour importer avec l\'IA, branche-la dans Réglages > IA et import.</p>'}</section>
 <section class="hcard chef"><small class="hk">${IC.ai}Assistant</small><h2>Demande à ton chef</h2>
 ${on?`<button class="hgo" id="chatNew">${IC.plus}Nouvelle conversation</button>${CV.length?`<div class="cvl">${CV.slice(0,6).map(c=>`<div class="cvw" data-cvw="${c.id}"><div class="cvdel" aria-hidden="true"><i>${IC.trash}</i><span>Supprimer</span></div><button class="cvr" data-cv="${c.id}"><span><b>${esc(cvTitle(c))}</b><small>${esc(cvSub(c))}</small></span>${IC.chev}</button></div>`).join('')}</div>`:''}`:'<button class="hgo" id="goAdv">Régler l\'IA</button>'}</section>
 <h3 class="hqh">Actions rapides</h3>
 <div class="hqa">${QA.map(([k,e,t])=>`<button class="hq" data-qa="${k}"${on||k==='stock'?'':' disabled'}><i>${e}</i><b>${t}</b></button>`).join('')}</div></div>`}
// ---------- chargement premium (import, idées IA) ----------
let JT={t0:0,k:-1,p:0,raf:0};const TAU=[8,10,5,5];
function prog(steps,cur,err){if(!S.job||S.job.done){JT={t0:performance.now(),k:cur,p:0,raf:0};S.jobBg=false}S.job={steps,cur,err};if(err)S.jobBg=false;drawBusy();drawPill();jobTick()}
function jobPct(){const j=S.job;if(!j)return 0;if(j.done||j.err)return 1;const N=j.steps.length;if(JT.k!==j.cur){JT.k=j.cur;JT.t0=performance.now()}
 const lo=j.cur/N,hi=(j.cur+1)/N,t=(performance.now()-JT.t0)/1000,tau=TAU[j.cur]||6;JT.p=Math.max(JT.p,lo+(hi-lo)*.93*(1-Math.exp(-t/tau)));return JT.p}
function jobTick(){cancelAnimationFrame(JT.raf);const f=()=>{const j=S.job;if(!j)return;const p=jobPct();
 const bar=document.querySelector('#busy .bar i');if(bar)bar.style.width=(p*100).toFixed(1)+'%';const pc=document.querySelector('#busy .pct');if(pc)pc.textContent=Math.round(p*100)+' %';
 const pr=document.querySelector('#jobPill .pr');if(pr)pr.style.strokeDashoffset=(119.4*(1-p)).toFixed(1);if(!j.done&&!j.err)JT.raf=requestAnimationFrame(f)};JT.raf=requestAnimationFrame(f)}
function jobEnd(go){const j=S.job;S.jobGo=go;if(!j){go();return}S.job={...j,cur:j.steps.length,done:1};drawBusy();drawPill();jobTick();haptic();
 if(S.jobBg)return;setTimeout(()=>{S.job=null;drawBusy();drawPill();go()},520)}
function jobOpen(){const j=S.job;if(!j)return;if(j.done){S.job=null;S.jobBg=false;drawBusy();drawPill();S.jobGo&&S.jobGo();return}S.jobBg=false;drawBusy();drawPill()}
function drawBusy(){let b=$('busy');if(!b){b=document.createElement('div');b.id='busy';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.innerHTML='<div class="bz"></div>';document.body.append(b)}
 const j=S.job;b.classList.toggle('on',!!j&&!S.jobBg);b.classList.toggle('min',!!j&&!!S.jobBg);if(!j)return;
 const p=Math.round(jobPct()*100);
 b.querySelector('.bz').innerHTML=`<div class="ring${j.err?' ko':j.done?' ok':''}"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20"/><circle class="arc" cx="24" cy="24" r="20"/></svg><span>${j.err?'!':j.done?'✓':IC.ai}</span></div>
 <h3>${j.err?'Ça n\'a pas marché':j.done?'C\'est prêt':'La recette arrive'}</h3><p class="sm">${j.err?esc(j.err):j.done?'Bonne cuisine !':'L\'IA travaille, la barre avance avec elle.'}</p>
 <div class="bar"><i style="width:${p}%"></i></div><div class="pct" aria-hidden="true">${p} %</div>
 <ol class="bst">${j.steps.map((t,k)=>`<li class="${k<j.cur?'ok':k===j.cur?(j.err?'ko':'on'):''}">${esc(t)}</li>`).join('')}</ol>
 ${j.done?'':`<button class="btn s big" id="${j.err?'jobX':'jobBg'}">${j.err?'Fermer':'Continuer à utiliser l\'app'}</button>`}`}
function drawPill(){let b=$('jobPill');const j=S.job,show=!!j&&!!S.jobBg;
 if(!b){b=document.createElement('button');b.id='jobPill';b.setAttribute('aria-label','Import en cours');b.innerHTML='<svg viewBox="0 0 44 44"><circle class="tr" cx="22" cy="22" r="19"/><circle class="pr" cx="22" cy="22" r="19"/></svg><span></span>';document.body.append(b)}
 b.classList.toggle('on',show);if(!j)return;if(j.done&&show&&!b._t)b._t=setTimeout(()=>{b._t=0;if(S.job?.done&&S.jobBg){S.job=null;S.jobBg=false;b.classList.remove('on')}},7000);if(!j.done)b._t=0;b.classList.toggle('done',!!j.done);b.classList.toggle('ko',!!j.err);
 b.querySelector('span').innerHTML=j.err?'!':j.done?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':IC.ai;
 b.setAttribute('aria-label',j.err?'Import en erreur':j.done?'Recette prête : ouvrir':'Import en cours')}
// Sans texte, la bulle se réduit au seul bouton « Annuler » : on a déjà vu ce qui vient de partir
function toast(msg,go,lbl){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.append(t)}t.classList.toggle('mini',!msg);t.innerHTML=`${msg?`<span>${esc(msg)}</span>`:''}${go?`<button id="toastGo">${msg?'':IC.undo}${lbl||'Voir'}</button>`:''}`;t._go=go;t._undo=!!lbl;t.classList.add('on');haptic();clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),lbl?4500:go?3200:2200)}
// Une bulle se ferme dès qu'on touche ailleurs
addEventListener('pointerdown',e=>{const t=$('toast');if(t&&t.classList.contains('on')&&!e.target.closest('#toast')){clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),120)}},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='jobBg'){S.jobBg=true;drawBusy();drawPill();haptic();return}
 if(b.id==='jobPill'){jobOpen();haptic();return}
 if(b.id==='jobX'){S.job=null;S.jobBg=false;drawBusy();drawPill();return}
 if(b.id==='toastGo'){const t=$('toast');t.classList.remove('on');t._go&&t._go();return}});

// ---------- glisser vers la droite pour revenir, glisser la proposition ----------
(()=>{let sx=0,sy=0,dx=0,lock=0,mode='',moved=false;
 addEventListener('touchstart',e=>{const t=e.touches[0],sh=$('sheet');mode='';
  const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&ae.type!=='checkbox')return;
  if(e.touches.length>1)return;
  if(sh.classList.contains('on')&&sh.contains(e.target)&&!e.target.closest('.chips,.plan,.ex,.mode,input,textarea,select,.phg,.ts'))mode='sheet';
  if(!mode)return;sx=t.clientX;sy=t.clientY;dx=0;lock=0;moved=false},{passive:true});
 addEventListener('touchmove',e=>{if(!mode)return;const t=e.touches[0],x=t.clientX-sx,y=t.clientY-sy;
  if(!lock){if(Math.abs(x)<10&&Math.abs(y)<10)return;lock=Math.abs(x)>Math.abs(y)*1.2&&(mode==='deck'||x>0)?1:2}
  if(lock!==1)return;moved=true;dx=mode==='sheet'?Math.max(0,x):x;const el=mode==='sheet'?$('sheet'):$('pcard');if(!el)return;
  el.style.transition='none';el.style.transform=mode==='sheet'?`translateX(${dx}px)`:`translateX(${dx}px) rotate(${dx/30}deg)`;if(mode==='sheet')under(Math.min(1,dx/innerWidth))},{passive:true});
 const reset=()=>{const sh=$('sheet'),c=$('pcard');if(sh){sh.style.transition='';sh.style.transform=''}if(c){c.style.transition='';c.style.transform=''}};
 window.swipeReset=reset;
 addEventListener('touchcancel',()=>{mode='';lock=0;dx=0;reset()},{passive:true});
 addEventListener('touchend',()=>{if(!mode)return;const m=mode;mode='';if(lock!==1)return;
  if(m==='sheet'){const sh=$('sheet');if(dx>Math.min(110,innerWidth*.27)){haptic();sheetOut()}else{sh.style.transition='transform .42s cubic-bezier(.22,1.15,.36,1)';sh.style.transform='';underReset(.42);setTimeout(()=>{sh.style.transition=''},440)}return}
  const c=$('pcard');if(!c)return;if(Math.abs(dx)>70){haptic();LS.set('swN',LS.get('swN',0)+1);deckGo(dx<0?1:-1)}else{c.style.transition='transform .25s var(--ease)';c.style.transform=''}},{passive:true});
 document.addEventListener('click',e=>{if(moved&&e.target.closest('#pcard')){e.stopPropagation();e.preventDefault();moved=false}},true)})();

// ---------- partage d'une recette ----------
function shareR(r){const txt=`${r.t}\n\nIngrédients (2 pers.) :\n${r.i.map(([q,u,n])=>'- '+(q?q+(u?' '+u:'')+' ':'')+nm(n)).join('\n')}\n\nÉtapes :\n${r.s.map((s,k)=>(k+1)+'. '+s).join('\n')}`;
 if(navigator.share)navigator.share({title:r.t,text:txt}).catch(()=>{});else{navigator.clipboard?.writeText(txt);toast('Recette copiée')}}

document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='goSet'){S.tab='me';S.sp='';render();appTop();pgIn();return}
 if(t.id==='setBack'){S.tab='home';render();appTop();return}
 if(t.id==='goAdv'){S.tab='me';S.sp='ai';render();appTop();return}
 if(t.id==='advT'){S.adv=!S.adv;render();return}
 if(t.id==='pNext'){t.classList.remove('roll');void t.offsetWidth;t.classList.add('roll');deckGo(1);return}
 if(t.id==='pPrev'){deckGo(-1);return}
 if(d.rf){S.rf=d.rf;render();return}
 if(d.ask){aiAsk(d.ask);return}
 if(t.id==='planT'){S.planOn=!S.planOn;renderSheet();return}
 if(t.id==='shareR'){const r=R.find(x=>x.id===S.open);if(r)shareR(r);return}
 if(t.id==='ckGo'){const r=R.find(x=>x.id===S.open);S.ckPick=!!(r&&modes(r).alt);openCook(0);return}
 if(t.dataset.ckm){S.mode=t.dataset.ckm;S.ckPick=false;haptic();drawCook('now');renderSheet();return}
 if(t.id==='ckX'){closeCook();return}
 if(t.id==='ckP'){ckGo(S.ck-1);return}
 if(t.id==='ckN'){const n=ckSteps(R.find(x=>x.id===S.open)).length;if(S.ck>=n-1){closeCook();toast('Bon appétit !')}else ckGo(S.ck+1);return}});

// ---------- clavier iOS : la barre d'onglets ne doit pas rester en l'air ----------
function isTyping(){const a=document.activeElement;return !!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!/^(checkbox|radio|file|button|submit)$/.test(a.type||'')}
function kbNudge(){requestAnimationFrame(()=>{window.scrollTo(0,1);window.scrollTo(0,0)})}
function kbOff(){if(isTyping())document.activeElement.blur();document.body.classList.remove('kb');setTimeout(kbNudge,60);setTimeout(kbNudge,400)}
document.addEventListener('focusin',()=>{if(isTyping())document.body.classList.add('kb')});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!isTyping()){document.body.classList.remove('kb');kbNudge();setTimeout(kbNudge,350)}},80));
window.visualViewport&&visualViewport.addEventListener('resize',()=>{if(!isTyping())setTimeout(kbNudge,50)});
// toute la bulle est touchable
document.addEventListener('click',e=>{const t=e.target.closest('#toast');if(!t||e.target.closest('#toastGo'))return;t.classList.remove('on');!t._undo&&t._go&&t._go()});

// ---------- mode cuisine : une étape en grand, les autres visibles en petit ----------
const CKSTOP=new Set(['surgelé','surgelés','surgelée','surgelées','congélo','picard','frais','fraîche','fraîches','poudre','petit','petite','petits','grosse','gros','sans','lactose','pour','avec','bien','tranches','morceaux','boîte','bocal','sachet','feuilles','cuillère','environ','émincé','émincés','râpé','râpée','haché','hachés','hachée','prédécoupées','mélange']);
function ckSteps(r){if(!r)return[];const md=S.mode||modes(r).base;return[{h:'Avant de commencer',s:'Sors tout ce qu\'il faut et prépare ton plan de travail.',mep:1},...stepsFor(r,md)]}
function ckIng(r,st){const pp=S.pp+(S.box&&r.bx?1:0);const t=(st.s||'').toLowerCase();
 return r.i.filter(([q,u,n,pa])=>{if(st.mep)return!pa;const w=nm(n).toLowerCase().replace(/\(.*?\)/g,' ').split(/[^a-zà-ÿœæ-]+/).filter(x=>x.length>3&&!CKSTOP.has(x));return w.some(x=>t.includes(x.length>5?x.slice(0,x.length-1):x))})
  .map(([q,u,n,pa])=>({e:emi(n),q:qty(q,u,pp,r.fixed&&!pa&&n===r.i[0][2]),n:nm(n).replace(/\s*\((surgel|congélo|picard)[^)]*\)/i,'')}))}
const CKOK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICAIR='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="5" width="26" height="31" rx="7"/><path d="M7 17h26"/><circle cx="20" cy="11" r="2.2"/><rect x="12" y="22" width="16" height="9" rx="3"/><path d="M17 26.5h6"/></svg>',ICPAN='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="17" cy="23" rx="13" ry="9"/><path d="M29.5 20.5L38 16.5"/><path d="M12 12c0-2 2-2 2-4M18 12c0-2 2-2 2-4" opacity=".55"/></svg>';
function vCook(){const r=R.find(x=>x.id===S.open);if(!r)return'';
 if(S.ckPick){const M=modes(r);return`<div class="ckh"><button class="ib" id="ckX" aria-label="Fermer">×</button><div class="ckt"><span class="ckt2">${esc(r.t)}</span></div><span></span></div>
 <div class="ckpick"><h2>Comment tu la cuisines&nbsp;?</h2>${[M.base,M.alt].map(m=>`<button data-ckm="${m}"><i>${m==='air'?ICAIR:ICPAN}</i><span><b>${m==='air'?'Air fryer':'Poêle'}</b><small>${m==='air'?'Zéro surveillance, presque rien à laver':'Plus de goût, une poêle à laver'}</small>${m===M.base?'<span class="rec">Conseillé</span>':''}</span></button>`).join('')}</div>`}const L=ckSteps(r),n=L.length,k=Math.max(0,Math.min(S.ck,n-1));
 return`<div class="ckh"><button class="ib" id="ckX" aria-label="Fermer">×</button><div class="ckt"><b>Étape ${k+1}</b> sur ${n}<span class="ckt2">${esc(r.t)}</span></div><span></span></div>
 <div class="ckbar" aria-hidden="true">${L.map((_,i)=>`<i class="${i<k?'d':i===k?'c':''}"></i>`).join('')}</div>
 <div class="ckb" id="ckb">${L.map((st,i)=>{const cur=i===k,ing=cur?ckIng(r,st):[],m=(st.s||'').match(/(\d+)(?:\s*(?:à|-)\s*\d+)?\s*min/);
  return`<div class="cks${cur?' cur':i<k?' done':''}" data-ck="${i}"${cur?' aria-current="step"':''}><span class="ckn">${i<k?CKOK:i+1}</span><div>${st.h?`<b class="ckhh">${esc(st.h)}</b>`:''}<p>${esc(st.s)}</p>${ing.length?`<ul class="cki">${ing.map(x=>`<li><i class="em">${x.e||'•'}</i><span>${x.q?`<b>${esc(x.q)}</b> `:''}${esc(x.n)}</span></li>`).join('')}</ul>`:''}${cur&&m?`<button class="tmb" data-tm="${m[1]}" data-tl="${esc(r.t.slice(0,40))} · étape ${i+1}">⏱ Minuteur ${m[1]} min</button>`:''}</div></div>`}).join('')}</div>
 <div class="ckf"><button class="btn s" id="ckP" ${k===0?'disabled':''}>Précédent</button><button class="btn" id="ckN">${k===n-1?'C\'est prêt':'Étape suivante'}</button></div>`}
function drawCook(scroll){let c=$('cook');if(!c){c=document.createElement('div');c.id='cook';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Mode cuisine');$('ovl').append(c)}
 c.innerHTML=vCook();if(scroll!==false)requestAnimationFrame(()=>{const cur=c.querySelector('.cks.cur'),b=$('ckb');if(cur&&b)b.scrollTo({top:Math.max(0,cur.offsetTop-b.offsetTop-70),behavior:scroll==='now'?'auto':'smooth'})})}
function openCook(k){S.ck=k||0;kbOff();drawCook('now');requestAnimationFrame(()=>$('cook').classList.add('on'));wake(true);haptic()}
function closeCook(){const c=$('cook');if(c)c.classList.remove('on');S.ck=-1;wake(false)}
function ckGo(k){if(S.ckPick)return;const n=ckSteps(R.find(x=>x.id===S.open)).length;if(k<0||k>=n)return;S.ck=k;haptic();drawCook()}
document.addEventListener('click',e=>{const s=e.target.closest('#cook .cks:not(.cur)');if(s)ckGo(+s.dataset.ck)});
(()=>{let x0=0,y0=0,on=false;addEventListener('touchstart',e=>{on=!!e.target.closest('#cook .ckb');if(on){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
 addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>70&&Math.abs(dy)<45){const n=ckSteps(R.find(x=>x.id===S.open)).length;if(dx<0&&S.ck<n-1)ckGo(S.ck+1);else if(dx>0&&S.ck>0)ckGo(S.ck-1);else if(dx>0&&S.ck===0)closeCook()}},{passive:true});
 addEventListener('touchcancel',()=>{on=false},{passive:true})})();

// hors connexion (seulement sur le site GitHub Pages)
if('serviceWorker' in navigator&&location.protocol==='https:'&&/github\.io$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// barre du haut de la fiche : devient opaque avec le titre quand la photo est passée
$('sheet').addEventListener('scroll',e=>{const b=$('shbar'),ph=e.target.querySelector('.sh-ph');if(!b||!ph)return;b.classList.toggle('solid',e.target.scrollTop>barAt(ph))},{passive:true});

// feuille d'actions iOS (menus « ⋯ »)
function menu(items){let m=$('menu');if(m)m.remove();m=document.createElement('div');m.id='menu';m.innerHTML=`<div class="mn"><div class="mg">${items.map(([id,t,dg])=>`<button id="${id}" class="${dg?'dg':''}">${esc(t)}</button>`).join('')}</div><div class="mg"><button class="mc" id="menuX">Annuler</button></div></div>`;document.body.append(m);requestAnimationFrame(()=>m.classList.add('on'));haptic()}
document.addEventListener('click',e=>{const m=$('menu');if(!m)return;if(e.target===m||e.target.closest('#menu button')){m.classList.remove('on');setTimeout(()=>m.remove(),220)}});

// ---------- Réglages en sous-pages, apparence, profil du téléphone, activation ----------
const LOCKH=/github\.io$/.test(location.hostname);
const activated=()=>!LOCKH||(!LS.get('lock',0)&&!!(ai.u&&ai.k));
function applyLook(){const t=LS.get('theme','auto'),h=document.documentElement;if(t==='auto')delete h.dataset.theme;else h.dataset.theme=t;h.classList.toggle('calm',!!LS.get('calm',0));
 const dark=t==='dark'||t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches;document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#12100e':'#f8f5f1')}
applyLook();matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyLook);
const SPT={ph:'Photos des recettes',profil:'Profil',gouts:'Nos goûts',cuisine:'Cuisine',look:'Apparence',act:'Activation',ai:'IA et import',sync:'Synchronisation',save:'Sauvegarde',hid:'Recettes retirées'};
const swr=(id,on,b,sm)=>`<button class="tg" id="${id}" role="switch" aria-checked="${!!on}"><span class="sw"></span><span><b>${b}</b>${sm?`<small>${sm}</small>`:''}</span></button>`;
const GST={reg:'Régime alimentaire',excl:'Aliments non consommés',cui:'Cuisine préférée',eq:'Équipements'};
const GCU=[['asie','Asiatique','Pad thaï, teriyaki, bibimbap','pad-thai'],['fr','Française','Bourguignon, magret, gratins','bourguignon'],['it','Italienne','Carbonara, pesto, risotto','carbonara-volaille'],['orient','Orientale','Couscous, chorba, kefta','couscous'],['inde','Indienne','Butter chicken, tikka, naan','butter-chicken'],['mex','Mexicaine','Fajitas, tacos, burrito bowl','fajitas-poulet'],['street','Street food','Smash burger, kebab, wraps','smash-burger']];
const XIC={'poivron':'poivron','grosse pièce rouge':'boeuf','porc':'lardons','agneau':'agneau','canard':'canard','alcool':'vin','poisson':'bar','fruits de mer':'crevette','champignons':'champignon','fromage':'emmental','lactose':'lait','gluten':'pain','œufs':'oeuf','piquant':'piment','coriandre':'coriandre','arachides':'cacahuete'};
const XLB={'grosse pièce rouge':'Viande rouge en pièce','fruits de mer':'Fruits de mer','œufs':'Œufs'};
const EQL=[['air','🍟','Air fryer','Cosori Turbo Tower, 2 tiroirs'],['four','🔥','Four',''],['plaq','🍳','Plaques et poêle',''],['micro','📡','Micro-ondes',''],['cuiz','🍚','Cuiseur à riz',''],['mix','🥤','Mixeur','']];
const xlab=t=>XLB[t]||t.charAt(0).toUpperCase()+t.slice(1);
const icImg=k=>`<img class="ic" src="img/ic/${k}.jpg?v=2" alt="" decoding="async">`;
function gpI(){if(S.gp==null)S.gp=Math.max(me(),0);return S.gp}
function vGouts(){const i=gpI(),p=pf[i],gs=S.gs;
 const seg=`<div class="seg3 gpseg" role="group" aria-label="Personne">${pf.map((q,j)=>`<button data-gp="${j}" aria-pressed="${i===j}">${esc(q.name||'Personne '+(j+1))}</button>`).join('')}</div>`;
 if(gs==='reg')return seg+`<div class="box">${`<button class="tg" data-lf="${i}" role="switch" aria-checked="${!!p.lf}"><span class="sw"></span><span><b>Sans lactose</b><small>Crème, lait et beurre remplacés par du sans lactose</small></span></button>`}</div>
 <div class="box who"><label for="al${i}">Allergies, régime</label><input id="al${i}" data-k="allergy" data-i="${i}" value="${esc(p.allergy||'')}" placeholder="Ex. : sans gluten, allergie aux noix">
 <label for="lo${i}">Adore</label><textarea id="lo${i}" rows="3" data-k="love" data-i="${i}" placeholder="Plats, sauces, ingrédients préférés">${esc(p.love||'')}</textarea><p class="sm" style="margin-top:8px">L'assistant s'en sert pour ses idées.</p></div>`;
 if(gs==='excl')return seg+`<p>Touche ce que ${esc(p.name||'cette personne')} ne mange pas. Ces recettes ne seront plus proposées.</p><div class="pickg">${EXCL.map(t=>`<button data-x="${t}" data-i="${i}" aria-pressed="${p.excl.includes(t)}"><i>${XIC[t]?icImg(XIC[t]):XE[t]||''}</i><span>${esc(xlab(t))}</span></button>`).join('')}</div>`;
 if(gs==='cui'){const c=p.cui||[];return seg+`<p>Les cuisines choisies reviennent plus souvent dans Ce soir.</p><div class="pickg one">${GCU.map(([k,n,sm,im])=>`<button data-cu="${k}" data-i="${i}" aria-pressed="${c.includes(k)}"><i><img src="img/${im}.jpg" alt="" loading="lazy" decoding="async"></i><span><b>${n}</b><small>${sm}</small></span></button>`).join('')}</div>`}
 if(gs==='eq'){const q=LS.get('eq',{});return`<p>Pour toute la maison. Sans four ou sans air fryer, les recettes qui en ont besoin sont mises de côté.</p><div class="pickg one">${EQL.map(([k,e,n,sm])=>`<button data-eq="${k}" aria-pressed="${q[k]!==0}"><i class="em">${e}</i><span><b>${n}</b>${sm?`<small>${sm}</small>`:''}</span></button>`).join('')}</div>`}
 const row=(k,ic,b,sm)=>`<button class="gl" data-gs="${k}"><i class="e ph">${ic}</i><span><b>${b}</b>${sm?`<small>${esc(sm)}</small>`:''}</span>${IC.chev}</button>`;
 const q=LS.get('eq',{}),eqn=EQL.filter(([k])=>q[k]!==0).map(x=>x[2]),cu=(p.cui||[]).map(k=>(GCU.find(x=>x[0]===k)||[])[1]).filter(Boolean);
 return seg+`<div class="box who"><label for="n${i}">Prénom</label><input id="n${i}" data-k="name" data-i="${i}" value="${esc(p.name)}"></div>
 <h3 class="glh">Préférences alimentaires</h3><div class="glist">${row('reg',icImg('lait'),'Régime alimentaire',[p.lf?'Sans lactose':'',p.allergy&&!/lactose/i.test(p.allergy)?p.allergy:''].filter(Boolean).join(', ')||'Aucun')}${row('excl',icImg('poivron'),'Aliments non consommés',p.excl.length?p.excl.map(xlab).join(', '):'Aucun')}${row('cui',`<img src="img/pad-thai.jpg" alt="">`,'Cuisine préférée',cu.join(', ')||'Toutes')}</div>
 <h3 class="glh">Pour la maison</h3><div class="glist">${row('eq','<span>🍟</span>','Équipements',eqn.length===EQL.length?'Tout est là':eqn.join(', ')||'Aucun')}</div>`}
const SPV={
 profil:()=>{const m=me();return`<p>Qui utilise ce téléphone ? Tes imports arrivent dans « Les miennes », ceux de l'autre restent dans « De … ».</p><div class="pfp">${[0,1].map(i=>`<button data-me="${i}" aria-pressed="${m===i}"><span class="av">${esc((pn(i)||'?').charAt(0).toUpperCase())}</span><b>${esc(pn(i))}</b>${m===i?'<small>Ce téléphone</small>':''}</button>`).join('')}</div><p class="sm">Les prénoms se changent dans Nos goûts.</p>`},
 gouts:()=>vGouts(),
 cuisine:()=>`<div class="box"><h3>Portions par défaut</h3><div class="seg3 seg4" role="group">${NP.map(n=>`<button data-dp="${n}" aria-pressed="${defP===n}">${n} pers.</button>`).join('')}</div></div>
 <div class="box">${swr('wakeT',!LS.get('wakeOff',0),'Écran toujours allumé','Pendant les étapes et en mode Cuisiner')}</div>`,
 look:()=>{const t=LS.get('theme','auto');return`<div class="box"><h3>Thème</h3><div class="seg3" role="group" aria-label="Thème">${[['auto','Auto'],['light','Clair'],['dark','Sombre']].map(([k,n])=>`<button data-th="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div><p class="sm" style="margin-top:8px">Auto suit le réglage de l'iPhone.</p></div>
 <div class="box">${swr('hapT',!LS.get('hapOff',0),'Vibrations','Petit retour quand on touche, coche ou valide')}${swr('calmT',LS.get('calm',0),'Animations réduites','Moins de mouvements à l\'écran')}</div>`},
 act:()=>{const ok=activated();return`<div class="box who"><h3>${ok?'✓ Application activée':'Activer l\'application'}</h3><p class="sm">L'app est privée : sans le code de votre relais, elle reste fermée. Le code est vérifié en direct par le relais.</p>
 <label for="acU">Adresse du relais</label><input id="acU" value="${esc(ai.u)}" placeholder="ce-soir-ia.….workers.dev" inputmode="url" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false">
 <label for="acK">Code</label><input id="acK" type="password" placeholder="Code du relais" autocomplete="current-password">
 <div class="rw" style="margin-top:12px"><button class="btn" id="acGo">${ok?'Vérifier':'Activer'}</button><span id="acM" class="sm" aria-live="polite" style="align-self:center"></span></div></div>
 ${ok&&LOCKH?'<button class="lnk" id="acOff" style="display:block;margin:6px auto">Verrouiller ce téléphone</button>':''}`},
 ph:()=>vPhotos(),
 ai:()=>vAI(),sync:()=>vSync(),save:()=>vBackup(),hid:()=>vHidden()||'<div class="empty2"><span>🙈</span><b>Aucune recette retirée</b><p>Dans une recette, « Retirer cette recette » la cache ici.</p></div>'};
function vMe(){if(!activated()&&S.sp!=='look')S.sp='act';const sp=S.sp||'';
 if(sp==='gouts'&&S.gs)return`<div class="wrap pg"><button class="backl" id="gsBack">${IC.back} Nos goûts</button><h1>${GST[S.gs]}</h1>${SPV.gouts()}</div>`;
 if(sp)return`<div class="wrap pg"><button class="backl" id="${activated()?'spBack':'setBack'}">${IC.back} ${activated()?'Réglages':'Retour'}</button><h1>${SPT[sp]}</h1>${SPV[sp]()}</div>`;
 const m=me(),th={auto:'Auto',light:'Clair',dark:'Sombre'}[LS.get('theme','auto')],nh=R.filter(isHidden).length,syn=!!sy;
 const row=(k,e,c,b,sm)=>`<button class="gl" data-sp="${k}"><i class="e" style="background:${c}">${e}</i><span><b>${b}</b>${sm?`<small>${sm}</small>`:''}</span>${IC.chev}</button>`;
 return`<div class="wrap pg"><button class="backl" id="setBack">${IC.back} Ce soir</button><h1>Réglages</h1>
 <div class="glist">${row('profil','👤','#dbe7ff','Profil de ce téléphone',m>=0?esc(pn(m)):'Pas encore choisi')}${row('gouts','🥗','#dff3e4','Nos goûts',esc(pf.map(p=>p.name).join(' et ')))}${row('cuisine','🍳','#fff0d9','Cuisine',defP+' personnes par défaut')}</div>
 <div class="glist">${row('look','🌗','#ece6ff','Apparence',th)}</div>
 <div class="glist">${row('act','🔐','#ffe3e0','Activation',activated()?'Activée':'À activer')}${row('ai','✨','#fff4cc','IA et import',ai.u&&ai.k?'Relais branché':'À configurer')}${row('sync','🔄','#dcf3f7','Synchronisation',syn?'Les deux téléphones sont reliés':'Non reliée')}${relOn()?row('ph','🖼️','#e6f0ff','Photos des recettes',phTodo().length?phTodo().length+' à refaire':'À jour'):''}${row('save','💾','#e9edf2','Sauvegarde','Exporter, importer')}${row('hid','🙈','#f1e9e2','Recettes retirées',nh?nh+' recette'+(nh>1?'s':''):'Aucune')}</div>
 <p class="sm" style="text-align:center;margin:18px 0 8px">Ce soir on mange quoi · ${R.filter(r=>!isHidden(r)).length} recettes</p></div>`}
function vLock(){return`<div class="lockv"><div class="lk-ic">🍽️</div><h1>Ce soir on mange quoi</h1><p>Application privée. Active-la avec votre code dans les réglages.</p><button class="btn big" id="goAct">Ouvrir les réglages</button></div>`}
async function actGo(){let u=$('acU').value.trim().replace(/\/+$/,''),k=$('acK').value.trim(),M=$('acM');if(!u||!k){M.textContent='Remplis l\'adresse et le code.';return}if(!/^https?:\/\//.test(u))u='https://'+u;
 M.textContent='Vérification…';let r;try{r=await fetch(u+'/status',{headers:{'x-app-token':k}})}catch(e){M.textContent='Relais introuvable à cette adresse.';haptic();return}
 if(r.status===401){M.textContent='Code refusé.';haptic();return}if(!r.ok){M.textContent='Le relais répond mal ('+r.status+').';return}
 ai={u,k};LS.set('ai',ai);LS.set('lock',0);LS.set('syNoAuto',0);haptic();S.sp='';S.tab='home';render();appTop();toast('Application activée');setTimeout(()=>typeof syAuto==='function'&&syAuto(),800)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.sp){S.tab='me';S.sp=d.sp;render();appTop();pgIn();haptic();return}
 if(t.id==='spBack'){S.sp='';S.gs='';render();appTop();pgIn();return}
 if(t.id==='gsBack'){S.gs='';render();appTop();pgIn();return}
 if(d.gs){S.gs=d.gs;render();appTop();pgIn();haptic();return}
 if(d.gp!=null&&t.closest('.gpseg')){S.gp=+d.gp;haptic();render();return}
 if(d.cu){const p=pf[+d.i];p.cui=p.cui||[];p.cui=p.cui.includes(d.cu)?p.cui.filter(v=>v!==d.cu):[...p.cui,d.cu];LS.set('pf3',pf);t.setAttribute('aria-pressed',p.cui.includes(d.cu));haptic();return}
 if(d.eq){const q=LS.get('eq',{});q[d.eq]=q[d.eq]===0?1:0;LS.set('eq',q);t.setAttribute('aria-pressed',q[d.eq]!==0);haptic();return}
 if(t.id==='goAct'){S.tab='me';S.sp='act';render();appTop();return}
 if(d.me!=null&&t.closest('.pfp')){LS.set('me',+d.me);S.rf=null;haptic();render();return}
 if(d.th){LS.set('theme',d.th);applyLook();haptic();render();return}
 if(t.id==='hapT'){LS.set('hapOff',LS.get('hapOff',0)?0:1);haptic();render();return}
 if(t.id==='calmT'){LS.set('calm',LS.get('calm',0)?0:1);applyLook();haptic();render();return}
 if(t.id==='wakeT'){LS.set('wakeOff',LS.get('wakeOff',0)?0:1);haptic();render();return}
 if(t.id==='acGo'){actGo();return}
 if(d.reimp){const r=mine.find(m=>m.id===d.reimp);if(r){closeR();render();bgImport({url:r.src},r.id)}return}
 if(t.id==='acOff'){LS.set('lock',1);S.sp='';S.tab='home';render();return}});

// Pas de zoom (pincement, double tap) : l'app reste à sa taille comme une app native
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>{e.preventDefault();zoomPh(t,e)},{passive:false}));
// Zoom à deux doigts sur la photo d'une recette : elle suit les doigts puis reprend sa place
let zph=null;
// Sur Mac la photo est à côté du texte : la barre se remplit dès qu'on fait défiler
function barAt(ph){return innerWidth<900?ph.offsetHeight-70:8}
// Tirer la fiche vers le bas agrandit la photo. Le doigt pilote la photo et le texte dans la même image, donc rien ne tremble.
// Le haut de la photo ne bouge pas, son bas suit le texte ; l'étirement freine comme le rebond d'iOS.
(()=>{let on=0,sx=0,y0=0,y=0,lock=0,mine=0;const sh=$('sheet'),ph=()=>sh.querySelector('.sh-ph'),bd=()=>sh.querySelector('.sh-ph+.sh-bd');
 const put=(v,tr)=>{const p=ph(),b=bd();if(!p||!b)return;y=v;p.style.transition=b.style.transition=tr||'none';p.style.transform=v?`scale(${1+v/p.offsetHeight})`:'';b.style.transform=v?`translate3d(0,${v}px,0)`:''};
 const end=()=>{if(!on)return;on=0;if(y>0)put(0,'transform .55s cubic-bezier(.22,1,.36,1)')};
 sh.addEventListener('touchstart',e=>{if(e.touches.length>1){end();return}on=innerWidth<900&&sh.classList.contains('on')&&!!ph()&&!e.target.closest('input,textarea,select');if(!on)return;sx=e.touches[0].clientX;y0=e.touches[0].clientY;lock=mine=0;
  if(y>0||ph().style.transform)put(0)},{passive:true});
 sh.addEventListener('touchmove',e=>{if(!on)return;if(e.touches.length>1){end();return}const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-y0;
  if(!lock){if(Math.abs(dx)<6&&Math.abs(dy)<6){if(sh.scrollTop<=0&&dy>0&&dy>=Math.abs(dx)&&e.cancelable)e.preventDefault();return}lock=Math.abs(dy)>=Math.abs(dx)?1:2;if(lock===1&&sh.scrollTop<=0)y0=t.clientY-Math.sign(dy)}
  if(lock!==1)return;
  if(!mine){if(sh.scrollTop>0||t.clientY<=y0){if(sh.scrollTop>0)y0=t.clientY;return}mine=1}
  const d=t.clientY-y0,H=innerHeight;if(e.cancelable)e.preventDefault();
  if(d>0)put((1-1/(d*.55/H+1))*H);else{if(y)put(0);if(e.cancelable)sh.scrollTop=-d;else{mine=0;y0=t.clientY}}},{passive:false});
 sh.addEventListener('touchend',end,{passive:true});sh.addEventListener('touchcancel',end,{passive:true})})();
function zoomPh(t,e){if(t==='gesturestart'){zph=e.target.closest?.('.sh-ph')?.querySelector('img,svg');if(!zph)return;const b=zph.getBoundingClientRect();zph.style.transition='none';zph.style.transformOrigin=`${(e.clientX-b.left)/b.width*100}% ${(e.clientY-b.top)/b.height*100}%`}
 if(!zph)return;if(t==='gestureend'){zph.style.transition='transform var(--t3) var(--in)';zph.style.transform='';zph=null}else zph.style.transform=`scale(${Math.min(4,Math.max(1,e.scale||1))})`}

function appTop(){const a=$('app');if(a)a.scrollTop=0}

// ---------- Semaine : choisir soi-même un plat (mini fenêtre) ----------
function wkSugg(i){const lv=i>4?[2,3]:[1];const ok=r=>visible(r)&&!isHidden(r)&&r.cu!=='dessert'&&!Object.values(week).includes(r.id);
 const sc=r=>(favs.includes(r.id)?3:0)+(lv.includes(r.l)?2:0)+(stockScore(r).miss.length<=1?1:0)+(r.own?1:0)+Math.random()*1.5;
 return R.filter(ok).map(r=>[r,sc(r)]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])}
function wkCards(L){return L.map(r=>`<button data-wpick="${r.id}"><div class="ph">${pic(r)}</div><span>${esc(r.t)}</span><small>${LV[r.l].n} · ${fmtT(r.tm)}</small></button>`).join('')}
function wkOpen(i){let b=$('wkp');if(!b){b=document.createElement('div');b.id='wkp';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}
 S.wpi=i;S.wsug=wkSugg(i);b.innerHTML=`<div class="wk"><div class="wkh"><b>${DAYS[i]}</b><button id="wpX" aria-label="Fermer">×</button></div>
 <label class="srch">${IC.srch}<input id="wpQ" type="search" placeholder="Chercher un plat…" autocomplete="off" enterkeyhint="search"></label>
 <div class="wks" id="wpT">Suggestions</div><div class="wkg" id="wpG">${wkCards(S.wsug)}</div></div>`;
 requestAnimationFrame(()=>b.classList.add('on'));haptic()}
function wkClose(){const b=$('wkp');if(b){b.classList.remove('on');document.activeElement?.blur?.()}}
document.addEventListener('input',e=>{if(e.target.id!=='wpQ')return;const q=e.target.value.trim();const Q=qParse(q.toLowerCase());
 const L=q?R.filter(r=>visible(r)&&!isHidden(r)&&qMatch(r,Q)).slice(0,30):S.wsug;$('wpT').textContent=q?(L.length?L.length+' résultat'+(L.length>1?'s':''):'Aucun plat trouvé'):'Suggestions';$('wpG').innerHTML=wkCards(L)});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target.id==='wkp'){wkClose();return}if(!t)return;const d=t.dataset;
 if(d.wp!==undefined){wkOpen(+d.wp);return}
 if(t.id==='wpX'){wkClose();return}
 if(d.wpick){week[S.wpi]=d.wpick;LS.set('week',week);wkClose();haptic();render();return}});

// ---------- Mini fenêtre « Remplacer » : liste claire des remplaçants, avec infos ----------
function subPop(ix){const r=R.find(x=>x.id===S.open);if(!r)return;const it=r.i[ix];if(!it)return;const t=subOf(it[2],r),O=subOpts(t),cur=S.miss.get(ix);
 let b=$('sbp');if(!b){b=document.createElement('div');b.id='sbp';b.className='pop';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}
 S.sbi=ix;S.sbo=O.o;
 b.innerHTML=`<div class="pp"><i class="grab" aria-hidden="true"></i><div class="pph"><span class="ppi">${emi(it[2])||'•'}</span><div><small>À remplacer</small><b>${esc((x=>x.charAt(0).toUpperCase()+x.slice(1))(nm(it[2]).replace(/\s*\(.*?\)/g,'')))}</b></div><button class="ppx" id="sbX" aria-label="Fermer">×</button></div>
 ${O.o.length?`<div class="ppl">${O.o.map((o,k)=>`<button data-sbo="${k}" aria-pressed="${!!cur&&cur.n===o.n}"><i>${o.e}</i><span><b>${esc(o.n)}</b>${o.info?`<small>${esc(o.info)}</small>`:''}</span><em aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></em></button>`).join('')}</div>`:''}
 ${O.note||O.none?`<p class="ppn">${O.none?'<b>Pas de remplaçant.</b> ':''}${esc(O.note)}</p>`:''}
 ${cur?`<button class="ppk" id="sbKeep">Garder ${esc(nm(it[2]).replace(/\s*\(.*?\)/g,''))}</button>`:''}</div>`;
 popOpen(b)}
function popOpen(b){b.style.opacity='';const p=b.firstElementChild;if(p){p.style.transform='';p.style.transition=''}requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('on')));haptic()}
function popClose(b){if(!b)return;b.classList.remove('on');document.activeElement?.blur?.()}
document.addEventListener('click',e=>{const b=$('sbp');if(!b||!b.classList.contains('on'))return;if(e.target===b){popClose(b);return}const t=e.target.closest('button');if(!t||!b.contains(t))return;
 if(t.id==='sbX'){popClose(b);return}
 if(t.id==='sbKeep'){S.miss.delete(S.sbi);popClose(b);haptic();renderSheet();return}
 if(t.dataset.sbo!==undefined){const o=S.sbo[+t.dataset.sbo];if(!o)return;S.miss.set(S.sbi,o);b.querySelectorAll('[data-sbo]').forEach(x=>x.setAttribute('aria-pressed',x===t));haptic();setTimeout(()=>{popClose(b);renderSheet()},160)}});

// ---------- Toutes les fenêtres : on les ferme en glissant vers le bas, avec un fondu ----------
(()=>{const POPS=[['sbp','.pp',()=>popClose($('sbp'))],['ntp','.pp',()=>popClose($('ntp'))],['php','.pp',()=>{popClose($('php'));S.ph=null}],['wkp','.wk',()=>wkClose()],['menu','.mn',()=>{const m=$('menu');m.classList.remove('on');setTimeout(()=>m.remove(),220)}],['busy','.bz',()=>{if(S.job&&!S.job.done&&!S.job.err){S.jobBg=true}else{S.job=null;S.jobBg=false}drawBusy();drawPill()}]];
 let cur=null,y0=0,x0=0,dy=0,t0=0,lock=0;
 addEventListener('touchstart',e=>{cur=null;if(e.touches.length>1)return;const tg=e.target;
  for(const [id,ps,close] of POPS){const root=$(id);if(!root||!root.contains(tg)||!root.classList.contains('on')||root.classList.contains('min'))continue;
   if(tg.closest('input,textarea,select'))return;const p=root.querySelector(ps);if(!p)return;
   const sc=tg.closest('.ppl,.wkg,.bst,.nsteps');if(sc&&sc.scrollTop>0)return;
   cur={root,p,close};y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0;lock=0;t0=Date.now();return}},{passive:true});
 addEventListener('touchmove',e=>{if(!cur)return;const y=e.touches[0].clientY-y0,x=e.touches[0].clientX-x0;
  if(!lock){if(Math.abs(y)<8&&Math.abs(x)<8)return;lock=y>0&&Math.abs(y)>Math.abs(x)?1:2}
  if(lock!==1){cur=null;return}e.preventDefault();dy=Math.max(0,y);const k=dy>0?dy*.92:0;
  cur.p.style.transition='none';cur.p.style.transform=`translateY(${k}px)`;cur.root.style.transition='none';cur.root.style.opacity=String(Math.max(.35,1-dy/(cur.p.offsetHeight*1.4)))},{passive:false});
 const end=()=>{if(!cur)return;const {root,p,close}=cur;cur=null;if(lock!==1)return;const v=dy/Math.max(1,Date.now()-t0);
  if(dy>Math.min(120,p.offsetHeight*.3)||(v>.6&&dy>30)){haptic();p.style.transition='transform .26s cubic-bezier(.2,.8,.2,1)';p.style.transform=`translateY(${Math.max(dy+80,p.offsetHeight*.6)}px)`;root.style.transition='opacity .24s ease';root.style.opacity='0';
   setTimeout(()=>{close();setTimeout(()=>{p.style.transition='none';p.style.transform='';root.style.transition='';root.style.opacity='';requestAnimationFrame(()=>{p.style.transition=''})},260)},200)}
  else{p.style.transition='transform .3s var(--spring)';p.style.transform='';root.style.transition='opacity .2s';root.style.opacity='';setTimeout(()=>{p.style.transition='';root.style.transition=''},320)}};
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',end,{passive:true})})();

// ---------- Courses : glisser un plat (gauche = retirer, droite = en attente) ----------
(()=>{let w=null,sx=0,sy=0,dx=0,lock=0,arm=0,lt=0,lx=0,v=0;
 const rm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 addEventListener('touchstart',e=>{w=null;const el=e.target.closest?.('.cdw');if(!el||e.touches.length>1||el.classList.contains('gone'))return;w=el;sx=lx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;lock=0;arm=0;v=0;lt=e.timeStamp},{passive:true});
 addEventListener('touchmove',e=>{if(!w)return;const X=e.touches[0].clientX,x=X-sx,y=e.touches[0].clientY-sy;
  if(!lock){if(Math.abs(x)<8&&Math.abs(y)<8)return;lock=Math.abs(x)>Math.abs(y)*1.3?1:2;if(lock===1)w.classList.add('drag')}
  if(lock!==1){w=null;return}e.preventDefault();
  const dt=Math.max(1,e.timeStamp-lt);v=.7*v+.3*((X-lx)/dt);lx=X;lt=e.timeStamp;
  const W=w.offsetWidth,lim=Math.min(110,W*.3),cap=W*.62,a=Math.abs(x);
  dx=Math.sign(x)*(a<cap?a:cap+(a-cap)*.3);
  const p=Math.min(1,Math.abs(dx)/lim);w.style.setProperty('--p',p.toFixed(3));w.style.setProperty('--gap',Math.abs(dx)+'px');
  w.classList.toggle('sl',dx>0);w.classList.toggle('sr',dx<0);
  const now=Math.abs(dx)>=lim;if(now!==!!arm){arm=now?1:0;w.classList.toggle('arm',now);if(now)haptic()}
  const c=w.querySelector('.cd');c.style.transition='none';c.style.transform=`translateX(${dx}px)`},{passive:false});
 const settle=(el,c)=>{c.style.transition=rm()?'transform .15s ease':'transform .42s var(--spring)';c.style.transform='';el.style.setProperty('--p',0);el.classList.remove('arm');setTimeout(()=>{el.classList.remove('sl','sr','drag');c.style.transition=''},420)};
 const end=()=>{if(!w)return;const el=w,c=el.querySelector('.cd'),id=el.dataset.sw;w=null;if(lock!==1)return;
  const W=el.offsetWidth,lim=Math.min(110,W*.3),fling=Math.abs(v)>.55&&Math.abs(dx)>36&&Math.sign(v)===Math.sign(dx);
  if(!(Math.abs(dx)>=lim||fling)){settle(el,c);return}
  if(!arm)haptic();
  if(el.dataset.swi!==undefined){itemSwipe(el,c,el.dataset.swi,dx<0,v);return}
 if(dx<0)removeDish(el,c,id,v);
  else{el.classList.add('arm');cart=cart.map(x=>x.id===id?{...x,off:x.off?0:1}:x);LS.set('cart',cart);const on=cart.find(x=>x.id===id)?.off;el.classList.toggle('off',!!on);
   settle(el,c);setTimeout(()=>{render();toast(on?'Mis en attente : ses ingrédients sortent de la liste':'Remis dans la liste')},430)}};
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',end,{passive:true});
 document.addEventListener('click',e=>{if(lock===1&&e.target.closest('.cdw')){e.stopPropagation();e.preventDefault();lock=0}},true)})();

// Retrait d'un plat : la carte part, la ligne se replie, les ingrédients qui ne servaient qu'à lui s'effacent, puis « Annuler » possible
function itemSwipe(el,c,key,del,v){LS.set('swHint',1);const W=el.offsetWidth;el.classList.add('gone',del?'sr':'sl','arm');el.style.setProperty('--p',1);
 c.style.transition='transform .22s cubic-bezier(.3,.6,.4,1)';c.style.transform=`translateX(${del?-W-24:W+24}px)`;
 setTimeout(()=>morph(()=>{if(!del){const b=document.createElement('button');b.dataset.hav=key;b.hidden=true;document.body.append(b);b.click();b.remove();return}
  const G=cartGroups(cart.filter(x=>R.some(r=>r.id===x.id))),it=G.items.find(x=>x.key===key);let undo=()=>{};
  if(key.startsWith('x:')){const n=key.slice(2),i=xtra.indexOf(n);xtra=xtra.filter(x=>x!==n);LS.set('xtra',xtra);undo=()=>{xtra.splice(Math.max(0,i),0,n);LS.set('xtra',xtra)}}
  else if(key.startsWith('need:')){const n=key.slice(5);delete need[n];LS.set('need',need);undo=()=>{need[n]=1;LS.set('need',need)}}
  else{const sk=LS.get('skip',{});sk[key]=it?it.dish:[];LS.set('skip',sk);undo=()=>{const s2=LS.get('skip',{});delete s2[key];LS.set('skip',s2)}}
  toast('',()=>morph(undo),'Annuler')}),130)}
function removeDish(el,c,id,v=0){
 const quick=matchMedia('(prefers-reduced-motion:reduce)').matches,W=el.offsetWidth;
 const ix=cart.findIndex(x=>x.id===id);if(ix<0)return;const was=cart[ix];
 el.classList.add('gone','sr','arm');el.style.setProperty('--p',1);el.style.setProperty('--gap',W+'px');el.querySelector('.cdb.r .cbi').style.transition=`width ${quick?0:220}ms cubic-bezier(.2,.8,.2,1)`;
 const left=Math.abs(-W-parseFloat((c.style.transform.match(/-?[\d.]+/)||[0])[0]));
 const t1=quick?0:Math.round(Math.max(160,Math.min(260,left/Math.max(.9,Math.abs(v)))));
 c.style.transition=`transform ${t1}ms cubic-bezier(.3,.6,.4,1)`;c.style.transform=`translateX(${-W-24}px)`;
 setTimeout(()=>morph(()=>{cart=cart.filter(x=>x.id!==id);LS.set('cart',cart);
  toast('',()=>morph(()=>{if(cart.some(x=>x.id===id))return;cart.splice(Math.min(ix,cart.length),0,was);LS.set('cart',cart);haptic()}),'Annuler')}),Math.round(t1*.6));
}
// Change la liste en douceur : ce qui disparaît s'efface en fondu pendant que la suite remonte, ce qui arrive fait l'inverse.
// On compare la liste affichée à la prochaine : un plat retiré emporte ainsi ses ingrédients et les titres devenus inutiles.
const MOK='.csec,.cdl,.cdw,.ry,.swh,.cprog,.empty2,.hm2 .crw,.dn .crw';
function moKey(e){const h=e.querySelector('h3');return e.dataset.swi!==undefined?'i:'+e.dataset.swi:e.dataset.sw?'d:'+e.dataset.sw:e.matches('.ry')?'r:'+(h?h.textContent:e.className):e.matches('.csec')?'s:'+e.firstChild.textContent.split('·')[0].trim():e.matches('.crw')?'c:'+(e.querySelector('[data-k]')?.dataset.k||e.querySelector('[data-buy]')?.dataset.buy):e.className}
function moMap(root){const M=new Map();root.querySelectorAll(MOK).forEach(e=>M.set(moKey(e),e));return M}
const moTop=L=>L.filter(e=>!L.some(p=>p!==e&&p.contains(e)));
function moAnim(e,back){const cs=getComputedStyle(e),n=e.nextElementSibling,gap=parseFloat(getComputedStyle(e.parentElement).rowGap)||0;
 const A={height:e.offsetHeight+'px',marginTop:cs.marginTop,marginBottom:cs.marginBottom,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom},Z={height:'0px',paddingTop:'0px',paddingBottom:'0px',marginTop:n?cs.marginTop:-gap+'px',marginBottom:n?-gap-(parseFloat(getComputedStyle(n).marginTop)||0)+'px':'0px'};
 e.style.overflow='hidden';e.style.boxSizing='border-box';e.style.pointerEvents='none';
 const o={duration:420,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'};
 if(back){const a=e.animate([Z,A],o);e.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:420,easing:'ease-out',fill:'both'});a.onfinish=()=>{e.getAnimations().forEach(x=>x.cancel());e.style.overflow=e.style.boxSizing=e.style.pointerEvents=''};return a}
 e.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'both'});return e.animate([A,Z],{...o,delay:70})}
function morph(change){const on=S.tab==='cart'&&S.cs!=='home'&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!on){change();render();return}
 S.hold=1;try{change()}finally{S.hold=0}
 const app=$('app'),old=moMap(app),nx=document.createElement('div');nx.innerHTML=vCart();const neu=moMap(nx);
 const gone=moTop([...old].filter(([k])=>!neu.has(k)).map(x=>x[1])),fresh=new Set([...neu.keys()].filter(k=>!old.has(k)));
 for(const [k,e] of old){const m=neu.get(k);if(m&&e.matches('.csec,.cprog')&&e.innerHTML!==m.innerHTML)e.innerHTML=m.innerHTML}
 const first=app.querySelector('.wrap>:first-child'),show=()=>{if(!first.isConnected)return;render();moTop([...moMap(app)].filter(([k])=>fresh.has(k)).map(x=>x[1])).forEach(e=>moAnim(e,1))};
 if(!gone.length){show();return}
 gone.forEach(e=>e.classList.contains('cdw')&&e.classList.add('col'));Promise.all(gone.map(e=>moAnim(e).finished)).then(show,show)}

// ---------- Envoyer la liste dans la note partagée (via un raccourci iPhone) ----------
function cartText(){const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));const T=G.items.filter(x=>!x.on);if(!T.length)return'';
 const d=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 return`Courses du ${d}\n`+G.rayons.map(([ry,L])=>{const X=L.filter(x=>!x.on);return X.length?'\n'+ry.replace(/^\S+\s/,'')+'\n'+X.map(x=>'- '+(x.q?x.q+' ':'')+x.n).join('\n'):''}).filter(Boolean).join('\n')}
function noteGo(){const txt=cartText();if(!txt){toast('Rien à acheter pour l\'instant');return}const sc=LS.get('scName','');
 if(sc){location.href='shortcuts://run-shortcut?name='+encodeURIComponent(sc)+'&input=text&text='+encodeURIComponent(txt);return}noteSetup()}
function noteSetup(){let b=$('ntp');if(!b){b=document.createElement('div');b.id='ntp';b.className='pop';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}
 b.innerHTML=`<div class="pp"><i class="grab" aria-hidden="true"></i><div class="pph"><span class="ppi">📝</span><div><small>Une seule fois</small><b>Note partagée</b></div><button class="ppx" id="ntX" aria-label="Fermer">×</button></div>
 <ol class="nsteps"><li>Ouvre l'app <b>Raccourcis</b>, touche <b>＋</b>.</li><li>Ajoute l'action <b>Ajouter à la note</b> (app Notes).</li><li>Choisis votre <b>note partagée</b>, et en texte : <b>Entrée du raccourci</b>.</li><li>Nomme le raccourci <b>Courses</b>, puis reviens ici.</li></ol>
 <div class="nin"><input id="ntN" value="${esc(LS.get('scName','')||'Courses')}" aria-label="Nom du raccourci" autocomplete="off"></div>
 <button class="ppgo" id="ntGo">Envoyer la liste</button><button class="ppk" id="ntShare">Plutôt partager une fois</button></div>`;popOpen(b)}
document.addEventListener('click',e=>{const t=e.target.closest('button');const b=$('ntp');
 if(t?.id==='noteGo'){setTimeout(noteGo,230);return}
 if(!b||!b.classList.contains('on'))return;if(e.target===b||t?.id==='ntX'){popClose(b);return}
 if(t?.id==='ntGo'){const n=$('ntN').value.trim()||'Courses';LS.set('scName',n);popClose(b);setTimeout(noteGo,150);return}
 if(t?.id==='ntShare'){popClose(b);const txt=cartText();if(navigator.share)navigator.share({title:'Courses',text:txt}).catch(()=>{});else{navigator.clipboard?.writeText(txt);toast('Liste copiée')}}});

// ---------- Mettre à jour le stock avec des photos (sac, ticket de caisse, frigo, placards) ----------
const PHZ={frigo:'Frigo',congelo:'Congélo',placard:'Placard'};
// ---------- Photos du stock : on mitraille le frigo, les placards, le sac ou le ticket ; rien ne change avant validation ----------
const XSV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function phOpen(){if(!aiOn()){toast('Branche d\'abord l\'IA dans Réglages > IA et import');return}
 if(S.ph&&S.ph.st)pcStop();S.ph={step:'cam',shots:[],full:false};let c=$('phc');if(!c){c=document.createElement('div');c.id='phc';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Photos du stock');document.body.append(c)}
 c.className='';c.innerHTML=`<div class="pchd"><button class="pcx" id="pcX" aria-label="Fermer">${XSV}</button><b>Mettre à jour le stock</b><span></span></div>
 <div class="pcv"><video id="pcVid" playsinline muted autoplay></video><button class="pcz" id="pcZ" aria-label="Zoom">1×</button><button class="pcopen" id="pcOpen">${IC.cam}<b>Ouvrir l'appareil photo</b></button><div class="pctip" id="pcTip"><i>${IC.cam}</i><p><b>Photographie tout ce que tu veux</b>Frigo, placard, sac, ticket. Rien ne change avant que tu valides.</p></div><div class="pcfl" id="pcFl"></div></div>
 <div class="pcth" id="pcTh"></div>
 
 <div class="pcbar"><button class="pcg" id="pcGal">${IC.pics}<span>Galerie</span></button><button class="pcs" id="pcShot" aria-label="Prendre la photo"><i></i></button><button class="pcok" id="pcGo" disabled><b id="pcGoN">0</b><span>Analyser</span></button></div>`;
 requestAnimationFrame(()=>c.classList.add('on'));document.body.classList.add('camon');pcStart();haptic()}
function pcStart(){const c=$('phc'),v=$('pcVid');if(!navigator.mediaDevices?.getUserMedia){c.classList.add('nocam');return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false}).then(st=>{if(!S.ph||S.ph.step!=='cam'){st.getTracks().forEach(t=>t.stop());return}S.ph.st=st;v.srcObject=st;v.play().catch(()=>{});c.classList.add('live')}).catch(()=>c.classList.add('nocam'))}
function pcStop(){S.ph?.st?.getTracks().forEach(t=>t.stop());if(S.ph)S.ph.st=null}
function pcClose(){pcStop();const c=$('phc');document.body.classList.remove('camon');if(c){c.classList.remove('on');setTimeout(()=>{if(!c.classList.contains('on'))c.innerHTML=''},350)}}
function pcAdd(d){const P=S.ph;if(!P)return;P.shots.push(d);$('pcTip')?.classList.add('gone');const th=$('pcTh');th.insertAdjacentHTML('beforeend',`<button data-pcd="${P.shots.length-1}" aria-label="Retirer cette photo"><img src="${d}" alt=""><i>${XSV}</i></button>`);th.scrollLeft=th.scrollWidth;pcCount()}
function pcCount(){const n=S.ph.shots.filter(Boolean).length,g=$('pcGo');g.disabled=!n;$('pcGoN').textContent=n;$('phc').classList.toggle('has',!!n)}
function pcShot(){const v=$('pcVid'),c=$('phc');if(!S.ph?.st||!v.videoWidth){pcPick(true);return}
 const sc=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),cv=document.createElement('canvas');const z=S.ph.z||1,sw=v.videoWidth/z,sh=v.videoHeight/z;cv.width=Math.round(sw*sc*Math.min(z,2));cv.height=Math.round(sh*sc*Math.min(z,2));cv.getContext('2d').drawImage(v,(v.videoWidth-sw)/2,(v.videoHeight-sh)/2,sw,sh,0,0,cv.width,cv.height);
 const f=$('pcFl');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');haptic();pcAdd(cv.toDataURL('image/jpeg',.82))}
function pcPick(cam){let i=$('pcIn');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='pcIn';i.hidden=true;document.body.append(i);i.addEventListener('change',async()=>{const fs=[...i.files].filter(f=>/^image\//.test(f.type)||!f.type).slice(0,20);i.value='';for(const f of fs){try{pcAdd(await compress(f,1280))}catch(e){}}})}
 if(cam){i.setAttribute('capture','environment');i.multiple=false}else{i.removeAttribute('capture');i.multiple=true}i.click()}
function phPop(){let b=$('php');if(!b){b=document.createElement('div');b.id='php';b.className='pop';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}return b}
// Après l'analyse : « Ajouter » (on ne retire rien) ou « Remplacer tout le stock » (ce qui n'est pas sur les photos sort)
function phMiss(P){P.items=P.items.filter(x=>x.k!=='miss');const took=P.took||new Set();
 if(P.full)phNames().forEach(n=>{if(home[n]&&!took.has(n))P.items.push({k:'miss',n,st:n,on:true,why:'Pas sur les photos'})});
 else if(P.zones&&P.zones.size){const G=HOME.filter(([g])=>[...P.zones].some(z=>PHZ[z]===g));G.forEach(([,L])=>L.forEach(([n])=>{if(home[n]&&!took.has(n))P.items.push({k:'miss',n,st:n,on:false,why:'Marquer comme fini'})}))}}
function phDraw(){const b=$('php');if(!b||!S.ph)return;const P=S.ph,ok=aiOn();
 const head=(ic,sm,t)=>`<i class="grab" aria-hidden="true"></i><div class="pph"><span class="ppi">${ic}</span><div><small>${sm}</small><b>${t}</b></div><button class="ppx" id="phX" aria-label="Fermer">×</button></div>`;
 let h='';
 if(P.step==='run')h=head(IC.cam,'Analyse','Tes photos')+`<div class="phr"><div class="phbar"><i style="width:${Math.round(100*(P.done+.35)/P.tot)}%"></i></div><p><span class="spin"></span> L'IA regarde ${P.n} photo${P.n>1?'s':''}…</p><div class="phth">${P.th.map(t=>`<img src="${t}" alt="">`).join('')}</div></div>`;
 else if(P.step==='err')h=head('⚠️','Analyse','Ça n\'a pas marché')+`<p class="ppn">${esc(P.err)}</p><button class="ppgo" id="phAgain">Réessayer</button><button class="ppk" id="phX2">Annuler</button>`;
 else{const seen=P.items.filter(x=>x.k==='seen'),miss=P.items.filter(x=>x.k==='miss'),n=P.items.filter(x=>x.on).length;
  const row=(x,i)=>`<button data-phi="${i}" aria-pressed="${x.on}"><i>${emi(x.st||x.n)||'•'}</i><span><b>${esc(x.st||x.n)}</b><small>${esc(x.why)}</small></span><em aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></em></button>`;
  h=head(IC.cam,`${seen.length} produit${seen.length>1?'s':''} trouvé${seen.length>1?'s':''}`,'À vérifier')+`<div class="phmode" role="group" aria-label="Mode"><button data-phmode="0" aria-pressed="${!P.full}">Ajouter au stock</button><button data-phmode="1" aria-pressed="${!!P.full}">Remplacer tout le stock</button></div><div class="ppl phl">${seen.length?`<h4>Vu sur les photos</h4>${seen.map(x=>row(x,P.items.indexOf(x))).join('')}`:'<p class="ppn">Aucun produit reconnu. Essaie une photo plus proche ou mieux éclairée.</p>'}${miss.length?`<h4>Pas sur les photos</h4><p class="phm">${P.full?'Coché : sort du stock et repart dans la liste de courses.':'Coche ce qui est vraiment fini : ça repart dans la liste de courses.'}</p>${miss.map(x=>row(x,P.items.indexOf(x))).join('')}`:''}</div>
  <button class="ppgo" id="phOk"${n?'':' disabled'}>${n?`Mettre à jour (${n})`:'Rien de coché'}</button><button class="ppk" id="phX2">Annuler</button>`}
 b.innerHTML=`<div class="pp">${h}</div>`}
function phNames(){return [...HOME.flatMap(([,L])=>L.map(([n])=>n)),...homeX]}
async function phRun(imgs){const P=S.ph;imgs=imgs.filter(Boolean).slice(0,20);if(!imgs.length)return;
 P.step='run';P.n=imgs.length;P.done=0;P.th=imgs;P.tot=Math.ceil(imgs.length/3);const b=phPop();phDraw();popOpen(b);
 const names=phNames(),found=new Map();let zones=new Set();
 const prompt=`Tu regardes des photos prises chez nous : l'intérieur du frigo, du congélateur ou des placards, ou des courses qu'on vient d'acheter (sac, produits posés sur la table, ticket de caisse).
Liste chaque produit ALIMENTAIRE que tu identifies avec certitude. Sur un ticket de caisse, décode les abréviations (ex. « PAV SAUMON » = pavés de saumon ; Picard = surgelé). Ignore les sacs, les prix, les totaux et les produits non alimentaires.
Si un produit correspond à un nom de cette liste, recopie EXACTEMENT ce nom : ${names.join(' | ')}.
Sinon, donne un nom court en français, sans marque (ex. « Tofu », « Yaourts nature »).
Pour chaque produit, "a" vaut true s'il vient d'un sac de courses, de produits posés juste achetés ou d'un ticket de caisse, sinon false.
Réponds uniquement en JSON : {"zones":["frigo","congelo","placard" (seulement ceux visibles)],"items":[{"n":"nom","q":"quantité visible ou chaîne vide","c":confiance de 0 à 1,"a":true ou false}]}`;
 try{for(let k=0;k<imgs.length;k+=3){const parts=[...imgs.slice(k,k+3).map(d=>({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}})),{text:prompt}];
   const o=await gAsk(parts,true);(o.zones||[]).forEach(z=>PHZ[z]&&zones.add(z));
   for(const it of o.items||[]){const n=String(it.n||'').trim();if(!n||n.length>60)continue;const key=NORM(n);const c=+it.c||.7;if(!found.has(key)||found.get(key).c<c)found.set(key,{n:n.charAt(0).toUpperCase()+n.slice(1),q:String(it.q||'').trim(),c,a:!!it.a||(found.get(key)?.a||false)})}
   P.done++;phDraw()}}
 catch(e){P.step='err';P.err=e.message||'Erreur de l\'IA.';phDraw();return}
 const exact=new Map(names.map(n=>[NORM(n),n])),items=[],took=new Set();
 for(const x of found.values()){const st=exact.get(NORM(x.n))||haveOf(x.n)?.name||ingKnown(x.n)||null;if(!st)continue;if(st&&took.has(st))continue;if(st)took.add(st);
  const q=x.q?x.q+' · ':'';items.push({k:'seen',n:x.n,st,a:x.a,on:!!st&&x.c>=.5,why:q+(st?(home[st]?'déjà au stock':'ajouté au stock'):'nouveau, à ajouter au stock')})}
 items.sort((a,b)=>(b.on-a.on)||(!!b.st-!!a.st));
 P.took=took;P.zones=zones;P.items=items;phMiss(P);P.step='review';phDraw();haptic()}
function phApply(){const P=S.ph;let a=0,f=0;const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));
 for(const x of P.items){if(!x.on)continue;
  if(x.k==='miss'){delete home[x.st];need[x.st]=1;f++;continue}
  let nm=x.st;if(!nm){nm=x.n;if(!homeX.includes(nm))homeX.push(nm)}home[nm]=1;delete need[nm];a++;
  if(x.a)G.items.forEach(it=>{if(it.hv===nm||haveOf(it.n)?.name===nm||NORM(it.n).includes(NORM(x.n)))chk[it.key]=1})}
 LS.set('home',home);LS.set('need',need);LS.set('homeX',homeX);LS.set('chk',chk);popClose($('php'));S.ph=null;render();
 toast(`Stock mis à jour : ${a} produit${a>1?'s':''} ajouté${a>1?'s':''}${f?`, ${f} à racheter`:''}`)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='phGo'){setTimeout(()=>phOpen(),230);return}
 if(t.id==='phGo2'){phOpen();return}
 if($('phc')?.contains(t)){
  if(t.id==='pcX'){pcClose();S.ph=null;return}
  if(t.id==='pcShot'){pcShot();return}
  if(t.id==='pcOpen'){pcPick(true);return}
  if(t.id==='pcGal'){pcPick(false);return}
  if(t.id==='pcFull'){S.ph.full=!S.ph.full;t.setAttribute('aria-checked',S.ph.full);haptic();return}
  if(t.dataset.pcd!=null){S.ph.shots[+t.dataset.pcd]=null;t.classList.add('bye');setTimeout(()=>t.remove(),220);pcCount();haptic();return}
  if(t.id==='pcGo'){const imgs=S.ph.shots.filter(Boolean);pcClose();phRun(imgs);return}
  return}
 if(!$('php')?.contains(t))return;
 if(t.id==='phX'||t.id==='phX2'){popClose($('php'));S.ph=null;return}
 if(t.id==='phAgain'){const imgs=S.ph.th;phRun(imgs);return}
 if(t.dataset.phi!==undefined){const x=S.ph.items[+t.dataset.phi];x.on=!x.on;t.setAttribute('aria-pressed',x.on);haptic();const n=S.ph.items.filter(y=>y.on).length,g=$('phOk');g.disabled=!n;g.textContent=n?`Mettre à jour (${n})`:'Rien de coché';return}
 if(t.id==='phOk'){phApply();return}
 if(t.dataset.phmode!==undefined&&S.ph){S.ph.full=t.dataset.phmode==='1';phMiss(S.ph);haptic();phDraw();return}});

// ---------- Conversation avec l'assistant ----------
// Plusieurs conversations, gardées sur le téléphone (les 20 dernières)
(()=>{let C=LS.get('chats',null);if(C)C=cleanChats(C);else{const old=LS.get('chat',[]);C=old.length?[{id:'c'+Date.now().toString(36),ts:Date.now(),msgs:old}]:[];LS.set('chats',C)}S.cvs=C;S.cv=C[0]?.id||null;S.chat=C[0]?.msgs||[]})();
const chatsList=()=>S.cvs.filter(c=>c.msgs.length).sort((a,b)=>b.ts-a.ts);
const cvTitle=c=>String(c.msgs.find(m=>m.role==='u')?.text||'Conversation').slice(0,60);
function cvSub(c){const a=[...c.msgs].reverse().find(m=>m.role==='a'),d=new Date(c.ts),t0=new Date();t0.setHours(0,0,0,0);const w=d>=t0?d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):d>=new Date(t0-864e5)?'Hier':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});return w+(a&&a.text?' · '+a.text.slice(0,60):'')}
function cvOpen(id){const c=S.cvs.find(x=>x.id===id);if(!c)return;S.cv=id;S.chat=c.msgs;chatOpen()}
function cvDel(id,row){const i=S.cvs.findIndex(x=>x.id===id);if(i<0)return;const c=S.cvs[i];S.cvs.splice(i,1);LS.set('chats',S.cvs);if(S.cv===id){S.cv=null;S.chat=[]}
 const done=()=>{render();toast('Conversation supprimée',()=>{S.cvs.splice(i,0,c);LS.set('chats',S.cvs);render()},'Annuler')};
 if(row){row.style.height=row.offsetHeight+'px';row.classList.add('gone');requestAnimationFrame(()=>{row.style.height='0px'});setTimeout(done,300)}else done()}
const DSHORT=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const todayIdx=()=>(new Date().getDay()+6)%7;
function chatSave(){if(S.chat.length){let c=S.cvs.find(x=>x.id===S.cv);if(!c){c={id:'c'+Date.now().toString(36),ts:Date.now(),msgs:S.chat};S.cv=c.id;S.cvs.unshift(c)}c.msgs=S.chat=S.chat.slice(-40);c.ts=Date.now()}S.cvs=S.cvs.filter(x=>x.msgs.length).sort((a,b)=>b.ts-a.ts).slice(0,20);LS.set('chats',S.cvs)}
function chatOpen(fresh){if(fresh){S.chat=[];S.cv=null}let c=$('chat');if(!c){c=document.createElement('div');c.id='chat';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');document.body.append(c)}
 c.innerHTML=`<div class="chh"><button class="ib" id="chatX" aria-label="Fermer">${IC.back}</button><b>Assistant</b><button class="chn" id="chatNew2"${S.chat.length?'':' hidden'}>${IC.plus}Nouvelle</button></div><div class="chl" id="chl"></div>
 <form class="chf" id="chatF"><textarea id="chatI" rows="1" placeholder="Demande ce que tu veux…" aria-label="Message"></textarea>${relOn()&&window.MediaRecorder?`<button type="button" class="chmic" id="chMic" aria-label="Dicter">${IC.mic}</button>`:''}<button class="chs" aria-label="Envoyer">${IC.up}</button></form>`;
 chatDraw();document.body.classList.add('chaton');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));chatFit();haptic()}
function chatClose(){const c=$('chat');if(!c)return;c.classList.remove('on');document.body.classList.remove('chaton');document.activeElement?.blur?.();setTimeout(()=>{if(!c.classList.contains('on'))c.remove()},300);render()}
function chatFit(){const c=$('chat'),v=window.visualViewport;if(!c||!v)return;c.style.height=v.height+'px';c.style.top=v.offsetTop+'px'}
window.visualViewport&&['resize','scroll'].forEach(ev=>visualViewport.addEventListener(ev,chatFit));
function chatDraw(scroll=true){const l=$('chl');if(!l)return;const n2=$('chatNew2');if(n2)n2.hidden=!S.chat.length;
 l.innerHTML=S.chat.length?S.chat.map((m,i)=>m.role==='u'?`<div class="msg u"><p>${esc(m.text)}</p></div>`:chatA(m,i)).join('')+(S.chatBusy?'<div class="msg a typing"><i></i><i></i><i></i></div>':'')
 :`<div class="che"><span>👋</span><h2>Tu cherches une idée&nbsp;?</h2><div class="hqa">${QA.map(([k,e,t])=>`<button class="hq" data-qa="${k}"><i>${e}</i><b>${t}</b></button>`).join('')}</div></div>`;
 if(scroll)requestAnimationFrame(()=>{l.scrollTop=l.scrollHeight})}
function chatA(m,i){const ok=id=>R.find(r=>r.id===id),D=m.done||{};let h=`<div class="msg a" data-mi="${i}">${m.text?`<p>${esc(m.text)}</p>`:''}`;
 const P=(m.picks||[]).filter(x=>ok(x.id));
 if(P.length)h+=`<div class="mpk">${P.map(x=>{const r=ok(x.id),st=D['p'+r.id]||'';return`<div class="mp"><button class="mpo" data-o="${r.id}"><span class="th">${pic(r)}</span><span class="mpt"><b>${esc(r.t)}</b><small>${fmtT(r.tm)}${x.why?' · '+esc(x.why):''}</small></span></button>
  <div class="mpa"><button data-ct="${i}|${r.id}"${st==='soir'?' class="on"':''}>${st==='soir'?'✓ Ce soir':'Ce soir'}</button><button data-cw="${i}|${r.id}"${/^j/.test(st)?' class="on"':''}>${/^j/.test(st)?'✓ '+DSHORT[+st.slice(1)]:'Planifier'}</button><button data-cc="${i}|${r.id}"${D['c'+r.id]?' class="on"':''}>${D['c'+r.id]?'✓ Courses':'Courses'}</button></div>
  ${S.cwOpen===i+'|'+r.id?`<div class="mpd">${DSHORT.map((d,k)=>`<button data-cd="${i}|${r.id}|${k}"${week[k]?' class="busy"':''}>${d}${week[k]?'<i></i>':''}</button>`).join('')}</div>`:''}</div>`}).join('')}</div>`;
 const PL=(m.plan||[]).filter(x=>ok(x.id));
 if(PL.length)h+=`<div class="mbx"><h5>Planning proposé</h5>${PL.map(x=>`<div class="mpr"><span>${DSHORT[x.day]}</span><b>${esc(ok(x.id).t)}</b></div>`).join('')}<button class="mbtn${D.plan?' on':''}" data-cpl="${i}">${D.plan?'✓ Ajouté au planning':'Ajouter au planning'}</button></div>`;
 if((m.cart||[]).length)h+=`<div class="mbx"><h5>À acheter</h5><div class="mch">${m.cart.map(n=>`<span>${emi(n)||''}${esc(n)}</span>`).join('')}</div><button class="mbtn${D.cart?' on':''}" data-ccart="${i}">${D.cart?'✓ Ajouté aux courses':'Ajouter aux courses'}</button></div>`;
 if((m.finished||[]).length)h+=`<div class="mbx"><h5>Fini à la maison</h5><div class="mch">${m.finished.map(n=>`<span>${esc(n)}</span>`).join('')}</div><button class="mbtn${D.fin?' on':''}" data-cfin="${i}">${D.fin?'✓ Marqué à racheter':'Marquer à racheter'}</button></div>`;
 if(m.recipe)h+=`<div class="mbx"><h5>Nouvelle recette</h5><b class="mrt">${esc(m.recipe.t||'')}</b><button class="mbtn${D.rec?' on':''}" data-crec="${i}">${D.rec?'✓ Gardée dans Mes recettes':'Garder la recette'}</button></div>`;
 return h+'</div>'}
async function chatSend(q){q=String(q||'').trim();if(!q||S.chatBusy)return;if(!$('chat'))chatOpen();S.chat.push({role:'u',text:q});S.chatBusy=true;chatSave();chatDraw();
 try{const cat=R.filter(r=>visible(r)&&!isHidden(r)).map(r=>`${r.id}|${r.t}|${LV[r.l].n}|${r.tm}min|manque ${stockScore(r).miss.length}`).join('\n');
  const now=new Date(),day=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const hst=S.chat.slice(-9,-1).map(m=>m.role==='u'?'Toi : '+m.text:'Assistant : '+(m.text||'')+((m.picks||[]).length?' (propositions : '+m.picks.map(x=>R.find(r=>r.id===x.id)?.t||x.id).join(' ; ')+')':'')).join('\n');
  const o=await gAsk([{text:`Tu es le chef perso de l'app de repas d'un couple, dans une conversation. Nous sommes ${day} (jour ${todayIdx()}, 0=lundi). ${ctxTastes()}.
À la maison : ${homeItems().filter(([n])=>home[n]).map(([n])=>n).join(', ')}.
Planning actuel (0=lundi … 6=dimanche) : ${JSON.stringify(week)}. Mangé récemment : ${hist.slice(0,10).map(x=>x.id+' '+x.d).join(', ')||'rien'}. Favoris : ${favs.join(', ')||'aucun'}.
Catalogue (id|titre|niveau|total|ingrédients manquants) :
${cat}
${hst?'Conversation jusqu\'ici :\n'+hst+'\n':''}Nouveau message : « ${q} »
Réponds en JSON : {"reply":"réponse naturelle, courte et précise, en français, sans liste à puces","picks":[{"id":"id du catalogue","why":"raison en 6 mots max"}],"plan":[{"day":0-6,"id":"id"}],"cart":["produit à acheter"],"finished":["nom exact d'un produit À la maison qui est fini"],"recipe":null ou une nouvelle recette si et seulement si on te demande d'en créer une}.
Règles : champs vides si inutiles. "plan" UNIQUEMENT si on te demande de planifier ou remplir la semaine : un plat par jour, jours tous différents, seulement des jours libres à partir d'aujourd'hui. Pour une idée « ce soir », mets des picks et pas de plan. 3 picks maximum. Uniquement des id du catalogue. En semaine privilégie Flemme, le week-end Intermédiaire ou Élaboré. Évite ce qui a été mangé ces 4 derniers jours. Format de recipe : ${RSCHEMA}`}]);
  const seen=new Set();o.plan=arr(o.plan).filter(x=>x&&x.day>=0&&x.day<7&&!seen.has(+x.day)&&seen.add(+x.day)).sort((a,b)=>a.day-b.day);if(!/semaine|planning|planifi|jours|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|week-end/i.test(q))o.plan=[];
  S.chat.push(cleanMsg({role:'a',text:o.reply,picks:arr(o.picks).slice(0,4),plan:o.plan,cart:o.cart,finished:o.finished,recipe:o.recipe}))}
 catch(e){S.chat.push({role:'a',text:'Je n\'ai pas pu répondre : '+e.message,done:{}})}
 S.chatBusy=false;chatSave();chatDraw();haptic()}
function chatMark(i,k,v){const m=S.chat[i];if(!m)return;m.done=m.done||{};m.done[k]=v;chatSave();const l=$('chl'),y=l?.scrollTop;chatDraw(false);if(l)l.scrollTop=y}
document.addEventListener('submit',e=>{if(e.target.id==='chatF'){e.preventDefault();if(S.chatBusy){toast('Attends la fin de la réponse');return}const t=$('chatI');const q=t.value;t.value='';t.style.height='';chatSend(q)}});
document.addEventListener('input',e=>{if(e.target.id==='chatI'){const t=e.target;t.style.height='';t.style.height=Math.min(t.scrollHeight,120)+'px'}});
document.addEventListener('keydown',e=>{if(e.target.id==='chatI'&&e.key==='Enter'&&!e.shiftKey&&!/iPhone|iPad/.test(navigator.userAgent)){e.preventDefault();$('chatF').requestSubmit()}});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='chatNew'||t.id==='chatNew2'){chatOpen(true);setTimeout(()=>$('chatI')?.focus(),350);return}
 if(t.id==='chatOpen'){chatOpen();return}
 if(t.id==='chatX'){chatClose();return}
 if(d.qa){const k=d.qa;if(k==='fridge'){if($('chat'))chatClose();openFridge();return}if(k==='stock'){phOpen();return}chatSend(QAQ[k]);return}
 if(t.id==='hubLink'){const I=$('hubLI'),typed=(I?.value||'').trim();if(/^https?:\/\//.test(typed)){importLink(typed);return}(async()=>{let v='';try{v=await navigator.clipboard.readText()}catch(x){}v=(v.match(/https?:\/\/\S+/)||[''])[0];if(v){if(I)I.value=v;haptic();importLink(v)}else{I?.focus();toast('Rien à coller : écris ou colle le lien dans la case')}})();return}
 if(t.dataset.cv){if(Date.now()-(S.cvSw||0)>400)cvOpen(t.dataset.cv);return}
 if(!$('chat')?.contains(t))return;
 const ap=s=>s.split('|');
 if(d.ct){const[i,id]=ap(d.ct);week[todayIdx()]=id;LS.set('week',week);chatMark(+i,'p'+id,'soir');toast('Prévu pour ce soir');return}
 if(d.cw){S.cwOpen=S.cwOpen===d.cw?'':d.cw;const l=$('chl'),y=l.scrollTop;chatDraw(false);l.scrollTop=y;return}
 if(d.cd){const[i,id,k]=ap(d.cd);week[+k]=id;LS.set('week',week);S.cwOpen='';chatMark(+i,'p'+id,'j'+k);toast('Prévu '+DAYS[+k].toLowerCase());return}
 if(d.cc){const[i,id]=ap(d.cc);if(!cart.some(x=>x.id===id)){cart.push({id,p:defP});LS.set('cart',cart)}chatMark(+i,'c'+id,1);toast('Ajouté aux courses');return}
 if(d.cpl){const m=S.chat[+d.cpl];(m.plan||[]).forEach(x=>{if(R.find(r=>r.id===x.id))week[x.day]=x.id});LS.set('week',week);chatMark(+d.cpl,'plan',1);toast('Planning mis à jour');return}
 if(d.ccart){const m=S.chat[+d.ccart];m.cart.forEach(toBuy);LS.set('home',home);LS.set('need',need);chatMark(+d.ccart,'cart',1);return}
 if(d.cfin){const m=S.chat[+d.cfin];(m.finished||[]).forEach(n=>{if(home[n]){delete home[n];need[n]=1}});LS.set('home',home);LS.set('need',need);chatMark(+d.cfin,'fin',1);return}
 if(d.crec){const m=S.chat[+d.crec];if(m.done?.rec)return;const r=Object.assign(fromAI(m.recipe),{id:'perso-'+Date.now().toString(36),img:DEFIMG,x:[],own:1});if(!addMine(r))return;chatMark(+d.crec,'rec',1);toast('Gardée dans Mes recettes');return}
 if(t.classList.contains('mpo')){chatClose()}});
document.addEventListener('change',async e=>{const t=e.target;if((t.id==='hubScan'||t.id==='hubPh')&&t.files.length){const fs=[...t.files].slice(0,6);t.value='';const parts=[];for(const f of fs){const d=await compress(f,relOn()?1000:1400);parts.push({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}})}aiImport(parts)}});

document.addEventListener('pointerdown',e=>{const t=e.target.closest('.tplus');if(!t)return;t.classList.remove('ping');void t.offsetWidth;t.classList.add('ping');clearTimeout(t._p);t._p=setTimeout(()=>t.classList.remove('ping'),800)},{passive:true});

// Toucher à côté d'une fenêtre la ferme (sauf pendant une analyse)
document.addEventListener('click',e=>{const b=e.target;if(!b.classList||!b.classList.contains('pop')||!b.classList.contains('on'))return;if(b.id==='php'&&S.ph&&S.ph.step==='run')return;popClose(b);if(b.id==='php')S.ph=null},true);

// ---------- Minuteurs : pastille discrète, détail au toucher, alerte même app fermée (notification via le relais) ----------
const TPLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',TPAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>',TX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',TOK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const TCLK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9.5 2.5h5"/></svg>',TBEL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
timers=LS.get('tmrs',[]);
const tmSave=()=>LS.set('tmrs',timers);
const tmLeft=t=>t.paused?t.left:Math.max(0,t.end-Date.now());
const fmtS=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function chime(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume();const T=actx.currentTime;[0,1.3,2.6].forEach(o=>[[1318.5,0],[1046.5,.16]].forEach(([f,d])=>{const os=actx.createOscillator(),g=actx.createGain();os.type='sine';os.frequency.value=f;g.gain.setValueAtTime(0,T+o+d);g.gain.linearRampToValueAtTime(.18,T+o+d+.02);g.gain.exponentialRampToValueAtTime(.001,T+o+d+.9);os.connect(g).connect(actx.destination);os.start(T+o+d);os.stop(T+o+d+1)}))}catch(e){}try{navigator.vibrate?.([200,120,200])}catch(e){}}
function drawTimers(){const box=$('tms');if(!box)return;
 timers.forEach(t=>{if(!t.paused&&tmLeft(t)<=0&&!t.rang){t.rang=1;tmSave();chime();haptic();if(S.tmo==null)S.tmo=t.id}});
 const sig=timers.map(t=>[t.id,t.paused,!t.paused&&tmLeft(t)<=0,S.tmo===t.id].join()).join('|')+(S.tmAsk?'A':'');
 if(box._sig===sig){timers.forEach(t=>{const b=box.querySelector(`[data-tmt="${t.id}"] b`);if(b&&!(t.paused===false&&tmLeft(t)<=0))b.textContent=fmtS(tmLeft(t))});return}
 box._sig=sig;
 box.innerHTML=timers.map(t=>{const ms=tmLeft(t),dn=!t.paused&&ms<=0,op=S.tmo===t.id;
  return`<div class="tmc${dn?' done':''}${op?' open':''}${t.paused?' pz':''}"><button class="tmp" data-tmt="${t.id}" aria-expanded="${op}" aria-label="Minuteur ${esc([t.r,t.st].filter(Boolean).join(', '))}"><i>${dn?TBEL:TCLK}</i><b>${dn?'Prêt':fmtS(ms)}</b></button>${op?`<span class="tmk">${dn?`<button class="tmr ok" data-tmx="${t.id}" aria-label="Arrêter">${TOK}</button>`:`<button class="tmr" data-tmz="${t.id}" aria-label="${t.paused?'Reprendre':'Pause'}">${t.paused?TPLAY:TPAUSE}</button><button class="tmr x" data-tmx="${t.id}" aria-label="Annuler">${TX}</button>`}</span>`:''}</div>`}).join('')
+(S.tmAsk?`<div class="tmask"><b>Être prévenu même app fermée&nbsp;?</b><p>Une notification sonne à la fin du minuteur, même sur l'écran d'accueil.</p><div><button id="tmAskNo">Plus tard</button><button class="go" id="tmAskOk">Activer</button></div></div>`:'')}
function tmPos(){const box=$('tms');if(!box||!timers.length)return;let y=null;
 const ck=document.querySelector('#cook.on .ckf'),tb=document.querySelector('.tabs');
 if(ck)y=innerHeight-ck.getBoundingClientRect().top+10;else if(!S.open&&tb&&!document.body.classList.contains('kb'))y=innerHeight-tb.getBoundingClientRect().top+10;
 box.style.bottom=y==null?'':Math.round(y)+'px'}
// Tap fiable sur iPhone : on agit au touchend (sans attendre le click)
(()=>{let sx=0,sy=0;addEventListener('touchstart',e=>{if(!e.target.closest('#tms'))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{const b=e.target.closest('#tms button');if(!b)return;const t=e.changedTouches[0];if(Math.hypot(t.clientX-sx,t.clientY-sy)>10)return;e.preventDefault();b.click()},{passive:false})})();
setInterval(()=>{if(timers.length){drawTimers();tmPos()}},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&timers.length)drawTimers()});
function tmStart(min,lab){requestAnimationFrame(tmPos);const [r,...st]=String(lab).split(' · ');const t={id:'t'+Date.now().toString(36),end:Date.now()+min*6e4,min,r:r||'',st:st.join(' · ').replace(/^étape/,'Étape')};
 timers.push(t);tmSave();S.tmo=null;haptic();
 if(pushOk()&&Notification.permission==='default'&&!LS.get('tmAsked',0))S.tmAsk=1;drawTimers();tmPush(t)}
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&relOn()&&!!navigator.serviceWorker.controller;
const u8k=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');s+='==='.slice((s.length+3)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function pushSub(){const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(sub)return sub;let k=LS.get('vapk','');if(!k){k=(await relay('/push/key')).key;LS.set('vapk',k)}return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8k(k)})}
async function tmPush(t){if(!pushOk()||Notification.permission!=='granted'||t.paused)return false;try{const sub=await pushSub();const o=await relay('/timer',{sub:sub.toJSON(),at:t.end,title:'⏱ '+(t.r||'Minuteur'),body:(t.st?t.st+' : ':'')+'c\'est prêt !',tag:t.id});t.pid=o.id;tmSave();return true}catch(e){return false}}
function tmUnpush(t){if(t.pid){relay('/timer/cancel',{id:t.pid}).catch(()=>{});t.pid=''}}
document.addEventListener('click',e=>{const t=e.target.closest('button');
 if(!t){if(S.tmo&&!e.target.closest('#tms')){S.tmo=null;drawTimers()}return}const d=t.dataset;
 if(d.tmt){S.tmo=S.tmo===d.tmt?null:d.tmt;haptic();drawTimers();tmPos();return}
 const T=id=>timers.find(x=>x.id===id);
 if(d.tmx){const x=T(d.tmx);if(x)tmUnpush(x);timers=timers.filter(y=>y.id!==d.tmx);S.tmo=null;tmSave();haptic();drawTimers();return}
 if(d.tmz){const x=T(d.tmz);if(!x)return;if(x.paused){x.end=Date.now()+x.left;x.paused=false;tmPush(x)}else{x.left=tmLeft(x);x.paused=true;tmUnpush(x)}tmSave();haptic();drawTimers();return}
 if(d.tma){const x=T(d.tma);if(!x)return;if(x.paused)x.left+=6e4;else{x.end+=6e4;tmUnpush(x);tmPush(x)}tmSave();haptic();drawTimers();return}
 if(t.id==='tmAskNo'){S.tmAsk=0;LS.set('tmAsked',1);drawTimers();return}
 if(t.id==='tmAskOk'){S.tmAsk=0;LS.set('tmAsked',1);drawTimers();Notification.requestPermission().then(p=>{if(p==='granted'){Promise.all(timers.filter(x=>!x.pid&&!x.paused).map(tmPush)).then(L=>toast(L.every(Boolean)?'Tu seras prévenu même app fermée':'Alerte non programmée : garde l\'app ouverte'))}});return}
 if(S.tmo&&!t.closest('#tms')){S.tmo=null;drawTimers()}});

// Conversations : glisser vers la gauche pour supprimer (comme les plats dans Courses)
(()=>{let w=null,c=null,x0=0,y0=0,dx=0,lock=0,t0=0,arm=false;
 addEventListener('touchstart',e=>{w=e.target.closest('.cvw');if(!w||e.touches.length>1){w=null;return}c=w.querySelector('.cvr');const p=e.touches[0];x0=p.clientX;y0=p.clientY;dx=0;lock=0;t0=performance.now();arm=false;c.style.transition='none'},{passive:true});
 addEventListener('touchmove',e=>{if(!w)return;const p=e.touches[0],mx=p.clientX-x0,my=p.clientY-y0;if(!lock){if(Math.abs(mx)<8&&Math.abs(my)<8)return;lock=Math.abs(mx)>Math.abs(my)?1:2}if(lock!==1)return;e.preventDefault();
  const W=w.offsetWidth,lim=Math.min(110,W*.3);dx=Math.min(0,mx);if(dx<-W*.6)dx=-W*.6+(dx+W*.6)*.3;c.style.transform=`translateX(${dx}px)`;w.style.setProperty('--gap',(-dx)+'px');const a=-dx>lim;if(a!==arm){arm=a;w.classList.toggle('arm',a);if(a)haptic()}},{passive:false});
 addEventListener('touchend',()=>{if(!w)return;const W=w.offsetWidth,v=-dx/Math.max(1,performance.now()-t0),go=arm||(v>.55&&-dx>36);c.style.transition='transform .3s cubic-bezier(.3,1.2,.5,1)';
  if(lock===1&&go){c.style.transition='transform .22s ease-in';c.style.transform=`translateX(${-W}px)`;haptic();const ww=w;setTimeout(()=>cvDel(ww.dataset.cvw,ww),200)}else{c.style.transform='';w.classList.remove('arm');w.style.setProperty('--gap','0px')}
  if(lock===1)S.cvSw=Date.now();w=null},{passive:true});
 addEventListener('touchcancel',()=>{if(w){c.style.transition='';c.style.transform='';w.classList.remove('arm')}w=null},{passive:true})})();
document.addEventListener('submit',e=>{if(e.target.id!=='hubLF')return;e.preventDefault();const v=($('hubLI')?.value||'').trim();if(/^https?:\/\//.test(v)){$('hubLI').blur();importLink(v)}else if(v)toast('Ce n\'est pas un lien : il doit commencer par https://')});
document.addEventListener('input',e=>{if(e.target.id!=='hubLI')return;const b=$('hubLink');if(b)b.textContent=e.target.value.trim()?'Importer':'Coller'});

// ---------- Photos des recettes recréées par l'IA (naturelles), gardées par le relais ----------
const PHV='3.',phNew=id=>String(gph[id]||'').startsWith(PHV);
const phTodo=()=>Object.keys(PHP).filter(id=>R.some(r=>r.id===id)&&!phNew(id));
function phPrompt(r){return PHP[r.id]?PHP[r.id].replace(/,?\s*soft natural (window )?daylight|,?\s*realistic(?= |,|\.)|,?\s*home-cooked look/gi,''):`Photo of ${r.t} (French home cooking), showing ${r.i.filter(x=>!x[3]).slice(0,5).map(x=>x[2].replace(/\s*\(.*?\)/g,'')).join(', ')}`}
async function phGen(id){const r=R.find(x=>x.id===id);if(!r)throw new Error('Recette introuvable');const o=await relay('/gen',{id,prompt:phPrompt(r)});gph[id]=PHV+o.v;LS.set('gph',gph);return o}
async function phBatch(){if(S.phB)return;S.phB={n:0,err:''};phRef();
 for(const id of phTodo().slice(0,12)){if(!S.phB||S.phB.stop)break;try{await phGen(id);S.phB.n++}catch(e){const m=String(e.message||e);S.phB.err=/429|quota|neuron|limit|Aucune IA image/i.test(m)?'Aucune IA image n’a répondu. Détail : '+m.replace(/^.*?\(/,'').replace(/\)$/,'').slice(0,300):m;break}phRef()}
 const n=S.phB?.n||0,err=S.phB?.err||'';S.phB=null;phRef();if(n)toast(`${n} nouvelle${n>1?'s':''} photo${n>1?'s':''}`);if(err)S.phErr=err;phRef()}
function phRef(){if(S.tab==='me'&&S.sp==='ph'){const y=$('app').scrollTop;render();$('app').scrollTop=y}}
function vPhotos(){const todo=phTodo(),done=Object.keys(gph).filter(id=>R.some(r=>r.id===id)&&phNew(id)),B=S.phB,tot=Object.keys(PHP).length;
 return`<p>Les photos qui ne ressemblaient pas au plat sont recréées par l'IA, façon photo prise à la maison. Touche une photo pour la refaire ou revenir à l'ancienne.</p>
 <div class="box"><div class="phst"><b>${done.length}</b><span>sur ${tot} photos refaites</span></div><div class="phbar"><i style="width:${Math.round(done.length/Math.max(tot,1)*100)}%"></i></div>
 ${B?`<p class="sm" style="margin-top:10px"><span class="spin"></span> Création en arrière-plan…</p><button class="btn s" id="phStop" style="margin-top:10px;width:100%">Mettre en pause</button>`:todo.length?`<button class="btn" id="phAll" style="margin-top:12px;width:100%">Créer les ${todo.length} photo${todo.length>1?'s':''} restante${todo.length>1?'s':''}</button>`:'<p class="sm" style="margin-top:10px">Toutes les photos signalées sont refaites.</p>'}
 ${S.phErr?`<p class="note warn" style="margin-top:10px">${esc(S.phErr)}</p>`:''}</div>
 ${done.length?`<div class="phgr">${done.map(id=>{const r=R.find(x=>x.id===id);return`<button data-phx="${id}" aria-label="${esc(r.t)}">${pic(r)}<span>${esc(r.t)}</span></button>`}).join('')}</div>`:''}`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='phAll'){S.phErr='';phBatch();return}
 if(t.id==='phStop'){if(S.phB)S.phB.stop=1;return}
 if(d.phx){S.phSel=d.phx;menu([['phRedo','Refaire cette photo'],['phOld','Revenir à l\'ancienne photo',1]]);return}
 if(t.id==='phRedo'||d.gph){const id=d.gph||S.phSel;toast('Nouvelle photo en préparation…');phGen(id).then(()=>{toast('Nouvelle photo prête');render();if(S.open===id)renderSheet()}).catch(err=>toast('Photo impossible : '+String(err.message||err).slice(0,80)));return}
 if(t.id==='phOld'){delete gph[S.phSel];LS.set('gph',gph);render();return}});

setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>{try{deckWarm()}catch(e){}}),1500);
// Glisser vers la droite = retour, sur toutes les pages qui ont un bouton retour (Réglages et sous-pages)
(()=>{let pg=null,bk=null,sx=0,sy=0,dx=0,lock=0;
 addEventListener('touchstart',e=>{pg=null;if(e.touches.length>1||S.open||$('cook')?.classList.contains('on')||document.querySelector('.pop.on,#menu,#phc'))return;
  const t=e.target;if(t.closest('input,textarea,select,.chips,.cvw,.lvseg,.seg2,.seg3,[data-cs],.tabs,.tms'))return;
  const a=$('app');bk=a?.querySelector('.backl');if(!bk||!a.contains(t))return;pg=a.firstElementChild;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;lock=0},{passive:true});
 addEventListener('touchmove',e=>{if(!pg)return;const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;
  if(!lock){if(Math.abs(x)<10&&Math.abs(y)<10)return;lock=(x>0&&Math.abs(x)>Math.abs(y)*1.4)?1:2}if(lock!==1)return;
  dx=Math.max(0,x);pg.style.transition='none';pg.style.transform=`translateX(${dx*.85}px)`;pg.style.opacity=String(1-Math.min(dx/innerWidth,.5)*.6)},{passive:true});
 const end=()=>{if(!pg)return;const p=pg,b=bk;pg=null;if(lock!==1)return;
  if(dx>Math.min(110,innerWidth*.28)){haptic();p.style.transition='transform .18s ease-out,opacity .18s';p.style.transform=`translateX(${innerWidth*.6}px)`;p.style.opacity='0';setTimeout(()=>b.click(),150)}
  else{p.style.transition='transform .35s cubic-bezier(.2,.9,.25,1.1),opacity .3s';p.style.transform='';p.style.opacity=''}};
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',end,{passive:true})})();

// ---------- Faire le tri : chacun garde ce qu'il aime, d'un geste ----------
IC.undo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 5L4 9.5 8.5 14M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/></svg>';
IC.ok='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
IC.x='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';IC.undo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
IC.tri='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="11" height="14" rx="2.5" transform="rotate(-8 9.5 13)"/><path d="M14 4.5l4.6 1.6a2 2 0 0 1 1.2 2.5l-3 9"/></svg>';
function triQueue(m){return R.filter(r=>visible(r)&&!hidden.includes(r.id)&&!replaced(r)&&!(r.own&&r.by===m)&&!vOf(r,m)).sort((a,b)=>(outByVt(b)?1:0)-(outByVt(a)?1:0)||(a.l-b.l))}
function triOpen(){const m=me();if(m<0){toast('Choisis d\'abord ton profil',()=>{S.tab='me';S.sp='profil';render();appTop()},'Choisir');return}
 S.tri={m,q:triQueue(m).map(r=>r.id),i:0,k:0,x:0,last:[]};let o=$('tri');if(!o){o=document.createElement('div');o.id='tri';document.body.append(o)}triDraw();requestAnimationFrame(()=>o.classList.add('on'));haptic()}
function triClose(){const o=$('tri');if(o){o.classList.remove('on');setTimeout(()=>o.remove(),300)}S.tri=null;render()}
function triCard(r,k){const ot=1-S.tri.m;return`<div class="trc" data-k="${k}"${k?' aria-hidden="true"':' id="triC"'}><div class="trph">${pic(r)}</div><div class="trtx">${outByVt(r)?`<span class="trn p${ot}">${esc(pn(ot))} l'a écartée</span>`:''}<b>${esc(r.t)}</b><small>${fmtT(r.tm)} · ${LV[r.l].n}${r.bx?' · Gamelle':''}</small><i class="trl trl-n">Pas pour moi</i><i class="trl trl-y">J'aime</i></div></div>`}
function triDraw(){const T=S.tri,o=$('tri');if(!T||!o)return;const n=T.q.length,r=R.find(x=>x.id===T.q[T.i]),r2=R.find(x=>x.id===T.q[T.i+1]);
 o.innerHTML=`<div class="trh"><button class="ib" id="triX" aria-label="Fermer">${IC.x||'×'}</button><div class="trt"><b>Faire le tri</b><span>${Math.min(T.i+1,n)} / ${n}</span></div><button class="ib" id="triU" aria-label="Annuler le dernier" ${T.last.length?'':'disabled'}>${IC.undo||'↺'}</button></div>
 <div class="trbar"><i style="width:${n?Math.round(T.i/n*100):100}%"></i></div>
 ${r?`<div class="trd">${r2?triCard(r2,1):''}${triCard(r,0)}</div><div class="tra"><button class="trno" data-tv="-1" aria-label="Pas pour moi">${IC.x||'✕'}</button><button class="trsk" data-tv="0">Passer</button><button class="tryes p${T.m}" data-tv="1" aria-label="J'aime">${IC.heart(true)}</button></div>`
 :`<div class="trend"><span>🎉</span><b>C'est trié !</b><p>${T.k} recette${T.k>1?'s':''} gardée${T.k>1?'s':''}, ${T.x} écartée${T.x>1?'s':''}.</p><button class="btn" id="triSee">Voir ma liste</button></div>`}`}
function triVote(v,fly){const T=S.tri;if(!T)return;const id=T.q[T.i];if(!id)return;const prev=(vt[id]||{})[T.m]||0;
 if(v){vt[id]={...(vt[id]||{}),[T.m]:v};LS.set('vt',vt);v>0?T.k++:T.x++}T.last.push([id,prev,v]);T.i++;haptic();
 const c=$('triC');if(c&&!fly){c.style.transition='transform .32s cubic-bezier(.3,.6,.4,1),opacity .32s';c.style.transform=`translateX(${(v<0?-1:1)*(innerWidth+80)}px) rotate(${v<0?-14:14}deg)`;c.style.opacity='0'}
 setTimeout(triDraw,fly?0:200)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='triGo'){triOpen();return}
 if(t.id==='triX'){triClose();return}
 if(t.id==='triSee'){const m=S.tri?.m;triClose();S.tab='rec';S.rf='p'+m;render();appTop();return}
 if(t.id==='triU'){const T=S.tri;const l=T?.last.pop();if(!l)return;const [id,prev,v]=l;if(v){if(prev)vt[id]={...(vt[id]||{}),[T.m]:prev};else if(vt[id]){delete vt[id][T.m];if(!Object.keys(vt[id]).length)delete vt[id]}LS.set('vt',vt);v>0?T.k--:T.x--}T.i--;haptic();triDraw();return}
 if(t.dataset.tv!==undefined&&t.closest('#tri')){triVote(+t.dataset.tv);return}});
(()=>{let c=null,sx=0,sy=0,dx=0,lock=0;
 addEventListener('touchstart',e=>{c=e.target.closest('#triC');if(!c)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;lock=0},{passive:true});
 addEventListener('touchmove',e=>{if(!c)return;const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;if(!lock){if(Math.abs(x)<8&&Math.abs(y)<8)return;lock=Math.abs(x)>Math.abs(y)?1:2}if(lock!==1)return;
  dx=x;c.style.transition='none';c.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;c.style.setProperty('--y',Math.max(0,Math.min(1,dx/120)).toFixed(2));c.style.setProperty('--n',Math.max(0,Math.min(1,-dx/120)).toFixed(2))},{passive:true});
 addEventListener('touchend',()=>{if(!c)return;const el=c;c=null;if(lock!==1)return;
  if(Math.abs(dx)>100){el.style.transition='transform .28s ease-out,opacity .28s';el.style.transform=`translateX(${Math.sign(dx)*(innerWidth+80)}px) rotate(${dx/10}deg)`;el.style.opacity='0';setTimeout(()=>triVote(dx>0?1:-1,1),200)}
  else{el.style.transition='transform .45s cubic-bezier(.2,.9,.25,1.18)';el.style.transform='';el.style.setProperty('--y',0);el.style.setProperty('--n',0)}},{passive:true})})();

// Ce soir : toucher la carte ouvre toujours la recette ; on change en glissant, avec « Autre idée » ou les flèches du clavier
addEventListener('keydown',e=>{if(S.tab!=='home'||S.open||S.edit||e.metaKey||e.ctrlKey||e.altKey||!$('deck')||$('chat')||$('tri')||$('menu')||document.querySelector('.pop.on')||e.target.closest?.('input,textarea,select,.lvs,[role=group]'))return;
 if(e.key==='ArrowRight')deckGo(1);else if(e.key==='ArrowLeft'&&(S.pi||0)>0)deckGo(-1)});

// Appareil photo : zoom à deux doigts (ou 1× / 2×), appliqué aussi à la photo prise
function pcZoom(z){if(!S.ph)return;z=Math.max(1,Math.min(4,z));S.ph.z=z;const v=$('pcVid');if(v)v.style.transform=`scale(${z})`;const b=$('pcZ');if(b)b.textContent=(Math.round(z*10)/10).toString().replace('.',',')+'×'}
document.addEventListener('click',e=>{if(e.target.closest('#pcZ')){haptic();pcZoom((S.ph?.z||1)<1.5?2:1)}});
(()=>{let d0=0,z0=1;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 addEventListener('touchstart',e=>{if(e.touches.length===2&&e.target.closest('.pcv')){d0=dist(e.touches);z0=S.ph?.z||1}},{passive:true});
 addEventListener('touchmove',e=>{if(d0&&e.touches.length===2){e.preventDefault();pcZoom(z0*dist(e.touches)/d0)}},{passive:false});
 addEventListener('touchend',e=>{if(e.touches.length<2)d0=0},{passive:true})})();

// Dictée par IA (Whisper via le relais) : toucher pour parler, retoucher pour arrêter
IC.mic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
let micR=null;
document.addEventListener('click',async e=>{const b=e.target.closest('#chMic');if(!b)return;e.preventDefault();haptic();
 if(micR){micR.stop();return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});const mt=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t))||'';const rec=new MediaRecorder(st,mt?{mimeType:mt}:{});const ch=[];
  rec.ondataavailable=ev=>ev.data.size&&ch.push(ev.data);
  rec.onstop=async()=>{st.getTracks().forEach(t=>t.stop());micR=null;const m=$('chMic');m&&m.classList.remove('rec');m&&m.classList.add('busy');
   try{const blob=new Blob(ch,{type:(rec.mimeType||'audio/webm').split(';')[0]});ch.length=0;if(blob.size<1500)return;
    const r=await fetch(ai.u.replace(/\/+$/,'')+'/stt',{method:'POST',headers:{'content-type':blob.type,'x-app-token':ai.k},body:blob});const j=await r.json().catch(()=>({}));if(!r.ok||j.error)throw new Error(r.status===401?'code du relais refusé':txt(j.error,80)||'erreur '+r.status);
    const t=$('chatI');if(j.text&&t){t.value=(t.value?t.value.trim()+' ':'')+j.text.trim();t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}else toast('Je n\'ai rien entendu')}
   catch(err){toast('Dictée impossible : '+netErr(err).message)}finally{$('chMic')?.classList.remove('busy')}};
  rec.start();micR=rec;b.classList.add('rec');setTimeout(()=>{if(micR===rec)rec.stop()},60000)}
 catch(err){toast('Micro refusé : autorise-le dans les réglages de l\'iPhone')}});

// Fiche recette : fermeture façon iOS (la fiche part à droite, la page dessous revient en avant)
function under(p){const a=$('app');if(!a)return;a.style.transition='none';a.style.transform=`scale(${(.95+.05*p).toFixed(4)})`;a.style.filter=`brightness(${(.82+.18*p).toFixed(3)})`}
function underReset(t){const a=$('app');if(!a)return;a.style.transition=`transform ${t}s cubic-bezier(.22,1,.36,1),filter ${t}s`;a.style.transform='';a.style.filter='';setTimeout(()=>{a.style.transition=''},t*1000+30)}
function sheetOut(){const sh=$('sheet');if(!sh||!sh.classList.contains('on')){closeR();return}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){closeR();render();return}
 const cur=(sh.style.transform.match(/-?[\d.]+/)||[0])[0];if(!+cur)under(0);
 requestAnimationFrame(()=>{sh.style.transition='transform .34s cubic-bezier(.25,.8,.25,1)';sh.style.transform=`translateX(${innerWidth+24}px)`;underReset(.36)});
 setTimeout(()=>{sh.style.transition='none';closeR();render();requestAnimationFrame(()=>{sh.style.transform='';sh.style.transition=''})},350)}
document.addEventListener('click',e=>{if(e.target.closest('#back')&&$('sheet')?.classList.contains('on')&&!S.edit){e.stopImmediatePropagation();e.preventDefault();haptic();sheetOut()}},true);
