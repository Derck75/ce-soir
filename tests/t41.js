const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});
const F='/tmp/ce-soir-tests/faux.jpg';{const p=await b.newPage();await p.setContent('<h1>Frigo</h1>');await p.screenshot({path:F,type:'jpeg'});await p.close()}
for(const dark of [0,1]){const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:2,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
let calls=0;
await p.route('https://relais.test/**',async r=>{calls++;const body=JSON.parse(r.request().postData()||'{}');const imgs=(body.parts||[]).filter(x=>x.inline_data).length;const txt=(body.parts||[]).map(x=>x.text||'').join('');const buy=calls<=2;
 const o=buy?{zones:[],items:[{n:'Pavés de saumon',q:'2',c:.95,a:true},{n:'Tofu',q:'',c:.8,a:true},{n:'Ketchup',q:'1',c:.9,a:true},{n:'Chips',q:'',c:.4,a:true}]}:{zones:['frigo'],items:[{n:'Œufs',q:'6',c:.9},{n:'Skyr',q:'',c:.8},{n:'Mozzarella',q:'',c:.7},{n:'Kimchi',q:'',c:.6}]};
 await new Promise(r=>setTimeout(r,400));r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify({provider:'test',model:'m',text:JSON.stringify(o),imgs})})});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('dinerApp.ai',JSON.stringify({u:'https://relais.test',k:'x'}));const R=window.__d.R;localStorage.setItem('dinerApp.cart',JSON.stringify([{id:R.find(r=>/saumon/i.test(r.t)).id,p:2}]));localStorage.setItem('dinerApp.home',JSON.stringify({'Œufs':1,'Skyr':1,'Parmesan':1,'Citrons':1,'Riz':1}))});
await p.reload();await p.waitForTimeout(500);await p.click('[data-t="cart"]');await p.waitForTimeout(300);
await p.click('#cartMenu');await p.waitForTimeout(300);await p.click('#phGo');await p.waitForTimeout(700);await p.screenshot({path:`/tmp/ce-soir-tests/ph${dark}_pick.png`});
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#pcGal')]);await fc.setFiles([F,F,F,F]);
await p.waitForTimeout(600);console.log('pcGo',await p.locator('#pcGo').textContent());await p.click('#pcGo');await p.waitForTimeout(350);await p.screenshot({path:`/tmp/ce-soir-tests/ph${dark}_run.png`});
await p.waitForSelector('#phOk',{timeout:8000});await p.waitForTimeout(300);await p.screenshot({path:`/tmp/ce-soir-tests/ph${dark}_rev.png`});
console.log('calls',calls,'rows',await p.locator('[data-phi]').count(),'on',await p.locator('[data-phi][aria-pressed="true"]').count(),await p.locator('#phOk').textContent());
await p.click('#phOk');await p.waitForTimeout(600);console.log('toast',await p.locator('#toast').textContent());
console.log('state',await p.evaluate(()=>{const h=JSON.parse(localStorage.getItem('dinerApp.home'));const n=JSON.parse(localStorage.getItem('dinerApp.need')||'{}');return JSON.stringify({saumon:h['Pavés de saumon'],ketchup:h['Ketchup'],chk:Object.keys(JSON.parse(localStorage.getItem('dinerApp.chk')||'{}')).length,needK:n['Ketchup']})}));
// home mode via Stock maison
await p.click('[data-cs="home"]');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/ce-soir-tests/ph${dark}_stock.png`});
await p.click('#phGo2');await p.waitForTimeout(500);
const [fc2]=await Promise.all([p.waitForEvent('filechooser'),p.click('#pcGal')]);await fc2.setFiles([F]);await p.waitForTimeout(500);await p.click('#pcGo');
await p.waitForSelector('#phOk',{timeout:8000});await p.waitForTimeout(300);await p.screenshot({path:`/tmp/ce-soir-tests/ph${dark}_rev2.png`});
console.log('home rows',await p.locator('[data-phi]').count(),'miss',await p.locator('.phl h4').count());
// tick a miss
const miss=p.locator('[data-phi][aria-pressed="false"]').last();const nm=await miss.locator('b').textContent();await miss.click();await p.click('#phOk');await p.waitForTimeout(500);
console.log('fini',nm,await p.evaluate(n=>JSON.parse(localStorage.getItem('dinerApp.need')||'{}')[n],nm),await p.locator('#toast').textContent());
console.log('errs',errs);await c.close()}
await b.close()})();
