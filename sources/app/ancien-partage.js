// ---------- Ancien partage (Firebase) : lu une dernière fois au premier contact avec le foyer, jamais réécrit ----------
// À retirer à la prochaine version, avec « /sync/cfg » dans relais/worker.js et l'appel dans partage.js : tous les téléphones seront passés au nouveau.
if(LS.get('syNoAuto',0)){_lsSet('fyOff',1);oublier('syNoAuto')}
// Les réglages d'origine étaient ceux d'une seule maison. Un téléphone d'avant qui ne les a jamais changés les garde ; l'air fryer à deux tiroirs aussi.
// Ils ne sont pas notés comme un changement : au premier contact ils ne remplacent jamais ce que le foyer a choisi.
const PF_ORIGINE=[{name:'Lui',love:'Ketchup, huile d\'olive et balsamique, magret, maïs-thon, pâtes, riz',excl:['poivron'],allergy:'Sans lactose (lait et crème sans lactose)',lf:true},{name:'Elle',love:'Cuisine asiatique, sauce Maggi, teriyaki, phở, riz coco, chocolat',excl:['grosse pièce rouge'],allergy:'',lf:false}];
if(!LS.get('ne',0)){if(!LS.get('pf3',null))_lsSet('pf3',pf=structuredClone(PF_ORIGINE));
 const q=LS.get('eq',{});if(q.cosori===undefined)_lsSet('eq',{...q,cosori:1})}
