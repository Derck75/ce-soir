// ---------- Partage entre téléphones : un foyer par relais (relais/foyer.js). On envoie ce qui a changé ici, on reçoit ce qui a changé ailleurs ----------
// Rangé sur le téléphone :
//  fy  = {ep, n, at} : le foyer rejoint, le dernier changement reçu, l'heure du dernier échange
//  fyq = chemins changés ici et pas encore envoyés, notés aussi pendant un arrêt ; leur valeur est lue au moment de l'envoi
//  fyp = envoi en cours ; sans réponse il repart tel quel, et le relais ne l'applique jamais deux fois
//  fyOff = partage en pause sur ce téléphone
const _lsSet=LS.set.bind(LS),oublier=(...L)=>L.forEach(k=>localStorage.removeItem('dinerApp.'+k));
const partageOn=()=>ONLINE_OK&&!!(ai.u&&ai.k)&&!LS.get('fyOff',0)&&!LS.get('lock',0);
// Chaque enregistrement note ce qui change. La note est écrite avant la donnée : un arrêt brutal ne fait jamais oublier un envoi.
LS.set=(k,v)=>{if(!PARTAGE.includes(k)||!partageOn()&&!LS.get('fyOff',0))return _lsSet(k,v);
 const q=LS.get('fyq',[]),neufs=differences(aplat(k,LS.get(k,null)),aplat(k,v)).filter(c=>!q.includes(c));
 if(neufs.length&&!_lsSet('fyq',q.concat(neufs)))return false;
 if(!_lsSet(k,v)){if(neufs.length)_lsSet('fyq',q);return false}
 bientot();return true};

const DEV=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
let numLot=0,enCours=null,essais=0,plusTard=0,dernier=0,refuse='',fyMsg='',minuterie=0;
const bientot=()=>{clearTimeout(minuterie);minuterie=setTimeout(()=>partager(),600)};
const souci=(texte,st=0)=>Object.assign(new Error(texte),{st});
async function envoyer(chemin,corps,ms=8000,fin=0){const photo=corps instanceof Blob,b=photo?corps:JSON.stringify(corps);let r;
 try{r=await fetch(ai.u+chemin,{method:'POST',headers:{'x-app-token':ai.k,'content-type':photo?corps.type:'application/json'},body:b,signal:AbortSignal.timeout(ms),keepalive:!!fin&&b.length<6e4})}
 catch(e){throw souci(e.name==='TimeoutError'?'Le relais ne répond pas':navigator.onLine===false?'Pas de connexion Internet':'Relais injoignable')}
 const j=await r.json().catch(()=>({}));
 if(r.status===401)throw souci('Code refusé par le relais',401);
 if(r.status===404||r.status===501||r.ok&&!photo&&!j.ep&&!j.ok)throw souci('Le relais doit être mis à jour',404);
 if(!r.ok)throw souci(j.error||'Le relais répond mal ('+r.status+')',r.status);return j}

// Un seul échange à la fois, même si l'app est ouverte dans deux onglets
function partager({force=0,fin=0}={}){if(enCours||!partageOn()||!force&&(Date.now()<plusTard||refuse===ai.u+ai.k))return enCours;
 const va=()=>tour(fin).then(()=>{essais=plusTard=0;refuse=fyMsg='';dernier=Date.now()},e=>{fyMsg=e.message;essais++;if(e.st===401)refuse=ai.u+ai.k;
  plusTard=Date.now()+(e.st===429?6e5:e.st===404?3e5:Math.min(3e5,1e4*2**essais));if(!('st' in e))console.error(e)});
 return enCours=Promise.resolve(navigator.locks?navigator.locks.request('ce-soir-partage',{ifAvailable:true},l=>l&&va()):va()).finally(()=>{enCours=null;etatMaj()})}
