const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({});let errs=0;
for(const cs of ['light','dark']){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme:cs,isMobile:true,hasTouch:true});const p=await c.newPage();p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.evaluate(()=>localStorage.setItem('dinerApp.instX','1'));await p.reload();await p.waitForTimeout(500);
await p.click('[data-t="rec"]');await p.click('.card [data-o]');await p.waitForTimeout(600);await p.screenshot({path:`/tmp/ce-soir-tests/sh-top-${cs}.png`,clip:{x:0,y:0,width:390,height:300}});
await p.click('.gb.fv');await p.waitForTimeout(450);
await p.evaluate(()=>document.getElementById('sheet').scrollTop=500);await p.waitForTimeout(400);await p.screenshot({path:`/tmp/ce-soir-tests/sh-scrolled-${cs}.png`,clip:{x:0,y:0,width:390,height:300}});
await c.close()}console.log('errs',errs);await b.close()})();
