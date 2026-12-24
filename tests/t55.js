// Ouverture et hors connexion : version suivante préparée puis appliquée au bon moment, mise à jour ratée sans dégât, photos gardées, image manquante remplacée.
const http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const RAC=path.join(__dirname,'..'),bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
(async()=>{let sw=31,page=31,coupe=false;
 const V0=/ce-soir-v(\d+)/.exec(fs.readFileSync(RAC+'/sw.js','utf8'))[1],lire=(f,v)=>fs.readFileSync(RAC+f,'utf8').replaceAll('ce-soir-v'+V0,'ce-soir-v'+v);
 // Petit GitHub Pages : on choisit la version servie par sw.js et par la page, et on peut tout couper
 const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(coupe){q.socket.destroy();return}
  if(u==='/'||u==='/index.html'){r.writeHead(200,{'content-type':'text/html'});r.end(lire('/index.html',page).replace("&&location.protocol==='https:'",''));return}
  if(u==='/sw.js'){r.writeHead(200,{'content-type':'text/javascript','cache-control':'max-age=600'});r.end(lire('/sw.js',sw));return}
  fs.readFile(RAC+decodeURIComponent(u),(e,d)=>{r.writeHead(e?404:200,{'content-type':{'.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'}[path.extname(u)]||'text/plain'});r.end(e?'':d)})});
 await new Promise(k=>srv.listen(0,k));const url='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,bypassCSP:true});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(()=>{for(const [k,v] of Object.entries({instX:1,ai:{u:'https://relais.test',k:'x'},syNoAuto:1}))if(!localStorage.getItem('dinerApp.'+k))localStorage.setItem('dinerApp.'+k,JSON.stringify(v));
  let h=false;Object.defineProperty(document,'hidden',{get:()=>h});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible'});
  const vrai=Date.now;let av=0;Date.now=()=>vrai()+av;window.__part=(min)=>{h=true;document.dispatchEvent(new Event('visibilitychange'));av+=min*6e4;h=false;document.dispatchEvent(new Event('visibilitychange'))}});
 const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad.push('erreur JS : '+e.message));
 const vers=()=>p.evaluate(()=>document.querySelector('meta[name="version"]').content.slice(9)),caches_=()=>p.evaluate(async()=>(await caches.keys()).sort().join());
 const attend=(f,m,ms=4000)=>p.waitForFunction(f,null,{timeout:ms}).catch(()=>bad.push(m));
 await p.goto(url);await attend(()=>!!navigator.serviceWorker.controller,'le service hors connexion ne démarre pas');
 await p.click('[data-t="rec"]');await p.waitForTimeout(700);await p.reload();await p.waitForTimeout(500);
 // Réseau coupé : l'app s'ouvre quand même, avec ses photos ; une photo jamais vue devient un dessin
 coupe=true;await p.reload();await p.waitForTimeout(500);ok(await p.locator('.ttl').count()===1,'l\'app ne s\'ouvre pas sans réseau');
 await p.click('[data-t="rec"]');await p.waitForTimeout(700);
 const im=await p.evaluate(()=>{const v=[...document.querySelectorAll('.grid .card .ph')].filter(e=>e.getBoundingClientRect().top<innerHeight);return{n:v.length,photos:v.filter(e=>e.querySelector('img')?.naturalWidth>0).length,cassees:v.filter(e=>{const i=e.querySelector('img');return i&&i.complete&&!i.naturalWidth}).length}});
 ok(im.photos>=2,'photos perdues hors connexion ('+JSON.stringify(im)+')');
 await p.evaluate(()=>{document.querySelector('.grid .card:last-child').scrollIntoView()});await p.waitForTimeout(700);
 ok(await p.evaluate(()=>[...document.querySelectorAll('.grid img')].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().bottom>0).length)===0,'image cassée hors connexion');
 ok((await p.evaluate(()=>[...document.querySelectorAll('.grid .card')].filter(c=>c.querySelector('.ph>svg')).map(c=>c.querySelector('[data-o]').dataset.o))).some(id=>fs.existsSync(RAC+'/img/'+id+'.jpg')),'pas de dessin à la place d\'une photo manquante');coupe=false;
 // sw.js à jour mais page encore ancienne (serveur en retard) : rien ne change, rien ne casse
 sw=32;await p.reload();await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{}));await p.waitForTimeout(500);
 ok(await p.evaluate(async()=>!(await navigator.serviceWorker.getRegistration()).waiting),'une page d\'une autre version a été installée');ok(await vers()==='31','version changée trop tôt');
 // Le serveur est à jour : préparée en arrière-plan, pas appliquée tant qu'une fiche est ouverte ni après une courte absence
 page=32;await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{}));
 await attend(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting,'nouvelle version jamais prête');ok(await vers()==='31','version appliquée sans attendre');
 await p.click('[data-t="rec"]');await p.locator('.grid .card [data-o]').first().click();await p.evaluate(()=>__part(10));await p.waitForTimeout(500);ok(await vers()==='31','version appliquée avec une fiche ouverte');
 await p.locator('#shX,[data-close],#sheet .shbar button').first().click();await p.waitForTimeout(500);
 await p.click('[data-t="cart"]');await p.evaluate(()=>__part(1));await p.waitForTimeout(400);ok(await vers()==='31','version appliquée après une minute d\'absence');
 // Vraie absence, rien en cours : appliquée au retour, sur le même écran, sans perdre les photos
 await p.evaluate(()=>__part(6)).catch(()=>{});await attend(()=>document.querySelector('meta[name="version"]')?.content==='ce-soir-v32','version pas appliquée au retour');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>document.body.dataset.tab)==='cart','écran perdu après la mise à jour');ok(await caches_()==='ce-soir-img,ce-soir-v32','caches : '+await caches_());
 ok(!(await p.locator('#splash').count()),'animation d\'ouverture rejouée');
 // Une photo refaite (autre empreinte) remplace l'ancienne dans la réserve
 const n=await p.evaluate(async()=>{const c=await caches.open('ce-soir-img'),k=(await c.keys())[0].url,im=new Image();im.src=k.split('?')[0]+'?v=nouvelle';await im.decode().catch(()=>{});await new Promise(r=>setTimeout(r,300));return (await c.keys()).filter(x=>x.url.split('?')[0]===k.split('?')[0]).map(x=>x.url.split('?')[1]).join()});
 ok(n==='v=nouvelle','ancienne photo gardée : '+n);
 console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+bad.join('\n'):'TOUT EST BON');await b.close();srv.close();process.exit(bad.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
