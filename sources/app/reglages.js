// ---------- Réglages en sous-pages, apparence, profil du téléphone, activation ----------
const activated=()=>!LOCKH||(!LS.get('lock',0)&&!!(ai.u&&ai.k));
function applyLook(){const t=LS.get('theme','auto'),h=document.documentElement;if(t==='auto')delete h.dataset.theme;else h.dataset.theme=t;h.classList.toggle('calm',!!LS.get('calm',0));
 const dark=t==='dark'||t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches;document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#12100e':'#f8f5f1')}
applyLook();matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyLook);
const SPT={ph:'Photos des recettes',profil:'Profil',gouts:'Nos goûts',cuisine:'Cuisine',look:'Apparence',act:'Activation',ai:'IA et import',sync:'Synchronisation',save:'Sauvegarde',hid:'Recettes retirées'};
const swr=(id,on,b,sm)=>`<button class="tg" id="${id}" role="switch" aria-checked="${!!on}"><span class="sw"></span><span><b>${b}</b>${sm?`<small>${sm}</small>`:''}</span></button>`;
const GST={reg:'Allergies et régime',excl:'Aliments non consommés',cui:'Cuisine préférée',eq:'Équipements'};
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
 <h3 class="glh">Allergies</h3><div class="pickg">${ALG.map(([k,n,ic])=>`<button data-alg="${k}" data-i="${i}" aria-pressed="${algDe(p).includes(k)}"><i>${ic?icImg(ic):XE[k]}</i><span>${n}</span></button>`).join('')}</div>
 <p class="sm">Ces recettes disparaissent partout. L'app lit les ingrédients, pas les traces : vérifie l'emballage.</p>
 <div class="box who"><label for="al${i}">Autre régime</label><input id="al${i}" data-k="allergy" data-i="${i}" value="${esc(p.allergy||'')}" placeholder="Ex. : enceinte, sans sel">
 <label for="lo${i}">Adore</label><textarea id="lo${i}" rows="3" data-k="love" data-i="${i}" placeholder="Plats, sauces, ingrédients préférés">${esc(p.love||'')}</textarea><p class="sm" style="margin-top:8px">L'assistant s'en sert pour ses idées.</p></div>`;
 if(gs==='excl')return seg+`<p>Touche ce que ${esc(p.name||'cette personne')} ne mange pas. Ces recettes ne seront plus proposées.</p><div class="pickg">${EXCL.filter(t=>!JAMAIS.has(t)||p.excl.includes(t)).map(t=>`<button data-x="${t}" data-i="${i}" aria-pressed="${p.excl.includes(t)}"><i>${XIC[t]?icImg(XIC[t]):XE[t]||''}</i><span>${esc(xlab(t))}</span></button>`).join('')}</div>`;
 if(gs==='cui'){const c=p.cui||[];return seg+`<p>Les cuisines choisies reviennent plus souvent dans Ce soir.</p><div class="pickg one">${GCU.map(([k,n,sm,im])=>`<button data-cu="${k}" data-i="${i}" aria-pressed="${c.includes(k)}"><i><img src="${phDepot(im)}" alt="" loading="lazy" decoding="async"></i><span><b>${n}</b><small>${sm}</small></span></button>`).join('')}</div>`}
 if(gs==='eq'){const q=LS.get('eq',{});return`<p>Pour toute la maison. Sans four ou sans air fryer, les recettes qui en ont besoin sont mises de côté.</p><div class="pickg one">${EQL.map(([k,e,n,sm])=>`<button data-eq="${k}" aria-pressed="${q[k]!==0}"><i class="em">${e}</i><span><b>${n}</b>${sm?`<small>${sm}</small>`:''}</span></button>`).join('')}</div>`}
 const row=(k,ic,b,sm)=>`<button class="gl" data-gs="${k}"><i class="e ph">${ic}</i><span><b>${b}</b>${sm?`<small>${esc(sm)}</small>`:''}</span>${IC.chev}</button>`;
 const q=LS.get('eq',{}),eqn=EQL.filter(([k])=>q[k]!==0).map(x=>x[2]),cu=(p.cui||[]).map(k=>(GCU.find(x=>x[0]===k)||[])[1]).filter(Boolean);
 return seg+`<div class="box who"><label for="n${i}">Prénom</label><input id="n${i}" data-k="name" data-i="${i}" value="${esc(p.name)}"></div>
 <h3 class="glh">Préférences alimentaires</h3><div class="glist">${row('reg',icImg('lait'),'Allergies et régime',[...algDe(p).map(xlab),p.lf?'Sans lactose':'',p.allergy&&!/lactose/i.test(p.allergy)?p.allergy:''].filter(Boolean).join(', ')||'Aucun')}${row('excl',icImg('poivron'),'Aliments non consommés',p.excl.length?p.excl.map(xlab).join(', '):'Aucun')}${row('cui',`<img src="${phDepot('pad-thai')}" alt="">`,'Cuisine préférée',cu.join(', ')||'Toutes')}</div>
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
 <p class="sm vrs">Version ${VERSION}</p>${swReg?.waiting?'<button class="btn s" id="majGo">Installer la nouvelle version</button>':''}</div>`}
function vLock(){return`<div class="lockv"><div class="lk-ic">🍽️</div><h1>Ce soir on mange quoi</h1><p>Application privée. Active-la avec votre code dans les réglages.</p><button class="btn big" id="goAct">Ouvrir les réglages</button></div>`}
async function actGo(){const u=relUrl($('acU').value),k=$('acK').value.trim(),M=$('acM');if(!u||!k){M.textContent=k&&$('acU').value.trim()?'Cette adresse n\'est pas valable.':'Remplis l\'adresse et le code.';return}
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
 if(d.alg){const p=pf[+d.i],A=algDe(p);p.alg=A.includes(d.alg)?A.filter(v=>v!==d.alg):[...A,d.alg];LS.set('pf3',pf);t.setAttribute('aria-pressed',p.alg.includes(d.alg));haptic();return}
 if(d.eq){const q=LS.get('eq',{});q[d.eq]=q[d.eq]===0?1:0;LS.set('eq',q);t.setAttribute('aria-pressed',q[d.eq]!==0);haptic();return}
 if(t.id==='goAct'){S.tab='me';S.sp='act';render();appTop();return}
 if(d.me!=null&&t.closest('.pfp')){LS.set('me',+d.me);S.rf=null;haptic();render();return}
 if(d.th){LS.set('theme',d.th);applyLook();haptic();render();return}
 if(t.id==='hapT'){LS.set('hapOff',LS.get('hapOff',0)?0:1);haptic();render();return}
 if(t.id==='calmT'){LS.set('calm',LS.get('calm',0)?0:1);applyLook();haptic();render();return}
 if(t.id==='wakeT'){LS.set('wakeOff',LS.get('wakeOff',0)?0:1);haptic();render();return}
 if(t.id==='acGo'){actGo();return}
 if(d.reimp){const r=mine.find(m=>m.id===d.reimp);if(r){closeR();render();bgImport({url:r.src},r.id)}return}
 if(t.id==='acOff'){verrouiller();return}});
// Verrouiller coupe aussi le partage et oublie le code : le téléphone ne reçoit plus rien tant qu'on ne l'a pas retapé
function verrouiller(){syCoupe();ai={u:ai.u,k:''};LS.set('ai',ai);LS.set('lock',1);S.sp='';S.tab='home';render()}
// Changer l'adresse du relais efface le code affiché : il ne part jamais vers une adresse qu'il n'a pas connue
document.addEventListener('input',e=>{if(e.target.id==='aiU'&&$('aiK')&&relUrl(e.target.value)!==ai.u&&$('aiK').value===ai.k)$('aiK').value=''});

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

