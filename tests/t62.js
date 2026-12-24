// Goûts, allergies, courses et cuisson : rien d'interdit n'est proposé, rien ne se perd entre deux téléphones, une sauvegarde complète sans effacer.
(async()=>{const T=await require('./commun.js')(),{b,ok,ls,page,rec,toast}=T,nouveau=require('./relais.js'),{devices}=require('playwright');
const ai={u:'https://relais.test',k:'code-de-test-assez-long'},at=(p,ms)=>p.waitForTimeout(ms),pf=(...A)=>A.map((alg,i)=>({name:'AB'[i],love:'',excl:[],allergy:'',lf:false,alg}));
// Touche un bouton de l'app sans passer par son écran
const clic=(p,d)=>p.evaluate(d=>{const x=document.createElement('button');Object.assign(x.dataset,d);x.hidden=true;document.body.append(x);x.click();x.remove()},d);
const contexte=async(o={})=>{const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,serviceWorkers:'block',...o});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());return c};
const tel=async(rel,init={})=>{const c=await contexte();await T.relier(c,rel);const p=await page({ai,homeV2:1,me:0,...init},{ctx:c});await at(p,500);return p};
const ech=async(...P)=>{for(const p of P){await p.evaluate(()=>partager({force:1}));await at(p,200)}};
const importer=async(p,s)=>{await p.evaluate(s=>{__d.doImport(new File([s],'x.json'))},s).catch(()=>{});await at(p,900)};

