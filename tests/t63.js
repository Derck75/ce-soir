// Partage arrêté puis repris, photos, premier contact, coches et quantités, maison sans certains appareils, écran « Ce soir » sur chaque iPhone.
(async()=>{const T=await require('./commun.js')(),{b,ok,ls,page,rec}=T,nouveau=require('./relais.js'),{devices}=require('playwright');
const ai={u:'https://relais.test',k:'code-de-test-assez-long'},at=(p,ms)=>p.waitForTimeout(ms),pf=(...A)=>A.map((alg,i)=>({name:'AB'[i],love:'',excl:[],allergy:'',lf:false,alg})),J=JSON.stringify;
const clic=(p,d)=>p.evaluate(d=>{const x=document.createElement('button');Object.assign(x.dataset,d);x.hidden=true;document.body.append(x);x.click();x.remove()},d);
const tel=async(rel,init={},avant)=>{const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,serviceWorkers:'block'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await T.relier(c,rel,avant);const p=await page({ai,homeV2:1,me:0,...init},{ctx:c});await at(p,500);return p};
const ech=async(...P)=>{for(const p of P){await p.evaluate(()=>partager({force:1}));await at(p,200)}};
const photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const glisser=(p,sel,dx)=>p.evaluate(([sel,dx])=>{const e=document.querySelector(sel),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+12,T=(t,X)=>{const o=new Touch({identifier:1,target:e,clientX:X,clientY:y});e.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[o],changedTouches:[o],bubbles:true,cancelable:true}))};T('touchstart',x);for(let i=1;i<=8;i++)T('touchmove',x+dx*i/8);T('touchend',x+dx)},[sel,dx]);
const reprise=async p=>{await clic(p,{sp:'sync'});await p.click('#fyGo');await at(p,700)};

