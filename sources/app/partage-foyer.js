// ---------- synchro entre téléphones (Firebase gratuit, REST, sans SDK) ----------
const SK=['vt','skip','gph','eq','hist','favs','pf3','cart','chk','xtra','need','hav','defPortions','week','home','homeX','hidden'];
let sy=LS.get('sync',null),syncT=LS.get('syncT',{}),syncRH=LS.get('syncRH',{}),syncR=LS.get('syncR',{}),syTok=null,syBusy=false,syTimer=null,syMsg='';
const _lsSet=LS.set.bind(LS);
let dirty=LS.get('syncD',{});
// Le contrôle au démarrage peut remettre une recette en forme : ce n'est pas une modification de l'utilisateur, ni une suppression
arr(LS.get('mine',[])).forEach(o=>{const id=o?.id;if(!syncRH[id])return;const m=mine.find(x=>x.id===id);if(!m)delete syncRH[id];else if(syncRH[id]===syHash(JSON.stringify(o)))syncRH[id]=syHash(JSON.stringify(m))});
// Mêmes contrôles que pour une sauvegarde : l'autre téléphone ou le foyer partagé peut envoyer n'importe quoi
const syOk=(k,v)=>k==='hav'?BK.home[0](v):BK[k][0](v);
const idOf=x=>x&&typeof x==='object'?(x.id?x.id+'|'+(x.d||''):JSON.stringify(x)):String(x);
function recDiff(k,o,v){if(k==='pf3'){dirty[k]={'=':{v}};return}const D=dirty[k]=dirty[k]||{};
 if(Array.isArray(v)||Array.isArray(o)){const A=new Map((o||[]).map(x=>[idOf(x),x])),B=new Map((v||[]).map(x=>[idOf(x),x]));B.forEach((x,i)=>{if(!A.has(i)||JSON.stringify(A.get(i))!==JSON.stringify(x)){D['+'+i]=x;delete D['-'+i]}});A.forEach((x,i)=>{if(!B.has(i)){D['-'+i]=1;delete D['+'+i]}})}
 else if(v&&typeof v==='object'){const ks=new Set([...Object.keys(o||{}),...Object.keys(v)]);ks.forEach(i=>{const a=JSON.stringify((o||{})[i]),b=JSON.stringify(v[i]);if(a!==b)D[i]=i in v?{s:1,v:v[i]}:{s:0}})}
 else{dirty[k]={'=':{v}}}}
function applyD(k,r){const D=dirty[k];if(!D)return r;if(k==='pf3')return LS.get('pf3',r);
 if(Array.isArray(r)){let out=r.slice();Object.entries(D).forEach(([op,x])=>{const i=op.slice(1);out=out.filter(y=>idOf(y)!==i);if(op[0]==='+')out.unshift(x)});return out}
 if(D['=']) return D['='].v;
 const out=Object.assign({},r||{});Object.entries(D).forEach(([i,x])=>{if(x.s)out[i]=x.v;else delete out[i]});return out}
