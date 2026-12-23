const {chromium,devices}=require('playwright');const fs=require('fs');
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const REC={t:'Bowl saumon teriyaki',d:'x',l:2,a:['air','poele'],cu:'asie',tm:25,ta:10,v:3,bx:true,i:[[2,'pc','pavés de saumon surgelés',0],[150,'g','riz',0],[2,'cs','sauce soja',1]],s:['Mélange la sauce.','Tiroir du haut, AIR FRY 190 °C, 12 min.','Cuis le riz 11 min.'],tip:'t',est:[],q:'salmon teriyaki bowl'};
(async()=>{const b=await chromium.launch({});
const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,serviceWorkers:'block'});const p=await c.newPage();let errs=0,n=0;
p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
await p.route('https://derck75.github.io/**',rt=>rt.fulfill({body:fs.readFileSync(''+require('path').resolve(__dirname,'../index.html')+''),contentType:'text/html'}));
await p.route('https://relay.test/**',async rt=>{const u=new URL(rt.request().url());
 if(rt.request().headers()['x-app-token']!=='secret')return rt.fulfill({status:401,json:{error:'no'}});
 if(u.pathname==='/status')return rt.fulfill({json:{providers:['groq']}});
 if(u.pathname==='/import'){n++;return rt.fulfill({json:n<3?{status:'running',k:2}:{status:'complete',k:3,output:{recipe:REC,ph:'data:image/png;base64,'+PNG,alts:[],src:'https://x.test/p',video:''}}})}
 rt.fulfill({status:404,json:{}})});
await p.goto('https://derck75.github.io/ce-soir/');await p.waitForTimeout(600);
console.log('locked',await p.locator('.lockv').count(),'tabs hidden',await p.evaluate(()=>getComputedStyle(document.getElementById('tabs')).display));
await p.screenshot({path:'/tmp/ce-soir-tests/lock.png'});
await p.click('#goAct');await p.fill('#acU','relay.test');await p.fill('#acK','bad');await p.click('#acGo');await p.waitForTimeout(400);console.log('bad:',await p.textContent('#acM'));
await p.screenshot({path:'/tmp/ce-soir-tests/act.png'});
await p.fill('#acK','secret');await p.click('#acGo');await p.waitForTimeout(500);console.log('unlocked',await p.locator('.lockv').count(),'tab',await p.locator('[aria-current=page]').textContent());
// profil
await p.click('#goSet');await p.screenshot({path:'/tmp/ce-soir-tests/settings.png'});await p.click('[data-sp="profil"]');await p.click('[data-me="1"]');await p.screenshot({path:'/tmp/ce-soir-tests/profil.png'});
// import repris après fermeture
await p.evaluate(()=>localStorage.setItem('dinerApp.impJob',JSON.stringify({id:'imp-zz',at:Date.now(),url:1})));await p.reload();await p.waitForTimeout(2500);
console.log('pill',await p.evaluate(()=>[!!document.getElementById('jobPill'),document.getElementById('busy')?.className,localStorage.getItem('dinerApp.impJob'),localStorage.getItem('dinerApp.ai'),document.body.className]));await p.screenshot({path:'/tmp/ce-soir-tests/pill.png'});
await p.waitForTimeout(3500);console.log('pill done',await p.locator('#jobPill').getAttribute('class'));
await p.click('#jobPill');await p.waitForTimeout(700);console.log('opened',await p.locator('.sht').textContent().catch(()=>'none'));
await p.click('#back');await p.waitForTimeout(500);await p.click('[data-t="rec"]');await p.waitForTimeout(200);
console.log('chips',await p.locator('.chips .chip').allTextContents(),'pressed',await p.locator('.chips [aria-pressed=true]').textContent(),'cards',await p.locator('.grid .card').count());
await p.screenshot({path:'/tmp/ce-soir-tests/recmine.png'});
console.log('errs',errs);await b.close()})();