const essais=[
// 1. B arrête le partage. Pendant ce temps A retire un favori, un plat et une recette, B ajoute un article. À la reprise rien de supprimé ne revient, rien d'ajouté ne se perd.
async()=>{const rel=await nouveau(),A=await tel(rel,{favs:['bo-bun','ramen'],cart:[{id:'couscous',p:2},{id:'pad-thai',p:2}],home:{Riz:1,Miel:1},mine:[rec('perso-1',[[1,'','radis',0]]),rec('perso-2',[[1,'','navet',0]])]});await ech(A);const B=await tel(rel);await ech(B);
 ok((await ls(B,'favs')).length===2&&(await ls(B,'mine')).length===2,'B n\'a pas tout reçu');await clic(B,{sp:'sync'});await B.click('#fyStop');
 await A.evaluate(()=>{sortDesCourses('pad-thai');document.querySelector('[data-t=rec]').click()});await clic(A,{f:'ramen'});await clic(A,{hv:'Riz'});await clic(A,{ed:'perso-1'});await A.waitForSelector('#edDel');await A.click('#edDel');await ech(A);
 await clic(B,{hv:'Miel'});await B.evaluate(()=>document.querySelector('[data-t=cart]').click());await B.fill('#xIn','Couches bébé');await B.press('#xIn','Enter');await at(B,1500);ok(!rel.foyer().sql.exec("SELECT k FROM e WHERE k LIKE '%Couches%'").toArray().length,'arrêté, B envoie encore');
 await reprise(B);await ech(B,A,B);
 for(const [n,p] of [['A',A],['B',B]]){const v={favs:await ls(p,'favs'),cart:(await ls(p,'cart')).map(x=>x.id),home:Object.keys(await ls(p,'home')),mine:(await ls(p,'mine')).map(m=>m.id),xtra:await ls(p,'xtra')};
  ok(J(v)===J({favs:['bo-bun'],cart:['couscous'],home:[],mine:['perso-2'],xtra:['Couches bébé']}),n+' après la reprise : '+J(v))}},

// 2. Un envoi coupé en route, puis le foyer effacé et rouvert par A : le changement de B part quand même
async()=>{const rel=await nouveau(),A=await tel(rel,{favs:['bo-bun']});await ech(A);let muet=0;const B=await tel(rel,{},()=>muet?'coupe':undefined);await ech(B);
 muet=1;await B.evaluate(()=>document.querySelector('[data-t=cart]').click());await B.fill('#xIn','Lessive');await B.press('#xIn','Enter');await at(B,1500);ok((await ls(B,'fyp'))?.ops?.length,'envoi en cours pas gardé');
 await clic(A,{sp:'sync'});await A.click('#fyDel');await A.click('#fyDel');await at(A,600);ok(/effacé/.test(await A.textContent('#fyE')),'effacement : '+await A.textContent('#fyE'));await A.click('#fyGo');await at(A,700);
 muet=0;await ech(B);if(await ls(B,'fyOff'))await reprise(B);await ech(B,A);
 for(const p of [A,B])ok((await ls(p,'xtra')).join()==='Lessive'&&(await ls(p,'favs')).join()==='bo-bun','envoi coupé perdu : '+J([await ls(p,'xtra'),await ls(p,'favs')]))},

// 3. Premier contact : allergies, articles, plats et semaine du téléphone qui arrive s'ajoutent, ce que le foyer a déjà ne change pas
async()=>{const rel=await nouveau(),j=n=>{const d=new Date();d.setDate(d.getDate()+n);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
 const A=await tel(rel,{pf3:pf(['moutarde'],[]),xtra:['Pain'],cart:[{id:'couscous',p:4}],week:{[j(0)]:'bo-bun'},home:{Riz:1}});await ech(A);
 const B=await tel(rel,{pf3:pf(['arachides'],['sésame']),xtra:['Lessive'],cart:[{id:'couscous',p:2},{id:'pad-thai',p:2}],week:{[j(0)]:'ramen',[j(2)]:'omurice'},home:{Miel:1},mine:[rec('perso-9',[[1,'','radis',0]],{ph:photo})]});await ech(B,A);
 for(const [n,p] of [['A',A],['B',B]]){const P=await ls(p,'pf3'),v=[P[0].alg.slice().sort().join(),P[1].alg.join(),(await ls(p,'xtra')).sort().join(),(await ls(p,'cart')).map(x=>x.id+x.p).sort().join(),J(await ls(p,'week')),Object.keys(await ls(p,'home')).join()];
  ok(J(v)===J(['arachides,moutarde','sésame','Lessive,Pain','couscous4,pad-thai2',J({[j(0)]:'bo-bun',[j(2)]:'omurice'}),'Riz']),n+' au premier contact : '+J(v))}
 ok(/^f:/.test((await ls(A,'mine'))[0]?.ph||''),'photo pas reçue')},

// 4. Même recette sur deux téléphones, photo d'un seul côté : elle reste
async()=>{const rel=await nouveau(),r=rec('perso-1',[[1,'','radis',0]]),A=await tel(rel,{mine:[r]});await ech(A);const B=await tel(rel,{mine:[{...r,ph:photo}]});await ech(B,A);
 for(const p of [A,B])ok(/^f:/.test((await ls(p,'mine'))[0].ph||''),'photo perdue : '+(await ls(p,'mine'))[0].ph)},

// 5. Tout effacer du relais : refusé tant qu'une photo ne peut pas revenir, faute de réseau. Une photo que le relais n'a plus ne bloque pas.
async()=>{const rel=await nouveau();let panne=0;const A=await tel(rel,{mine:[rec('perso-1',[[1,'','radis',0]],{ph:photo})]},q=>panne&&/\/photo\//.test(q.url())?panne:undefined);await ech(A);ok(/^f:/.test((await ls(A,'mine'))[0].ph),'photo pas déposée');
 await A.evaluate(()=>globalThis.caches?.delete('ce-soir-img'));const efface=async()=>{await clic(A,{sp:'sync'});await A.click('#fyDel');await A.click('#fyDel');await at(A,900)};
 panne='coupe';await efface();ok(rel.foyer().sql.exec('SELECT count(*) c FROM p').toArray()[0].c===1&&/^f:/.test((await ls(A,'mine'))[0].ph)&&!await ls(A,'fyOff'),'effacé alors que la photo ne revenait pas');
 panne=0;await A.evaluate(()=>globalThis.caches?.delete('ce-soir-img'));await efface();ok(/^data:/.test((await ls(A,'mine'))[0].ph)&&(await ls(A,'fyOff'))===1,'photo pas revenue : '+((await ls(A,'mine'))[0].ph||'').slice(0,30))},

// 6. Coches : + puis − sur les portions, plat mis en attente puis remis
async()=>{const p=await page({homeV2:1,home:{},mine:[rec('a',[[100,'g','radis',0],[0,'','aneth',0]]),rec('b',[[300,'g','radis',0]])],cart:[{id:'a',p:2},{id:'b',p:2}]});await p.click('[data-t=cart]');
 const coche=async n=>p.evaluate(n=>[...document.querySelectorAll('.cr[data-k]')].find(x=>x.textContent.toLowerCase().includes(n)).getAttribute('aria-checked'),n),pers=async d=>{await p.click(`[data-cpp="b"][data-dv="${d}"]`);await at(p,80)};
 for(const n of ['radis','aneth']){await p.locator('.cr[data-k]',{hasText:new RegExp(n,'i')}).click();await at(p,450)}ok(J((await ls(p,'chk')))===J({'m:radi|g':{q:400},'m:aneth|':1}),'coches : '+J(await ls(p,'chk')));
 ok(!/tout est à la maison/i.test(await p.textContent('#app'))&&await p.locator('#cartDone').count()===1,'tout est dans le panier, pas à la maison');
 await pers(1);ok(await coche('radis')==='false','il en faut plus : encore coché');await pers(-1);ok(await coche('radis')==='true'&&await coche('aneth')==='true','quantité revenue : coche perdue');
 await glisser(p,'[data-sw="b"]',220);await at(p,900);ok((await ls(p,'cart')).find(x=>x.id==='b').off===1&&await coche('radis')==='true'&&/^\s*Annuler/.test(await T.toast(p)),'mis en attente : '+await T.toast(p));
 await glisser(p,'[data-sw="b"]',220);await at(p,900);ok(!(await ls(p,'cart')).find(x=>x.id==='b').off&&await coche('radis')==='true','plat remis : à acheter de nouveau');
 const f=await p.evaluate(()=>JSON.stringify(bkData()));ok(JSON.parse(f).chk['m:radi|g'].q===400,'coche sans quantité dans la sauvegarde')},

// 7. Vieille sauvegarde : l'avis de l'autre profil et la photo refaite restent
async()=>{const p=await page({homeV2:1,me:0,vt:{'bo-bun':{0:1}},gph:{ramen:'9.neuve'}});const vieille=J({v:2,at:'2026-12-01',vt:{'bo-bun':{0:-1,1:-1},ramen:{1:1}},gph:{ramen:'1.vieille','perso-z':'1.a'}});
 await Promise.all([p.waitForEvent('load',{timeout:15000}),p.evaluate(s=>{__d.doImport(new File([s],'x.json'))},vieille).catch(()=>{})]);await at(p,300);const v=[await ls(p,'vt'),await ls(p,'gph')];ok(J(v)===J([{'bo-bun':{0:1,1:-1},ramen:{1:1}},{ramen:'9.neuve','perso-z':'1.a'}]),'avis et photos : '+J(v))},

// 8. « J'ai que ça » ne demande jamais un appareil absent
async()=>{const noms=['Riz','Pâtes','Frites','Saumon','Aiguillettes de poulet','Brocolis','Sauce soja / Maggi','Miel','Lait de coco','Curry','Coulis de tomate','Pesto'],stock=Object.fromEntries(noms.map(x=>[x,1]));
 for(const [eq,rx] of [[{plaq:0},/poêle|casserole|frémir|feu doux|à l'eau salée|bouillante salée, temps/i],[{air:0},/air fryer|tiroir/i],[{plaq:0,air:0},/poêle|casserole|frémir|feu doux|air fryer|tiroir/i],[{micro:0},/micro-ondes/i]]){const p=await page({homeV2:1,home:stock,homeX:noms,eq});
  const R=await p.evaluate(()=>[['Riz','Saumon'],['Pâtes','Aiguillettes de poulet'],['Frites','Saumon','Brocolis'],['Riz'],['Frites'],['Saumon'],['Pâtes']].map(s=>[s.join('+'),vfCompose(s)?.s||null]));
  const mal=R.flatMap(([s,L])=>(L||[]).filter(x=>rx.test(x)).map(x=>s+' : '+x));ok(!mal.length,J(eq)+' demandé quand même : '+mal.join(' | '));
  if(eq.plaq===0){ok(R.find(x=>x[0]==='Riz')[1],'riz impossible sans plaques');ok(!R.find(x=>x[0]==='Pâtes')[1],'pâtes sans plaques')}if(eq.plaq===0&&eq.air===0)ok(!R.find(x=>x[0]==='Saumon')[1],'saumon sans rien pour le cuire');await p.context().close()}
 const p=await page({homeV2:1,home:stock,homeX:noms}),s=await p.evaluate(()=>vfCompose(['Riz','Saumon']).s);ok(/micro-ondes, ou riz cuit/.test(s[0])&&s.length===4,'maison équipée : '+J(s))},

// 9. Écran « Ce soir » : sur chaque iPhone, encoche et barre du bas comprises, « Cuisiner ça » est entier au-dessus de la barre ; les raccourcis aussi dès qu'il y a la place
async()=>{await Promise.all([['17 Pro Max',440,956,62,34,1],['17',402,874,62,34,1],['15',393,852,59,34,1],['13 mini',375,812,50,34,1],['SE',375,667,20,0,0],['15 dans Safari',393,660,0,0,0]].map(async([n,w,h,sat,sab,tout])=>{const p=await page({homeV2:1},{viewport:{width:w,height:h}});
  await p.addStyleTag({content:`:root{--sat:${sat}px!important;--sab:${sab}px!important}`});await at(p,300);
  const m=await p.evaluate(()=>{const y=s=>document.querySelector(s).getBoundingClientRect();return{barre:y('.tabs').top,go:y('.pact').bottom,rac:y('.tiles').bottom,large:document.documentElement.scrollWidth}});
  ok(m.go<=m.barre,n+' : « Cuisiner ça » sous la barre '+J(m));if(tout)ok(m.rac<=m.barre,n+' : raccourcis sous la barre '+J(m));ok(m.large<=w,n+' : déborde '+m.large);await p.context().close()}))},

// 10. B a une recette ouverte, puis en cuisine, quand A la supprime : B peut finir, elle disparaît une fois refermée. Une carte restée à l'écran ne bloque rien.
async()=>{const rel=await nouveau(),A=await tel(rel,{mine:[rec('perso-1',[[1,'','radis',0]],{t:'Radis au beurre',s:['Laver.','Trancher.','Servir.']}),rec('perso-2',[[1,'','navet',0]])]});await ech(A);const B=await tel(rel);await ech(B);const err=[];B.on('pageerror',e=>err.push(e.message));
 await clic(B,{o:'perso-1'});await at(B,400);await A.click('[data-t=rec]');await clic(A,{ed:'perso-1'});await A.waitForSelector('#edDel');await A.click('#edDel');await ech(A,B);
 await B.evaluate(()=>document.getElementById('pp').click());ok(/Radis au beurre/.test(await B.textContent('#sheet')),'recette ouverte devenue vide');
 await B.evaluate(()=>document.getElementById('ckGo').click());await at(B,300);await B.evaluate(()=>document.getElementById('ckN').click());await at(B,300);ok(/Trancher/.test(await B.textContent('#cook')),'cuisine interrompue');
 await B.evaluate(()=>{closeCook();closeR()});await at(B,500);await B.click('[data-t=rec]');await at(B,200);ok(!await B.locator('[data-o="perso-1"]').count(),'recette supprimée encore proposée');
 await clic(B,{o:'perso-1'});await at(B,300);ok(!await B.locator('#sheet.on').count(),'fiche vide ouverte');await clic(B,{o:'perso-2'});await at(B,300);ok(/perso-2/.test(await B.textContent('#sheet')),'plus rien ne s\'ouvre');ok(!err.length,'erreur : '+err[0])}];
const N=process.argv.slice(2).map(Number);await Promise.all(essais.filter((f,i)=>!N.length||N.includes(i+1)).map(f=>f().catch(e=>ok(0,'essai interrompu : '+e.message.split('\n')[0]+' '+(e.stack.match(/t63\.js:\d+/)||'')))));
await T.fin()})();
