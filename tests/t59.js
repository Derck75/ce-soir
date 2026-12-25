// L'app donnée à un ami : première ouverture sur son propre relais, réglages de départ neutres, équipement de la maison, mise à jour de sa copie.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),{devices}=require('playwright');const RACINE=path.join(__dirname,'..');
(async()=>{const T=await require('./commun.js')(),rel=await require('./relais.js')(),{ok}=T,CODE=rel.code;
// Comme chez Cloudflare : les fichiers permis par .assetsignore, et le relais pour toutes les autres adresses
const permis=fs.readFileSync(RACINE+'/.assetsignore','utf8').split('\n').filter(l=>l.startsWith('!/')).map(l=>l.slice(2)),servi=f=>permis.some(x=>f===x||f.startsWith(x+'/'));
for(const f of ['index.html','sw.js','img/p/pad-thai.webp','img/ic/lait.jpg',...fs.readFileSync(RACINE+'/sw.js','utf8').match(/'\.\/([\w-]+\.(?:json|png))'/g).map(x=>x.slice(3,-1))])ok(servi(f)&&fs.existsSync(path.join(RACINE,f)),'fichier de l\'app non servi : '+f);
for(const f of ['wrangler.toml','relais/worker.js','sources/page.html','.git/config','tests/t15.js'])ok(!servi(f),'fichier du dépôt servi : '+f);
const TYPES={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',webp:'image/webp',png:'image/png'};
async function tel(adresse,{relais=1,init={},safari}={}){const c=await T.b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,serviceWorkers:'block'});await c.route(/^https?:/,r=>r.abort());
 await c.route(new URL(adresse).origin+'/**',async r=>{const q=r.request(),u=new URL(q.url()),f=u.pathname.replace(/^\/ce-soir(?=\/)/,'').slice(1)||'index.html';
  if(servi(f)&&fs.existsSync(path.join(RACINE,f)))return r.fulfill({contentType:TYPES[f.split('.').pop()],body:fs.readFileSync(path.join(RACINE,f))});if(!relais)return r.fulfill({status:404,contentType:'text/html',body:'<h1>404</h1>'});
  const H=await q.allHeaders(),R=await fetch(rel.url+u.pathname+u.search,{method:q.method(),headers:Object.fromEntries(['x-app-token','content-type'].filter(k=>H[k]).map(k=>[k,H[k]])),body:q.postDataBuffer()||undefined});await r.fulfill({status:R.status,headers:Object.fromEntries(R.headers),body:Buffer.from(await R.arrayBuffer())}).catch(()=>{})});
 await T.relier(c,rel);const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>ok(0,'erreur JS : '+e.message));
 await p.addInitScript(([o,s])=>{if(s)Object.defineProperty(navigator,'standalone',{value:false});for(const k in o)localStorage.setItem('dinerApp.'+k,JSON.stringify(o[k]))},[init,safari]);await p.goto(adresse);await p.waitForSelector('.lockv');return p}
const texte=(p,s)=>p.locator(s).innerText(),vu=(p,s)=>p.locator(s).isVisible();

// 1. Premier téléphone d'un ami, à l'adresse de son relais : le code seul, puis les prénoms et les allergies
const A=await tel('https://ami.test/');ok(!await A.locator('#acU').count(),'adresse demandée alors que l\'app est servie par son relais');ok(!await vu(A,'#tabs'),'onglets visibles avant l\'activation');
await A.fill('#acK','mauvais');await A.press('#acK','Enter');await A.waitForFunction(()=>/[Cc]ode/.test(document.getElementById('acM').textContent));ok(!await A.evaluate(()=>localStorage.getItem('dinerApp.ai')),'code refusé mais enregistré');
await A.fill('#acK',CODE);await A.click('#acGo');await A.waitForSelector('#debGo');ok(await texte(A,'h1')==='Qui mange ici ?','première page : '+await texte(A,'h1'));ok(!await vu(A,'#tabs'),'onglets visibles pendant la première page');
ok(!Object.keys(await T.ls(A,'home')).length&&!await T.ls(A,'pf3')&&!await T.ls(A,'eq')&&/^Profils : personne 1 : ne mange pas rien \| personne 2 : ne mange pas rien\./.test(await A.evaluate(()=>ctxTastes())),'réglages de départ pas neutres : '+await A.evaluate(()=>ctxTastes()));
await A.fill('#n0','Alix');await A.click('[data-gs=reg]');await A.click('[data-alg="arachides"]');await A.click('#gsBack');await A.click('.gpseg [data-gp="1"]');await A.fill('#n1','Sacha');await A.click('#debGo');
ok(await vu(A,'#tabs')&&await A.locator('#deck').count()===1,'« C\'est parti » n\'ouvre pas Ce soir');ok(await T.ls(A,'me')===0,'profil du premier téléphone');
await A.click('[data-t=rec]');ok((await texte(A,'.chips')).includes('Alix')&&!await A.locator('[data-o="pad-thai"]').count(),'prénom absent des filtres, ou plat aux arachides encore proposé');
await A.evaluate(()=>partager({force:1}));await A.waitForFunction(()=>!JSON.parse(localStorage.getItem('dinerApp.fyq')||'[]').length&&!localStorage.getItem('dinerApp.fyp'));

