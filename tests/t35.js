const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});
for(const dark of [0,1]){const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:2,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(300);
const ids=await p.evaluate(()=>{const R=window.__d.R;const a=R.find(r=>/saumon/i.test(r.t)&&/miel/i.test(r.t))||R[3];const b2=R.find(r=>/poke|poké/i.test(r.t))||R[10];const c2=R.find(r=>/carbonara/i.test(r.t))||R[20];return [a.id,b2.id,c2.id]});
await p.evaluate(ids=>{localStorage.setItem('dinerApp.cart',JSON.stringify(ids.map(id=>({id,p:2}))));localStorage.setItem('dinerApp.need',JSON.stringify({'Ketchup':1}));localStorage.setItem('dinerApp.xtra',JSON.stringify(['Papier cuisson']))},ids);
await p.reload();await p.waitForTimeout(500);await p.click('[data-t="cart"]');await p.waitForTimeout(400);
await p.screenshot({path:`/tmp/ce-soir-tests/cart${dark}.png`,fullPage:false});
const sum=()=>p.evaluate(()=>[...document.querySelectorAll('.cst')].map(x=>x.textContent).join(' | '));console.log('sum',await sum());
console.log('ketchup in list',await p.locator('.cr:has-text("Ketchup")').count());
// on l'a
// check an item
await p.locator('.cr[data-k]').first().click();await p.waitForTimeout(600);console.log('after check',await sum(),await p.locator('.ry.dn .cr').count());
// swipe right = attente on 2nd dish, swipe left = remove 3rd
const swipe=async(sel,dx)=>p.evaluate(async([sel,dx])=>{const el=document.querySelector(sel+' .cdt')||document.querySelector(sel);const r=el.getBoundingClientRect();const mk=x=>new Touch({identifier:1,target:el,clientX:x,clientY:r.top+20});const x0=r.left+150;
 el.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(x0)],changedTouches:[mk(x0)],bubbles:true}));for(let k=1;k<=10;k++){el.dispatchEvent(new TouchEvent('touchmove',{touches:[mk(x0+dx*k/10)],changedTouches:[mk(x0+dx*k/10)],bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,16))}
 el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(x0+dx)],bubbles:true}))},[sel,dx]);
const k=await p.locator('[data-swi^="m:"]').last().getAttribute('data-swi');await swipe(`[data-swi="${k}"]`,200);await p.waitForTimeout(900);
if(await p.locator(`[data-swi="${k}"]`).count()){errs++;console.log('ERR glisser à droite ne range pas',k)}
await swipe(`[data-sw="${ids[1]}"]`,180);await p.waitForTimeout(700);console.log('after wait',await sum(),await p.locator('.cdw.off').count());
await p.screenshot({path:`/tmp/ce-soir-tests/cart${dark}b.png`});
await swipe(`[data-sw="${ids[2]}"]`,-200);await p.waitForTimeout(800);console.log('after remove',await sum(),await p.locator('.cdw').count());
await p.screenshot({path:`/tmp/ce-soir-tests/cart${dark}c.png`,fullPage:true});
// menu note
await p.click('#cartMenu');await p.waitForTimeout(300);await p.click('#noteGo');await p.waitForTimeout(700);await p.screenshot({path:`/tmp/ce-soir-tests/note${dark}.png`});
console.log('note pop',await p.evaluate(()=>document.getElementById('ntp')?.className));
console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('#app *')].some(e=>e.getBoundingClientRect().right>innerWidth+1&&getComputedStyle(e).position!=='fixed'&&!e.closest('.crs,.chips,.cdw')))); 
console.log('errs',errs);await c.close()}await b.close()})();