async function tour(fin){if(navigator.onLine===false)throw souci('Pas de connexion Internet');
 if(!LS.get('fy',null)){if(fin)return;if(!await rejoindre())return}
 for(let k=0;k<50;k++){if(!fin)await deposerPhotos();if(!partageOn())return;// arrêté entre-temps
  const f=LS.get('fy',null),r=await envoyer('/api/foyer',{ep:f.ep,n:f.n,...prendreLot()},8000,fin);
  if(r.ferme)return fermeAilleurs();
  if(r.autre){if(!await rejoindre())return;continue}// foyer recréé, ou autre relais
  recevoir(r.set);_lsSet('fy',{ep:r.ep,n:r.n,at:Date.now()});oublier('fyp');
  if(fin||!LS.get('fyq',[]).length)return}}
// Le prochain envoi : au plus 300 changements et 900 Ko, avec leur valeur du moment (null = effacé)
function prendreLot(){const deja=LS.get('fyp',null);if(deja)return deja;const q=LS.get('fyq',[]);if(!q.length)return null;
 const vu={},ops=[];let poids=0;for(const c of q){const p=JSON.parse(c),k=cleDe(p),x=(vu[k]=vu[k]||aplat(k,k==='mine'?mine:LS.get(k,null))).get(c)??'null';
  if(ops.length&&(ops.length===300||poids+x.length>9e5))break;poids+=x.length;ops.push([p,JSON.parse(x)])}
 const l={dev:DEV,lot:++numLot,ops};if(!_lsSet('fyp',l))throw souci(FULLMSG);_lsSet('fyq',q.slice(ops.length));return l}
// Changements venus d'ailleurs. Ce qu'on vient de toucher ici et pas encore envoyé garde notre valeur : elle part juste après.
function recevoir(set){const q=new Set(LS.get('fyq',[])),neuf={},M={};
 for(const [p,v] of set||[]){const c=JSON.stringify(p),k=cleDe(p);if(q.has(c)||!PARTAGE.includes(k))continue;
  if(k==='mine')neuf.mine=poseRecette(neuf.mine||mine,p[1],v);
  else{const m=M[k]=M[k]||aplat(k,LS.get(k,null));v==null?m.delete(c):m.set(c,JSON.stringify(v))}}
 for(const k in M){const v=rebati(k,M[k]);if(v!=null)neuf[k]=v}
 if(!Object.keys(neuf).length)return;
 if(!ecrireTout(neuf,_lsSet))throw souci(FULLMSG);
 for(const k in neuf)RELIRE[k]?.(neuf[k]);redessiner()}
// Une photo restée sur ce téléphone (pas encore déposée) n'est pas perdue quand la recette revient sans elle
function poseRecette(L,id,v){if(v==null)return L.filter(m=>m.id!==id);const m=isObj(v)&&cleanR({...v,id});if(!m)return L;
 const i=L.findIndex(x=>x.id===id);if(i<0)return L.concat(m);if(!m.ph&&/^data:/.test(L[i].ph||''))m.ph=L[i].ph;return L.with?L.with(i,m):L.map((x,j)=>j===i?m:x)}

