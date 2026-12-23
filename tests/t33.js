const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});
for(const dark of [0,1]){
const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:2,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(700);
const id=await p.evaluate(()=>{const {R,subOf}=window.__d;const r=R.find(r=>r.i.some(x=>/parmesan/i.test(x[2]))&&r.cu==='it');return r.id});
await p.evaluate(id=>openR(id),id);await p.waitForTimeout(600);
// scroll the sheet so the bar is solid, then press Remplacer and watch the bar
await p.evaluate(()=>{const s=document.getElementById('sheet');s.scrollTop=s.querySelector('.ing').getBoundingClientRect().top+s.scrollTop-200;s.dispatchEvent(new Event('scroll'))});await p.waitForTimeout(400);
const ix=await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-mi]')].find(b=>/parmesan/i.test(b.closest('li').textContent));return b.dataset.mi});
await p.click(`[data-mi="${ix}"]`);await p.waitForTimeout(450);
await p.screenshot({path:`/tmp/ce-soir-tests/pop${dark}.png`});
console.log('opts',await p.locator('#sbp [data-sbo]').allTextContents());
await p.click('#sbp [data-sbo="2"]').catch(()=>p.click('#sbp [data-sbo="0"]'));
// sample bar state during re-render
const st=[];for(let k=0;k<8;k++){st.push(await p.evaluate(()=>document.getElementById('shbar')?.className));await p.waitForTimeout(40)}
console.log('bar',st.join(' | '));await p.waitForTimeout(400);
await p.screenshot({path:`/tmp/ce-soir-tests/row${dark}.png`});
console.log('chip',await p.locator('.ing .sbc').allTextContents());
// steps view mention
await p.click('[data-v="st"]');await p.waitForTimeout(200);console.log('steps',(await p.locator('.mep').textContent()).slice(-120));
await p.click('[data-v="ing"]');await p.waitForTimeout(200);
// reopen & swipe down to close
await p.click(`[data-mi="${ix}"]`);await p.waitForTimeout(450);
await p.evaluate(async()=>{const el=document.querySelector('#sbp .pph');const r=el.getBoundingClientRect();const mk=(y)=>new Touch({identifier:1,target:el,clientX:r.left+60,clientY:y});
 el.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(r.top+10)],changedTouches:[mk(r.top+10)],bubbles:true}));
 for(let k=1;k<=10;k++){el.dispatchEvent(new TouchEvent('touchmove',{touches:[mk(r.top+10+k*25)],changedTouches:[mk(r.top+10+k*25)],bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,16))}
 el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(r.top+260)],bubbles:true}))});
await p.waitForTimeout(120);await p.screenshot({path:`/tmp/ce-soir-tests/swipe${dark}.png`});await p.waitForTimeout(700);
console.log('closed',await p.evaluate(()=>document.getElementById('sbp').className));
// keep original
await p.click(`[data-mi="${ix}"]`);await p.waitForTimeout(400);await p.click('#sbKeep');await p.waitForTimeout(300);console.log('kept',await p.locator('.ing .sbc').count());
console.log('errs',errs);await c.close()}
await b.close()})();