const essais=[
// 1. « J'ai que ça » : une sauce au soja n'est pas proposée à un allergique, et la recette gardée porte ce que la sauce contient
async()=>{const stock={'Sauce soja / Maggi':1,'Miel':1,'Riz':1,'Aiguillettes de poulet':1,'Ketchup':1},vu=async P=>{const p=await page({homeV2:1,home:stock,pf3:P}),c=await p.evaluate(()=>vfCompose(['Riz','Aiguillettes de poulet']));await p.context().close();return c};
 const c=await vu(pf(['soja'],[]));ok(!/soja|maggi|ketchup/i.test(c.s.join(' ')),'sauce au soja proposée à un allergique : '+c.s.join(' | '));
 const d=await vu(pf([],[]));ok(/soja/i.test(d.s.join(' '))&&['sauce soja','miel'].every(n=>d.i.some(x=>x[2]===n)),'sauce absente des ingrédients : '+JSON.stringify(d.i))},

// 2. Chacun coche une allergie sur son téléphone, sans réseau entre les deux : les deux restent. Un aliment décoché ailleurs disparaît.
async()=>{const rel=await nouveau(),A=await tel(rel,{pf3:pf([],[])});await ech(A);const B=await tel(rel);await ech(B);ok((await ls(B,'pf3'))[0].name==='A','goûts du foyer pas reçus');
 await clic(A,{alg:'arachides',i:0});await clic(A,{x:'champignons',i:1});await clic(B,{alg:'sésame',i:0});await ech(A,B,A);
 for(const p of [A,B]){const P=await ls(p,'pf3');ok(P[0].alg.slice().sort().join()==='arachides,sésame'&&P[1].excl.includes('champignons'),'allergie perdue : '+JSON.stringify(P))}
 await clic(B,{alg:'arachides',i:0});await ech(B,A);ok((await ls(A,'pf3'))[0].alg.join()==='sésame','allergie décochée ailleurs encore là : '+JSON.stringify((await ls(A,'pf3'))[0]));
 // 3. Une sauvegarde de la veille complète, elle ne fait revenir ni n'efface rien, ici comme sur l'autre téléphone
 await A.evaluate(()=>auxCourses([{id:'pad-thai',p:2}]));await ech(A,B);const f=await A.evaluate(()=>JSON.stringify(bkData()));
 await B.evaluate(()=>auxCourses([{id:'couscous',p:4}]));await clic(B,{alg:'moutarde',i:0});await ech(B,A);await importer(A,f);await ech(A,B);
 for(const p of [A,B]){ok((await ls(p,'cart')).map(x=>x.id+x.p).sort().join()==='couscous4,pad-thai2','courses après une vieille sauvegarde : '+JSON.stringify(await ls(p,'cart')));ok((await ls(p,'pf3'))[0].alg.includes('moutarde'),'une vieille sauvegarde efface une allergie : '+JSON.stringify((await ls(p,'pf3'))[0]))}
 // 4. Partage arrêté ici, courses changées, puis « Vérifier » dans Activation : rien ne se perd et l'arrêt tient. En rebranchant, tout part.
 await A.evaluate(()=>arreter());await A.click('[data-t=cart]');await A.fill('#xIn','Couches bébé');await A.press('#xIn','Enter');await clic(A,{sp:'act'});await at(A,200);if(await A.$('#acU'))await A.fill('#acU',ai.u);
 await A.fill('#acK',ai.k);await A.click('#acGo');await at(A,1500);ok((await ls(A,'xtra')).join()==='Couches bébé'&&(await ls(A,'fyOff'))===1,'après « Vérifier » : '+JSON.stringify([await ls(A,'xtra'),await ls(A,'fyOff')]));
 await B.evaluate(()=>sortDesCourses('pad-thai'));await ech(B);await clic(A,{sp:'sync'});await A.click('#fyGo');await at(A,900);await ech(A,B);
 for(const p of [A,B])ok((await ls(p,'xtra')).join()==='Couches bébé'&&(await ls(p,'cart')).map(x=>x.id).join()==='couscous','partage rebranché : '+JSON.stringify([await ls(p,'xtra'),await ls(p,'cart')]))},

// 5. Une coche vaut pour ce qu'on a pris : elle s'efface quand plus rien n'en a besoin, ou quand un plat ajouté en demande davantage
async()=>{const p=await page({homeV2:1,home:{},mine:[rec('a',[[100,'g','radis',0],[1,'pc','navet',0]]),rec('b',[[300,'g','radis',0]])],cart:[{id:'a',p:2}]});await p.click('[data-t=cart]');
 const cle=n=>p.evaluate(n=>[...document.querySelectorAll('.cr[data-k]')].find(x=>x.textContent.toLowerCase().includes(n))?.dataset.k,n),coche=async n=>p.locator(`.cr[data-k="${await cle(n)}"]`).getAttribute('aria-checked'),kr=await cle('radis'),kn=await cle('navet');
 for(const k of [kr,kn]){await p.locator(`.cr[data-k="${k}"]`).click();await at(p,450)}
 await p.evaluate(()=>{auxCourses([{id:'b',p:2}]);render()});await at(p,200);ok(await coche('radis')==='false'&&await coche('navet')==='true','plat ajouté : radis '+await coche('radis')+', navet '+await coche('navet'));
 await p.evaluate(()=>{sortDesCourses('a');render()});ok(!(await ls(p,'chk'))[kn],'coche gardée pour un plat retiré');await p.evaluate(()=>{auxCourses([{id:'a',p:6}]);render()});ok(await coche('navet')==='false','plat remis : déjà coché')},

// 6. L'assistant : un plat interdit n'est ni montré ni rangé dans la semaine, et la réponse va dans la conversation qui l'a demandée
async()=>{const p=await page({homeV2:1,me:0,ai,fyOff:1,pf3:pf(['arachides'],[]),chats:[{id:'c1',ts:9,msgs:[{role:'u',text:'La semaine ?'},{role:'a',text:'Voilà.',plan:[{day:0,id:'bo-bun'},{day:1,id:'omurice'}],done:{}}]}]});
 await p.click('[data-t="ai"]');await p.click('[data-cv]');await at(p,400);ok((await p.locator('#chat .mpr').allTextContents()).join().replace(/\s/g,'').length&&!/Bò|Bo bun|Bún/i.test((await p.locator('#chat .mpr').allTextContents()).join()),'plat interdit montré');
 await p.click('[data-cpl]');ok(Object.values(await ls(p,'week')).join()==='omurice','semaine : '+JSON.stringify(await ls(p,'week')));
 await p.route('https://relais.test/**',async r=>{await new Promise(k=>setTimeout(k,900));r.fulfill({json:{provider:'t',text:JSON.stringify({reply:'RÉPONSE UN'})},headers:{'access-control-allow-origin':'*'}}).catch(()=>{})});
 await p.evaluate(()=>{__d.chatSend('question un')});await at(p,150);await p.click('#chatNew2');await at(p,250);ok(await p.locator('.typing').count()===0,'attente affichée dans la nouvelle conversation');await at(p,1200);
 const C=await ls(p,'chats');ok(C.length===1&&C[0].msgs.at(-1).text==='RÉPONSE UN','réponse au mauvais endroit : '+JSON.stringify(C.map(c=>c.msgs.map(m=>m.text))))},

// 7. Un appareil manque : aucune recette proposée ne le réclame, quelle que soit la cuisson choisie. Tout y est : chaque cuisson reste cohérente.
async()=>{for(const [eq,rx] of [[{air:0},/air ?fryer|tiroir du|AIR FRY/i],[{plaq:0},/poêle|wok|casserole|cocotte/i]]){const p=await page({homeV2:1,eq});
  const L=await p.evaluate(()=>__d.R.filter(r=>eqOk(r)).map(r=>[r.id,stepsFor(r,modeDe(r)).map(x=>x.s)]));ok(L.length>60,'trop peu de recettes : '+L.length+' '+JSON.stringify(eq));
  const mal=L.flatMap(([id,S])=>S.filter(s=>rx.test(s)&&!/\b(four|grille-pain|micro-ondes)\b/i.test(s)).map(s=>id+' : '+s.slice(0,90)));ok(!mal.length,JSON.stringify(eq)+' encore demandé : '+mal.slice(0,4).join(' | '));await p.context().close()}
 const p=await page({homeV2:1}),mal=await p.evaluate(()=>__d.R.filter(r=>modes(r).alt==='poele').flatMap(r=>stepsFor(r,'poele').map(x=>x.s).filter(s=>/air ?fryer|tiroir du|AIR FRY/i.test(s)&&!/garde l'air fryer/.test(s)).map(s=>r.id+' : '+s.slice(0,90))));ok(!mal.length,'cuisson à la poêle qui parle d\'air fryer : '+mal.slice(0,4).join(' | '))},

// 8. Minuteur arrêté avant que le relais ait répondu : son alerte est annulée
async()=>{const c=await contexte(),vus=[];await c.addInitScript(()=>{const abo={toJSON:()=>({endpoint:'https://push.test/x'})};Object.defineProperty(navigator,'serviceWorker',{value:{controller:{},ready:Promise.resolve({pushManager:{getSubscription:async()=>abo}}),register:async()=>({}),addEventListener(){},getRegistration:async()=>null}});
   Object.defineProperty(window,'PushManager',{value:function(){}});Object.defineProperty(window,'Notification',{value:{permission:'granted'}})});
 await c.route('https://relais.test/**',async r=>{const u=new URL(r.request().url()).pathname;if(r.request().method()==='POST'&&/timer/.test(u)){vus.push(u.replace('/api','')+' '+(r.request().postDataJSON().id||''));if(!/cancel/.test(u))await new Promise(k=>setTimeout(k,600))}r.fulfill({json:{ok:1,id:'alerte-1'},headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}}).catch(()=>{})});
 const p=await page({homeV2:1,ai,fyOff:1},{ctx:c});await p.evaluate(()=>tmStart(5,'Riz · étape 1'));await at(p,200);await p.click('[data-tmt]');await p.click('[data-tmx]');await at(p,900);
 ok(vus.join()==='/timer ,/timer/cancel alerte-1','alerte d\'un minuteur arrêté : '+vus.join())},

// 9. Import raté : la cause, puis « Réessayer » reprend le même lien, même après avoir fermé l'app
async()=>{const p=await page({homeV2:1,me:0,ai,fyOff:1});let panne=1,envois=[];const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'},bonne={t:'Tarte retrouvée',l:1,a:['four'],cu:'fr',tm:30,i:[[2,'pc','pommes',0]],s:['Cuire.']};
 await p.route('https://relais.test/**',r=>{const q=r.request();if(q.method()==='POST')envois.push(q.postDataJSON().url);return r.fulfill({headers:H,json:q.method()==='POST'?{id:'imp-n'+envois.length}:panne?{status:'errored',error:'Error: Ce site ne répond pas.'}:{status:'complete',k:3,output:{recipe:bonne,ph:'',alts:[],src:'https://site.fr/tarte'}}})});
 await p.evaluate(()=>{__d.importLink('https://site.fr/tarte')});await p.waitForSelector('#jobRe',{timeout:6000});ok(/ne répond pas/.test(await p.evaluate(()=>document.body.innerText)),'cause absente');
 await p.evaluate(()=>localStorage.setItem('dinerApp.impJob',JSON.stringify({id:'imp-n1',at:Date.now(),url:1,lien:'https://site.fr/tarte'})));await p.reload();await p.waitForFunction(()=>localStorage.getItem('dinerApp.impJob')==='null',null,{timeout:6000});
 await at(p,300);if(!await p.locator('#jobRe:visible').count())await p.evaluate(()=>document.querySelector('#busy,#pill,.jobp')?.click());await p.waitForSelector('#jobRe');panne=0;await p.click('#jobRe');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('dinerApp.mine')||'[]').length,null,{timeout:6000});
 ok(envois.length===2&&envois.every(u=>u==='https://site.fr/tarte')&&(await ls(p,'mine'))[0].t==='Tarte retrouvée','nouvel essai : '+envois.join())},

