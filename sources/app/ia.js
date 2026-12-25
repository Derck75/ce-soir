// ---------- IA : relais Cloudflare (Groq, Gemini, Cloudflare, NVIDIA) puis Gemini direct, avec bascule automatique ----------
// L'aperçu Claude n'a pas de manifeste : il ne peut joindre ni le relais ni les autres téléphones
const ONLINE_OK=!!document.querySelector('link[rel="manifest"]');
// Vraie app en ligne (et pas un essai local) : verrouillée par le code, utilisable hors connexion
const LOCKH=ONLINE_OK&&location.protocol==='https:';const OFFMSG='L\'IA et le partage ne marchent que dans l\'app installée, pas dans cet aperçu.';
const netErr=e=>e instanceof TypeError?new Error(ONLINE_OK?'Pas de connexion à Internet, réessaie.':OFFMSG):e;
let ai=LS.get('ai',{u:'',k:''})||{u:'',k:''};let aiLast=LS.get('aiLast','');
// Une adresse de relais n'est jamais recopiée telle quelle dans la page : elle est relue, sans identifiants ni guillemets, sinon refusée
function relUrl(u){u=String(u||'').trim().replace(/\s+/g,'');if(!u)return'';try{const x=new URL(/^https?:\/\//i.test(u)?u:'https://'+u);return/^https?:$/.test(x.protocol)&&!x.username&&!x.password?x.origin+x.pathname.replace(/\/+$/,'').replace(/["'<>`]/g,''):''}catch(e){return''}}
ai={u:relUrl(ai.u),k:String(ai.k||'')};
const aiOn=()=>!!((ai.u&&ai.k)||gk);
const GMODELS=['gemini-3.5-flash-lite','gemini-3.8-flash'];
// Chaque demande a une fin : 20 s, ou 90 s quand une IA travaille derrière
const LENT=/^\/(ai|link|gen|test|img|import)\b/;
async function relay(path,body){let r;const base=ai.u;try{r=await fetch(base+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-app-token':ai.k},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(LENT.test(path)?9e4:2e4)})}catch(e){if(e.name==='TimeoutError')throw new Error('Le relais ne répond pas, réessaie.');if(e instanceof TypeError&&navigator.onLine!==false){let h=base;try{h=new URL(base).host}catch(_){}throw new Error('Relais introuvable à l\'adresse « '+h+' ». Vérifie l\'adresse dans Réglages > Activation (elle finit souvent par .workers.dev).')}throw netErr(e)}
 const j=await r.json().catch(()=>({error:'Réponse illisible du relais ('+r.status+').'}));if(r.status===401)throw new Error('Relais trouvé, mais code refusé : le secret APP_TOKEN manque sur Cloudflare ou ne correspond pas au code saisi.');
 // Un import raté répond normalement, avec sa cause : c'est une réponse, pas une panne à réessayer
 if(!r.ok||j.error&&!j.status)throw new Error(j.error||('Relais : erreur '+r.status));return j}
async function gemDirect(parts,json){const errs=[];const ms=gmodel?[gmodel,...GMODELS.filter(m=>m!==gmodel)]:GMODELS;
 for(const m of ms){let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':gk},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:json?{responseMimeType:'application/json',temperature:.6}:{temperature:.7}})})}catch(e){throw netErr(e)}
  const j=await r.json().catch(()=>({}));if(r.ok&&!j.error){gmodel=m;LS.set('gmodel',m);return j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||''}
  const msg=j.error?.message||('erreur '+r.status);errs.push(m+' : '+(/quota|limit: 0|exceeded/i.test(msg)?'quota épuisé':msg.slice(0,90)));if(r.status===400||r.status===401||r.status===403)break}
 throw new Error(errs.join(' · '))}
async function gAsk(parts,json=true){if(!aiOn())throw new Error('Branche d\'abord le relais dans Réglages > Activation.');if(!ONLINE_OK)throw new Error(OFFMSG);
 const errs=[];const parse=t=>json?JSON.parse(String(t).trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'')):t;
 if(ai.u&&ai.k){try{const o=await relay('/ai',{parts,json});aiLast=o.provider+' · '+o.model;LS.set('aiLast',aiLast);return parse(o.text)}catch(e){errs.push(['Relais',e.message])}}
 if(gk&&!/^sk-/.test(gk)){try{const t=await gemDirect(parts,json);aiLast='gemini · '+gmodel;LS.set('aiLast',aiLast);return parse(t)}catch(e){errs.push(['Gemini',e.message])}}
 throw new Error(errs.length>1?errs.map(x=>x.join(' : ')).join(' · '):errs[0]?.[1]||'Aucune IA disponible.')}
// photos libres : relais (Pexels, Openverse, Wikimedia) sinon Wikimedia directement
async function findPhotos(q){if(ai.u&&ai.k){try{const j=await relay('/img?q='+encodeURIComponent(q));if(j.images?.length)return j.images}catch(e){}}
 let r;try{r=await fetch('https://commons.wikimedia.org/w/api.php?origin=*&action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&gsrsearch='+encodeURIComponent(q+' food'))}catch(e){throw netErr(e)}
 const j=await r.json();return Object.values(j.query?.pages||{}).filter(p=>/jpeg|png|webp/.test(p.imageinfo?.[0]?.mime)).map(p=>({thumb:p.imageinfo[0].thumburl,full:p.imageinfo[0].thumburl}))}
async function urlToPh(u){if(/^data:/.test(u))return compress(await (await fetch(u)).blob(),900);
 let b;try{b=await (await fetch(u)).blob()}catch(e){if(ai.u&&ai.k)b=await (await fetch(ai.u+'/raw?u='+encodeURIComponent(u),{headers:{'x-app-token':ai.k}})).blob();else throw e}
 return compress(b,900)}
const RSCHEMA=`Réponds en JSON strict : {"t":titre court en français,"d":description en 1 phrase,"l":1|2|3 (1=flemme rapide, 2=intermédiaire, 3=élaboré),"a":["air"|"four"|"poele"|"zero"],"cu":"asie"|"fr"|"it"|"orient"|"inde"|"mex"|"street"|"dessert","tm":temps total en minutes (estime-le s'il n'est pas indiqué),"bx":true si ça se garde en gamelle,"i":[[quantité POUR 2 PERSONNES (nombre),"unité parmi g,kg,cl,l,cs,cc,pc ou vide","ingrédient",1 si sel/poivre/huile/épice de placard sinon 0]],"s":["étape précise et courte"],"tip":"astuce","est":["noms des ingrédients dont tu as estimé la quantité"],"q":"3 à 5 mots en anglais pour chercher une photo du plat"}. Français. Étapes précises : température et temps au four ou à l'air fryer, feu et durée à la poêle.`;
// Aucun prénom ne part vers une IA ; les allergies, elles, partent toujours
function ctxTastes(cuisiner=true){return'Profils : '+pf.map((p,i)=>{const A=algDe(p);return`personne ${i+1} : ${A.length?'ALLERGIE, aucune trace de '+A.join(', ')+' ; ':''}${p.allergy?'régime : '+p.allergy+' ; ':''}${p.lf?'sans lactose ; ':''}ne mange pas ${p.excl.join(', ')||'rien'}${p.love?' ; adore '+p.love:''}`}).join(' | ')+(cuisiner?'. Cuisine : '+(equipIA()||'équipement courant'):'')}
const deNom=s=>String(s).replace(/\b(la )?personne ([12])\b/gi,(m,a,i)=>pn(i-1));
