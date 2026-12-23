// Courses (glisser un article), Faire le tri, menu Flemme, synchro auto, Modifier une recette
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});const bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
for(const dark of [0,1]){const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
let cfgGet=0;await p.route('https://relais.test/**',r=>{const u=r.request().url();const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(u.endsWith('/sync/cfg'))cfgGet++;r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify(u.endsWith('/sync/cfg')?{code:''}:{})})});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('dinerApp.instX','1');localStorage.setItem('dinerApp.me','0');localStorage.setItem('dinerApp.ai',JSON.stringify({u:'https://relais.test',k:'x'}));localStorage.setItem('dinerApp.cart',JSON.stringify([{id:'gnocchis-lardons-creme',p:2},{id:'pho',p:2}]))});
await p.reload();await p.waitForTimeout(3200);ok(cfgGet>=1,'synchro auto interroge le relais');
// Flemme : le menu reste ouvert
await p.click('[data-l="1"]');await p.waitForTimeout(400);ok(await p.$('#fzp.on'),'menu Flemme ouvert');await p.waitForTimeout(400);ok(await p.$('#fzp.on'),'menu Flemme reste ouvert');await p.click('[data-fz="zero"]');await p.waitForTimeout(300);
// Courses : glisser un article
await p.click('[data-t="cart"]');await p.waitForTimeout(400);const n0=await p.locator('.cisw').count();ok(n0>=1,'articles glissables '+n0);
const name=await p.evaluate(()=>{const w=document.querySelector('.cisw');const tg=w.querySelector('.cr');const r=tg.getBoundingClientRect(),y=r.top+r.height/2;const T=x=>new Touch({identifier:1,target:tg,clientX:x,clientY:y});const f=(t,x)=>tg.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t==='touchend'?[]:[T(x)],changedTouches:[T(x)]}));f('touchstart',300);for(let i=1;i<=10;i++)f('touchmove',300-24*i);f('touchend',60);return w.dataset.swi});
await p.waitForTimeout(900);ok(await p.locator('.cisw').count()===n0-1,'article supprimé');ok(await p.textContent('#toast')==='Annuler','« Annuler » proposé');
await p.click('#toastGo');await p.waitForTimeout(400);ok(await p.locator('.cisw').count()===n0,'annuler remet l\'article');
await p.click('[data-cs="home"]');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/ce-soir-tests/t47-home${dark}.png`});await p.click('[data-cs="list"]');
// Faire le tri
await p.click('[data-t="rec"]');await p.waitForTimeout(300);await p.click('#triGo');await p.waitForTimeout(500);ok(await p.$('#triC'),'carte de tri');
const first=await p.evaluate(()=>document.querySelector('#triC b').textContent);await p.click('[data-tv="1"]');await p.waitForTimeout(400);await p.click('[data-tv="-1"]');await p.waitForTimeout(400);
const vt=await p.evaluate(()=>JSON.parse(localStorage.getItem('dinerApp.vt')||'{}'));ok(Object.values(vt).filter(v=>v[0]===1).length===1&&Object.values(vt).filter(v=>v[0]===-1).length===1,'avis enregistrés '+JSON.stringify(vt));
await p.click('#triU');await p.waitForTimeout(300);ok(Object.values(JSON.parse(await p.evaluate(()=>localStorage.getItem('dinerApp.vt')))).filter(v=>v[0]===-1).length===0,'annuler le dernier avis');
await p.screenshot({path:`/tmp/ce-soir-tests/t47-tri${dark}.png`});await p.click('#triX');await p.waitForTimeout(400);
await p.click('[data-rf="p0"]');await p.waitForTimeout(300);ok(await p.locator('.grid .card').count()===1,'ma liste = 1 recette');ok(await p.locator('.bper.p0').count()===1,'badge violet');
// Modifier une recette de base
await p.click('.grid .card [data-o]');await p.waitForTimeout(500);await p.click('[data-ed]');await p.waitForTimeout(500);ok(await p.$('#eT'),'éditeur ouvert');
await p.fill('#eT','Zorglubesque');await p.evaluate(()=>saveEdit());await p.waitForTimeout(500);
const st=await p.evaluate(()=>({m:JSON.parse(localStorage.getItem('dinerApp.mine')||'[]').map(x=>[x.t,x.from]),n:1}));ok(st.m.length===1&&st.m[0][1],'copie personnelle '+JSON.stringify(st));await p.click('#back').catch(()=>{});await p.waitForTimeout(400);await p.click('[data-rf="all"]');await p.fill('#q','Zorglubesque');await p.waitForTimeout(400);const vc=await p.locator('.grid .card').count();ok(vc===1,'version visible '+vc+' '+(await p.textContent('.grid')).slice(0,120));
console.log('dark',dark,'errs',errs);if(errs)bad.push('erreurs JS');await c.close()}
console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+bad.join('\n'):'OK');await b.close()})();
