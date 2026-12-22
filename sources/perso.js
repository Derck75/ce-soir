// ---------- recettes retirées, recettes perso, vide-frigo, IA ----------
let hist=LS.get('hist',[]),hidden=LS.get('hidden',[]),mine=LS.get('mine',[]),gk=LS.get('gk',''),gmodel=LS.get('gmodel','');
CU.perso='Perso';const today=()=>new Date().toISOString().slice(0,10);
const DEFIMG={b:'',m:[['chunks','#c98a4a',0,0]],g:['#3a7d44','#f6d365']};
// Toute recette venue d'un fichier, de la synchro ou du stockage passe ici : types vérifiés, rien qui puisse s'exécuter
const PHOK=/^(data:image\/(jpe?g|png|webp|gif);base64,[\w+/=]+|https?:\/\/[^\s"'<>`]+|img\/[\w.-]+(\?v=\d+)?)$/i,IDOK=/^[\w-]{1,80}$/;
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),arr=x=>Array.isArray(x)?x:[],txt=(v,n=4000)=>typeof v==='string'?v.slice(0,n):typeof v==='number'?String(v):'';
function cleanR(m){if(!isObj(m)||!IDOK.test(m.id))return null;const num=(v,a,b)=>+v>=a&&+v<=b?+v:undefined;
 const o={...m,t:txt(m.t,160)||'Sans titre',d:txt(m.d),l:[1,2,3].includes(+m.l)?+m.l:1,a:arr(m.a).filter(a=>Object.hasOwn(AP,a)),cu:Object.hasOwn(CU,m.cu)?m.cu:'perso',tm:num(m.tm,1,2880)||20,bx:m.bx?1:0,x:arr(m.x).filter(t=>Object.hasOwn(XE,t)),img:DEFIMG,
  i:arr(m.i).filter(x=>Array.isArray(x)&&txt(x[2])).map(x=>[num(x[0],0,1e6)||0,/^[\p{L}. ]{0,20}$/u.test(x[1])?txt(x[1]):'',txt(x[2],200),x[3]?1:0]),s:arr(m.s).map(s=>txt(s)).filter(Boolean),tip:txt(m.tip),own:1};
 if(!o.a.length)o.a=['poele'];
 const opt=(k,v)=>{if(!(k in m))return;if(v===undefined)delete o[k];else o[k]=v};
 opt('ph',PHOK.test(m.ph)?m.ph:'');opt('src',txt(m.src,2000));opt('vid',txt(m.vid,2000));opt('q',txt(m.q,200));opt('est',arr(m.est).map(x=>txt(x,200)));opt('by',m.by===0||m.by===1?m.by:undefined);opt('from',IDOK.test(m.from)?m.from:undefined);opt('ta',num(m.ta,1,2880));opt('v',num(m.v,0,50));opt('fz',m.fz?1:0);opt('fixed',m.fixed?1:0);opt('pan',m.pan?1:0);opt('at',num(m.at,0,1e14));opt('alts',arr(m.alts).filter(x=>isObj(x)&&PHOK.test(x.thumb)&&PHOK.test(x.full)));return o}
// Réponse de l'assistant : listes toujours en listes, textes toujours en textes
const cleanMsg=m=>{if(!isObj(m))return null;const ids=x=>arr(x).filter(y=>isObj(y)&&IDOK.test(y.id)),names=x=>arr(x).map(y=>txt(y,80).trim()).filter(Boolean);if(m.role==='u')return{role:'u',text:txt(m.text)};
 return{role:'a',text:txt(m.text),picks:ids(m.picks).map(x=>({id:x.id,why:txt(x.why,200)})),plan:ids(m.plan).filter(x=>[0,1,2,3,4,5,6].includes(+x.day)).map(x=>({day:+x.day,id:x.id})),cart:names(m.cart),finished:names(m.finished),recipe:isObj(m.recipe)?m.recipe:null,done:isObj(m.done)?m.done:{}}};
const cleanChats=C=>arr(C).filter(c=>isObj(c)&&IDOK.test(c.id)).map(c=>({id:c.id,ts:+c.ts||0,msgs:arr(c.msgs).map(cleanMsg).filter(Boolean)}));
mine=arr(mine).map(cleanR).filter(Boolean);
// Ajoute une recette perso. Faux si elle est vide ou si le téléphone n'a plus de place : rien n'est alors gardé.
function addMine(r){if(!r.i.length||!r.s.length){toast('Cette recette est incomplète, redemande-la');return false}const old=mine;mine=mine.concat(r);if(!LS.set('mine',mine)){mine=old;return false}R.push(r);return true}
mine.forEach(m=>{if(!R.find(r=>r.id===m.id))R.push(m)});
const PANX=new Set(['gratin-bar-flemme','repas-flemme']);function panNorm(r){const m=String(r.t||'').match(/^(?:tout dans le panier|le repas de la flemme)\s*:\s*(.+)/i);if(m){r.pan=1;r.t=m[1].charAt(0).toUpperCase()+m[1].slice(1)}else if(PANX.has(r.id))r.pan=1;return r}R.forEach(panNorm);
// Avis de chacun (Faire le tri) : vt = {id:{0:1|-1,1:1|-1}}. Une recette que quelqu'un a écartée et que personne n'aime disparaît.
let vt=LS.get('vt',{});
const vOf=(r,p)=>(vt[r.id]||{})[p]||0;
const likedBy=r=>[0,1].filter(p=>vOf(r,p)===1||(r.own&&r.by===p));
const outByVt=r=>{const v=vt[r.id];if(!v)return false;const a=Object.values(v);return a.includes(-1)&&!a.includes(1)};
const replaced=r=>!r.own&&mine.some(m=>m.from===r.id);
const isHidden=r=>hidden.includes(r.id)||outByVt(r)||replaced(r);
const UNITS={g:'g',gr:'g',grammes:'g',kg:'kg',cl:'cl',ml:'ml',l:'l',cs:'cs','c.s':'cs','c.s.':'cs','càs':'cs','cas':'cs',cuillère:'cs',cuillères:'cs',cc:'cc','c.c':'cc','c.c.':'cc','càc':'cc','cac':'cc',pc:'pc','pièce':'pc','pièces':'pc',tranche:'pc',tranches:'pc',boîte:'pc','boîtes':'pc',sachet:'pc',sachets:'pc',pincée:'',gousse:'pc',gousses:'pc'};
function parseIng(line,base){line=line.replace(/^[\s\-•*·▪️✅🔸🔹👉]+/u,'').trim();if(!line)return null;
 const m=line.match(/^(\d+(?:[.,]\d+)?|\d+\/\d+|½|¼)\s*([a-zA-Zàâçéèêëîïôûùüÿ.]+)?\s*(?:de |d')?(.*)$/i);
 let q=0,u='',n=line;
 if(m){q=m[1]==='½'?.5:m[1]==='¼'?.25:m[1].includes('/')?(+m[1].split('/')[0]/+m[1].split('/')[1]):parseFloat(m[1].replace(',','.'));const uu=(m[2]||'').toLowerCase();if(/^(gousses?|tranches?|bo[iî]tes?|sachets?|pinc[ée]es?|brins?|feuilles?|filets?|pots?)$/.test(uu)){u='';n=line.slice(m[1].length).trim()}else if(uu in UNITS){u=UNITS[uu];n=m[3]}else{u=uu?'':'pc';n=((m[2]||'')+' '+m[3]).trim()}if(u==='ml'){u='cl';q=q/10}}
 if(q&&base&&base!==2)q=Math.round(q*2/base*10)/10;
 const pa=/^(sel|poivre|huile|épices|sucre)\b/i.test(n);return[q,u,n.trim(),pa?1:0]}
const PANTRY=/^(sel|poivre|huile|épices?|sucre|vinaigre|paprika|cumin|curry en poudre|herbes de provence|ail en poudre|origan)\b/i;
// Ingrédient venant de l'IA, quelle que soit sa forme (tableau dans le désordre, objet, texte)
function normIng(x){if(x==null)return null;if(typeof x==='string')return parseIng(x,2);
 if(!Array.isArray(x)&&typeof x==='object'){const g=(...k)=>{for(const kk of k)if(x[kk]!=null&&x[kk]!=='')return x[kk]};x=[g('q','qty','quantite','quantité','quantity','qte'),g('u','unit','unite','unité'),g('n','name','nom','ingredient','ingrédient','produit'),g('p','pantry','placard')]}
 if(!Array.isArray(x))return null;
 const num=v=>typeof v==='number'?v:(typeof v==='string'&&/^\s*\d+([.,]\d+)?\s*$/.test(v))?parseFloat(v.replace(',','.')):NaN,isU=v=>typeof v==='string'&&(v.trim()===''||v.trim().toLowerCase() in UNITS);
 let n=x.find(v=>typeof v==='string'&&v.trim()&&isNaN(num(v))&&!isU(v))||'';if(!n||!/[a-zà-ÿ]{2}/i.test(n))return null;
 let q=[x[0],x[1]].map(num).find(v=>!isNaN(v))||0;let u=x.slice(0,3).find(v=>typeof v==='string'&&v.trim()&&v.trim().toLowerCase() in UNITS);u=u?UNITS[u.trim().toLowerCase()]:'';
 if(!q&&/^\s*(\d|½|¼)/.test(n)){const p=parseIng(n,2);if(p){q=p[0];u=p[1];n=p[2]}}
 return[q,u,String(n).trim(),x[3]===1||x[3]===true||x[3]==='1'||PANTRY.test(n)?1:0]}
function parseCaption(txt){const L=txt.split(/\n+/).map(s=>s.trim()).filter(Boolean);const out={t:'',i:[],s:[],d:''};let mode='';
 L.forEach((l,k)=>{const low=l.toLowerCase();
  if(!out.t&&k===0&&!/^\d/.test(l)){out.t=l.replace(/[#@].*$/,'').replace(/[^\p{L}\p{N}\s'’,:!-]/gu,'').trim().slice(0,80);return}
  if(/^(ingr[ée]dients?|pour \d|il (vous|te) faut)/i.test(low)){mode='i';return}
  if(/^(pr[ée]paration|[ée]tapes?|recette|instructions?|la recette)\b/i.test(low)){mode='s';return}
  if(/^#/.test(l))return;
  if(mode==='s'||/^\d+[.)]\s|^(étape|step)\s*\d/i.test(l)){out.s.push(l.replace(/^(\d+[.)]|étape\s*\d+\s*:?)\s*/i,''));return}
  if(mode==='i'||/^[\-•*·]|^\d+\s*(g|kg|cl|ml|cs|cc|c\.)/i.test(l)){const x=parseIng(l,2);if(x)out.i.push(x);return}
  if(!out.d)out.d=l.slice(0,140)});
 return out}
async function compress(file,max=700){const url=URL.createObjectURL(file);const im=new Image();im.src=url;await im.decode();const sc=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/jpeg',.72)}
// ---------- IA : relais Cloudflare (Groq, Gemini, Cloudflare, NVIDIA) puis Gemini direct, avec bascule automatique ----------
const ONLINE_OK=/github\.io$|localhost|^$/.test(location.hostname);const OFFMSG='L\'IA et la synchro ne marchent que dans l\'app ouverte depuis derck75.github.io/ce-soir, pas dans l\'aperçu Claude.';
const netErr=e=>e instanceof TypeError?new Error(ONLINE_OK?'Pas de connexion à Internet, réessaie.':OFFMSG):e;
let ai=LS.get('ai',{u:'',k:''})||{u:'',k:''};let aiLast=LS.get('aiLast','');
if(ai.u&&!/^https?:\/\//i.test(ai.u))ai.u='https://'+ai.u.replace(/\s+/g,'');
const aiOn=()=>!!((ai.u&&ai.k)||gk);
const GMODELS=['gemini-3.5-flash-lite','gemini-3.8-flash'];
async function relay(path,body){let r;const base=ai.u.replace(/\/+$/,'');try{r=await fetch(base+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-app-token':ai.k},body:body?JSON.stringify(body):undefined})}catch(e){if(e instanceof TypeError&&navigator.onLine!==false){let h=base;try{h=new URL(base).host}catch(_){}throw new Error('Relais introuvable à l\'adresse « '+h+' ». Vérifie l\'adresse dans Réglages avancés (elle finit par .workers.dev).')}throw netErr(e)}
 const j=await r.json().catch(()=>({error:'Réponse illisible du relais ('+r.status+').'}));if(r.status===401)throw new Error('Relais trouvé, mais code refusé : le secret APP_TOKEN manque sur Cloudflare ou ne correspond pas au code saisi.');if(!r.ok||j.error)throw new Error(j.error||('Relais : erreur '+r.status));return j}
async function gemDirect(parts,json){const errs=[];const ms=gmodel?[gmodel,...GMODELS.filter(m=>m!==gmodel)]:GMODELS;
 for(const m of ms){let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':gk},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:json?{responseMimeType:'application/json',temperature:.6}:{temperature:.7}})})}catch(e){throw netErr(e)}
  const j=await r.json().catch(()=>({}));if(r.ok&&!j.error){gmodel=m;LS.set('gmodel',m);return j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||''}
  const msg=j.error?.message||('erreur '+r.status);errs.push(m+' : '+(/quota|limit: 0|exceeded/i.test(msg)?'quota épuisé':msg.slice(0,90)));if(r.status===400||r.status===401||r.status===403)break}
 throw new Error(errs.join(' · '))}
async function gAsk(parts,json=true){if(!aiOn())throw new Error('Configure l\'IA dans Réglages > IA et import.');if(!ONLINE_OK)throw new Error(OFFMSG);
 const errs=[];const parse=t=>json?JSON.parse(String(t).trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'')):t;
 if(ai.u&&ai.k){try{const o=await relay('/ai',{parts,json});aiLast=o.provider+' · '+o.model;LS.set('aiLast',aiLast);return parse(o.text)}catch(e){errs.push('Relais : '+e.message)}}
 if(gk&&!/^sk-/.test(gk)){try{const t=await gemDirect(parts,json);aiLast='gemini · '+gmodel;LS.set('aiLast',aiLast);return parse(t)}catch(e){errs.push('Gemini : '+e.message)}}
 throw new Error(errs.join(' — ')||'Aucune IA disponible.')}
// photos libres : relais (Pexels, Openverse, Wikimedia) sinon Wikimedia directement
async function findPhotos(q){if(ai.u&&ai.k){try{const j=await relay('/img?q='+encodeURIComponent(q));if(j.images?.length)return j.images}catch(e){}}
 let r;try{r=await fetch('https://commons.wikimedia.org/w/api.php?origin=*&action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&gsrsearch='+encodeURIComponent(q+' food'))}catch(e){throw netErr(e)}
 const j=await r.json();return Object.values(j.query?.pages||{}).filter(p=>/jpeg|png|webp/.test(p.imageinfo?.[0]?.mime)).map(p=>({thumb:p.imageinfo[0].thumburl,full:p.imageinfo[0].thumburl}))}
async function urlToPh(u){if(/^data:/.test(u))return compress(await (await fetch(u)).blob(),900);
 let b;try{b=await (await fetch(u)).blob()}catch(e){if(ai.u&&ai.k)b=await (await fetch(ai.u.replace(/\/+$/,'')+'/raw?u='+encodeURIComponent(u),{headers:{'x-app-token':ai.k}})).blob();else throw e}
 return compress(b,900)}
const RSCHEMA=`Réponds en JSON strict : {"t":titre court en français,"d":description en 1 phrase,"l":1|2|3 (1=flemme rapide, 2=intermédiaire, 3=élaboré),"a":["air"|"four"|"poele"|"zero"],"cu":"asie"|"fr"|"it"|"orient"|"inde"|"mex"|"street"|"dessert","tm":temps total en minutes (estime-le s'il n'est pas indiqué),"bx":true si ça se garde en gamelle,"i":[[quantité POUR 2 PERSONNES (nombre),"unité parmi g,kg,cl,l,cs,cc,pc ou vide","ingrédient",1 si sel/poivre/huile/épice de placard sinon 0]],"s":["étape précise et courte"],"tip":"astuce","est":["noms des ingrédients dont tu as estimé la quantité"],"q":"3 à 5 mots en anglais pour chercher une photo du plat"}. Français. Étapes précises : tiroir (haut 4,3 L ou bas 6,5 L avec double chauffe), mode (AIR FRY, ROAST, BAKE, GRILL), température et temps pour le air fryer Cosori Turbo Tower ; feu et durée pour la poêle.`;
function ctxTastes(){return'Profils : '+pf.map(p=>`${p.name} : ne mange pas ${p.excl.join(', ')||'rien'} ; ${p.lf?'sans lactose ; ':''}adore ${p.love}`).join(' | ')}
// ---------- vide-frigo sans IA ----------
const STARCH=[[/riz/i,'Riz','Riz express 2 min au micro-ondes, ou riz cuit 11 min à l\'eau salée.'],[/pâtes|spaghetti|penne|fusilli/i,'Pâtes','Pâtes dans l\'eau bouillante salée, temps du paquet.'],[/nouilles/i,'Nouilles','Nouilles 3 à 4 min dans l\'eau bouillante, égoutte, un filet d\'huile.'],[/semoule/i,'Semoule','Semoule : même volume d\'eau bouillante salée, couvre 5 min, égrène à la fourchette.'],[/frites/i,'Frites','Frites : tiroir du bas, AIR FRY 200 °C, 18 à 22 min, secoue 3 fois.'],[/rissolées|pommes de terre/i,'Pommes de terre','Rissolées : tiroir du bas, AIR FRY 200 °C, 18 à 20 min, 1 cs d\'huile, secoue 3 fois.'],[/patate douce/i,'Patate douce','Patate douce en cubes : tiroir du bas, AIR FRY 190 °C, 15 à 18 min, secoue 2 fois.'],[/gratin/i,'Gratin dauphinois','Gratin : tiroir du bas, BAKE 180 °C, 25 à 30 min.'],[/tortilla|wrap/i,'Tortillas','Tortillas : 20 s par face à la poêle sèche.'],[/pain|pita/i,'Pain','Pain : tiroir du haut, GRILL 220 °C, 2 à 4 min.']];
const FLAV=[[/sauce soja|maggi/i,/miel/i,'asie','Sauce : 2 cs de sauce soja (ou Maggi) + 1 cs de miel, 1 min à la poêle, enrobe.'],[/lait de coco/i,/curry/i,'inde','Sauce : 20 cl de lait de coco + 2 cc de curry + sel, 4 min à frémir.'],[/pesto/i,null,'it','Sauce : 2 cs de pesto mélangées hors du feu.'],[/tomates concassées|coulis/i,null,'it','Sauce : coulis + 1 cc d\'origan + sel, 8 min à feu doux.'],[/skyr/i,/citron/i,'orient','Sauce : 150 g de skyr + jus de ½ citron + ail en poudre + sel.'],[/ketchup/i,null,'street','Sauce : ketchup et un trait de sauce soja.']];
function homeHas(rx){return homeItems().some(([n,k])=>home[n]&&(rx.test(n)||k.source&&rx.test(k.source)))}
// Étape lisible : « SAUMON » en titre, puis une phrase par ligne
function vfStep(s){const m=/^([^:.]{2,40})\s*:\s*(.+)$/.exec(s);const lines=t=>t.split(/(?<=\.)\s+(?=[A-ZÀ-Ü0-9])/).map(esc).join('<br>');return m?`<b class="cmpk">${emi(m[1])||''} ${esc(m[1].toUpperCase())}</b><br>${lines(m[2])}`:lines(s)}
function vfCompose(sel){const has=rx=>sel.some(n=>rx.test(n));
 const P=PROT.filter(p=>!/Frites|Pommes de terre|Patate douce|Gratin|Légumes|Plat ou dessert|Gnocchis/.test(p.n)&&sel.some(n=>p.k.test(n)));
 const V=PROT.find(p=>p.n==='Légumes'&&sel.some(n=>p.k.test(n)));
 const S0=STARCH.find(([k])=>has(k));
 const pref=S0&&/Riz|Nouilles/.test(S0[1])?['asie','inde']:S0&&/Pâtes|Pain/.test(S0[1])?['it','street']:S0&&/Semoule|Tortillas/.test(S0[1])?['orient','street']:['asie','it','orient','street','inde'];const FL=FLAV.filter(([a,b])=>homeHas(a)&&(!b||homeHas(b))).sort((x,y)=>(pref.indexOf(x[2])+9)%99-(pref.indexOf(y[2])+9)%99);const F=FL.sort((x,y)=>{const ix=pref.indexOf(x[2]),iy=pref.indexOf(y[2]);return(ix<0?99:ix)-(iy<0?99:iy)})[0]||[null,null,'fr','Assaisonnement : huile d\'olive, sel, poivre, un trait de citron ou de vinaigre balsamique.'];
 if(!P.length&&!S0)return null;
 const p=P[0],name=[p?.n,S0?.[1]?.toLowerCase(),V?'légumes':''].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase());
 const s=[];if(S0&&/micro|eau|semoule/.test(S0[2]))s.push(S0[2]);
 if(p)s.push(`${p.n} : tiroir du ${p.air.z}, ${p.air.f} ${p.air.t} °C, ${p.air.m}. ${p.air.g}`);
 if(V)s.push(`Légumes : tiroir du ${p&&p.air.z==='haut'?'bas':'haut'}, ${V.air.f} ${V.air.t} °C, ${V.air.m}. Lance avec SYNC pour finir en même temps.`);
 if(S0&&!/micro|eau|semoule/.test(S0[2]))s.push(S0[2]+(p?' Si le tiroir est pris, fais-le avant et garde au chaud.':''));
 s.push(F[3]);s.push('Assemble dans les assiettes.');
 return{id:'vf-'+Date.now().toString(36),t:name+(F[2]==='asie'?' façon teriyaki':F[2]==='inde'?' au curry coco':F[2]==='it'?' à l\'italienne':F[2]==='orient'?', sauce skyr citron':''),l:1,a:['air'],cu:F[2],tm:25,d:'Composé avec ce qui reste à la maison.',x:[],img:DEFIMG,i:sel.map(n=>[0,'',n,0]),s,tip:p?`C'est cuit quand… ${p.ok}`:'',own:1,vf:1}}
// ---------- vues ----------
function vMine(){return`<div class="rw"><button class="btn" id="newR">＋ Créer une recette</button><button class="btn s" id="impR">Importer (Instagram, texte, capture)</button></div>
 <div class="grid">${mine.length?mine.map(card).join(''):'<div class="empty">Vos recettes à vous : créez-en une, ou importez la légende d\'un post Instagram.</div>'}</div>`}
function vEdit(){const e=S.edit||{};const v=k=>esc(e[k]??'');
 return`<div class="sh-in"><div class="sh-bd" style="margin-top:0;padding-top:calc(16px + var(--sat))"><button class="backl" id="edX">${IC.back} Annuler</button>
 <h2>${S.imp?'Importer une recette':e.id&&mine.find(m=>m.id===e.id)?'Modifier la recette':'Nouvelle recette'}</h2>
 ${!S.imp&&e.est&&e.est.length?`<p class="note">≈ Quantités estimées par l'IA : ${esc(e.est.join(', '))}. Vérifie-les avant d'enregistrer.</p>`:''}
 ${S.imp?vImport():''}
 ${S.imp?'':`<form id="edF" class="who">
 <label>Photo</label><div class="edph">${e.ph?`<img src="${e.ph}" alt="">`:''}<label class="btn s">${e.ph?'Changer':'Ajouter'} une photo<input type="file" id="edPh" accept="image/*" hidden></label><button type="button" class="btn s" id="edFind">${S.impVid?'Photos de la vidéo':'Trouver une photo'}</button></div>${S.phs?`<div class="phg">${S.phs.length?S.phs.map((x,k)=>`<button type="button" data-php="${k}"><img src="${x.v?x.thumb:esc(x.thumb)}" alt="" loading="lazy"${x.v?'':' crossorigin="anonymous"'}>${x.v?'<small class="vt">Vidéo</small>':''}</button>`).join(''):'<p class="sm">Recherche…</p>'}</div>`:''}<p id="phM" class="sm" aria-live="polite"></p>
 <label for="eT">Titre</label><input id="eT" value="${v('t')}" required>
 <label for="eD">En une phrase</label><input id="eD" value="${v('d')}">
 <label>Niveau</label><div class="ex pick">${[1,2,3].map(l=>`<button type="button" data-el="${l}" aria-pressed="${(e.l||1)===l}">${LV[l].n}</button>`).join('')}</div>
 <label>Appareil</label><div class="ex pick">${Object.entries(AP).map(([k,n])=>`<button type="button" data-ea="${k}" aria-pressed="${(e.a||[]).includes(k)}">${n}</button>`).join('')}</div>
 <label for="eM">Temps total (min)</label><input id="eM" type="number" inputmode="numeric" value="${e.tm||20}">
 <label for="eN">La recette d'origine est pour combien ?</label><input id="eN" type="number" inputmode="numeric" value="${e.base||2}">
 <label for="eI">Ingrédients, un par ligne (ex. : 200 g saumon)</label><textarea id="eI" rows="7">${esc((e.i||[]).map(([q,u,n])=>`${q?q+' ':''}${u?u+' ':''}${n}`).join('\n'))}</textarea>
 <label for="eS">Étapes, une par ligne</label><textarea id="eS" rows="7">${esc((e.s||[]).join('\n'))}</textarea>
 <label for="eP">Astuce</label><input id="eP" value="${v('tip')}">
 <label for="eU">Lien d'origine (Instagram…)</label><input id="eU" value="${v('src')}" inputmode="url">
 <div class="rw"><button class="btn" type="submit">Enregistrer</button>${e.id&&mine.find(m=>m.id===e.id)?`<button class="btn s" type="button" id="edDel">Supprimer</button>`:''}</div></form>`}</div></div>`}
function fillEdit(o){S.edit=Object.assign({},S.edit||{},o);if(o.base)S.edit.base=2;renderSheetEdit()}
function renderSheetEdit(){const sh=$('sheet');window.swipeReset&&swipeReset();sh.classList.add('on');sh.innerHTML=vEdit();$('cta').innerHTML='';if(S.edSig==null)S.edSig=edSig()}
// Fermer sans enregistrer garde un brouillon, proposé tout de suite puis à la prochaine ouverture du formulaire
const edSig=()=>['eT','eD','eM','eN','eI','eS','eP','eU'].map(i=>$(i)?.value||'').join('\n')+(S.edit?.ph||'').length+(S.edit?.l||1)+(S.edit?.a||[]).join();
function edOpen(e,imp,vid=''){const D=S.draft;S.open='';S.edit=!imp&&D&&(D.copyOf||D.id||'')===(e.copyOf||e.id||'')?D:e;const back=S.edit===D&&!!D;S.imp=imp;S.impVid=vid;S.vfr=null;S.edSig=back?'':null;S.draft=null;renderSheetEdit();if(back)toast('Brouillon repris',()=>{S.edit=e;S.edSig=null;renderSheetEdit()},'Repartir de zéro')}
function keepDraft(){if(!S.edit)return;if($('impT')){S.impTx=$('impT').value;return}if(!$('eT')||S.edSig==null||edSig()===S.edSig)return;keepEdit();const e=S.edit;S.draft=e;setTimeout(()=>toast('Brouillon gardé',()=>edOpen(e,false,e.vid||''),'Reprendre'),80)}
// « Placard » (sel, ketchup…) reste noté quand on modifie une recette
function editIng(e,base){const P=new Set((e.i||[]).filter(x=>x[3]).map(x=>canonIng(x[2])));return $('eI').value.split('\n').map(l=>parseIng(l,base)).filter(Boolean).map(x=>P.has(canonIng(x[2]))?[x[0],x[1],x[2],1]:x)}
function saveEdit(){const e=S.edit||{};const base=+$('eN').value||2;
 const keep=Object.assign({},e);['base','phs','copyOf'].forEach(k=>delete keep[k]);
 const r={...keep,id:e.id||('perso-'+Date.now().toString(36)),by:e.by??(me()>=0?me():undefined),t:$('eT').value.trim()||'Sans titre',d:$('eD').value.trim(),l:e.l||1,a:(e.a&&e.a.length)?e.a:['poele'],cu:e.cu||'perso',tm:+$('eM').value||20,bx:e.bx?1:0,x:e.x||[],img:DEFIMG,
  i:editIng(e,base),s:$('eS').value.split('\n').map(s=>s.trim()).filter(Boolean),tip:$('eP').value.trim(),src:$('eU').value.trim(),ph:e.ph||'',est:e.est||[],own:1};
 const next=mine.filter(m=>m.id!==r.id).concat(r);if(!LS.set('mine',next))return;// plein : le formulaire reste ouvert, rien n'est perdu
 mine=next;const k=R.findIndex(x=>x.id===r.id);if(k>=0)R[k]=r;else R.push(r);
 S.edit=null;S.draft=null;S.imp=false;S.tab='rec';if(!e.copyOf)S.rf='mine';openR(r.id);render();if(e.copyOf)toast('Ta version remplace la recette d\'origine')}
function vFridge(){const items=homeItems().filter(([n])=>home[n]).map(([n])=>n);const sel=S.vf||[];const comp=sel.length?vfCompose(sel):null;
 const near=sel.length?R.filter(r=>!isHidden(r)&&visible(r)&&r.l===1).map(r=>[r,r.i.filter(x=>!x[3]).filter(x=>sel.some(n=>{const it=homeItems().find(([m])=>m===n);return it&&it[1].test(x[2])})).length/Math.max(1,r.i.filter(x=>!x[3]).length)]).filter(x=>x[1]>=.6).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]):[];
 return`<div class="sh-in"><div class="sh-bd" style="margin-top:0;padding-top:calc(16px + var(--sat))"><button class="backl" id="vfX">${IC.back} Retour</button><h2>J'ai que ça</h2><p>Touche ce qui reste, on compose un plat avec.</p>
 <form id="vfF" class="rw"><input id="vfIn" placeholder="Autre ingrédient…" autocomplete="off" style="flex:1"><button class="btn s">Ajouter</button>${aiOn()?`<button type="button" class="phcam" id="vfCam" aria-label="Prendre en photo ce qu'il reste">${IC.cam}</button>`:''}</form>
 <div class="pickg">${[...new Set([...items,...sel])].map(n=>`<button data-vf="${esc(n)}" aria-pressed="${sel.includes(n)}"><i>${emi(n)||'🍽️'}</i><span>${esc(n.replace(/ \/ .*/,''))}</span></button>`).join('')}</div>
 ${comp?`<div class="box"><h3>${esc(comp.t)}</h3><ol class="sl">${comp.s.map((s,k)=>`<li data-n="${k+1}">${vfStep(s)}</li>`).join('')}</ol>${comp.tip?`<p class="sm">${esc(comp.tip)}</p>`:''}<div class="rw"><button class="btn" id="vfSave">Garder dans mes recettes</button></div></div>`:sel.length?'<div class="empty">Ajoute une protéine ou un féculent.</div>':''}
 ${near.length?`<h3 style="margin-top:18px">Recettes faisables avec ça</h3><div class="grid">${near.map(card).join('')}</div>`:''}
 ${aiOn()?`<div class="box"><h3>Inventer avec l'IA</h3><p class="sm">Même avec 2 ou 3 ingrédients : un classique, une variante et une création un peu folle.</p><button class="btn" id="vfAI" ${sel.length?'':'disabled'}>Proposer 3 recettes</button><div id="vfM" class="prog" aria-live="polite"></div>
 ${(S.ideas||[]).map((x,k)=>`<div class="idea"><span class="kd">${esc(x.kind||'idée')}</span><b>${esc(x.t)}</b><span class="sm">${esc(x.d||'')} · ${x.tm} min</span><button class="btn s" data-idea="${k}">Garder et ouvrir</button></div>`).join('')}</div>`:''}</div></div>`}
function openFridge(){S.vfOn=true;S.vf=S.vf||[];const sh=$('sheet');window.swipeReset&&swipeReset();sh.classList.add('on');sh.innerHTML=vFridge();$('cta').innerHTML=''}
function vHidden(){const L=R.filter(r=>isHidden(r)&&!replaced(r));return L.length?`<div class="box"><h3>Recettes retirées (${L.length})</h3>${L.map(r=>`<div class="hr"><span style="flex:1;padding:10px 2px">${esc(r.t)}</span><button class="btn s" data-unh="${r.id}" style="min-height:36px">Remettre</button></div>`).join('')}</div>`:''}
function vAI(){return`<div class="box who" id="aiBox"><h3>Intelligence artificielle</h3><p class="sm">L'IA importe les recettes (liens, captures, texte), invente des plats avec ce qui reste et répond aux questions. Si une IA est saturée, l'app passe toute seule à la suivante.</p>
 ${ONLINE_OK?'':'<p class="note warn">'+OFFMSG+'</p>'}
 <h4>Relais IA (recommandé)</h4><p class="sm">Ton relais Cloudflare garde tes clés Groq, Gemini, NVIDIA et Cloudflare, et lit les liens Instagram, TikTok et sites de recettes. Une fois réglé ici, il passe sur l'autre téléphone avec la synchro.</p>
 <label for="aiU">Adresse du relais</label><input id="aiU" value="${esc(ai.u||'')}" placeholder="https://ce-soir-ia.xxx.workers.dev" inputmode="url" autocomplete="off">
 <label for="aiK">Code du relais</label><input id="aiK" type="password" value="${esc(ai.k||'')}" autocomplete="off" placeholder="Le mot de passe APP_TOKEN">
 <h4>Gemini direct (secours)</h4><label for="gkI">Clé API Gemini</label><input id="gkI" type="password" value="${esc(gk)}" autocomplete="off" placeholder="Facultatif, reste sur ce téléphone">
 <div class="rw"><button class="btn" id="aiS">Enregistrer</button>${aiOn()?'<button class="btn s" id="aiT">Tester</button>':''}${gk||ai.u?'<button class="btn s" id="aiD">Effacer</button>':''}</div>
 <div id="aiM" class="sm" aria-live="polite">${aiLast?'Dernière IA utilisée : '+esc(aiLast):''}</div></div>`}
async function aiTest(){const m=$('aiM');m.textContent='Test en cours…';const out=[];
 if(ai.u){try{const r=await fetch(ai.u.replace(/\/+$/,'')+'/');const j=await r.json();const pv=j.providers||[];const miss=['groq','gemini','nvidia'].filter(x=>!pv.includes(x));out.push(`<div><b>Relais</b> : trouvé ✓ · IA actives : ${esc(pv.join(', ')||'aucune')}${miss.length?' · clés absentes sur Cloudflare : '+miss.map(x=>({groq:'GROQ_KEY',gemini:'GEMINI_KEY',nvidia:'NVIDIA_KEY'})[x]).join(', '):''}</div>`);if(j.token===false){out.push('<div><b>Code</b> : le secret APP_TOKEN n\'existe pas sur Cloudflare. Ajoute-le dans Settings > Variables and Secrets.</div>');m.innerHTML=out.join('');return}}catch(e){out.push('<div><b>Relais</b> : introuvable. Vérifie l\'adresse (elle finit par .workers.dev).</div>');m.innerHTML=out.join('');return}}
 if(ai.u&&ai.k){try{const j=await relay('/test');Object.entries(j).forEach(([p,v])=>out.push(`<div><b>${esc(p)}</b> : ${esc(v)}</div>`))}catch(e){out.push('<div><b>Relais</b> : '+esc(e.message)+'</div>')}}
 if(gk){try{await gemDirect([{text:'Réponds juste OK'}],false);out.push('<div><b>Gemini direct</b> : OK ('+esc(gmodel)+')</div>')}catch(e){out.push('<div><b>Gemini direct</b> : '+esc(e.message)+'</div>')}}
 m.innerHTML=out.join('')}
function vBackup(){return`<div class="box"><h3>Transférer sur l'autre téléphone</h3><p class="sm">Tout est enregistré sur ce téléphone. Exporte un fichier (recettes perso, stock, favoris, semaine, goûts) et ouvre-le dans l'app sur l'autre téléphone.</p><div class="rw"><button class="btn" id="bkE">Exporter</button><label class="btn s" style="display:inline-flex;align-items:center">Importer<input type="file" id="bkI" accept="application/json,.json" hidden></label><span id="bkM" class="sm" aria-live="polite" style="align-self:center"></span></div></div>`}
// Chaque donnée exportée a son contrôle à l'import : ce qui n'a pas la bonne forme est écarté, rien n'est écrit si le fichier n'est pas une sauvegarde
const nameOk=n=>typeof n==='string'&&!!n.trim()&&n.length<=120,mapOf=(o,ok,f)=>isObj(o)?Object.fromEntries(Object.entries(o).filter(([k,v])=>ok(k,v)).map(([k,v])=>[k,f(v)])):null;
const flags=o=>mapOf(o,(k,v)=>nameOk(k)&&!!v,()=>1),names=o=>Array.isArray(o)?[...new Set(o.filter(nameOk))]:null,idList=o=>Array.isArray(o)?[...new Set(o.filter(x=>IDOK.test(x)))]:null;
const uniqBy=(L,f)=>[...new Map(L.map(x=>[f(x),x])).values()],join2=(a,b)=>[...new Set([...arr(a),...b])],merge=(a,b)=>({...(isObj(a)?a:{}),...b});
const BK={ // clé : [contrôle, fusion avec ce qui est déjà sur ce téléphone]
 mine:[o=>Array.isArray(o)?o.map(cleanR).filter(Boolean):null,(a,b)=>uniqBy([...b,...arr(a)],x=>x.id)],// en double : la version du téléphone gagne
 hist:[o=>Array.isArray(o)?o.filter(x=>isObj(x)&&IDOK.test(x.id)&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(x=>({id:x.id,d:x.d})):null,(a,b)=>uniqBy([...arr(a),...b],x=>x.id+x.d).sort((x,y)=>x.d<y.d?1:-1).slice(0,60)],
 favs:[idList,join2],hidden:[idList,join2],homeX:[names,join2],xtra:[names,join2],
 home:[flags,merge],need:[flags,merge],chk:[flags],
 cart:[o=>Array.isArray(o)?uniqBy(o.filter(x=>isObj(x)&&IDOK.test(x.id)).map(x=>({id:x.id,p:Math.max(1,Math.min(12,Math.round(+x.p)||2)),...(x.off?{off:1}:{})})),x=>x.id):null],
 week:[o=>mapOf(o,(k,v)=>/^[0-6]$/.test(k)&&IDOK.test(v),v=>v)],
 skip:[o=>mapOf(o,(k,v)=>nameOk(k)&&Array.isArray(v),idList)],
 vt:[o=>mapOf(o,(k,v)=>IDOK.test(k)&&isObj(v),v=>mapOf(v,(p,x)=>/^[01]$/.test(p)&&(x===1||x===-1),x=>x)),merge],
 gph:[o=>mapOf(o,(k,v)=>IDOK.test(k)&&/^[\w.-]{1,40}$/.test(v),v=>v),merge],
 eq:[o=>mapOf(o,(k,v)=>/^\w{1,20}$/.test(k)&&(v===0||v===1),v=>v)],
 defPortions:[o=>NP.includes(o)?o:null],
 pf3:[o=>Array.isArray(o)&&o.length===2&&o.every(isObj)?o.map((p,i)=>({...DEF_PF[i],name:txt(p.name,40),love:txt(p.love,600),allergy:txt(p.allergy,300),excl:arr(p.excl).filter(x=>Object.hasOwn(XE,x)),lf:!!p.lf,...(Array.isArray(p.cui)?{cui:p.cui.filter(x=>/^\w{1,20}$/.test(x))}:{})})):null],
 chats:[cleanChats,(a,b)=>uniqBy([...b,...arr(a)],x=>x.id).sort((x,y)=>y.ts-x.ts).slice(0,20)]};
function bkData(){const o={v:2,at:new Date().toISOString()};Object.keys(BK).forEach(k=>o[k]=LS.get(k,null));return o}
function doExport(){const b=new Blob([JSON.stringify(bkData())],{type:'application/json'});const f=new File([b],'ce-soir-sauvegarde.json',{type:'application/json'});
 if(navigator.canShare?.({files:[f]}))navigator.share({files:[f],title:'Ce soir : sauvegarde'}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click()}}
async function doImport(file){let o;try{o=JSON.parse(await file.text())}catch(e){throw new Error('Ce fichier est illisible.')}
 if(!isObj(o)||!o.v||!o.at)throw new Error('Ce n\'est pas une sauvegarde de Ce soir.');
 const out={};Object.entries(BK).forEach(([k,[ok,mix]])=>{if(o[k]==null)return;const v=ok(o[k]);if(v==null)return;out[k]=mix?mix(LS.get(k,null),v):v});
 if(!Object.keys(out).length)throw new Error('Cette sauvegarde est vide.');
 if(out.home&&out.need)Object.keys(out.home).forEach(k=>delete out.need[k]);
 const old={},sD=JSON.stringify(dirty),sT=JSON.stringify(syncT);for(const k of Object.keys(out)){old[k]=localStorage.getItem('dinerApp.'+k);if(!LS.set(k,out[k])){Object.entries(old).forEach(([q,v])=>v==null?localStorage.removeItem('dinerApp.'+q):localStorage.setItem('dinerApp.'+q,v));dirty=JSON.parse(sD);syncT=JSON.parse(sT);_lsSet('syncD',dirty);_lsSet('syncT',syncT);throw new Error('Stockage plein : rien n\'a été importé.')}}
 location.reload()}
function keepEdit(){if(!$('eT'))return;const e=S.edit=S.edit||{};const base=+$('eN').value||2;
 Object.assign(e,{t:$('eT').value,d:$('eD').value,tm:+$('eM').value||20,base:2,i:editIng(e,base),s:$('eS').value.split('\n').map(s=>s.trim()).filter(Boolean),tip:$('eP').value,src:$('eU').value})}
function fromAI(o){return{t:txt(o.t,160)||'Sans titre',d:txt(o.d),l:[1,2,3].includes(+o.l)?+o.l:1,a:arr(o.a).filter(a=>AP[a]),cu:CU[o.cu]?o.cu:'perso',tm:+o.tm||20,bx:o.bx?1:0,i:arr(o.i).map(normIng).filter(Boolean),s:arr(o.s).map(s=>txt(s)).filter(Boolean),tip:txt(o.tip)}}
function vImport(){const on=aiOn(),rel=!!(ai.u&&ai.k);return`<div class="imp">
 <p class="sm">Colle le lien d'un post Instagram, d'un TikTok, d'une vidéo YouTube ou d'un site de recettes. L'IA remplit tout : temps, quantités pour 2, étapes et photo.</p>
 <button class="btn big" id="impPaste" ${rel?'':'disabled'}>Coller le lien copié</button>
 <div class="rw"><input id="impU" placeholder="https://www.instagram.com/reel/…" inputmode="url" autocomplete="off" style="flex:1"><button class="btn s" id="impLink" ${rel?'':'disabled'}>Importer</button></div>
 ${rel?'':`<p class="sm">${on?'Pour lire les liens, ajoute le relais IA dans Réglages > IA et import. En attendant, utilise une capture ou le texte.':'Pour importer avec l\'IA, configure-la dans Réglages > IA et import.'}</p>`}
 <div class="or"><span>ou</span></div>
 <label class="btn s big" ${on?'':'aria-disabled="true"'}>Depuis des captures d'écran<input type="file" id="impImg" accept="image/*" multiple hidden ${on?'':'disabled'}></label>
 <div class="or"><span>ou</span></div>
 <textarea id="impT" rows="5" placeholder="Colle la légende ou le texte de la recette">${esc(S.impTx||'')}</textarea>
 <div class="rw">${on?'<button class="btn" id="impAI">Importer ce texte</button>':''}<button class="btn s" id="impGo">Remplir sans IA</button></div>
 <div id="impM" class="prog" aria-live="polite"></div></div>`}
// Même lien, sans les marqueurs de partage (igsh, utm…)
const urlKey=u=>{try{const x=new URL(u);[...x.searchParams.keys()].forEach(k=>{if(/^(utm_|igsh|igshid|si$|fbclid|feature$|_r$|_t$)/.test(k))x.searchParams.delete(k)});return x.host.replace(/^(www|m)\./,'')+x.pathname.replace(/\/+$/,'')+x.search}catch(e){return''}};
async function importLink(u){u=(u||'').trim().match(/https?:\/\/\S+/)?.[0];if(!u){prog(['Lien'],0,'Colle un lien qui commence par https://');return}
 const dj=mine.find(m=>urlKey(m.src)===urlKey(u));if(dj){toast('Déjà dans tes recettes',()=>openR(dj.id),'Ouvrir');return}
 if(relOn()&&!S.noBg)return bgImport({url:u});
 const st=['Je lis la recette','Je la mets au propre et je vérifie les quantités','Je lui trouve une belle photo'];let k=0;prog(st,0);
 try{const d=await relay('/link',{url:u});S.impVid=d.video||'';S.vfr=null;k=1;prog(st,1);
  const parts=[{text:`Source : ${u}\nTitre : ${d.title||''}\nTexte du post :\n${d.text||'(pas de légende)'}${d.transcript?'\nCe qui est dit dans la vidéo :\n'+d.transcript:''}`}];
  if(d.image)parts.push({inline_data:{mime_type:'image/jpeg',data:(await compress(await (await fetch(d.image)).blob(),900)).split(',')[1]}});
  await aiImport(parts,{src:u,image:d.image,st,noText:!d.text&&!d.transcript})}catch(e){prog(st,k,e.message)}}
async function aiImport(parts,o={}){if(relOn()&&!o.st){const imgs=parts.filter(x=>x.inline_data).map(x=>x.inline_data.data).slice(0,3),text=parts.filter(x=>x.text).map(x=>x.text).join('\n');return bgImport({text,imgs})}S.edit=S.edit||{l:1,a:['air'],base:2};const st=o.st||['L\'IA lit la recette','Recherche de la photo'];const k0=o.st?1:0;prog(st,k0);
 try{keepEdit();const r=await gAsk([...parts,{text:'Extrait la recette de ce contenu (post Instagram, TikTok, capture, page web ou texte). '+RSCHEMA+' '+ctxTastes()+'. Garde la recette d\'origine, n\'invente pas un autre plat. Si le temps total manque, estime-le. Si des quantités manquent, estime-les pour 2 personnes et liste ces ingrédients dans "est". Si les étapes manquent, écris-les de façon précise.'+(o.noText?' Il n\'y a pas de légende : déduis la recette du titre et de l\'image, et mets tous les ingrédients dans "est".':'')}]);
  const src=o.src||S.edit.src;Object.assign(S.edit,fromAI(r),{est:arr(r.est).map(x=>txt(x)),q:txt(r.q),src});S.edSig='';
  prog(st,k0+1);
  if(o.image)S.edit.ph=await urlToPh(o.image);else if(r.q){try{const L=await findPhotos(r.q);S.phs=L;if(L[0])S.edit.ph=await urlToPh(L[0].full)}catch(e){}}
  S.imp=false;jobEnd(()=>renderSheetEdit())}catch(e){prog(st,k0,e.message)}}
async function edFind(){keepEdit();const e=S.edit;S.phs=[];renderSheetEdit();let fr=[],web=[],err='';const upd=()=>{S.phs=[...fr,...web];renderSheetEdit()};
 if(e.alts?.length){web=e.alts.slice();upd()}
 const pv=S.impVid&&ai.u&&ai.k?vidFrames(S.impVid).then(L=>{fr=L;upd()}).catch(()=>{}):null;
 try{let q=e.q;if(!q&&aiOn()){try{q=(await gAsk([{text:`Donne 3 à 5 mots en anglais pour chercher une photo du plat « ${e.t} ». JSON : {"q":"..."}`}])).q}catch(x){}}
  const more=await findPhotos(q||e.t||'dinner');const seen=new Set(web.map(x=>x.full));web=web.concat(more.filter(x=>!seen.has(x.full)))}catch(x){err=x.message}
 if(pv)await pv;upd();if(!S.phs.length)$('phM').textContent=err?'Erreur : '+err:'Aucune photo trouvée.'}
// Images tirées de la vidéo importée (plusieurs moments), via le relais
async function vidFrames(u){if(S.vfr)return S.vfr;const r=await fetch(ai.u.replace(/\/+$/,'')+'/vid?u='+encodeURIComponent(u),{headers:{'x-app-token':ai.k}});if(!r.ok)throw new Error('vidéo '+r.status);
 const url=URL.createObjectURL(new Blob([await r.blob()],{type:'video/mp4'}));const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;
 try{await new Promise((ok,ko)=>{v.onloadeddata=ok;v.onerror=()=>ko(new Error('vidéo illisible'));setTimeout(()=>ko(new Error('délai')),20000);v.load()});
  try{await v.play();v.pause()}catch(e){}
  const d=v.duration&&isFinite(v.duration)?v.duration:10,vw=v.videoWidth||720,vh=v.videoHeight||1280,W=Math.min(720,vw),H=Math.round(W*vh/vw),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),out=[];
  for(const f of [.06,.18,.3,.42,.54,.66,.78,.9]){await new Promise(ok=>{const t=setTimeout(ok,5000);v.onseeked=()=>{clearTimeout(t);ok()};v.currentTime=Math.max(0,Math.min(d-.15,d*f))});
   g.drawImage(v,0,0,W,H);const px=g.getImageData(0,0,W,H).data;let sum=0,n=0;for(let i=0;i<px.length;i+=4*997){sum+=px[i]+px[i+1]+px[i+2];n++}if(n&&sum/n/3<18)continue;
   const du=c.toDataURL('image/jpeg',.84);out.push({thumb:du,full:du,v:1})}
  S.vfr=out;return out}finally{URL.revokeObjectURL(url)}}
async function aiFridge(){const st=['L\'IA regarde tes ingrédients','Elle invente 3 recettes'];prog(st,0);S.ideas=null;
 try{setTimeout(()=>S.job&&S.job.cur===0&&prog(st,1),1500);const o=await gAsk([{text:`Ingrédients que j'ai : ${S.vf.join(', ')}. Placard : sel, poivre, huile d'olive, épices courantes, sauce soja, sauce Maggi, miel, ketchup. Propose 3 recettes du soir qui utilisent surtout ces ingrédients et rien d'autre à acheter (au pire 1 produit du petit supermarché) : 1) un plat classique qui existe vraiment, 2) une variante maligne, 3) une création originale et un peu folle mais qui reste bonne et cohérente. Pour chacune ajoute "kind":"classique"|"variante"|"création". JSON : {"ideas":[recette,recette,recette]} où chaque recette suit ce format : ${RSCHEMA} ${ctxTastes()}.`}]);
  S.ideas=(o.ideas||[]).map(x=>Object.assign(fromAI(x),{kind:x.kind||'',q:x.q||'',est:x.est||[]}));jobEnd(()=>openFridge())}catch(e){prog(st,0,e.message)}}
async function keepIdea(k){const x=S.ideas[k];const r=Object.assign({},x,{id:'perso-'+Date.now().toString(36),img:DEFIMG,x:[],own:1});delete r.kind;
 if(r.q){try{const L=await findPhotos(r.q);if(L[0])r.ph=await urlToPh(L[0].full)}catch(e){}}
 if(!addMine(r)){openFridge();return}S.vfOn=false;openR(r.id)}
async function aiAsk(q){S.aiBusy=true;S.aiRes=null;render();
 try{const cat=R.filter(r=>visible(r)&&!isHidden(r)).map(r=>`${r.id}|${r.t}|${LV[r.l].n}|${r.tm}min|prépa ${ta(r)}min|manque ${stockScore(r).miss.length}`).join('\n');
  const day=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const o=await gAsk([{text:`Tu es l'assistant de l'app de repas d'un couple. Nous sommes ${day}. ${ctxTastes()}.
À la maison : ${homeItems().filter(([n])=>home[n]).map(([n])=>n).join(', ')}.
Planning (0=lundi … 6=dimanche) : ${JSON.stringify(week)}. Mangé récemment : ${hist.slice(0,10).map(x=>x.id+' '+x.d).join(', ')||'rien'}. Favoris : ${favs.join(', ')||'aucun'}.
Catalogue (id|titre|niveau|total|prépa|ingrédients manquants) :
${cat}
Demande : « ${q} »
Réponds en JSON : {"reply":"réponse courte et précise en français","picks":[{"id":"id du catalogue","why":"raison en 10 mots"}],"plan":[{"day":0-6,"id":"id"}],"cart":["produit à acheter"],"finished":["nom exact d'un produit À la maison qui est fini"],"recipe":null ou une nouvelle recette si et seulement si on te demande d'en créer une}. Champs vides si inutiles. Utilise uniquement des id du catalogue. En semaine privilégie Flemme, le week-end Intermédiaire ou Élaboré. Évite ce qui a été mangé ces 4 derniers jours. Format de recipe : ${RSCHEMA}`}]);
  S.aiRes=o}catch(e){S.aiRes={reply:'Erreur : '+e.message}}S.aiBusy=false;render()}
function aiPick(){chatOpen();chatSend('Propose-moi 3 plats pour ce soir.')}
function vAsk(){if(!aiOn())return'';const o=S.aiRes;const ok=x=>R.find(r=>r.id===x);
 return`<form id="askF" class="ask"><input id="askI" placeholder="Demande à l'IA…" autocomplete="off" aria-label="Demander à l'IA"><button class="btn" ${S.aiBusy?'disabled':''}>${S.aiBusy?'…':'Demander'}</button></form>
 ${o?`<div class="box aio"><p>${esc(o.reply||'')}</p>${(o.picks||[]).filter(x=>ok(x.id)).map(x=>`<button class="aip" data-o="${x.id}"><b>${esc(ok(x.id).t)}</b><span>${esc(x.why||'')}</span></button>`).join('')}
 <div class="rw">${(o.plan||[]).filter(x=>ok(x.id)).length?`<button class="btn" id="aiPlan">Mettre au planning (${o.plan.filter(x=>ok(x.id)).map(x=>DAYS[x.day]?.slice(0,3)).join(', ')})</button>`:''}${(o.cart||[]).length?`<button class="btn s" id="aiCart">Ajouter aux courses : ${esc(o.cart.join(', '))}</button>`:''}${(o.finished||[]).length?`<button class="btn s" id="aiFin">Marquer fini : ${esc(o.finished.join(', '))}</button>`:''}${o.recipe?`<button class="btn" id="aiRec">Garder la recette « ${esc(o.recipe.t||'')} »</button>`:''}<button class="btn s" id="aiX">Fermer</button></div></div>`:''}`}
document.addEventListener('submit',e=>{if(e.target.id==='askF'){e.preventDefault();const q=$('askI').value.trim();if(q)aiAsk(q)}
 if(e.target.id==='vfF'){e.preventDefault();const v=$('vfIn').value.trim();if(v){S.vf=[...new Set([...(S.vf||[]),v.replace(/^./,c=>c.toUpperCase())])];openFridge();setTimeout(()=>$('vfIn')?.focus(),50)}}});
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='impPaste'){let v='';try{v=await navigator.clipboard.readText()}catch(x){}if(!v){$('impU').focus();prog(['Lien'],0,'Impossible de lire le presse-papiers : colle le lien dans le champ.');return}$('impU').value=v;importLink(v);return}
 if(t.id==='impLink'){importLink($('impU').value);return}
 if(t.id==='edFind'){edFind();return}
 if(t.dataset.php!=null){const x=S.phs[+t.dataset.php];keepEdit();if(x.v){S.edit.ph=await compress(await (await fetch(x.full)).blob(),900);renderSheetEdit();return}$('phM').textContent='Chargement…';try{S.edit.ph=await urlToPh(x.full);renderSheetEdit()}catch(err){try{S.edit.ph=await urlToPh(x.thumb);renderSheetEdit()}catch(e2){$('phM').textContent='Cette photo ne se charge pas, choisis-en une autre.'}}return}
 if(t.dataset.idea!=null){t.disabled=true;t.textContent='…';keepIdea(+t.dataset.idea);return}
 if(t.id==='aiS'){let u=$('aiU').value.trim().replace(/\s+/g,'').replace(/\/+$/,'');if(u&&!/^https?:\/\//i.test(u))u='https://'+u;ai={u,k:$('aiK').value.trim()};LS.set('ai',ai);gk=$('gkI').value.trim();gmodel='';LS.set('gk',gk);LS.set('gmodel','');render();setTimeout(()=>{$('aiBox')?.scrollIntoView({block:'center'});aiOn()&&aiTest()},60);return}
 if(t.id==='aiT'){aiTest();return}
 if(t.id==='aiD'){ai={u:'',k:''};gk='';LS.set('ai',ai);LS.set('gk','');render();return}
});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const o=S.aiRes||{};
 if(t.id==='aiPlan'){(o.plan||[]).forEach(x=>{if(R.find(r=>r.id===x.id)&&x.day>=0&&x.day<7)week[x.day]=x.id});LS.set('week',week);S.aiRes=null;S.tab='week';render()}
 if(t.id==='aiCart'){arr(o.cart).forEach(toBuy);LS.set('home',home);LS.set('need',need);t.textContent='✓ Ajouté'}
 if(t.id==='aiFin'){(o.finished||[]).forEach(n=>{if(home[n]){delete home[n];need[n]=1}});LS.set('home',home);LS.set('need',need);t.textContent='✓ Fait'}
 if(t.id==='aiRec'&&o.recipe){const r=Object.assign(fromAI(o.recipe),{id:'perso-'+Date.now().toString(36),img:DEFIMG,x:[],own:1});if(!addMine(r))return;S.aiRes=null;openR(r.id)}
 if(t.id==='aiX'){S.aiRes=null;render()}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='edPh'&&t.files[0]){keepEdit();S.edit.ph=await compress(t.files[0]);renderSheetEdit()}
 if(t.id==='impImg'&&t.files.length){const parts=[];for(const f of [...t.files].slice(0,6)){const d=await compress(f,relOn()?1000:1400);parts.push({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}})}const txt=$('impT')?.value;if(txt)parts.push({text:txt});aiImport(parts)}
 if(t.id==='bkI'&&t.files[0]){try{await doImport(t.files[0])}catch(err){$('bkM').textContent=err.message}t.value=''}
});