LS.set=(k,v)=>{const old=sy&&SK.includes(k)?LS.get(k,null):null;if(!_lsSet(k,v))return false;if(!sy)return true;if(SK.includes(k)){try{recDiff(k,old,v);_lsSet('syncD',dirty)}catch(e){}}if(SK.includes(k)){syncT[k]=Date.now();_lsSet('syncT',syncT);syPushSoon()}else if(k==='mine')syPushSoon();return true};
const syBase=()=>`https://firestore.googleapis.com/v1/projects/${sy.p}/databases/(default)/documents/foyers/${sy.f}`;
const sf=async(u,o)=>{try{return await fetch(u,o)}catch(e){throw netErr(e)}};
async function syAuth(){if(syTok&&syTok.exp>Date.now()+60000)return syTok.id;
 let j;if(sy.rt){const r=await sf(`https://securetoken.googleapis.com/v1/token?key=${sy.k}`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(sy.rt)});j=await r.json();if(!j.error){syTok={id:j.id_token,exp:Date.now()+(+j.expires_in)*1000};sy.rt=j.refresh_token;_lsSet('sync',sy);return syTok.id}}
 const r=await sf(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${sy.k}`,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});j=await r.json();if(j.error)throw new Error(/ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test(j.error.message)?'Active la connexion Anonyme dans Firebase Authentication':j.error.message);
 syTok={id:j.idToken,exp:Date.now()+(+j.expiresIn)*1000};sy.rt=j.refreshToken;_lsSet('sync',sy);return syTok.id}
async function syReq(path,opt={}){const tk=await syAuth();let r;try{r=await fetch(syBase()+path,{...opt,headers:{'content-type':'application/json',authorization:'Bearer '+tk}})}catch(e){throw netErr(e)}const j=await r.json().catch(()=>({}));if(!r.ok&&r.status!==404)throw new Error(j.error?.message||('Erreur '+r.status));return r.status===404?null:j}
const syDoc=(v,t,del)=>JSON.stringify({fields:{v:{stringValue:v},t:{integerValue:String(t)},del:{booleanValue:!!del}}});
function syHash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h+':'+s.length}
function syPushSoon(){clearTimeout(syTimer);syTimer=setTimeout(()=>syRun(true),1500)}
async function syPush(){const remote=LS.get('syncSent',{});
 for(const k of SK){const t=syncT[k]||0;if(t&&t!==remote[k]&&LS.get(k,null)!==null){await syReq('/k/'+k,{method:'PATCH',body:syDoc(JSON.stringify(LS.get(k,null)),t)});remote[k]=t;delete dirty[k];_lsSet('syncD',dirty)}else if(remote[k]===t&&dirty[k]){delete dirty[k];_lsSet('syncD',dirty)}}
 const ids=new Set();for(const m of mine){ids.add(m.id);const h=syHash(JSON.stringify(m));if(syncRH[m.id]!==h){syncR[m.id]=Date.now();await syReq('/r/'+m.id,{method:'PATCH',body:syDoc(JSON.stringify(m),syncR[m.id])});syncRH[m.id]=h}}
 for(const id of Object.keys(syncRH))if(!ids.has(id)){syncR[id]=Date.now();await syReq('/r/'+id,{method:'PATCH',body:syDoc('',syncR[id],true)});delete syncRH[id]}
 _lsSet('syncSent',remote);_lsSet('syncR',syncR);_lsSet('syncRH',syncRH)}
async function syPull(){let ch=false;const remote=LS.get('syncSent',{});
 const K=await syReq('/k?pageSize=100');for(const d of K?.documents||[]){const k=d.name.split('/').pop(),t=+d.fields.t.integerValue;let val=null;try{val=JSON.parse(d.fields.v.stringValue||'null')}catch(e){}if(SK.includes(k)&&val!==null)val=syOk(k,val);if(SK.includes(k)&&t>(remote[k]||0)&&val!==null){const dv=dirty[k]&&Object.keys(dirty[k]).length;if(!_lsSet(k,dv?applyD(k,val):val))continue;/* plein : on réessaiera */syncT[k]=dv?Date.now():t;remote[k]=t;ch=true}}
 let tok='';do{const Rr=await syReq('/r?pageSize=100'+(tok?'&pageToken='+tok:''));tok=Rr?.nextPageToken||'';
  for(const d of Rr?.documents||[]){const id=d.name.split('/').pop(),t=+d.fields.t.integerValue;if(t<=(syncR[id]||0))continue;syncR[id]=t;ch=true;
   const lo=mine.find(m=>m.id===id);if(lo&&syncRH[id]&&syncRH[id]!==syHash(JSON.stringify(lo)))continue;// modifiée ici et pas encore envoyée : on garde la nôtre, elle part juste après
   if(d.fields.del?.booleanValue){mine=mine.filter(m=>m.id!==id);delete syncRH[id];const i=R.findIndex(x=>x.id===id);if(i>=0)R.splice(i,1)}
   else{const m=cleanR(JSON.parse(d.fields.v.stringValue));if(!m)continue;mine=mine.filter(x=>x.id!==id).concat(m);syncRH[id]=syHash(JSON.stringify(m));const i=R.findIndex(x=>x.id===id);if(i>=0)R[i]=m;else R.push(m)}}}while(tok);
 // Plein : on oublie ce qu'on vient de recevoir au lieu de croire ensuite que l'utilisateur l'a supprimé
 if(ch&&!_lsSet('mine',mine)){mine=arr(LS.get('mine',[])).map(cleanR).filter(Boolean);syncR=LS.get('syncR',{});syncRH=LS.get('syncRH',{});syncT=LS.get('syncT',{});throw new Error(FULLMSG)}
 if(ch){_lsSet('syncT',syncT);_lsSet('syncR',syncR);_lsSet('syncRH',syncRH);_lsSet('syncSent',remote);
  favs=LS.get('favs',[]);gph=LS.get('gph',{});vt=LS.get('vt',{});pf=LS.get('pf3',pf);cart=LS.get('cart',[]);chk=LS.get('chk',{});xtra=LS.get('xtra',[]);need=LS.get('need',{});hav=LS.get('hav',{});defP=LS.get('defPortions',2);week=LS.get('week',{});home=LS.get('home',{});homeX=LS.get('homeX',[]);hidden=LS.get('hidden',[]);hist=LS.get('hist',[]);havMig()}
 return ch}
async function syRun(push){if(!sy||syBusy||LS.get('lock',0))return;if(!navigator.onLine){syMsg='Pas de connexion Internet';return}syBusy=true;
 try{const ch=await syPull();if(push!==false)await syPush();sy.last=Date.now();_lsSet('sync',sy);syMsg='';if(ch&&!S.open&&!S.edit&&!document.activeElement?.matches('input,textarea'))render()}
 catch(e){syMsg=e.message}finally{syBusy=false}}
setInterval(()=>{if(sy&&document.visibilityState==='visible')syRun()},20000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syRun()});
const syCode=()=>btoa(JSON.stringify({k:sy.k,p:sy.p,f:sy.f}));
function vSync(){return`<div class="box who"><h3>Synchroniser les deux téléphones</h3>${sy?`<p class="sm">Actif. Tous les téléphones activés avec le même code partagent automatiquement le stock, les courses, la semaine, les recettes et les avis (toutes les 20 s quand l'app est ouverte).${sy.last?' Dernière synchro : '+new Date(sy.last).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'.':''}${syMsg?' <b style="color:var(--cor)">'+esc(syMsg)+'</b>':''}</p>
 <label>Code à coller sur l'autre téléphone</label><input readonly value="${esc(syCode())}"><div class="rw"><button class="btn" id="syCp">Copier le code</button><button class="btn s" id="syNow">Synchroniser</button><button class="btn s" id="syOff">Arrêter sur ce téléphone</button><span id="syM" class="sm" aria-live="polite" style="align-self:center"></span></div>`
 :`<p class="sm">Premier téléphone : colle la clé API et l'identifiant du projet Firebase, puis « Créer ». Deuxième téléphone : colle seulement le code affiché sur le premier.</p>
 <label for="syK">Clé API Firebase (apiKey)</label><input id="syK" autocomplete="off" placeholder="AIza…"><label for="syP">Identifiant du projet (projectId)</label><input id="syP" autocomplete="off" placeholder="ce-soir-1234">
 <div class="rw"><button class="btn" id="syNew">Créer</button></div><label for="syC">Ou code du premier téléphone</label><input id="syC" autocomplete="off"><div class="rw"><button class="btn s" id="syJoin">Rejoindre</button><span id="syM" class="sm" aria-live="polite" style="align-self:center"></span></div>`}</div>`}
async function syStart(cfg,fresh){if(!ONLINE_OK){const m=$('syM');if(m)m.textContent=OFFMSG;return}sy=cfg;syTok=null;_lsSet('sync',sy);const m=$('syM');if(m)m.textContent='Connexion…';
 try{if(fresh){const now=Date.now();SK.forEach(k=>syncT[k]=syncT[k]||now);_lsSet('syncT',syncT);syncRH={};}else{syncT={};syncR={};syncRH={};_lsSet('syncT',{});_lsSet('syncSent',{})}
  await syAuth();await syRun(true);render()}catch(e){sy=null;_lsSet('sync',null);if(m)m.textContent='Erreur : '+e.message}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='syNew'){const k=$('syK').value.trim(),p=$('syP').value.trim();if(!k||!p)return;const a=new Uint8Array(15);crypto.getRandomValues(a);const f=[...a].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,24);syStart({k,p,f},true).then(()=>{if(sy&&relOn())relay('/sync/cfg',{code:syCode(),force:1}).then(()=>LS.set('syPub',syCode())).catch(()=>{})})}
 if(t.id==='syOff')LS.set('syNoAuto',1);
 if(t.id==='syJoin'){try{const c=JSON.parse(atob($('syC').value.trim()));if(c.k&&c.p&&c.f)syStart(c,false)}catch(err){$('syM').textContent='Code invalide'}}
 if(t.id==='syCp'){navigator.clipboard?.writeText(syCode()).then(()=>$('syM').textContent='Copié')}
 if(t.id==='syNow'){$('syM').textContent='…';(async()=>{while(syBusy)await new Promise(k=>setTimeout(k,200));await syRun(true)})().then(()=>{if($('syM'))$('syM').textContent=syMsg||'À jour'})}
 if(t.id==='syOff'){syCoupe();render()}});
// Couper : plus aucun échange, même celui qui était en cours d'attente
function syCoupe(){clearTimeout(syTimer);sy=null;syTok=null;_lsSet('sync',null)}
if(sy)setTimeout(()=>syRun(),800);

// Synchro automatique : le relais garde le code du foyer ; un téléphone activé avec le même code le rejoint tout seul
async function syAuto(){try{if(typeof relOn!=='function'||!relOn()||!ONLINE_OK)return;
 if(sy){if(LS.get('syPub','')!==syCode()){await relay('/sync/cfg',{code:syCode()});LS.set('syPub',syCode())}return}
 if(LS.get('syNoAuto',0))return;const o=await relay('/sync/cfg');if(!o.code)return;const c=JSON.parse(atob(o.code));if(c.k&&c.p&&c.f){await syStart(c,false);toast('Synchro activée avec les autres téléphones')}}catch(e){}}
setTimeout(syAuto,2500);
