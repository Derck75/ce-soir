// Gestes : retrait en douceur dans Courses (aucun saut), toucher la carte ouvre la recette, photo qui s'agrandit en tirant.
const {chromium,devices}=require('playwright');const bad=[];(async()=>{const b=await chromium.launch();const ok=(c,m)=>{if(!c)bad.push(m)};
const url='file://'+require('path').resolve(__dirname,'../index.html');
const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1});const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad.push('erreur JS : '+e.message));
await p.addInitScript(()=>{localStorage.setItem('dinerApp.instX','1');localStorage.setItem('dinerApp.swHint','1');if(!localStorage.getItem('dinerApp.cart'))localStorage.setItem('dinerApp.cart',JSON.stringify([{id:'paella',p:2},{id:'moules-marinieres',p:2},{id:'bibimbap',p:4}]))});
await p.goto(url);await p.waitForTimeout(400);
// Toucher la carte, même au bord
for(const f of [.05,.5,.95]){const id=await p.locator('#pcard').getAttribute('data-o'),r=await p.locator('#pcard').boundingBox();await p.touchscreen.tap(r.x+r.width*f,r.y+r.height*.5);await p.waitForTimeout(500);ok(await p.evaluate(i=>document.getElementById('sheet').classList.contains('on')&&location.hash==='#'+i,id),'toucher à '+f+' ouvre la recette');await p.evaluate(()=>closeR());await p.waitForTimeout(500)}
const a=await p.locator('#pGo').getAttribute('data-o');await p.keyboard.press('ArrowRight');await p.waitForTimeout(550);ok(await p.locator('#pGo').getAttribute('data-o')!==a,'flèche droite');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(600);ok(await p.locator('#pGo').getAttribute('data-o')===a,'flèche gauche');
// Photo
await p.evaluate(()=>openR('bibimbap'));await p.waitForTimeout(600);
const pull=await p.evaluate(async()=>{const s=document.getElementById('sheet'),h=s.querySelector('.sh-ph'),b=s.querySelector('.sh-bd'),bar=document.getElementById('shbar'),R=e=>e.getBoundingClientRect(),h0=R(h),b0=R(b).top,k0=R(bar).top;const f=(t,y)=>{const T=new Touch({identifier:1,target:b,clientX:200,clientY:y});b.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t==='touchend'?[]:[T],changedTouches:[T]}))};
 let err=0,max=0;f('touchstart',300);for(let y=302;y<=620;y+=6){f('touchmove',y);const p=R(h),q=R(b).top-b0;err=Math.max(err,Math.abs(p.top-h0.top),Math.abs(p.bottom-h0.bottom-q),Math.abs(R(bar).top-k0));max=q}
 for(let y=620;y>=240;y-=20)f('touchmove',y);const back=[R(b).top-b0,s.scrollTop];s.scrollTop=0;f('touchend',240);f('touchstart',300);for(let y=310;y<500;y+=10)f('touchmove',y);f('touchend',500);await new Promise(r=>setTimeout(r,700));return{err,max,back,fin:R(b).top-b0}});
ok(pull.err<1&&pull.max>90&&pull.fin===0&&pull.back[1]>40,'photo et texte étirés ensemble '+JSON.stringify(pull));
// Bouton Courses : bien plus large que les autres, même taille une fois ajouté
await p.evaluate(()=>closeR());await p.evaluate(()=>openR('biryani-poulet'));await p.waitForTimeout(600);const w0=await p.locator('#addC').boundingBox(),t0=await p.locator('#addC').innerText();await p.click('#addC');await p.waitForTimeout(300);const w1=await p.locator('#addC').boundingBox();
ok(w0.width>110&&JSON.stringify(w0)===JSON.stringify(w1)&&t0==='Courses'&&await p.locator('#addC').innerText()==='Ajouté','bouton Courses '+JSON.stringify([w0,w1,t0]));await p.click('#addC');await p.waitForTimeout(200);ok(await p.locator('#addC').innerText()==='Courses','retiré depuis la fiche');ok(await p.locator('.shbar #shareR').isVisible(),'partage en haut');
await p.evaluate(()=>closeR());
// Courses : position des blocs image par image
await p.click('[data-t=cart]');await p.waitForTimeout(500);
const film=(act,ms)=>p.evaluate(async([act,ms])=>{const L=[];const q=()=>{const o={};document.querySelectorAll('.cdw,.csec,.addx,.ry').forEach(e=>{const h=e.querySelector('h3');o[e.dataset.swi||e.dataset.sw||(h?h.textContent:e.className+e.textContent.slice(0,3))]=e.getBoundingClientRect().top});L.push(o)};q();(0,eval)(act);const t0=performance.now();await new Promise(r=>{const f=()=>{q();performance.now()-t0<ms?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
 let j=0,k='',tot=0;for(let i=1;i<L.length;i++)for(const x in L[i])if(x in L[i-1]){const d=Math.abs(L[i][x]-L[i-1][x]);if(d>j){j=d;k=x+' image '+i+'/'+L.length}}
 for(const x in L[0])if(x in L.at(-1))tot=Math.max(tot,Math.abs(L.at(-1)[x]-L[0][x]));return{j,k,tot,n:L.length}},[act,ms]);
const smooth=(r,m)=>ok(r.tot>30&&r.j<r.tot*.5,m+' '+JSON.stringify(r));
const n0=await p.locator('.cisw').count();
smooth(await film("(()=>{const e=document.querySelector('.cdw[data-sw=paella]');removeDish(e,e.querySelector('.cd'),'paella',0)})()",900),'retrait d\'un plat');
ok(await p.locator('#toast').textContent()==='Annuler','bulle réduite à « Annuler »');ok(await p.locator('.cdw[data-sw]').count()===2&&await p.locator('.cisw').count()<n0,'plat et ingrédients retirés');
smooth(await film("document.getElementById('toastGo').click()",700),'annuler');ok(await p.locator('.cdw[data-sw]').count()===3&&await p.locator('.cisw').count()===n0,'plat revenu');
ok(await p.evaluate(()=>![...document.querySelectorAll('.cdw,.ry,.csec')].some(e=>e.style.overflow||e.getAnimations().length)),'aucun reste d\'animation');
smooth(await film("(()=>{const e=document.querySelector('.cisw');itemSwipe(e,e.querySelector('.cd'),e.dataset.swi,true,0)})()",900),'suppression d\'un article');ok(await p.locator('.cisw').count()===n0-1,'article supprimé');
await film("(()=>{const e=document.querySelector('.cisw');itemSwipe(e,e.querySelector('.cd'),e.dataset.swi,false,0)})()",900);ok(await p.locator('.cisw').count()===n0-2,'article mis à la maison');await film("document.getElementById('toastGo').click()",700);ok(await p.locator('.cisw').count()===n0-1,'mise à la maison annulée');
for(let i=0;i<3;i++)await film("(()=>{const e=document.querySelector('.cdw[data-sw]');removeDish(e,e.querySelector('.cd'),e.dataset.sw,0)})()",900);
ok(await p.locator('.empty2').isVisible()&&await p.evaluate(()=>localStorage.getItem('dinerApp.cart')==='[]'),'liste vide après le dernier plat');
console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+bad.join('\n'):'OK');await b.close()})().catch(e=>{console.log('PROBLÈMES : '+e.message+'\n'+bad.join('\n'));process.exit(1)});