// ---------- Import en arrière-plan sur le relais : continue même si on quitte l'app ----------
const relOn=()=>!!(ai.u&&ai.k);
const me=()=>{const v=LS.get('me',-1);return v===0||v===1?v:-1};
const pn=i=>(typeof pf!=='undefined'&&pf[i]?.name)||(i?'Elle':'Lui');
const IMPST=['Je lis la recette','Je la mets au propre et je vérifie les quantités','Je lui trouve une belle photo'];
const impSteps=J=>J.url?IMPST:IMPST.slice(1);
let impT=0,impErr=0;
async function bgImport(p,rid,auto){if(S.impBusy||LS.get('impJob',null)){toast('Un import est déjà en cours, attends qu\'il finisse');return}S.impBusy=1;impErr=0;const st=p.url?IMPST:IMPST.slice(1);S.job=null;prog(st,0);if(auto){S.jobBg=true;drawBusy();drawPill()}
 try{const {id}=await relay('/import',{...p,tastes:ctxTastes()});LS.set('impJob',{id,at:Date.now(),url:p.url?1:0,rid:rid||'',auto:auto?1:0});S.imp=false;pollImp()}
 catch(e){if(/Chemin inconnu|arrière-plan/.test(e.message)){S.noBg=1;S.impBusy=0;S.job=null;if(p.url)return importLink(p.url);
  const parts=[...(p.imgs||[]).map(d=>({inline_data:{mime_type:'image/jpeg',data:d}})),...(p.text?[{text:p.text}]:[])];S.edit=S.edit||{l:1,a:['air'],base:2};return aiImport(parts,{st:['Préparation','L\'IA lit la recette','Recherche de la photo']})}
  prog(st,0,e.message)}finally{S.impBusy=0}}
