// Partage entre deux téléphones, contre le vrai code du relais : rien ne se perd, rien ne revient d'entre les morts
(async()=>{const T=await require('./commun.js')(),{ok,ls,rec}=T,nouveau=require('./relais.js'),ai={u:'https://relais.test',k:'code-de-test-assez-long'};
 const at=(p,ms=300)=>p.waitForTimeout(ms),egal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Un téléphone : ses propres données, relié au relais. regle.avant peut couper ou perdre une réponse
 const tel=async(rel,init={})=>{const c=await T.b.newContext({serviceWorkers:'block',viewport:{width:393,height:852}}),regle={vus:[]};await T.relier(c,rel,q=>{regle.vus.push([q.url().slice(19),(q.postData()||'').length]);return regle.avant?.(q)});
  const p=await T.page({ai,home:{},homeV2:1,...init},{ctx:c});p.regle=regle;return p};
 const agir=(p,d)=>p.evaluate(d=>{const b=document.createElement('button');Object.assign(b.dataset,d);if(d.id)b.id=d.id;document.body.append(b);b.click();b.remove()},d);
 const echange=async(...P)=>{for(const p of P)await p.evaluate(async()=>{await enCours_();await partager({force:1})})};
 const attendre=async(p,f,quoi,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await at(p,100)}ok(0,quoi);return false};
 // « partager » rend l'échange en cours : l'attendre d'abord, puis en lancer un vrai
 const pret=p=>p.evaluate(()=>{window.enCours_=()=>partager({force:1})});

 // 1. Le premier téléphone remplit le foyer, le second le rejoint et y ajoute ce qu'il est seul à avoir
 let rel=await nouveau();
 const A=await tel(rel,{favs:['bo-bun'],cart:[{id:'pad-thai',p:2}],xtra:['Pain'],home:{Riz:1}});await pret(A);await attendre(A,async()=>(await ls(A,'fy'))?.n===1,'le premier téléphone ne crée pas le foyer');
 const B=await tel(rel,{favs:['ramen'],cart:[{id:'couscous',p:4}],mine:[rec('perso-b',[[100,'g','Riz',0]],{a:[]})]});await pret(B);await attendre(B,async()=>(await ls(B,'fy'))?.n===2,'le second ne rejoint pas');
 ok(egal(await ls(B,'favs'),['bo-bun','ramen'])&&egal(await ls(B,'cart'),[{id:'pad-thai',p:2},{id:'couscous',p:4}]),'second téléphone : favoris et plats réunis '+JSON.stringify([await ls(B,'favs'),await ls(B,'cart')]));
 await echange(A);ok((await ls(A,'mine'))?.[0]?.id==='perso-b','la recette du second arrive chez le premier');ok(await A.evaluate(()=>__d.R.some(r=>r.id==='perso-b')),'et dans la liste des recettes');

 // 2. Changements croisés au même instant, sans attendre : l'ancien partage en perdait 2 sur 12
 const mots=['Frites','Miel','Curry','Pesto','Thon','Maïs','Feta','Skyr','Semoule','Panko / chapelure','Moutarde','Ketchup'];
 for(let k=0;k<12;k+=2)await Promise.all([agir(A,{hv:mots[k]}),agir(B,{hv:mots[k+1]})]);
 await at(A,1500);await echange(A,B,A,B);
 for(const [n,p] of [['A',A],['B',B]]){const h=await ls(p,'home');ok(mots.every(m=>h[m]===1)&&h.Riz===1,n+' : des changements croisés sont perdus '+JSON.stringify(Object.keys(h)))}
 // Le même article changé des deux côtés : le dernier arrivé gagne, les deux téléphones finissent d'accord
 await Promise.all([agir(A,{hv:'Miel'}),agir(B,{hv:'Miel'}),agir(B,{hv:'Miel'})]);await at(A,1300);await echange(A,B,A,B);ok(egal(Object.keys(await ls(A,'home')).sort(),Object.keys(await ls(B,'home')).sort()),'les deux téléphones ne sont pas d\'accord');

 // 3. Réponse perdue : l'envoi repart tel quel et n'efface pas ce que l'autre a changé entre-temps
 {let perdu=0;A.regle.avant=q=>/foyer$/.test(q.url())&&(q.postData()||'').includes('"ops"')&&!perdu++?'perdu':undefined;
  await agir(A,{hv:'Tortillas'});await at(A,1400);ok((await ls(A,'fyp'))?.ops?.length,'l\'envoi sans réponse n\'est pas gardé');
  await echange(B);ok((await ls(B,'home')).Tortillas===1,'le changement était bien arrivé');await agir(B,{hv:'Tortillas'});await at(B,1300);ok(!(await ls(B,'home')).Tortillas,'l\'autre l\'a retiré');
  await echange(A,B);ok(!(await ls(A,'home')).Tortillas&&!(await ls(B,'home')).Tortillas,'l\'envoi rejoué a écrasé le changement de l\'autre');ok(!await ls(A,'fyp')&&perdu>=1,'l\'envoi en cours reste bloqué');A.regle.avant=null}

 // 4. Hors connexion : tout est gardé, la ligne le dit, puis tout part au retour
 {await A.click('[data-t="cart"]');await A.context().setOffline(true);await A.evaluate(()=>dispatchEvent(new Event('offline')));await agir(A,{hv:'Sardines'});await agir(A,{f:'risotto-champignons'});await A.fill('#xIn','Lessive');await A.press('#xIn','Enter');await at(A,400);
  const l=await A.evaluate(()=>{const e=document.querySelector('[data-fy]');return e&&!e.hidden?e.textContent:''});ok(/^Hors connexion/.test(l)&&/3 changements|4 changements/.test(l),'ligne hors connexion : « '+l+' »');
  await A.context().setOffline(false);await A.evaluate(()=>dispatchEvent(new Event('online')));await at(A,700);await echange(A,B);ok((await ls(B,'home')).Sardines===1&&(await ls(B,'xtra')).includes('Lessive')&&(await ls(B,'favs')).includes('risotto-champignons'),'les changements faits hors connexion ne sont pas arrivés');
  ok(await A.evaluate(()=>document.querySelector('[data-fy]').hidden),'la ligne reste affichée une fois reconnecté')}

 // 5. Supprimer se propage et ne revient pas ; annuler aussi
 {await A.evaluate(()=>{const b=document.createElement('button');b.dataset.ed='perso-b';document.body.append(b);b.click();b.remove()});await A.waitForSelector('#edDel');await A.click('#edDel');await at(A,1400);await echange(A,B,A,B);
  ok(!(await ls(B,'mine')).length&&!(await ls(A,'mine')).length&&!await B.evaluate(()=>__d.R.some(r=>r.id==='perso-b')),'une recette supprimée revient')}

 // 6. Un changement fait pendant l'échange n'est pas oublié
 {let lent=1;A.regle.avant=async q=>{if(/foyer$/.test(q.url())&&lent){lent=0;await at(A,700)}};await agir(A,{hv:'Crevettes'});await at(A,1150);await agir(A,{hv:'Brocolis'});await at(A,2200);A.regle.avant=null;await echange(A,B);const h=await ls(B,'home');ok(h.Crevettes&&h.Brocolis,'changement fait pendant l\'échange perdu '+JSON.stringify(h))
  // Même produit : l'autre l'a retiré, on le remet pendant que la réponse arrive. Le dernier geste reste à l'écran et gagne.
  await agir(B,{hv:'Skyr'});await at(B,1300);ok(!(await ls(B,'home')).Skyr,'B retire Skyr');lent=1;A.regle.avant=async q=>{if(/foyer$/.test(q.url())&&lent){lent=0;await at(A,500)}};A.evaluate(()=>{partager({force:1})});await at(A,150);await agir(A,{hv:'Skyr'});await agir(A,{hv:'Skyr'});await at(A,1700);A.regle.avant=null;
  ok((await ls(A,'home')).Skyr===1,'le geste fait pendant l\'échange est annulé à l\'écran');await echange(A,B);ok((await ls(B,'home')).Skyr===1,'et n\'arrive pas chez l\'autre')}

 // 7. Au repos : quelques octets, quelles que soient les recettes
 {const r=await fetch(rel.url+'/api/foyer',{method:'POST',headers:{'x-app-token':rel.code},body:JSON.stringify({ep:(await ls(A,'fy')).ep,n:(await ls(A,'fy')).n})});const t=await r.text();ok(t.length<120,'échange au repos : '+t.length+' caractères')}

 // 8. Code refusé : on arrête d'appeler ; relais pas à jour : on le dit et on garde tout
 {const C=await tel(await nouveau({code:'un-autre-code-assez-long'}),{favs:['bo-bun']});await at(C,1200);const n=C.regle.vus.length;await agir(C,{f:'ramen'});await at(C,1500);ok(n===1&&C.regle.vus.length===1,'code refusé : appels répétés '+C.regle.vus.length);await C.click('#goSet');ok(/Code refusé/.test(await C.textContent('[data-sp="sync"]')),'le refus n\'est pas expliqué');await C.context().close();
  const D=await tel(await nouveau({env:{FOYER:null}}),{favs:['bo-bun']});await at(D,1200);await D.click('#goSet');ok(/mis à jour/.test(await D.textContent('[data-sp="sync"]'))&&(await ls(D,'favs')).length===1,'ancien relais : '+await D.textContent('[data-sp="sync"]'));await D.context().close()}

 // 9. Données piégées venues du relais : rien ne s'exécute, le bon reste est gardé
 {const X='"><img src=x onerror="window.PWN=1">',F=rel.foyer(),f=await ls(B,'fy');F.echange({ep:f.ep,n:f.n,dev:'pirate',lot:1,ops:[[['cart','bar-four'],{p:X}],[['homeX',X],1],[['home',X],1],[['homeX','Miso'],1],[['pf3','0','name'],X],[['week','2026-12-26'],X],[['gph','bo-bun'],X],[['vt','__proto__x','0'],1],[['r','piege'],{t:X,ph:X,d:X,i:[[1,X,X,0]],s:[X],alts:[{thumb:X,full:X}]}],[['r','vide'],'texte'],[['xtra','Sel'],{a:1}]]});
  await echange(B);for(const t of ['cart','week','rec','home'])await agir(B,{t}),await at(B,120);await B.evaluate(()=>openR('piege'));await at(B,400);ok(!await B.evaluate(()=>window.PWN||Object.prototype[0]),'code reçu par le partage exécuté');ok((await ls(B,'homeX')).includes('Miso')&&!await ls(B,'mine').then(L=>L.some(m=>m.id==='vide')),'tri des données reçues');await B.evaluate(()=>closeR());await at(B,800)}

 // 10. Stockage plein à la réception : rien n'est noté comme reçu, donc rien ne sera pris pour une suppression
 {const F=rel.foyer(),f=await ls(B,'fy');F.echange({ep:f.ep,n:f.n,dev:'gros',lot:1,ops:[[['r','grosse'],{t:'Grosse recette',i:[[1,'pc','Œuf',0]],s:['Cuire.']}]]});
  await B.evaluate(()=>{const o=Storage.prototype.setItem;window._o=o;Storage.prototype.setItem=function(k,v){if(k==='dinerApp.mine')throw new DOMException('x','QuotaExceededError');return o.call(this,k,v)}});
  await echange(B);ok((await ls(B,'fy')).n===f.n&&!(await ls(B,'mine')).some(m=>m.id==='grosse'),'plein : pris pour reçu');await B.evaluate(()=>{Storage.prototype.setItem=window._o});await echange(B);ok((await ls(B,'mine')).some(m=>m.id==='grosse'),'plein puis libre : la recette n\'arrive pas')}

 // 11. Base du relais perdue : le premier téléphone qui passe la remplit, l'autre la rejoint sans rien perdre
 {const rel2=await nouveau();for(const p of [A,B]){await p.context().unroute('https://relais.test/**');await T.relier(p.context(),rel2)}
  await echange(A);const n1=(await ls(A,'fy')).n;await echange(B,A);ok(n1===1&&(await ls(A,'fy')).ep===(await ls(B,'fy')).ep,'nouveau foyer '+n1);
  for(const p of [A,B])ok((await ls(p,'favs')).includes('bo-bun')&&(await ls(p,'home')).Crevettes===1&&(await ls(p,'mine')).some(m=>m.id==='grosse'),'base perdue : données perdues');rel=rel2}

 // 12. Sauvegarde : les photos gardées au relais y reviennent ; à l'import, elles retournent au relais, ou la recette arrive sans elles si le téléphone est plein
 {const px='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',r=await nouveau(),C=await tel(r,{mine:[rec('perso-ph',[[1,'pc','Œuf',0]],{ph:px})]});await attendre(C,async()=>/^f:[0-9a-f]{64}$/.test((await ls(C,'mine'))[0].ph),'photo d\'une recette perso déposée au relais');
  const txt=await C.evaluate(async()=>await (await __d.bkPrepare()).text()),o=JSON.parse(txt);ok(o.mine[0].ph===px&&!o.ai&&!o.fy,'sauvegarde : photo présente, code du relais absent');
  const D=await tel(r,{fyOff:1});await D.evaluate(()=>localStorage.removeItem('dinerApp.fyOff'));await D.evaluate(t=>{__d.doImport(new File([t],'x'))},txt);await at(D,1300);ok(/^f:/.test((await ls(D,'mine'))?.[0]?.ph||''),'import : photo au relais');
  const E=await T.page({});await E.addInitScript(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='dinerApp.mine'&&/data:/.test(v))throw new DOMException('x','QuotaExceededError');return o.call(this,k,v)}});await E.reload();await at(E,300);await E.evaluate(t=>{__d.doImport(new File([t],'x'))},txt);await at(E,1100);ok((await ls(E,'mine'))?.length===1&&/sans 1 photo/.test(await T.toast(E)),'import sur un téléphone plein : '+await T.toast(E));
  for(const p of [C,D,E])await p.close()}

 // 13. Tout effacer : l'autre téléphone arrête, garde tout, et peut rouvrir
 {await A.evaluate(()=>{closeR()});await agir(A,{t:'home'});await A.click('#goSet');await A.click('[data-sp="sync"]');await A.click('#fyDel');ok(!(await ls(A,'fyOff')),'effacé sans confirmation');await A.click('#fyDel');await attendre(A,async()=>await ls(A,'fyOff')===1,'effacer');
  ok(rel.foyer().sql.exec('SELECT count(*) c FROM e').toArray()[0].c===0,'le relais garde des données');await echange(B);ok(await ls(B,'fyOff')===1&&(await ls(B,'favs')).includes('bo-bun'),'l\'autre téléphone doit s\'arrêter et garder ses données');
  await A.click('#fyGo');await attendre(A,async()=>(await ls(A,'fy'))?.n>=1,'rouvrir le partage');ok(rel.foyer().sql.exec('SELECT count(*) c FROM e WHERE v IS NOT NULL').toArray()[0].c>10,'le foyer rouvert est vide')}
 await T.fin()})();
