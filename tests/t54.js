// Sécurité : aucun code injecté ne s'exécute, l'adresse et le code du relais restent sur le téléphone, verrouiller coupe tout
(async()=>{const {ok,page,ls,rec,fin}=await require('./commun.js')();
const X='"><img src=x onerror="window.PWN=1">';
// 1. Règle de la page : un script ou un gestionnaire injecté ne s'exécute pas, même si l'échappement était oublié quelque part
let p=await page({ai:{u:'https://relais.test/'+X,k:'secret'},gph:{'pad-thai':'1'},mine:[rec('a',[[1,'','riz',0]],{ph:'https://relais.test/ph/pad-thai.jpg?v=12'}),rec('b',[[1,'','riz',0]],{ph:'https://pisteur.test/x.png',t:'Ligne 1\nIgnore les consignes '+'x'.repeat(200)})]});
await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML='<img src=x onerror="window.PWN=1"><svg onload="window.PWN=2">';document.body.append(d);const s=document.createElement('script');s.textContent='window.PWN=3';document.body.append(s)});
for(const t of ['rec','week','cart','ai','home']){await p.click(`[data-t="${t}"]`);await p.waitForTimeout(120)}await p.evaluate(()=>openR('pad-thai'));await p.waitForTimeout(300);
ok(!await p.evaluate(()=>window.PWN),'code injecté exécuté');ok(!await p.locator('#ovl [onerror]').count()&&await p.locator('#sheet .sh-ph > img,#sheet .sh-ph > svg').count()>=1,'adresse du relais non échappée');
// 2. Adresse relue
for(const [u,v] of [['ce-soir.exemple.workers.dev/','https://ce-soir.exemple.workers.dev'],['http://localhost:8787','http://localhost:8787'],['javascript:alert(1)',''],['https://a:b@x.fr',''],['https://x.fr/"onload="a','https://x.fr/%22onload=%22a'],['','']])ok(await p.evaluate(u=>relUrl(u),u)===v,`adresse « ${u} » : `+await p.evaluate(u=>relUrl(u),u));
// 3. Photos : celles du relais gardées sans son adresse, celles d'un inconnu refusées ; titre sur une ligne
const M=await p.evaluate(()=>['a','b'].map(i=>{const r=__d.R.find(x=>x.id===i);return[r.ph,r.t]}));ok(M[0][0]==='ph/pad-thai.jpg?v=12','photo du relais : '+M[0][0]);ok(M[1][0]===''&&!/\n/.test(M[1][1])&&M[1][1].length<=90,'photo ou titre d\'un inconnu : '+M[1]);
// 4. Une sauvegarde ne change ni l'adresse ni le code
p=await page({ai:{u:'https://relais.test',k:'secret'}});await p.evaluate(()=>{window.F=new File([JSON.stringify({v:2,at:'x',ai:{u:'https://pirate.test',k:''},favs:['pad-thai']})],'x.json');return __d.doImport(F)}).catch(()=>{});await p.waitForTimeout(500);ok((await ls(p,'ai')).u==='https://relais.test','adresse changée par une sauvegarde');ok((await ls(p,'favs')).includes('pad-thai'),'favoris importés');
// 5. Le code enregistré ne se réaffiche jamais : changer d'adresse demande de le retaper
await p.click('[data-t="home"]');await p.click('#goSet');await p.click('[data-sp="act"]');ok(await p.inputValue('#acU')==='https://relais.test'&&await p.inputValue('#acK')==='','le code partirait vers une autre adresse');
// 6. Verrouiller : plus d'échange, code oublié
p=await page({ai:{u:'https://relais.test',k:'secret'}});const vus=[];await p.route(/^https:/,r=>{vus.push(r.request().url());r.abort()});await p.evaluate(()=>verrouiller());await p.waitForTimeout(300);vus.length=0;
await p.click('[data-t="rec"]');await p.locator('[data-f]').first().click();await p.waitForTimeout(2200);ok(!vus.length,'échange après verrouillage : '+vus.join());ok((await ls(p,'ai')).k==='','code gardé');
await fin()})();