async function pollImp(){clearTimeout(impT);const J=LS.get('impJob',null);if(!J||!relOn())return;const st=impSteps(J);
 if(!S.job||S.job.done||S.job.err){S.job=null;prog(st,0);if(S.impResume){S.jobBg=true;drawBusy();drawPill()}}S.impResume=false;
 if(S.impPoll)return;S.impPoll=1;let s;try{s=await relay('/import?id='+J.id)}catch(e){S.impPoll=0;impErr++;const stop=/code refusé/.test(e.message)||Date.now()-J.at>(/connexion|introuvable/i.test(e.message)?24*60:15)*60e3;if(stop){LS.set('impJob',null);prog(st,S.job?.cur||0,e.message);return}if(impErr===5)toast('Import en attente : '+e.message);impT=setTimeout(pollImp,4000);return}S.impPoll=0;impErr=0;if(LS.get('impJob',null)?.id!==J.id)return;
 if(s.status==='complete'&&s.output){LS.set('impJob',null);try{const r=await impSave(s.output,J.rid);haptic();if(J.auto){jobEnd(()=>{render();toast('« '+r.t+' » a été relue et corrigée',()=>openR(r.id))})}else if($('eT'))jobEnd(()=>toast('« '+r.t+' » est ajoutée',()=>{closeR();S.tab='rec';render();openR(r.id)}));else jobEnd(()=>{S.tab='rec';S.rf='mine';render();openR(r.id);toast(J.rid?'Recette réimportée':'Recette ajoutée à Mes recettes')})}catch(e){prog(st,st.length-1,e.message)}return}
 if(/errored|terminated/.test(s.status)||Date.now()-J.at>15*60e3){LS.set('impJob',null);prog(st,S.job?.cur||0,(s.error||'L\'import n\'a pas abouti.').replace(/^Error:\s*/,''));return}
 const cur=Math.max(0,Math.min(st.length-1,J.url?s.k:s.k-1));if(S.job&&cur!==S.job.cur)prog(st,cur);
 impT=setTimeout(pollImp,1500)}