// Premier contact, ou foyer recréé. Foyer vide : ce téléphone y met ses données. Sinon le foyer fait foi et ce téléphone y ajoute ce qu'il est seul à avoir
// (recettes, favoris, avis, repas mangés, produits, plats et articles des Courses, semaine, allergies) et tout ce qui a changé ici sans avoir été envoyé.
// S'il vient de l'ancien partage, il y ajoute tout ce qu'il a changé depuis.
const AJOUTE=/^\["(?:r|favs|vt|hist|homeX|xtra|cart|week)"|^\["pf3","[01]","alg\|/;
let rouvrir=0;// « Activer le partage » après un effacement : ce téléphone remplit de nouveau le foyer
async function rejoindre(){const demander=()=>envoyer('/api/foyer',{ep:'',n:0,ref:1},3e4),paires=M=>[...M].map(([c,x])=>[JSON.parse(c),JSON.parse(x)]),plat=L=>new Map(L.map(([p,v])=>[JSON.stringify(p),JSON.stringify(range(v))]));
 let r=await demander();if(r.ferme&&!rouvrir){fermeAilleurs();return false}
 const avant=typeof ancienPartage==='function'?await ancienPartage(!r.n):null;await deposerPhotos(_lsSet);// déposer une photo n'est pas modifier la recette : ailleurs elle a pu être supprimée
 const notes=enAttente();if(!r.n){oublier('fyp');_lsSet('fyq',[]);// ce qui change pendant l'envoi est noté et part juste après
  const s=await envoyer('/api/foyer',{semis:1,ouvrir:rouvrir,ops:paires(toutAplat()),...(avant?{depart:paires(avant)}:{})},6e4);
  if(s.seme){if(!_lsSet('fy',{ep:s.ep,n:s.n,at:Date.now()}))throw souci(FULLMSG);rouvrir=0;ancienFini();return true}
  r=await demander()}
 const F=plat(r.set),ici=toutAplat(),seuls=avant&&r.ref?differences(ancienneSemaine(plat(r.ref)),ici).filter(c=>!dOrigine(c,ici.get(c),F)):[...ici.keys()].filter(c=>!F.has(c)&&AJOUTE.test(c)),miens=[...new Set([...seuls,...notes,...enAttente()])];
 miens.forEach(c=>ici.has(c)?F.set(c,ici.get(c)):F.delete(c));
 // Même recette des deux côtés, photo seulement ici : elle rejoint la recette du foyer
 F.forEach((x,c)=>{const ph=c.startsWith('["r"')&&ici.has(c)&&JSON.parse(ici.get(c)).ph,o=ph&&JSON.parse(x);if(o&&!o.ph){F.set(c,JSON.stringify(range({...o,ph})));miens.push(c)}});
 const par={},neuf={};PARTAGE.forEach(k=>par[k]=new Map());F.forEach((x,c)=>par[cleDe(JSON.parse(c))]?.set(c,x));
 for(const k of PARTAGE){if(k==='mine')neuf.mine=[...par.mine].reduce((L,[c,x])=>poseRecette(L,JSON.parse(c)[1],JSON.parse(x)),mine.filter(m=>par.mine.has(JSON.stringify(['r',m.id]))));
  else if(par[k].size||!['pf3','defPortions'].includes(k)){const v=rebati(k,par[k]);if(v!=null)neuf[k]=v}}
 if(!ecrireTout({...neuf,fyq:miens,fyp:null,fy:{ep:r.ep,n:r.n,at:Date.now()}},_lsSet))throw souci(FULLMSG);
 for(const k in neuf)RELIRE[k]?.(neuf[k]);ancienFini();redessiner();return true}
function ancienFini(){if(typeof ancienPartage==='function')oublier('sync','syncT','syncR','syncRH','syncSent','syncD','syPub')}

// Les photos des recettes perso quittent le stockage du téléphone (5 Mo en tout) pour le relais ; une copie reste ici, hors connexion
const sansDepot=new Set();
async function deposerPhotos(ranger=LS.set){for(const {id,ph} of mine.filter(m=>/^data:/.test(m.ph||'')&&!sansDepot.has(m.id))){
  let p;try{p=await photoAuRelais(ph)}catch(e){if(![413,415,507].includes(e.st))throw e;sansDepot.add(id);continue}
  const m=mine.find(x=>x.id===id);if(m?.ph===ph){m.ph=p;if(!ranger('mine',mine)){m.ph=ph;throw souci(FULLMSG)}}}}
async function photoAuRelais(ph){const b=await (await fetch(ph)).blob(),{id}=await envoyer('/api/photo',b,3e4);
 try{await (await caches.open('ce-soir-img')).put(`${ai.u}/photo/${id}`,new Response(b,{headers:{'content-type':b.type}}))}catch(e){}return'f:'+id}
// L'inverse, avant d'effacer le relais ou pour une sauvegarde : la photo revient dans la recette. Rend '' si le relais ne l'a plus, null s'il ne répond pas.
const enDonnees=b=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)});
async function photoIci(ph){if(!/^(f:|ph\/)/.test(ph))return ph;const u=phSrc(ph);
 try{const r=(await globalThis.caches?.match(u))||await fetch(u,{signal:AbortSignal.timeout(15000)});return r.ok?await enDonnees(await r.blob()):r.status===404?'':null}catch(e){return null}}
