// Passage de l'ancien partage (Firebase) au nouveau : lu une fois, jamais réécrit, rien de perdu, aucune suppression annulée. À retirer avec ancien-partage.js.
(async()=>{const T=await require('./commun.js')(),{ok,ls,rec}=T,nouveau=require('./relais.js'),ai={u:'https://relais.test',k:'code-de-test-assez-long'},sync={k:'cle',p:'projet',f:'foyer',rt:'jeton'};
 const at=(p,ms)=>p.waitForTimeout(ms),hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h+':'+s.length};
 const doc=(k,v,t,del)=>({name:'projects/x/'+k,fields:{v:{stringValue:v==null?'':JSON.stringify(v)},t:{integerValue:String(t)},del:{booleanValue:!!del}}});
 // Une vraie image PNG d'un point, de la couleur demandée
 const z=require('zlib'),bloc=(t,d)=>{const y=Buffer.concat([Buffer.from(t),d]),L=Buffer.alloc(4),C=Buffer.alloc(4);L.writeUInt32BE(d.length);C.writeUInt32BE(z.crc32(y));return Buffer.concat([L,y,C])};
 const px=c=>'data:image/png;base64,'+Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),bloc('IHDR',Buffer.from([0,0,0,1,0,0,0,1,8,2,0,0,0])),bloc('IDAT',z.deflateSync(Buffer.from([0,...c]))),bloc('IEND',Buffer.alloc(0))]).toString('base64');
 const feu={k:[],r:[],etat:200,ecrits:0,lus:0};
 const tel=async(rel,init,net={})=>{const c=await T.b.newContext({serviceWorkers:'block',viewport:{width:393,height:852}});await T.relier(c,rel,()=>net.coupe?'coupe':undefined);
  await c.route(/googleapis\.com/,r=>{if(net.coupe)return r.abort();const u=r.request().url(),H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},J=(o,s=200)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(o)});if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
   if(feu.etat!==200)return J({error:{message:'non'}},feu.etat);if(/securetoken|identitytoolkit/.test(u))return J({id_token:'t',idToken:'t',refresh_token:'r',refreshToken:'r',expires_in:'3600',expiresIn:'3600'});if(r.request().method()!=='GET'){feu.ecrits++;return J({})}feu.lus++;return J({documents:/\/k\?/.test(u)?feu.k:feu.r})});
  const p=await T.page({ai,homeV2:1,...init},{ctx:c});return p};
 const fini=async(p,quoi)=>{for(let i=0;i<60;i++){if((await ls(p,'fy'))?.n)return at(p,200);await at(p,100)}ok(0,quoi+' : jamais relié : '+await p.evaluate(()=>etatPartage().t))};
 const j=(new Date().getDay()+6)%7,photo=px([200,30,30]),autre=px([30,200,30]);
 const r1=rec('perso-1',[[200,'g','Riz',0]],{t:'Riz de A',ph:photo}),r2=rec('perso-2',[[1,'pc','Œuf',0]],{t:'Recette supprimée ailleurs'}),r3=rec('perso-3',[[1,'pc','Oignon',0]],{t:'Vieille version'}),r3b={...r3,t:'Nouvelle version',ph:autre};
 // Ce que l'ancien partage contient : la semaine d'avant les dates, un stock plus récent que celui de A, une recette modifiée et une supprimée par B
 feu.k=[doc('home',{Riz:1,Miel:1,Thon:1},20),doc('favs',['bo-bun','ramen'],10),doc('week',{[j]:'pad-thai'},10),doc('cart',[{id:'couscous',p:2}],10),doc('hav',{},1)];
 feu.r=[doc('perso-1',r1,5),doc('perso-2',null,30,true),doc('perso-3',r3b,30)];
 const H=m=>hash(JSON.stringify(m)),commun={sync,syncR:{'perso-1':5,'perso-2':5,'perso-3':5},syncRH:{'perso-1':H(r1),'perso-2':H(r2),'perso-3':H(r3)}};
 const rel=await nouveau();

 // A : un favori ajouté sans avoir pu partir (syncD), un stock en retard sur l'ancien partage
 const A=await tel(rel,{...commun,home:{Riz:1},favs:['bo-bun','ramen','risotto-champignons'],week:{[j]:'pad-thai'},cart:[{id:'couscous',p:2}],mine:[r1,r2,r3],syncSent:{home:10,favs:10,week:10,cart:10},syncT:{home:10,favs:15},syncD:{favs:{'+risotto-champignons':'risotto-champignons'}}});await fini(A,'A');
 const cle=await A.evaluate(()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')});
 ok(JSON.stringify(Object.keys(await ls(A,'home')).sort())==='["Miel","Riz","Thon"]','A doit recevoir le dernier stock de l\'ancien partage '+JSON.stringify(await ls(A,'home')));
 ok(['bo-bun','ramen','risotto-champignons'].every(x=>JSON.stringify(rel.foyer().sql.exec("SELECT k FROM e WHERE v IS NOT NULL").toArray()).includes(x)),'A : un favori pas encore envoyé est perdu');
 ok((await ls(A,'week'))[cle]==='pad-thai','A : planning daté '+JSON.stringify(await ls(A,'week')));
 {const M=await ls(A,'mine');ok(M.length===2&&!M.some(m=>m.id==='perso-2')&&M.find(m=>m.id==='perso-3').t==='Nouvelle version','A : recettes reprises '+JSON.stringify(M.map(m=>[m.id,m.t])));ok(M.every(m=>/^f:[0-9a-f]{64}$/.test(m.ph)),'A : photos déposées au relais '+M.map(m=>(m.ph||'').slice(0,20)));
  ok(rel.foyer().sql.exec('SELECT count(*) c FROM p').toArray()[0].c===2,'deux photos gardées au relais');await A.evaluate(()=>openR('perso-1'));await at(A,500);ok(await A.evaluate(()=>{const i=document.querySelector('#sheet .sh-ph img');return i&&i.complete&&i.naturalWidth===1}),'la photo ne s\'affiche plus');await A.evaluate(()=>closeR())}
 ok(!await ls(A,'sync')&&!await ls(A,'syncRH')&&feu.ecrits===0,'ancien partage : effacé du téléphone, jamais réécrit '+feu.ecrits);

 // A continue avec le nouveau partage : il retire Riz et supprime sa première recette. B, encore sur l'ancienne version, ajoute un favori et change la semaine
 await A.evaluate(()=>{const b=document.createElement('button');b.dataset.hv='Riz';document.body.append(b);b.click();b.dataset.hv='';delete b.dataset.hv;b.dataset.ed='perso-1';b.click();b.remove()});await A.waitForSelector('#edDel');await A.click('#edDel');await at(A,1600);
 const favsB=['bo-bun','moules-marinieres'],semB={[j]:'bibimbap'};feu.k=[doc('home',{Riz:1,Miel:1,Thon:1},20),doc('favs',favsB,40),doc('week',semB,40),doc('cart',[{id:'couscous',p:2}],10)];
 const B=await tel(rel,{...commun,syncR:{'perso-1':5,'perso-2':30,'perso-3':30},syncRH:{'perso-1':H(r1),'perso-3':H(r3b)},home:{Riz:1,Miel:1,Thon:1,Feta:1},favs:favsB,week:semB,cart:[{id:'couscous',p:2}],mine:[r1,r3b],syncSent:{home:20,favs:40,week:40,cart:10},syncT:{home:45,favs:40,week:40},syncD:{home:{Feta:{s:1,v:1}}}});await fini(B,'B');await at(B,700);
 {const h=await ls(B,'home');ok(!h.Riz&&h.Miel&&h.Thon&&h.Feta,'B : le stock retiré par A revient, ou l\'ajout de B est perdu '+JSON.stringify(h));const f=await ls(B,'favs');ok(f.includes('moules-marinieres')&&f.includes('risotto-champignons')&&!f.includes('ramen'),'B : favoris '+JSON.stringify(f));
  ok((await ls(B,'week'))[cle]==='bibimbap','B : sa semaine '+JSON.stringify(await ls(B,'week')));ok(!(await ls(B,'mine')).some(m=>m.id==='perso-1'),'B : une recette supprimée par A revient');ok(rel.foyer().sql.exec('SELECT count(*) c FROM p').toArray()[0].c===2,'la même photo est gardée deux fois')}
 await A.evaluate(()=>partager({force:1}));await at(A,500);{const h=await ls(A,'home'),f=await ls(A,'favs');ok(!h.Riz&&h.Feta&&f.includes('moules-marinieres')&&!f.includes('ramen')&&(await ls(A,'week'))[cle]==='bibimbap','A et B ne sont pas d\'accord '+JSON.stringify([h,f]))}

 // Téléphone neuf, foyer encore vide : il retrouve l'ancien partage grâce au code gardé par le relais
 {const r=await nouveau();r.kv.set('synccfg',{v:Buffer.from(JSON.stringify(sync)).toString('base64')});const N=await tel(r,{});await fini(N,'téléphone neuf');ok((await ls(N,'favs'))?.includes('moules-marinieres')&&(await ls(N,'mine'))?.length===2,'téléphone neuf : rien repris de l\'ancien partage '+JSON.stringify(await ls(N,'favs')))}
 // Ancien partage en panne : on attend. Refus définitif : on fait sans.
 {feu.etat=503;const r=await nouveau(),P=await tel(r,{...commun,favs:['bo-bun'],mine:[r1]});await at(P,900);ok(!await ls(P,'fy')&&!!await ls(P,'sync')&&(await ls(P,'favs')).length===1&&/ancien partage/.test(await P.evaluate(()=>etatPartage().t)),'panne : doit attendre sans rien perdre');
  feu.etat=403;await P.evaluate(()=>partager({force:1}));await fini(P,'refus définitif');ok((await ls(P,'favs')).includes('bo-bun')&&(await ls(P,'mine')).length===1,'refus : données du téléphone gardées')}
 // Goûts jamais réglés dans l'ancien partage : A règle les siens après la mise à jour, le téléphone B mis à jour plus tard arrive avec les valeurs d'origine et ne les écrase pas
 {feu.etat=200;feu.r=[];feu.k=[doc('favs',['bo-bun'],10)];const r=await nouveau(),vieux={sync,favs:['bo-bun'],syncSent:{favs:10}},A=await tel(r,vieux);await fini(A,'goûts, A');
  await A.evaluate(()=>{const b=document.createElement('button');b.dataset.alg='arachides';b.dataset.i=0;document.body.append(b);b.click();delete b.dataset.alg;b.dataset.x='poivron';b.click();b.remove()});await A.evaluate(()=>partager({force:1}));
  const avant=JSON.stringify(await ls(A,'pf3'));const B=await tel(r,vieux);await fini(B,'goûts, B');await A.evaluate(()=>partager({force:1}));await at(A,300);
  for(const p of [A,B]){const P=await ls(p,'pf3');ok(P[0].alg.join()==='arachides'&&!P[0].excl.includes('poivron'),'valeurs d\'origine qui écrasent un réglage : '+JSON.stringify(P[0])+' avant '+avant.slice(0,160))}}
 // B mis à jour au marché, sans réseau : ce qu'il ajoute avant le premier contact s'ajoute à ce que A avait changé, sans rien annuler
 {feu.k=[doc('xtra',['Pain','Lessive'],50),doc('cart',[{id:'couscous',p:2}],10)];const r=await nouveau(),A=await tel(r,{sync,xtra:['Pain','Lessive'],cart:[{id:'couscous',p:2}],syncSent:{xtra:50,cart:10}});await fini(A,'marché, A');
  const net={coupe:1},B=await tel(r,{sync,xtra:['Pain'],cart:[{id:'couscous',p:2}],syncSent:{xtra:10,cart:10}},net);await at(B,700);await B.click('[data-t=cart]');await B.fill('#xIn','Couches bébé');await B.press('#xIn','Enter');await B.evaluate(()=>auxCourses([{id:'pad-thai',p:2}]));
  net.coupe=0;await B.evaluate(()=>dispatchEvent(new Event('online')));await fini(B,'marché, B');await B.evaluate(()=>partager({force:1}));await A.evaluate(()=>partager({force:1}));await at(A,300);
  for(const p of [A,B])ok((await ls(p,'xtra')).sort().join()==='Couches bébé,Lessive,Pain'&&(await ls(p,'cart')).map(x=>x.id).sort().join()==='couscous,pad-thai','changements faits sans réseau perdus : '+JSON.stringify([await ls(p,'xtra'),await ls(p,'cart')]))}
 await T.fin()})();
