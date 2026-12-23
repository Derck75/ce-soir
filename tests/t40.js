const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({});
for(const dark of [0,1]){const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,colorScheme:dark?'dark':'light'});const p=await c.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(300);
const ids=await p.evaluate(()=>{const R=window.__d.R;return [R[3].id,R[10].id,R[20].id]});
await p.evaluate(ids=>{localStorage.setItem('dinerApp.cart',JSON.stringify(ids.map(id=>({id,p:2}))))},ids);
await p.reload();await p.waitForTimeout(500);await p.click('[data-t="cart"]');await p.waitForTimeout(400);
const sel=`[data-sw="${ids[1]}"]`;
// partial drag, hold, screenshot at several dx
const drag=(dx,end)=>p.evaluate(async([sel,dx,end])=>{const el=document.querySelector(sel+' .cdt');const r=el.getBoundingClientRect();const mk=x=>new Touch({identifier:1,target:el,clientX:x,clientY:r.top+20});const x0=r.left+250;
 el.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(x0)],changedTouches:[mk(x0)],bubbles:true}));for(let k=1;k<=12;k++){el.dispatchEvent(new TouchEvent('touchmove',{touches:[mk(x0+dx*k/12)],changedTouches:[mk(x0+dx*k/12)],bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,30))}
 if(end)el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(x0+dx)],bubbles:true}));window.__end=()=>{el.dispatchEvent(new TouchEvent('touchmove',{touches:[mk(x0+4)],changedTouches:[mk(x0+4)],bubbles:true,cancelable:true}));el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(x0+4)],bubbles:true}))};window.__fin=()=>el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(x0+dx)],bubbles:true}))},[sel,dx,end]);
const box=await p.locator(sel).boundingBox();const clip={x:0,y:box.y-10,width:393,height:box.height+20};
for(const dx of [-40,-90,-150]){await drag(dx,false);await p.waitForTimeout(250);await p.screenshot({path:`/tmp/ce-soir-tests/l${dark}_${-dx}.png`,clip});await p.evaluate(()=>window.__end());await p.waitForTimeout(500)}
console.log('after small drags cdw',await p.locator('.cdw').count());
await drag(130,false);await p.waitForTimeout(250);await p.screenshot({path:`/tmp/ce-soir-tests/r${dark}.png`,clip});await p.evaluate(()=>window.__fin());await p.waitForTimeout(700);
console.log("off",await p.locator(".cdw.off").count(),await p.evaluate(s=>document.querySelector(s)?.outerHTML.slice(0,300),sel),await p.evaluate(()=>localStorage.getItem("dinerApp.cart")));
await drag(-160,true);const big={x:0,y:box.y-80,width:393,height:420};
for(const t of [60,180,330]){await p.waitForTimeout(t===60?60:(t===180?120:150));await p.screenshot({path:`/tmp/ce-soir-tests/rm${dark}_${t}.png`,clip:big})}
await p.waitForTimeout(400);console.log('after remove',await p.locator('.cdw').count(),await p.locator('#toast').textContent());
await p.screenshot({path:`/tmp/ce-soir-tests/after${dark}.png`});
await p.click('#toastGo');await p.waitForTimeout(400);console.log('after undo',await p.locator('.cdw').count(),JSON.parse(await p.evaluate(()=>localStorage.getItem('dinerApp.cart'))).map(x=>x.id).join(',')===ids.join(','));
console.log('errs',errs);await c.close()}
await b.close()})();
