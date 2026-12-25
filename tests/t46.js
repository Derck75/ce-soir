// Nouveaux écrans : photos IA, minuteur pastille, conversations, choix air fryer/poêle, champ lien.
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});let bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
for(const dark of [0,1]){const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
let gen=0;await p.route('https://relais.test/**',async r=>{const u=r.request().url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(u.endsWith('/gen')){gen++;if(gen>3)return r.fulfill({status:429,contentType:'application/json',headers:H,body:JSON.stringify({error:'Aucune IA image disponible (429 quota)'})});const id=JSON.parse(r.request().postData()).id;return r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify({ok:1,id,v:7,src:'test'})})}
 if(/\/ph\//.test(u))return r.fulfill({status:200,contentType:'image/svg+xml',headers:H,body:'<svg xmlns="http://www.w3.org/2000/svg" width="30" height="20"><rect width="30" height="20" fill="#c84"/></svg>'});
 r.fulfill({status:200,contentType:'application/json',headers:H,body:'{}'})});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('dinerApp.instX','1');localStorage.setItem('dinerApp.ai',JSON.stringify({u:'https://relais.test',k:'x'}));localStorage.setItem('dinerApp.chats',JSON.stringify([{id:'a',ts:Date.now()-5e6,msgs:[{u:1,t:'Idée de plat avec du poulet ?'},{t:'Voici une idée'}]},{id:'b',ts:Date.now(),msgs:[{u:1,t:'Un dessert chocolat'},{t:'Fondant'}]}]))});
await p.reload();await p.waitForTimeout(500);
// Photos IA
await p.click('#goSet');await p.waitForTimeout(300);await p.click('[data-sp="ph"]');await p.waitForTimeout(300);
ok(await p.$('#phAll'),'bouton créer photos');await p.click('#phAll');await p.waitForTimeout(1500);
const g=await p.evaluate(()=>JSON.parse(localStorage.getItem('dinerApp.gph')||'{}'));ok(Object.keys(g).length===3,'3 photos créées '+JSON.stringify(g));
ok(/Aucune IA image n’a répondu.*429 quota/.test(await p.textContent('#app')),'message de limite');ok(await p.locator('.phgr button').count()===3,'grille 3');
ok(await p.locator('.phgr img[src*="relais.test/ph/"]').count()===3,'images relais');
await p.screenshot({path:`/tmp/ce-soir-tests/t46-ph${dark}.png`});
await p.click('.phgr button');await p.waitForTimeout(300);await p.click('#phOld');await p.waitForTimeout(300);ok(await p.locator('.phgr button').count()===2,'revenir à l\'ancienne');
// Minuteur
await p.click('[data-t="home"]');await p.waitForTimeout(300);await p.evaluate(()=>tmStart(2,'Test recette · Étape 1'));await p.waitForTimeout(700);
ok(await p.locator('.tmc').count()===1,'pastille minuteur');ok(/1:5\d|2:00/.test(await p.textContent('.tmc')),'temps affiché '+await p.textContent('.tmc'));
await p.click('.tmc');await p.waitForTimeout(400);ok(await p.locator('.tmc.open [data-tmz]').count()===1,'minuteur déplié');await p.screenshot({path:`/tmp/ce-soir-tests/t46-tm${dark}.png`});
await p.click('[data-tmx]');await p.waitForTimeout(500);ok(await p.locator('.tmc').count()===0,'minuteur annulé');
// Conversations
await p.click('[data-t="ai"]');await p.waitForTimeout(400);ok(await p.locator('.cvw').count()===2,'2 conversations');
ok(await p.$('#hubLI'),'champ lien');
const sw=await p.evaluate(()=>{const tg=document.querySelector('.cvw .cvr');const r=tg.getBoundingClientRect();const y=r.top+r.height/2;const T=x=>new Touch({identifier:1,target:tg,clientX:x,clientY:y});const f=(t,x)=>tg.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t==='touchend'?[]:[T(x)],changedTouches:[T(x)]}));f('touchstart',300);for(let i=1;i<=10;i++){f('touchmove',300-25*i)}f('touchend',50);return 1});
await p.waitForTimeout(800);ok(await p.locator('.cvw').count()===1,'conversation supprimée par glissement');
// Choix cuisson
await p.click('[data-t="home"]');await p.waitForTimeout(300);await p.evaluate(()=>openR(window.__d.R.find(r=>r.id==='saumon-miel-soja').id));await p.waitForTimeout(500);
await p.click('.cook');await p.waitForTimeout(500);ok(await p.locator('[data-ckm]').count()===2,'page choix air fryer/poêle');await p.screenshot({path:`/tmp/ce-soir-tests/t46-ck${dark}.png`});
await p.click('[data-ckm]');await p.waitForTimeout(400);ok(await p.$('#ckN'),'étapes après choix');
console.log('dark',dark,'errs',errs);if(errs)bad.push('erreurs JS');await c.close()}
console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+bad.join('\n'):'OK');await b.close()})();