async function impSave(o,rid){const old=rid&&mine.find(m=>m.id===rid);const x=o.recipe||{};const b=fromAI(x);
 let ph='';if(o.ph){try{ph=await urlToPh(o.ph)}catch(e){}}
 const r=Object.assign(b,{id:old?old.id:'perso-'+Date.now().toString(36),x:arr(x.x).filter(t=>XE[t]),img:DEFIMG,ta:Math.max(1,+x.ta||0)||undefined,v:+x.v||undefined,fz:x.fz?1:0,est:arr(x.est).map(t=>txt(t)),q:txt(x.q),src:o.src||'',ph,alts:(o.alts||[]).slice(0,9),vid:o.video||'',own:1,by:me()>=0?me():undefined,at:Date.now()});
 if(!r.s.length||!r.i.length)throw new Error('La recette lue est incomplète, réessaie.');
 if(old){if(!r.ph)r.ph=old.ph;if(old.by!=null)r.by=old.by}
 const put=()=>old?mine.map(m=>m.id===old.id?r:m):mine.concat(r);if(!LS.set('mine',put())){r.ph='';if(!LS.set('mine',put()))throw new Error(FULLMSG+'.')}
 mine=put();const k=R.findIndex(x=>x.id===r.id);if(k>=0)R[k]=r;else R.push(r);S.impTx='';return r}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&LS.get('impJob',null)){S.impResume=!S.job;pollImp()}});
