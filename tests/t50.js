// Lot fiabilité : quantités, stock, sauvegarde (complète, contrôlée, piégée), stockage plein, brouillon, assistant, synchro.
const {chromium,devices}=require('playwright');const fs=require('fs');
const bad=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>{if(!c)bad.push(m)};
// Servi en http : en file://, Chromium perd parfois le stockage au rechargement (rien à voir avec l'app).
const srv=require('http').createServer((q,r)=>{const f=require('path').join(__dirname,'..',decodeURIComponent(q.url.split(/[?#]/)[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,f.endsWith('.html')?{'content-type':'text/html'}:{});r.end(e?'':d)})});await new Promise(k=>srv.listen(0,k));const url='http://localhost:'+srv.address().port+'/index.html';
const page=async(init={})=>{const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,acceptDownloads:true,serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad.push('erreur JS : '+e.message));
 await p.addInitScript(o=>{if(!localStorage.getItem('ok')){localStorage.setItem('ok','1');for(const k in o)localStorage.setItem('dinerApp.'+k,JSON.stringify(o[k]))}},{instX:1,...init});await p.goto(url);await p.waitForTimeout(400);return p};
const ls=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem('dinerApp.'+k)),k);
const rec=(id,i,o={})=>({id,t:id,d:'',l:1,a:['poele'],cu:'fr',tm:10,bx:0,x:[],i,s:['Cuire.'],tip:'',own:1,...o});
const toast=p=>p.evaluate(()=>document.getElementById('toast')?.textContent||'');
let p;
// 1. Quantités : unités converties
{p=await page({home:{},mine:[rec('a1',[[1,'kg','moules',0],[1,'l','bouillon de volaille',0],[1,'cs','huile de noix',0],[2,'','radis',0],[500,'ml','jus de pomme',0]]),rec('a2',[[200,'g','moules',0],[20,'cl','bouillon de volaille',0],[1,'cc','huile de noix',0],[3,'pc','radis',0],[25,'cl','jus de pomme',0]])],cart:[{id:'a1',p:2},{id:'a2',p:2}]});
 const G=await p.evaluate(()=>cartGroups([{id:'a1',p:2},{id:'a2',p:2}]).items.map(x=>x.n+'='+x.q));
 for(const w of ['moules=1,2 kg','bouillon de volaille=1,2 l','radis=5','jus de pomme=750 ml'])ok(G.includes(w),'quantité '+w+' : '+G);
 ok(G.some(x=>/^huile de noix=1(½)? c\.s\.$/.test(x)),'cuillères '+G);
 const P=await p.evaluate(()=>cartGroups([{id:'paella',p:2},{id:'moules-marinieres',p:2}]).items.filter(x=>/moule/i.test(x.n)).map(x=>x.q));ok(P.length===1&&/^[\d,]+ kg$/.test(P[0])&&parseFloat(P[0])<4,'moules de l\'app : '+P)}
// 2. Courses finies : l'article hors stock type devient visible dans « À la maison », et se rachète
{p=await page({home:{},mine:[rec('g1',[[400,'g','Topinambours violets',0]])],cart:[{id:'g1',p:2}]});await p.click('[data-t="cart"]');await p.waitForTimeout(300);
 await p.click('.cr[data-k]');await p.waitForTimeout(600);await p.click('#cartDone');await p.waitForTimeout(300);
 ok((await ls(p,'homeX')).includes('Topinambours violets')&&(await ls(p,'home'))['Topinambours violets']===1,'article rangé dans le stock');
 await p.click('[data-cs="home"]');await p.waitForTimeout(300);ok(await p.locator('[data-hv="Topinambours violets"]').count()===1,'visible dans À la maison');
 await p.click('[data-hv="Topinambours violets"]');await p.waitForTimeout(200);await p.click('[data-cs="list"]');await p.waitForTimeout(300);ok(/Topinambours/.test(await p.textContent('#app'))&&await p.locator('.cr[data-k]').count()===1,'revient dans les courses');
 ok(await p.locator('#tabs .badge').textContent()==='1','badge')}
{p=await page({home:{},hav:{'m:topinambour violet|g':1},mine:[rec('g1',[[400,'g','Topinambours violets',0]])],cart:[{id:'g1',p:2},{id:'disparue',p:2}]});ok((await ls(p,'homeX')).includes('Topinambours violets')&&!Object.keys(await ls(p,'hav')).length,'ancienne liste cachée reprise');
 ok(!await p.locator('#tabs .badge').count(),'pas de compteur quand tout est à la maison');
 ok(await p.evaluate(()=>{toStock({raw:'Filet de bœuf'});return !haveOf('Filet de dorade')?.have}),'un filet n\'en vaut pas un autre');ok(await p.evaluate(()=>['bœuf haché en cubes','joue de bœuf','nouilles aux œufs'].every(n=>haveOf(n)?.name!=='Œufs')&&['œuf','jaunes d\'œufs','Oeufs durs'].every(n=>haveOf(n)?.name==='Œufs')),'le bœuf n\'est pas un œuf')}
// 3. Sauvegarde aller-retour
{const D={mine:[rec('m1',[[1,'','radis',0]])],vt:{'bar-four':{0:1,1:-1}},xtra:['Papier cuisson'],eq:{four:0},skip:{'m:x|g':['m1']},gph:{'bar-four':'3.7'},chats:[{id:'c1',ts:5,msgs:[{role:'u',text:'salut'},{role:'a',text:'oui',picks:[],plan:[],cart:[],finished:[],recipe:null,done:{}}]}],hist:[{id:'bar-four',d:'2026-12-01'}],week:{[new Date().toLocaleDateString('sv')]:'m1'},cart:[{id:'m1',p:4}]};
 p=await page(D);const B=await p.evaluate(()=>JSON.stringify(bkData()));p=await page();
 const imp=async s=>{await p.evaluate(s=>{window._r='';window._imp=__d.doImport(new File([s],'x.json')).then(()=>'ok',e=>e.message);window._imp.then(r=>window._r=r)},s);let r;for(let k=0;k<40;k++){await p.waitForTimeout(100);r=await p.evaluate(()=>window._r).catch(()=>'');if(r!=='')break}await p.waitForTimeout(400);if(r)console.log("import :",r);return r};
 await imp(B);for(const k of Object.keys(D)){const v=await ls(p,k);ok(k==='mine'?v?.length===1&&v[0].id==='m1':JSON.stringify(v)===JSON.stringify(D[k]),'sauvegarde '+k+' : '+JSON.stringify(v).slice(0,120))}
 ok(/pas une sauvegarde/.test(await imp('{"cart":[]}')),'fichier étranger refusé');ok(/illisible/.test(await imp('coucou')),'fichier illisible refusé');
 // piégée : aucun code ne doit s'exécuter
 const X='"><img src=x onerror="window.PWN=1">';const evil=rec('m2',[[1,X,'radis'+X,0]],{t:X,d:X,ph:'x'+X,tm:X,ta:X,v:X,l:X,cu:X,x:[X],tip:X,src:'javascript:window.PWN=1',est:[X],vid:X,alts:[{thumb:X,full:X}],from:X,img:{b:X,m:[[X,X,0,0]],g:[X,X]}});
 await imp(JSON.stringify({v:1,at:'x',mine:[evil,{...evil,id:X},null,5],cart:[{id:'m2',p:X},{id:X,p:2}],week:{0:'m2',1:X},home:{[X]:1},homeX:[X],need:{[X]:1},xtra:[X],vt:{[X]:{0:1},m2:{0:X}},gph:{'bar-four':X},hist:[{id:X,d:X}],favs:[X,'m2'],pf3:[{name:X,love:X,excl:[X],cui:[X]},{name:X}],defPortions:X,chats:[{id:X,msgs:[]},{id:'e1',ts:1,msgs:[{role:'a',text:X,cart:'lait',picks:'x',plan:X,finished:{},recipe:{t:X}}]}],chk:'x',skip:[1],eq:{four:X}}));
 for(const t of ['home','rec','week','cart','ai']){await p.click(`[data-t="${t}"]`);await p.waitForTimeout(250)}
 await p.click('[data-t="cart"]');await p.click('[data-cs="home"]');await p.waitForTimeout(200);await p.evaluate(()=>openR('m2'));await p.waitForTimeout(400);await p.click('[data-v="st"]');await p.waitForTimeout(200);
 ok(!/javascript:/.test(await p.innerHTML('#sheet')),'lien piégé');await p.click('[data-ed="m2"]');await p.waitForTimeout(300);await p.click('#edX');await p.evaluate(()=>{cvOpen('e1')});await p.waitForTimeout(500);
 ok(!await p.evaluate(()=>window.PWN),'code piégé exécuté');ok((await ls(p,'mine')).length===2,'recette piégée neutralisée mais lisible')}
// 4. Stockage plein : on le dit, le formulaire reste ouvert
{p=await page();await p.click('[data-t="ai"]');await p.evaluate(()=>{edOpen({l:1,a:['air'],base:2},false)});await p.fill('#eT','Test plein');await p.fill('#eI','2 radis');await p.fill('#eS','Manger.');
 await p.evaluate(()=>{const o=Storage.prototype.setItem;window._o=o;Storage.prototype.setItem=function(){throw new DOMException('x','QuotaExceededError')}});await p.click('#edF [type=submit]');await p.waitForTimeout(300);
 ok(/stockage/.test(await toast(p)),'message stockage plein : '+await toast(p));ok(await p.inputValue('#eT')==='Test plein','formulaire gardé');
 await p.evaluate(()=>{Storage.prototype.setItem=window._o});await p.click('#edF [type=submit]');await p.waitForTimeout(400);ok((await ls(p,'mine')).length===1,'enregistrée ensuite');
 // 5. brouillon, placard, suppression annulable
 await p.evaluate(()=>closeR());await p.evaluate(()=>{const r=JSON.parse(localStorage.getItem('dinerApp.mine'))[0];edOpen({...r,i:[[2,'','radis',0],[1,'cs','ketchup',1]],base:2},false)});await p.fill('#eT','Titre changé');await p.evaluate(()=>closeR());await p.waitForTimeout(250);
 ok(/Brouillon/.test(await toast(p)),'brouillon annoncé');await p.click('#toastGo');await p.waitForTimeout(250);ok(await p.inputValue('#eT')==='Titre changé','brouillon repris');
 await p.click('#edF [type=submit]');await p.waitForTimeout(300);let M=await ls(p,'mine');ok(M[0].t==='Titre changé'&&M[0].i[1][3]===1,'placard gardé '+JSON.stringify(M[0].i));
 await p.evaluate(()=>closeR());await p.evaluate(()=>edOpen({...JSON.parse(localStorage.getItem('dinerApp.mine'))[0],base:2},false));await p.click('#edDel');await p.waitForTimeout(200);ok(!(await ls(p,'mine')).length,'supprimée');await p.click('#toastGo');await p.waitForTimeout(200);ok((await ls(p,'mine')).length===1,'suppression annulée')}
// 6. Assistant, imports, synchro (relais simulé)
{p=await page({ai:{u:'https://relais.test',k:'x'},home:{Miel:1},mine:[rec('deja',[[1,'','radis',0]],{src:'https://www.instagram.com/reel/AAA/?igsh=1'})]});let n=0,mode='ok';
 await p.route('https://relais.test/**',async r=>{const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'},u=new URL(r.request().url());const J=(s,o)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(o)});
  if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
  if(u.pathname==='/ai'){await new Promise(k=>setTimeout(k,700));return J(200,{provider:'t',model:'t',text:JSON.stringify({reply:'Voilà',cart:n?['Miel']:'lait',picks:null})})}
  if(u.pathname==='/import'&&r.request().method()==='POST'){n++;await new Promise(k=>setTimeout(k,300));return J(200,{id:'job'+n})}
  if(u.pathname==='/import')return mode==='ok'?J(200,{status:'running',k:0}):J(401,{});return J(200,{})});
 await p.evaluate(()=>{__d.chatSend('Bonjour')});await p.waitForTimeout(100);await p.fill('#chatI','Deuxième');await p.click('.chs');ok(await p.inputValue('#chatI')==='Deuxième','message gardé pendant la réponse');await p.waitForTimeout(1100);
 ok(await p.locator('.msg.a').count()===1,'réponse mal formée affichée');n=1;await p.click('.chs');await p.waitForTimeout(1100);await p.screenshot({path:'/tmp/ce-soir-tests/t50.png'});await p.click('[data-ccart]');await p.waitForTimeout(200);const h=await ls(p,'home'),nd=await ls(p,'need');ok(!h.Miel&&nd.Miel,'produit à racheter sorti du stock');n=0;
 await p.evaluate(()=>{chatClose()});await p.evaluate(()=>{__d.importLink('https://instagram.com/reel/AAA?igsh=2')});await p.waitForTimeout(200);ok(/Déjà/.test(await toast(p))&&n===0,'doublon d\'import évité');
 await p.evaluate(()=>{__d.importLink('https://ex.test/1');__d.importLink('https://ex.test/2')});await p.waitForTimeout(900);ok(n===1&&/déjà en cours/.test(await toast(p)),'un seul import à la fois '+n);
 mode='ko';await p.waitForTimeout(2500);ok(await ls(p,'impJob')===null&&/code refusé/.test(await p.evaluate(()=>S_err=document.body.textContent)),'import arrêté avec la cause')}
{p=await page({sync:{k:'k',p:'p',f:'f'}});await p.context().setOffline(true);await p.evaluate(()=>{document.body.insertAdjacentHTML('beforeend','<button id="syNow">s</button><span id="syM"></span>');document.getElementById('syNow').click()});await p.waitForTimeout(800);ok(/connexion/i.test(await p.textContent('#syM')),'hors ligne : '+await p.textContent('#syM'))}
// 7. Deux téléphones : Firebase simulé
{const doc=(k,v,t,del)=>({name:'x/'+k,fields:{v:{stringValue:typeof v==='string'?v:JSON.stringify(v)},t:{integerValue:String(t)},del:{booleanValue:!!del}}});let K=[],Rr=[],env=[];
 const fb=async p=>{await p.route(/googleapis\.com/,async r=>{const u=r.request().url(),J=o=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},contentType:'application/json',body:JSON.stringify(o)});
  if(/identitytoolkit/.test(u))return J({idToken:'t',refreshToken:'r',expiresIn:'3600'});if(/securetoken/.test(u))return J({id_token:'t',refresh_token:'r',expires_in:'3600'});
  if(r.request().method()==='PATCH'){env.push([u.split('/').pop(),r.request().postData()]);return J({})}return J({documents:/\/k\?/.test(u)?K:Rr})});await p.reload()};
 const X='<img src=x onerror="window.PWN=1">',new1=rec('perso-new',[[1,'','radis',0]]);
 // téléphone plein : la recette reçue ne doit jamais être supprimée chez l'autre
 p=await page({sync:{k:'k',p:'p',f:'f'}});await p.addInitScript(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='dinerApp.mine'&&v.length>50&&!sessionStorage.getItem('libre'))throw new DOMException('x','QuotaExceededError');return o.call(this,k,v)}});
 Rr=[doc('perso-new',new1,5)];await fb(p);await p.waitForTimeout(1800);await p.reload();await p.waitForTimeout(1800);
 ok(!env.some(x=>x[0]==='perso-new'),'stockage plein : rien n\'est supprimé chez l\'autre '+JSON.stringify(env.map(x=>x[0])));ok(!(await ls(p,'syncRH')||{})['perso-new'],'recette non reçue non notée');
 await p.evaluate(()=>sessionStorage.setItem('libre','1'));await p.reload();await p.waitForTimeout(1800);ok((await ls(p,'mine')||[]).length===1,'reçue quand il y a de la place');
 // données piégées reçues, et recette remise en forme au démarrage
 K=[doc('cart',[{id:'bar-four',p:X}],9),doc('defPortions',X,9),doc('homeX',[X,'Miso'],9),doc('home',{Miso:1},9),doc('week','{cassé',9)];Rr=[doc('m9','',8,true)];env=[];
 const m9=rec('m9',[[1,'','radis',0]],{a:[]}),h=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h+':'+s.length};
 p=await page({sync:{k:'k',p:'p',f:'f'},mine:[m9],syncRH:{m9:h(JSON.stringify(m9))},syncR:{m9:1}});await fb(p);await p.waitForTimeout(1800);
 for(const t of ['cart','rec','home']){await p.click(`[data-t="${t}"]`);await p.waitForTimeout(250)}
 ok(!await p.evaluate(()=>window.PWN),'code reçu par la synchro exécuté');ok((await ls(p,'homeX')).includes('Miso'),'synchro du stock');ok(!(await ls(p,'mine')).length&&!env.some(x=>x[0]==='m9'),'suppression faite sur l\'autre téléphone respectée')}
// 8. Sauvegarde ancienne : la recette modifiée depuis reste
{p=await page({mine:[rec('v1',[[1,'','radis',0]],{t:'Récente'})]});await p.evaluate(s=>{__d.doImport(new File([s],'x'))},JSON.stringify({v:1,at:'x',mine:[rec('v1',[[1,'','radis',0]],{t:'Vieille'}),rec('v2',[[1,'','radis',0]])]}));await p.waitForTimeout(900);const M=await ls(p,'mine');ok(M.length===2&&M.find(x=>x.id==='v1').t==='Récente','la version du téléphone reste')
 ok(await p.evaluate(()=>{toStock({raw:'pommes'});toStock({raw:'vin rouge'});return !haveOf('pommes de terre à purée')&&!haveOf('vin blanc')&&!!haveOf('vin rouge')&&!!haveOf('pomme (bio)')}),'un produit n\'en cache pas un autre')}
console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+bad.join('\n'):'OK');await b.close();srv.close()})().catch(e=>{console.log('PROBLÈMES : '+e.message+'\n'+bad.join('\n'));process.exit(1)});