const ORIGINE=new Map([...aplat('pf3',PF_ORIGINE),...aplat('eq',{cosori:1})]);
function dOrigine(c,x,F){const k=JSON.parse(c)[0];return ORIGINE.has(c)&&ORIGINE.get(c)===x&&[...F.keys()].some(y=>JSON.parse(y)[0]===k)}
// Photos refaites par l'IA puis rangées dans l'app le 24 décembre : celle de l'app, trois fois plus légère et lisible hors connexion, remplace celle du relais. Les neuf écartées ce jour-là (infidèles au plat) laissent aussi la place. Une photo refaite depuis reste.
const RANGEES=new Set('quiche-sans-pate moules-marinieres tartare-boeuf chevre-chaud-flemme couscous foie-gras-poele tajine-poulet shawarma-poulet pastilla-poulet bao-poulet bar-four bar-parmesan-frites bar-sauce-vierge blanquette bo-bun boeuf-sauce-soja boeuf-stroganoff bourguignon bowl-crevettes-riz bowl-riz-steak brunch-soir burrito-bowl cabillaud-beurre-blanc cabillaud-chorizo cabillaud-miso carbonade ceviche-bar chirashi chorba coq-au-vin croque-serrano croquettes-saumon curry-saumon-coco entrecote-poivre fajitas-poulet fish-tacos fondant-choco-air gambas-coco-mangue gigot gnocchis-tomates gratin-bar-flemme jacket-potato-thon kebab-maison kefta-air-flemme kefta-semoule koulibiac-saumon linguine-gambas magret-miel moules-coco nouilles-instant-pimpees nouilles-saumon-flemme oeufs-cocotte-air ojja-merguez panier-cabillaud-legumes panier-poulet-frites panier-saumon-patate panier-steak-rissolees patate-douce-chili pates-ketchup-serrano pates-popeye-serrano pita-pizza pizza-tortilla poke-chaud-saumon poke-saumon poulet-champignons poulet-citron-miel poulet-curry-coco-flemme poulet-miel-moutarde poulet-roti poulet-tandoori-air poulet-teriyaki-air poulet-tikka ramen-poulet repas-flemme risotto-cepes riz-cantonais-crevettes rosti-oeuf-saumon saint-jacques-panais salade-riz-thon-mais salmon-bites saltimbocca-poulet saumon-croute-pesto saumon-papillote saumon-sesame saumon-teriyaki-coco smash-burger smash-tacos soupe-miso-saumon steak-bulgogi tataki-saumon tenders-frites tiramisu-fruits-rouges wrap-croustillant'.split(' '));
function sansRangees(o){return Object.fromEntries(Object.entries(o).filter(([id,v])=>!(RANGEES.has(id)&&parseInt(String(v).split('.')[1],36)<Date.UTC(2026,11,24,20,10))))}
{const g=sansRangees(gph);if(Object.keys(g).length<Object.keys(gph).length)_lsSet('gph',gph=g)}
// Plus ancien encore : des articles « à la maison » rangés dans une liste cachée (hav) reviennent dans le stock visible
{const K=Object.keys(LS.get('hav',null)||{});if(K.length){K.forEach(k=>{const b=k.replace(/^m:/,'').split('|')[0];let raw='';R.some(r=>r.i.some(x=>canonIng(x[2])===b&&(raw=x[2])));if(raw&&!haveOf(raw))toStock({raw})});LS.set('home',home);LS.set('need',need);LS.set('hav',{})}}
// Rend l'état laissé dans l'ancien partage (mis à plat), après l'avoir fondu dans ce téléphone. Rien si la maison n'en avait pas.
async function ancienPartage(vide){let c=LS.get('sync',null);
 if(!c&&vide){const o=await relay('/sync/cfg');try{c=JSON.parse(atob(o.code||''))}catch(e){}}
 if(!c?.k||!c.p||!c.f)return null;
 // Refus définitif (projet supprimé, clé changée) : on s'en passe. Panne ou quota : on réessaiera plus tard.
 const lire=async(u,o)=>{let r;try{r=await fetch(u,{...o,signal:AbortSignal.timeout(20000)})}catch(e){throw souci('L\'ancien partage ne répond pas')}
  if(r.status===404)return{};if(r.status===429||r.status>=500)throw souci('L\'ancien partage ne répond pas');const j=await r.json().catch(()=>({}));return r.ok&&!j.error?j:null};
 const jeton=c.rt&&await lire(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(c.k)}`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(c.rt)});
 const id=jeton?.id_token||(await lire(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(c.k)}`,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'}))?.idToken;
 if(!id)return null;
 const docs=async d=>{const L=[];let t='';do{const j=await lire(`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(c.p)}/databases/(default)/documents/foyers/${encodeURIComponent(c.f)}/${d}?pageSize=100${t?'&pageToken='+encodeURIComponent(t):''}`,{headers:{authorization:'Bearer '+id}});if(!j)return null;L.push(...j.documents||[]);t=j.nextPageToken||''}while(t);return L.map(x=>({id:x.name.split('/').pop(),t:+x.fields?.t?.integerValue||0,v:x.fields?.v?.stringValue||'',del:!!x.fields?.del?.booleanValue}))};
 const K=await docs('k'),Rr=await docs('r');if(!K||!Rr)return null;
 const lu=x=>{try{return JSON.parse(x.v||'null')}catch(e){return null}},F={},neuf={},vus=LS.get('syncSent',{}),aEnvoyer=LS.get('syncD',{}),notes=LS.get('fyq',[]);
 // Ce qui a changé ici depuis la mise à jour, avant ce premier contact, est remis par-dessus ce qui est reçu
 const remis=(k,v)=>{const L=notes.filter(c=>cleDe(JSON.parse(c))===k);if(!L.length)return v;const M=aplat(k,v),ici=aplat(k,LS.get(k,null));L.forEach(c=>ici.has(c)?M.set(c,ici.get(c)):M.delete(c));return rebati(k,M)};
 for(const d of K){if(!PARTAGE.includes(d.id)||!BK[d.id])continue;const v=lu(d);if(v==null)continue;let x=BK[d.id][0](v);if(x==null)continue;if(d.id==='gph')x=sansRangees(x);F[d.id]=x;
  if(d.t>(vus[d.id]||0)){const y=BK[d.id][0](ancienReste(d.id,v,aEnvoyer[d.id]));if(y!=null)neuf[d.id]=remis(d.id,d.id==='gph'?sansRangees(y):y)}}
 const vuR=LS.get('syncR',{}),empr=LS.get('syncRH',{}),hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h+':'+s.length},brut=new Map(arr(LS.get('mine',[])).map(m=>[m?.id,JSON.stringify(m)]));
 let L=mine;F.mine=[];
 for(const d of Rr){const m=d.del?null:cleanR(lu(d));if(!d.del&&!m)continue;if(m)F.mine.push(m);
  // Déjà reçue, ou modifiée ou retirée ici depuis : la nôtre reste
  if(d.t<=(vuR[d.id]||0)||notes.includes(JSON.stringify(['r',d.id]))||brut.has(d.id)&&empr[d.id]&&empr[d.id]!==hash(brut.get(d.id)))continue;
  L=poseRecette(L,d.id,m)}
 if(L!==mine)neuf.mine=L;
 if(!ecrireTout(neuf,_lsSet))throw souci(FULLMSG);for(const k in neuf)RELIRE[k]?.(neuf[k]);
 // Les photos portent le nom qu'elles auront au relais : la même photo n'est donc pas prise pour un changement
 for(const m of F.mine)if(/^data:/.test(m.ph||''))m.ph='f:'+[...new Uint8Array(await crypto.subtle.digest('SHA-256',await (await fetch(m.ph)).arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
 return toutAplat(k=>F[k])}
// Ce que ce téléphone avait changé sans avoir pu l'envoyer (ancien format : {'+x':v}, {'-x':1}, {x:{s,v}}, {'=':{v}}), remis par-dessus ce qui est reçu
function ancienReste(k,v,D){if(!D||!Object.keys(D).length)return v;if(k==='pf3')return LS.get('pf3',v);if(D['='])return D['='].v;const idDe=x=>x&&typeof x==='object'?(x.id?x.id+'|'+(x.d||''):JSON.stringify(x)):String(x);
 if(Array.isArray(v)){let o=v.slice();for(const [op,x] of Object.entries(D)){o=o.filter(y=>idDe(y)!==op.slice(1));if(op[0]==='+')o.unshift(x)}return o}
 const o={...v};for(const [i,x] of Object.entries(D))if(x.s)o[i]=x.v;else delete o[i];return o}
// Le planning de départ a pu être daté une autre semaine : on le compare jour de la semaine par jour de la semaine
function ancienneSemaine(M){const w={};for(const c of [...M.keys()]){const p=JSON.parse(c);if(p[0]==='week'){w[numJour(jourDe(p[1]))]=JSON.parse(M.get(c));M.delete(c)}}return aplat('week',semaineIso(w),M)}