// Fiches mal lues (ingrédients sans nom) : on les réimporte une fois, tout seul, avec la double vérification.
const badIng=r=>r&&(r.i||[]).filter(x=>!/[a-zà-ÿ]{2}/i.test(String(x[2]||''))).length>=2;
function autoFix(){if(!relOn()||LS.get('impJob',null)||S.job)return;const done=LS.get('fixTried',[]);const r=mine.find(m=>badIng(m)&&/^https?:/.test(m.src||'')&&!done.includes(m.id));if(!r)return;LS.set('fixTried',done.concat(r.id));bgImport({url:r.src},r.id,1)}
setTimeout(()=>{if(LS.get('impJob',null)){S.impResume=true;pollImp()}else setTimeout(autoFix,2500)},800);

// J'ai que ça : 1 à 4 photos du frigo, l'IA coche ce qu'elle voit. Les photos restent en mémoire le temps de l'analyse, puis sont oubliées.
document.addEventListener('click',e=>{if(!e.target.closest('#vfCam'))return;let i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.hidden=true;document.body.append(i);
 i.addEventListener('change',async()=>{const fs=[...i.files].slice(0,4);i.remove();if(!fs.length)return;const b=$('vfCam');b&&b.classList.add('busy');toast('Je regarde tes photos…');
  try{const parts=[];for(const f of fs)parts.push({inline_data:{mime_type:'image/jpeg',data:(await compress(f,1000)).split(',')[1]}});
   const names=homeItems().map(([n])=>n);parts.push({text:`Photos d'un frigo, congélateur ou placard. Liste les aliments visibles. Si un aliment correspond à un nom de cette liste, recopie EXACTEMENT ce nom : ${names.join(' | ')}. Sinon donne un nom court en français. Réponds uniquement en JSON : {"items":["nom", ...]}`});
   const o=await gAsk(parts,true);parts.length=0;const got=(o.items||[]).map(x=>String(x).trim()).filter(x=>x&&x.length<50).map(x=>x.replace(/^./,c=>c.toUpperCase()));
   S.vf=[...new Set([...(S.vf||[]),...got])];openFridge();toast(got.length?`${got.length} aliment${got.length>1?'s':''} trouvé${got.length>1?'s':''}`:'Rien reconnu, essaie plus près')}
  catch(err){toast('Analyse impossible : '+String(err.message||err).slice(0,70))}finally{$('vfCam')?.classList.remove('busy')}});i.click()});
