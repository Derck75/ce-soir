const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});for(const dark of [0,1]){const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#splash');const t0=Date.now();await p.waitForSelector('#splash');for(let k=0;k<12;k++){await p.screenshot({path:`/tmp/ce-soir-tests/sp${dark}_${String(k).padStart(2,'0')}.png`});await p.waitForTimeout(150)}
await p.waitForTimeout(800);console.log('gone',await p.locator('#splash').count(),'errs',errs);await c.close()}await b.close()})();