// 2. Deuxième téléphone : même adresse, même code, on dit qui on est et tout est là
const B=await tel('https://ami.test/');await B.fill('#acK',CODE);await B.click('#acGo');await B.waitForSelector('.pfp');ok(await texte(B,'h1')==='Qui utilise ce téléphone ?'&&/Alix[\s\S]*Sacha/.test(await texte(B,'.pfp')),'le deuxième téléphone ne propose pas les prénoms du foyer');
await B.click('.pfp [data-me="1"]');ok(await vu(B,'#tabs')&&await T.ls(B,'me')===1,'choix du profil');await B.evaluate(()=>openR('pad-thai'));ok(/Contient : [^<]*arachides/.test(await B.innerHTML('#sheet')),'allergie non partagée');await B.evaluate(()=>closeR());
// Verrouiller puis rouvrir : plus de question, on retrouve l'app
await B.evaluate(()=>verrouiller());await B.waitForSelector('#acK');await B.fill('#acK',CODE);await B.click('#acGo');await B.waitForSelector('#deck');ok(await vu(B,'#tabs')&&await T.ls(B,'me')===1,'réactivation');

// 3. Dans Safari, l'écran d'accueil d'abord ; sur GitHub Pages, l'adresse du relais aussi ; ailleurs, l'adresse si le relais n'est pas là
const C=await tel('https://ami.test/',{safari:1});ok(/écran d'accueil/.test(await texte(C,'.lockv'))&&!await C.locator('#acK').count(),'consigne d\'installation absente dans Safari');await C.click('#lkSaf');ok(await vu(C,'#acK'),'« Continuer dans Safari » sans effet');
const D=await tel('https://exemple.github.io/ce-soir/',{relais:0});ok(await vu(D,'#acU'),'pas d\'adresse demandée sur GitHub Pages');await D.fill('#acU','relais.test');await D.fill('#acK',CODE);await D.click('#acGo');await D.waitForSelector('.pfp');ok((await T.ls(D,'ai')).u==='https://relais.test','adresse du relais enregistrée');
const E=await tel('https://ailleurs.test/',{relais:0});await E.fill('#acK',CODE);await E.click('#acGo');await E.waitForSelector('#acU');ok(await E.inputValue('#acK')===CODE,'code perdu quand l\'adresse est demandée');

// 4. Un téléphone d'avant garde les réglages qu'il avait, un nouveau n'en a aucun
const lire=async p=>{await p.click('[data-t=rec]');return p.evaluate(()=>{const f=[...document.querySelectorAll('.chip')].map(x=>x.textContent);return{noms:JSON.parse(localStorage.getItem('dinerApp.pf3')||'[]').map(p=>p.name),puces:f.slice(1,3),ia:ctxTastes(),cos:/Cosori/.test(equipIA()),eq:localStorage.getItem('dinerApp.eq')}})};
let x=await lire(await T.page({homeV2:1}));ok(x.puces.join()==='Lui,Elle'&&/sans lactose ; ne mange pas poivron/.test(x.ia)&&x.cos,'téléphone d\'avant : réglages d\'origine perdus '+JSON.stringify(x));
x=await lire(await T.page({homeV2:1,pf3:[{name:'Alix',love:'',excl:[],allergy:'',lf:false},{name:'Sacha',love:'',excl:[],allergy:'',lf:false}],eq:{four:0}}));ok(x.puces.join()==='Alix,Sacha'&&!/lactose/.test(x.ia)&&x.eq==='{"four":0,"cosori":1}','téléphone d\'avant : ses propres réglages changés '+JSON.stringify(x));
x=await lire(await T.page({}));ok(!x.noms.length&&!x.cos&&x.puces.join()==='Favoris,Avec ce qu\'on a','téléphone neuf : '+JSON.stringify(x));

// 5. Équipement : ce qui manque écarte des plats, choisit la cuisson et change le texte des étapes
const eq=async(e,f,a)=>{const p=await T.page({homeV2:1,eq:e});const r=await p.evaluate(f,a);await p.close();return r},TIROIR='[Tt]iroir du|SYNC|AIR FRY|ROAST|BAKE|GRILL ';
const toutes=t=>__d.R.flatMap(r=>['air','poele',''].flatMap(m=>stepsFor(r,m).map(s=>s.s))).filter(s=>new RegExp(t).test(s));
ok((await eq({cosori:1},toutes,TIROIR)).length>10,'les réglages du Cosori ont disparu');x=await eq({cosori:0},toutes,TIROIR);ok(!x.length,'tiroirs chez quelqu\'un qui n\'en a pas : '+x.slice(0,3).join(' | '));
x=await eq({cosori:0},()=>reglagesAir(__d.R.find(r=>r.id==='saumon-miel-soja'),'air'));ok(/190 °C/.test(x)&&!/tiroir|SYNC|Cosori|crisper/i.test(x),'carte air fryer : '+x);
x=await eq({air:0,cosori:1},()=>({air:__d.R.filter(r=>r.a.join()==='air'&&!modes(r).alt&&eqOk(r)).length,vf:vfCompose(['Pavés de saumon','Riz','Brocolis']),ia:ctxTastes(),mode:modeDe(__d.R.find(r=>r.id==='saumon-miel-soja')),choix:(openR('saumon-miel-soja'),!!document.querySelector('#sheet .mode'))}));
ok(!x.air,'plats air fryer proposés sans air fryer');ok(x.vf.a.join()==='poele'&&!/air fryer|tiroir/i.test(x.vf.s.join()),'« J\'ai que ça » à l\'air fryer sans air fryer : '+x.vf.s.join(' | '));ok(/N'ont pas : air fryer/.test(x.ia)&&!/Cosori/.test(x.ia),'l\'IA ne sait pas ce qui manque : '+x.ia);ok(x.mode==='poele'&&!x.choix,'cuisson affichée sans air fryer : '+x.mode);
x=await eq({four:0},()=>__d.R.filter(r=>r.a.join()==='four'&&eqOk(r)).length);ok(!x,'plats au four proposés sans four');x=await eq({},()=>__d.R.filter(r=>!eqOk(r)).length);ok(!x,'des plats écartés alors que tout est là');
{const p=await T.page({homeV2:1});for(const q of ['#goSet','[data-sp=gouts]','[data-gs=eq]'])await p.click(q);ok(await p.getAttribute('[data-eq=cosori]','aria-checked')==='true','Cosori non coché');await p.click('[data-eq=air]');ok(!await p.locator('[data-eq=cosori]').count()&&(await T.ls(p,'eq')).air===0,'Cosori proposé sans air fryer');await p.click('[data-eq=air]');await p.click('[data-eq=cosori]');ok((await T.ls(p,'eq')).cosori===0,'Cosori ne se décoche pas');await p.close()}

// 6. Mise à jour d'une copie : les fichiers suivent l'original, le nom et le stockage du relais restent les siens
{const d=fs.mkdtempSync(path.join(os.tmpdir(),'maj-')),env={...process.env,GIT_AUTHOR_NAME:'x',GIT_AUTHOR_EMAIL:'x@x',GIT_COMMITTER_NAME:'x',GIT_COMMITTER_EMAIL:'x@x',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null'},git=(ou,...a)=>execFileSync('git',a,{cwd:path.join(d,ou),env,stdio:'pipe'}).toString(),ecrire=(ou,f,t)=>fs.writeFileSync(path.join(d,ou,f),t),toml=fs.readFileSync(RACINE+'/wrangler.toml','utf8');
for(const ou of ['original','copie']){fs.mkdirSync(path.join(d,ou,'outils'),{recursive:true});git(ou,'init','-q','-b','main');fs.copyFileSync(RACINE+'/outils/mettre-a-jour.sh',path.join(d,ou,'outils/mettre-a-jour.sh'));ecrire(ou,'vieux.txt','x');ecrire(ou,'index.html','v1')}
ecrire('original','wrangler.toml',toml);ecrire('copie','wrangler.toml',toml.replace('name = "ce-soir-ia"','name = "chez-nous"').replace(/\nid = .*/,'\nid = "abc"'));git('copie','add','-A');git('copie','commit','-qm','1');git('.','init','-q','--bare','-b','main','depot.git');git('copie','remote','add','origin','../depot.git');git('copie','push','-qu','origin','main');
fs.unlinkSync(path.join(d,'original/vieux.txt'));ecrire('original','index.html','v2');git('original','add','-A');git('original','commit','-qm','2');execFileSync('sh',['outils/mettre-a-jour.sh','../original'],{cwd:path.join(d,'copie'),env,stdio:'pipe'});
const w=fs.readFileSync(path.join(d,'copie/wrangler.toml'),'utf8');ok(w.replace('"chez-nous"','"ce-soir-ia"').replace('"abc"',toml.match(/\nid = (.*)/)[1])===toml&&w.includes('"chez-nous"')&&w.includes('"abc"'),'réglages du relais perdus à la mise à jour');ok(git('depot.git','show','main:index.html')==='v2'&&!fs.existsSync(path.join(d,'copie/vieux.txt')),'fichiers pas à jour');fs.rmSync(d,{recursive:true})}
rel.srv.close();await T.fin()})();
