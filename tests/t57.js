// Relais : code obligatoire, partage par différences (rien de perdu, rien en double), photos, limites, IA de secours. RELAIS=… CODE=… pour viser un vrai relais local.
const bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
(async()=>{let r=null,B=process.env.RELAIS,code=process.env.CODE||'code-de-test-assez-long';if(!B){r=await require('./relais.js')({code});B=r.url}
const q=async(ch,o,h={'x-app-token':code})=>{const R=await fetch(B+ch,{method:o===undefined?'GET':'POST',headers:h,body:o===undefined?undefined:o instanceof Uint8Array?o:JSON.stringify(o)});return{s:R.status,h:R.headers,j:/json/.test(R.headers.get('content-type')||'')?await R.json():new Uint8Array(await R.arrayBuffer())}};
const F=o=>q('/api/foyer',o).then(x=>x.j),obj=s=>Object.fromEntries((s||[]).map(([k,v])=>[k.join('/'),v]));
// Accès
ok((await q('/api/')).j.ok&&(await q('/')).j.partage,'état du relais');ok((await q('/api/foyer',{},{})).s===401,'partage sans code');ok((await q('/api/status',undefined,{'x-app-token':'faux'})).s===401,'code faux accepté');
ok((await q('/status')).s===200&&(await q('/api/status')).s===200,'ancienne ou nouvelle adresse refusée');const nf=await q('/api/rien');ok(nf.s===404&&nf.j.code==='chemin'&&nf.j.error==='Chemin inconnu.','chemin inconnu');
// Premier téléphone : le foyer est vide, il y met ses données
let a=await F({});ok(a.autre&&a.n===0&&a.ep&&!a.set?.length,'premier contact : '+JSON.stringify(a));const ep=a.ep;
a=await F({ep,semis:1,ops:[[['favs','bo-bun'],1],[['week','2026-12-24'],'pad-thai'],[['r','p1'],{id:'p1',t:'Ma recette'}],[['eq','four'],0]],depart:[[['favs','bo-bun'],1]]});ok(a.seme&&a.n===1,'semis');
ok((await F({ep,semis:1,ops:[[['favs','autre'],1]]})).deja===1&&!(await F({ref:1})).set.some(x=>x[0][1]==='autre'),'deuxième semis accepté');
// Deuxième téléphone : il reçoit tout, et la photo de départ s'il la demande
let b=await F({ref:1});ok(b.autre&&b.set.length===4&&b.ref.length===1&&obj(b.set)['eq/four']===0,'arrivée : '+JSON.stringify(b));
// Chacun ne reçoit que ce que l'autre a changé, jamais son propre envoi
a=await F({ep,n:1,dev:'A',lot:1,ops:[[['cart','bo-bun'],{p:2}],[['favs','bo-bun'],null]]});ok(a.n===2&&!a.set.length,'écho de son propre envoi : '+JSON.stringify(a));
b=await F({ep,n:1,dev:'B',lot:1,ops:[[['favs','pad-thai'],1]]});ok(b.n===3&&JSON.stringify(obj(b.set))==='{"cart/bo-bun":{"p":2},"favs/bo-bun":null}'||JSON.stringify(obj(b.set))==='{"favs/bo-bun":null,"cart/bo-bun":{"p":2}}','différences : '+JSON.stringify(b));
a=await F({ep,n:2});ok(a.n===3&&a.set.length===1&&a.set[0][0][1]==='pad-thai','différences pour A : '+JSON.stringify(a));ok((await F({ep,n:3})).set.length===0,'rien de neuf doit être vide');
// Réponse perdue : le même envoi renvoyé n'est pas refait et n'écrase pas ce que l'autre a changé depuis
await F({ep,n:3,dev:'A',lot:2,ops:[[['need','lait'],1]]});await F({ep,n:4,dev:'B',lot:2,ops:[[['need','lait'],null]]});a=await F({ep,n:3,dev:'A',lot:2,ops:[[['need','lait'],1]]});
ok(a.set.length===1&&a.set[0][1]===null,'envoi refait : la modification de l\'autre est perdue '+JSON.stringify(a));
// Même valeur renvoyée : le compteur ne bouge pas ; données interdites refusées sans bloquer le reste
const n0=(await F({ep,n:99})).n;a=await F({ep,n:n0,dev:'A',lot:3,ops:[[['favs','pad-thai'],1]]});ok(a.n===n0,'compteur qui bouge pour rien');
a=await F({ep,n:n0,dev:'A',lot:4,ops:[[['__proto__','x'],1],[['ai'],{k:'x'}],[['r','gros'],'x'.repeat(1.6e6)],'rien',[['favs','omurice'],1]]});ok(a.refus.length===4&&obj((await F({})).set)['favs/omurice']===1,'refus : '+JSON.stringify(a).slice(0,200));
ok((await F({ep:'autre',n:2})).autre===1,'autre foyer');
// Huit téléphones en même temps, cent envois croisés, chacun ses lots l'un après l'autre : tout y est
let nn=(await F({ep,n:0})).n;await Promise.all([...Array(8)].map(async(_,t)=>{for(let i=t;i<100;i+=8)await F({ep,n:nn,dev:'T'+t,lot:i+1,ops:[[['homeX','produit '+i],1]]})}));
ok((await F({})).set.filter(x=>x[0][0]==='homeX').length===100,'envois croisés perdus');
// Photos : gardées une fois, publiques mais impossibles à deviner, jamais autre chose qu'une image
const jpg=new Uint8Array([0xff,0xd8,0xff,0xe0,...Array(200).fill(7)]),h1=await q('/api/photo',jpg),h2=await q('/api/photo',jpg);ok(/^[0-9a-f]{64}$/.test(h1.j.id)&&h1.j.id===h2.j.id,'photo : '+JSON.stringify(h1.j));
const g=await q('/photo/'+h1.j.id,undefined,{});ok(g.s===200&&g.j.length===204&&g.h.get('content-type')==='image/jpeg'&&g.h.get('x-content-type-options')==='nosniff','photo relue');ok((await q('/photo/'+'0'.repeat(64),undefined,{})).s===404,'photo inconnue');
ok((await q('/api/photo',new TextEncoder().encode('<script>'))).s===415,'faux fichier accepté');ok((await q('/api/photo',new Uint8Array(3.1e6))).s===413,'photo trop lourde acceptée');ok((await q('/api/photo',jpg,{})).s===401,'photo déposée sans code');
// Liens : ni adresse interne, ni numéro IP, ni port
for(const u of ['http://localhost/x','http://127.0.0.1/','http://[::1]/','http://10.0.0.1/a','https://site.internal/','http://exemple.fr:8080/','ftp://exemple.fr/','https://u:p@exemple.fr/'])for(const c of [['/api/link',{url:u}],['/api/raw?u='+encodeURIComponent(u)],['/api/vid?u='+encodeURIComponent(u)]]){const x=await q(...c);ok(x.s===400,'adresse interne visitée : '+c[0]+' '+u+' '+x.s)}
if(r){// Ce qui demande de faux services
 const T=(o,s=200,h={})=>new Response(typeof o==='string'||o instanceof Uint8Array?o:JSON.stringify(o),{status:s,headers:h}),vite=globalThis.setTimeout;
 // La ménagère : photo sans recette effacée après 30 jours, photo utilisée gardée
 const f=r.foyer(),id=h1.j.id;let t=Date.now()+2*864e5;await F({ep,n:0,dev:'A',lot:50,ops:[[['r','p2'],{id:'p2',ph:'f:'+id}]]});f.menage(t);f.menage(t+=40*864e5);ok(f.photo(id),'photo utilisée effacée');
 await F({ep,n:0,dev:'A',lot:51,ops:[[['r','p2'],null]]});f.menage(t+=2*864e5);ok(f.photo(id),'photo effacée tout de suite (annuler impossible)');f.menage(t+=31*864e5);ok(!f.photo(id),'photo orpheline gardée');
 // IA : la première se tait, la deuxième est saturée, la troisième répond ; la fois d'après on commence par celle qui marche ; aucun détail de compte ne sort
 const env={GROQ_KEY:'g',GEMINI_KEY:'x',MISTRAL_KEY:'m'},muette=()=>new Promise(()=>{}),n={groq:0,gemini:0};
 const R=await require('./relais.js')({code,env,sites:{'api.groq.com':u=>/models$/.test(u)?T({data:[]}):(n.groq++,T({error:{message:'Rate limit reached for organization org_secret123'}},429)),'generativelanguage.googleapis.com':u=>/models\?/.test(u)?T({models:[]}):(n.gemini++,T({error:{message:'API key sk-abc invalid'}},403)),'api.mistral.ai':u=>/models$/.test(u)?T({data:[]}):T({choices:[{message:{content:'{"ok":1}'}}]})}});
 const ia=()=>fetch(R.url+'/api/ai',{method:'POST',headers:{'x-app-token':code},body:JSON.stringify({parts:[{text:'x'}]})}).then(x=>x.json());
 let x=await ia();ok(x.provider==='mistral'&&x.tried.join()==='groq : quota atteint,gemini : clé refusée','secours : '+JSON.stringify(x));x=await ia();ok(n.groq===1&&x.provider==='mistral','IA saturée réessayée en premier');ok(!/org_|sk-/.test(JSON.stringify(x)),'détail de compte recopié');
 const M=await import(require('path').join(__dirname,'../relais/ia.js'));const muet=await require('./relais.js')({code,env:{NVIDIA_KEY:'g',MISTRAL_KEY:'m'},sites:{'integrate.api.nvidia.com':muette,'api.mistral.ai':u=>/models$/.test(u)?T({data:[]}):T({choices:[{message:{content:'{"ok":1}'}}]})}});
 const t0=Date.now(),y=await M.askChain({...muet.env,ORDER:'nvidia,mistral',JOBS:{get:async()=>['meta/llama-3.3-70b-instruct'],put:async()=>{}}},{parts:[{text:'x'}]},{delai:1200,total:8000});ok(y.provider==='mistral'&&Date.now()-t0<2500&&y.tried[0]==='nvidia : trop lent','IA muette : '+JSON.stringify(y)+' '+(Date.now()-t0)+' ms');
 // Site muet, page énorme, réponse illisible : une phrase claire, jamais un blocage
 const S=await require('./relais.js')({code,sites:{'gros.fr':()=>T(new Uint8Array(4e6)),'recette.fr':()=>T('<title>Tarte</title><script type="application/ld+json">{"@type":"Recipe","name":"Tarte","recipeIngredient":["2 pommes"],"recipeInstructions":["Cuire"]}</script>'),'img.fr':()=>T(jpg,200,{'content-type':'image/jpeg'}),'page.fr':()=>T('<script>',200,{'content-type':'text/html'})}});
 const s=async(c,o)=>{const z=await fetch(S.url+c,{method:o?'POST':'GET',headers:{'x-app-token':code},body:o?JSON.stringify(o):undefined});return{s:z.status,t:await z.text()}};
 ok(/trop lourde/.test((await s('/api/link',{url:'https://gros.fr/a'})).t),'page énorme');ok(/2 pommes/.test((await s('/api/link',{url:'https://recette.fr/a'})).t),'recette d\'un site');ok((await s('/api/raw?u=https://img.fr/a.jpg')).s===200&&(await s('/api/raw?u=https://page.fr/a')).s===400,'image d\'un site');
 const z=await fetch(S.url+'/api/ai',{method:'POST',headers:{'x-app-token':code},body:'{'});ok(z.status===400,'demande illisible : '+z.status);
 // Redirections : suivies d'un site public à l'autre, jamais vers une adresse interne, même après plusieurs sauts, même sans fin. Le type d'une image est toujours un type connu.
 {const va=l=>new Response(null,{status:302,headers:{location:l}}),R=await require('./relais.js')({code,sites:{'saut.fr':u=>va({'/a':'https://img.fr/a.jpg','/b':'http://127.0.0.1/secret','/c':'https://saut.fr/b','/d':'https://saut.fr/d','/e':'//10.0.0.1/x','/f':'file:///etc/passwd'}[new URL(u).pathname]),'img.fr':()=>T(jpg,200,{'content-type':'Image/JPEG; charset="x"'}),'faux.fr':()=>T(jpg,200,{'content-type':'image/svg+xml'}),'127.0.0.1':()=>T(jpg,200,{'content-type':'image/jpeg'}),'10.0.0.1':()=>T(jpg,200,{'content-type':'image/jpeg'})}});
  const g=async(c,o)=>{const z=await fetch(R.url+c,{method:o?'POST':'GET',headers:{'x-app-token':code},body:o?JSON.stringify(o):undefined});return{s:z.status,ct:z.headers.get('content-type'),t:await z.text()}};
  const bon=await g('/api/raw?u=https://saut.fr/a');ok(bon.s===200&&bon.ct==='image/jpeg','redirection normale refusée : '+bon.s+' '+bon.ct);ok((await g('/api/raw?u=https://faux.fr/a')).s===400,'image SVG relayée');
  for(const x of 'bcdef')for(const c of [['/api/raw?u=https://saut.fr/'+x],['/api/vid?u=https://saut.fr/'+x],['/api/link',{url:'https://saut.fr/'+x}]]){const z=await g(...c);ok(z.s===400,'redirection '+x+' suivie : '+c[0]+' '+z.s)}
  ok(!R.appels.some(a=>/127\.0|10\.0|file:/.test(a.u)),'adresse interne visitée après une redirection');
  // Ce que voit un inconnu, puis « Tout effacer » : les photos de l'IA, les imports et l'adresse de l'ancien partage partent aussi, le reste du relais tient
  ok(Object.keys(JSON.parse((await g('/')).t)).sort().join()==='app,ok,partage,providers,token','état public : '+(await g('/')).t);
  for(const k of ['ph:a','ph:b','ph:c','ph:d','j:1','j:2','synccfg','vapid'])R.kv.set(k,{v:'x'});ok((await g('/api/foyer/effacer',{})).s===200&&[...R.kv.keys()].join()==='vapid','reste après « Tout effacer » : '+[...R.kv.keys()].join())}
 // Limite du jour, et tout effacer : l'autre téléphone l'apprend, le foyer ne se rouvre qu'à la demande
 for(let i=0;i<60;i++)S.foyer().compter('photo',60);ok((await s('/api/gen',{id:'bo-bun'})).s===429,'limite du jour ignorée')}
ok((await q('/api/foyer/effacer',{})).j.ok,'effacer');ok((await F({ep,n:3})).ferme===1&&(await F({semis:1,ops:[]})).ferme===1,'foyer effacé encore ouvert');
b=await F({semis:1,ouvrir:1,ops:[[['favs','omurice'],1]]});ok(b.seme&&b.ep!==ep&&(await F({})).set.length===1,'réouverture : '+JSON.stringify(b));
// Trop de codes faux : l'adresse est bloquée (seulement là où le compteur existe)
console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+bad.join('\n'):'TOUT EST BON');process.exit(bad.length?1:0)})().catch(e=>{console.log('ERR',e.stack);process.exit(1)});
