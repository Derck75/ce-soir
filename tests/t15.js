const {chromium,devices}=require('playwright');
const db={};let n=0;
async function mock(rt){const u=new URL(rt.request().url()),m=rt.request().method();
 if(u.host.includes('identitytoolkit'))return rt.fulfill({json:{idToken:'tok'+(++n),refreshToken:'rt',expiresIn:'3600'}});
 if(u.host.includes('securetoken'))return rt.fulfill({json:{id_token:'tok'+(++n),refresh_token:'rt',expires_in:'3600'}});
 const path=decodeURIComponent(u.pathname).split('/documents/')[1];
 if(m==='PATCH'){const b=JSON.parse(rt.request().postData());db[path]={name:'projects/x/databases/(default)/documents/'+path,fields:b.fields};return rt.fulfill({json:db[path]})}
 if(m==='GET'){const docs=Object.entries(db).filter(([k])=>k.startsWith(path+'/')&&!k.slice(path.length+1).includes('/')).map(([,v])=>v);return rt.fulfill({json:docs.length?{documents:docs}:{}})}
 rt.fulfill({status:400,json:{}})}
(async()=>{const b=await chromium.launch({});let errs=0;
const mk=async()=>{const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1});await c.route(/googleapis\.com/,mock);const p=await c.newPage();p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(500);return p};
const A=await mk(),B=await mk();
await A.click('#goSet');await A.click('[data-sp="sync"]');await A.fill('#syK','k');await A.fill('#syP','p');await A.click('#syNew');await A.waitForTimeout(2000);
const code=await A.inputValue('.who input[readonly]');
await B.click('#goSet');await B.click('[data-sp="sync"]');await B.fill('#syC',code);await B.click('#syJoin');await B.waitForTimeout(2000);
// concurrent: A unticks saumon, B unticks frites, before syncing
await A.evaluate(()=>{clearInterval});
for(const [P,n] of [[A,'Pavés de saumon'],[B,'Frites']]){await P.click('[data-t="cart"]');await P.click('[data-cs="home"]');await P.click(`[data-hv="${n}"]`)}
await A.waitForTimeout(2500);await B.waitForTimeout(2500);
for(const P of [A,B])await P.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await A.waitForTimeout(2500);
for(const P of [A,B])await P.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await A.waitForTimeout(2500);
for(const [nm,P] of [['A',A],['B',B]])console.log(nm,await P.evaluate(()=>{const h=JSON.parse(localStorage.getItem('dinerApp.home'));return {saumon:h['Pavés de saumon'],frites:h['Frites'],need:localStorage.getItem('dinerApp.need')}}));
console.log('errs',errs);await b.close()})();