// Rend ce qui empêche, ou '' quand toutes les photos sont ici. Foyer déjà effacé ailleurs (force) : celles qui ne reviennent pas laissent la place au dessin.
async function reprendrePhotos(force){const M=new Map();await Promise.all([...new Set(mine.map(m=>m.ph).filter(Boolean))].map(async ph=>M.set(ph,await photoIci(ph))));
 if(!force&&[...M.values()].includes(null))return'Une photo n\'a pas pu revenir ici : réessaie avec du réseau.';
 const v=mine.map(m=>M.has(m.ph)?cleanR({...m,ph:M.get(m.ph)??''}):m);
 if(!_lsSet('mine',v))return'Pas assez de place pour reprendre les photos ici : exporte d\'abord une sauvegarde.';poserMiennes(v);return''}

// Tout ce qui a changé ici et que le relais n'a pas confirmé, envoi en cours compris
const enAttente=()=>[...new Set([...arr(LS.get('fyp',null)?.ops).map(([p])=>JSON.stringify(p)),...LS.get('fyq',[])])];
// Arrêter est une pause : rien n'est échangé, mais ce téléphone sait où il en était. À la reprise il reçoit ce qui manque, suppressions comprises, et envoie ce qu'il a changé.
function arreter(){clearTimeout(minuterie);_lsSet('fyOff',1);fyMsg=''}
// Quitter le foyer (effacé) : ce qui n'est pas parti reste noté pour un prochain foyer
function quitter(){arreter();_lsSet('fyq',enAttente());oublier('fy','fyp')}
async function fermeAilleurs(){quitter();fyMsg='Partage effacé depuis un autre téléphone. Tes données sont toujours ici.';await reprendrePhotos(1);photosParties();redessiner()}
// Les photos faites par l'IA vivaient au relais : une fois celui-ci effacé, chaque plat reprend la photo de l'app
function photosParties(){if(Object.keys(gph).length)_lsSet('gph',gph={})}

// L'écran ne bouge pas sous le doigt : si quelque chose est ouvert ou en train d'être touché, la suite s'affiche juste après
let doigt=0,redT=0;['touchstart','pointerdown'].forEach(t=>addEventListener(t,()=>{doigt=1},{passive:true,capture:true}));['touchend','touchcancel','pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{doigt=0},{passive:true,capture:true}));
function redessiner(){clearTimeout(redT);if(doigt||S.open||S.edit||S.vfOn||S.hold||document.querySelector('.pop.on,.sht.on,#menu,#phc,#fzp')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)){redT=setTimeout(redessiner,700);return}
 const y=$('app').scrollTop;render();$('app').scrollTop=y}

// Quand : à l'ouverture, au retour dans l'app ou du réseau, juste après un changement, en partant ; sinon toutes les 20 s (4 s dans Courses : à deux dans le magasin, la coche de l'autre se voit en moins de 5 s), app visible seulement
setInterval(()=>{if(!document.hidden&&Date.now()-dernier>(S.tab==='cart'?3e3:19e3))partager()},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(LS.get('fyq',[]).length)partager({fin:1})}else{plusTard=0;partager()}});
addEventListener('online',()=>{plusTard=0;partager()});addEventListener('offline',()=>etatMaj());
// Une autre fenêtre de l'app (Mac) a changé une donnée : celle-ci la relit, sinon elle l'effacerait au prochain enregistrement
addEventListener('storage',e=>{const k=(e.key||'').replace('dinerApp.','');if(!RELIRE[k]||!e.newValue)return;const v=LS.get(k,null);if(v==null)return;RELIRE[k](k==='mine'?arr(v).map(cleanR).filter(Boolean):v);redessiner()});
setTimeout(()=>partager(),500);