// 10. Fin de recette : on ne demande que ce qui était à la maison, et ça part dans les courses
async()=>{const p=await page({homeV2:1,home:{Miel:1},mine:[rec('f',[[1,'cs','miel',0],[2,'','radis',0]])]});await p.evaluate(()=>openR('f'));await p.click('[data-ate]');await at(p,200);
 ok((await p.locator('#ateB [data-fin]').allTextContents()).join()==='Miel','fin de recette : '+(await p.locator('#ateB [data-fin]').allTextContents()).join());await p.click('#ateB [data-fin]');ok(!(await ls(p,'home')).Miel&&(await ls(p,'need')).Miel===1&&/à racheter/.test(await p.textContent('#ateB')),'produit fini pas à racheter');
 await p.evaluate(()=>closeR());const q=await page({homeV2:1,home:{},mine:[rec('f',[[2,'','radis',0]])]});await q.evaluate(()=>openR('f'));await q.click('[data-ate]');ok(await q.locator('#ateB').count()===0,'question sans réponse possible')}];
const N=process.argv.slice(2).map(Number);await Promise.all(essais.filter((f,i)=>!N.length||N.includes(i+1)).map(f=>f().catch(e=>ok(0,'essai interrompu : '+e.message.split('\n')[0]+' '+(e.stack.match(/t62\.js:\d+/)||'')))));
await T.fin()})();
