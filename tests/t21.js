const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:2});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log(e.message)});
await p.route('https://relay.test/**',async rt=>{await new Promise(r=>setTimeout(r,4000));rt.fulfill({json:{title:'',text:'x',image:''}})});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.evaluate(()=>{localStorage.setItem('dinerApp.ai',JSON.stringify({u:'https://relay.test',k:'s'}));localStorage.setItem('dinerApp.instX','1')});await p.reload();await p.waitForTimeout(400);
await p.click('[data-t="ai"]');await p.screenshot({path:'/tmp/ce-soir-tests/ai-on.png'});await p.click('#impR');await p.waitForTimeout(400);await p.fill('#impU','https://www.instagram.com/reel/X/');await p.click('#impLink');await p.waitForTimeout(800);await p.screenshot({path:'/tmp/ce-soir-tests/busy.png'});
// swipe back test on sheet
await p.click('#jobBg');await p.waitForTimeout(300);console.log('busy hidden',await p.evaluate(()=>!document.getElementById('busy').classList.contains('on')));
console.log('errs',errs);await b.close()})();
