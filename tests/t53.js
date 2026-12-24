// Allergies : lues dans les ingrédients même sans étiquette, respectées partout, jamais envoyées avec un prénom
(async()=>{const {ok,page,ls,rec,fin}=await require('./commun.js')();
const pf=(a,b={})=>[{name:'Zoé',love:'riz',excl:[],allergy:'',lf:false,...a},{name:'Max',love:'',excl:[],allergy:'',lf:false,...b}];
let p=await page({pf3:pf({alg:['arachides']}),me:0,mine:[rec('satay',[[2,'cs','beurre de cacahuète',0]]),rec('cache',[[200,'g','riz',0]],{s:['Parsème de cacahuètes.']}),rec('saine',[[200,'g','riz',0]])],week:{0:'pad-thai'}});
// 1. Reconnaissance : ce qui doit être vu, ce qui ne doit pas l'être
const cas=[['pâte de curry massaman','arachides',1],['semoule','mollusques',0],['champignons','fruits à coque',0],['pâte de tamarin','soja',0],['nouilles de riz','gluten',0],['nouilles de blé','gluten',1],['lait de coco','lait',0],['crème sans lactose','lait',1],['crème sans lactose','lactose',0],['noix de Saint-Jacques','fruits à coque',0],['noix de Saint-Jacques','mollusques',1],['noix de muscade','fruits à coque',0],['noix de cajou','fruits à coque',1],['nuoc-mâm','poisson',1],['mayo + sriracha','œufs',1],['sauce soja','gluten',1],['vinaigre de riz ou cidre','alcool',0],['sucre glace','lait',0],['lardons de volaille','porc',0],['bouillon de volaille','céleri',1],['huile de sésame','sésame',1],['moules','mollusques',1]];
for(const [n,t,v] of cas)ok(await p.evaluate(([n,t])=>porte(n,t),[n,t])===!!v,`« ${n} » et ${t}`);
// 2. Toutes les recettes livrées qui en contiennent sont écartées, dans chaque écran
const vus=async()=>p.evaluate(()=>[...document.querySelectorAll('[data-o]')].map(e=>e.dataset.o));const noix=['pad-thai','bo-bun','massaman','bao-poulet','satay','cache'];
await p.click('[data-t="rec"]');await p.click('[data-rf="all"]');let L=await vus();ok(L.includes('saine')&&!L.some(x=>noix.includes(x)),'Recettes : '+L.filter(x=>noix.includes(x)));
await p.fill('#q','pad');ok(!(await vus()).includes('pad-thai'),'recherche');
for(let k=0;k<25;k++){const i=await p.evaluate(()=>[pickFor(5)?.id,...wkSugg(5).map(r=>r.id)]);if(i.some(x=>noix.includes(x))){ok(false,'semaine propose '+i);break}}
await p.evaluate(()=>openR('pad-thai'));ok(/Contient : arachides/.test(await p.textContent('#sheet')),'la fiche ne prévient pas');
// 3. Remplaçants : pas de beurre de cacahuète à la place du miso
await p.evaluate(()=>{closeR();openR('cabillaud-miso')});const mi=await p.evaluate(()=>__d.R.find(r=>r.id==='cabillaud-miso').i.findIndex(x=>/miso/.test(x[2])));await p.evaluate(i=>subPop(i),mi);ok(!/cacahu/i.test(await p.textContent('#sbp')),'remplaçant à l\'arachide proposé');
await p.evaluate(()=>{popClose(document.getElementById('sbp'));closeR()});
// 4. Texte envoyé aux IA : allergie dite, prénoms absents
const c=await p.evaluate(()=>ctxTastes());ok(/ALLERGIE[^;]*arachides/.test(c)&&!/Zoé|Max/.test(c),'contexte IA : '+c);
// 5. L'assistant ne peut pas imposer un plat interdit, et sa recette inventée est signalée
await p.evaluate(()=>{const t='Voici.';localStorage.setItem('dinerApp.chats',JSON.stringify([{id:'c1',ts:9,msgs:[{role:'u',text:'?'},{role:'a',text:t+' Parfait pour personne 1.',picks:[{id:'pad-thai',why:'x'},{id:'saine',why:'y'}],plan:[],cart:[],finished:[],recipe:{t:'Poulet satay',i:[[2,'cs','cacahuètes',0]],s:['Cuire']}}]}]))});await p.reload();await p.waitForTimeout(300);await p.evaluate(()=>cvOpen('c1'));
const T=await p.textContent('#chat');ok(!/Pad thaï/.test(T)&&/saine/.test(T),'plat interdit proposé par l\'assistant');ok(/Contient : arachides/.test(T),'recette inventée non signalée');ok(/pour Zoé/.test(T),'prénom non remis : '+T.slice(0,80));
// 6. Réglages : cocher, et écrire « allergie aux noix »
p=await page({pf3:pf({allergy:'Sans lactose (lait et crème sans lactose)',lf:true}),me:0});await p.evaluate(()=>{document.querySelector('#goSet').click()});await p.click('[data-sp="gouts"]');await p.click('[data-gs="reg"]');
ok(await p.locator('[data-alg][aria-pressed="true"]').count()===0,'« sans lactose » ne doit pas cocher le lait');await p.click('[data-alg="sésame"]');ok((await ls(p,'pf3'))[0].alg.join()==='sésame','case cochée non gardée');
await p.fill('#al0','allergie aux noix');await p.locator('#al0').blur();await p.waitForTimeout(100);ok((await ls(p,'pf3'))[0].alg.join()==='sésame,fruits à coque','« allergie aux noix » : '+(await ls(p,'pf3'))[0].alg);ok(await p.locator('[data-alg="fruits à coque"][aria-pressed="true"]').count()===1,'case non cochée à l\'écran');
await fin()})();
