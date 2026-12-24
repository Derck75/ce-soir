const {chromium,devices}=require('playwright');
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const REC={t:'Pâtes feta rôtie',d:'La feta fondante du moment.',l:1,a:['air'],cu:'it',tm:25,bx:true,i:[[200,'g','pâtes',0],[100,'g','feta',0],[150,'g','tomates cerises',0],[1,'cs','huile d\'olive',1]],s:['Tiroir du bas, BAKE 180 °C, 15 min.','Mélange aux pâtes.'],tip:'Basilic.',est:['tomates cerises'],q:'baked feta pasta'};
(async()=>{const b=await chromium.launch({});
const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1});const p=await c.newPage();let errs=0;const calls=[];
p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
await p.route('https://relay.test/**',async rt=>{const u=new URL(rt.request().url());calls.push(u.pathname);
 if(rt.request().headers()['x-app-token']!=='secret')return rt.fulfill({status:401,json:{error:'Code du relais incorrect.'}});
 if(u.pathname==='/vid')return rt.fulfill({status:200,headers:{'content-type':'video/mp4','access-control-allow-origin':'*'},body:require('fs').readFileSync('/tmp/ce-soir-tests/faux.mp4')});
 if(u.pathname==='/import'){if(rt.request().method()==='POST')return rt.fulfill({json:{id:'imp-v'}});return rt.fulfill({json:{status:'complete',k:3,output:{recipe:REC,ph:'data:image/png;base64,'+PNG,alts:[],src:'https://www.instagram.com/reel/ABC123/',video:'https://cdn.test/v.mp4'}}})}
 if(u.pathname==='/link')return rt.fulfill({json:{video:'https://cdn.test/v.mp4',title:'@chef',text:'Pâtes à la feta rôtie 🍅 200g pâtes, une feta, tomates cerises',image:'data:image/png;base64,'+PNG}});
 if(u.pathname==='/ai'){const body=JSON.parse(rt.request().postData());const txt=body.parts.map(x=>x.text||'').join(' ');
   if(/3 recettes/.test(txt))return rt.fulfill({json:{provider:'groq',model:'llama',text:JSON.stringify({ideas:[{...REC,kind:'classique'},{...REC,t:'Feta miel-soja',kind:'variante'},{...REC,t:'Gaufre de feta',kind:'création'}]})}});
   return rt.fulfill({json:{provider:'groq',model:'llama-3.3-70b',text:JSON.stringify(REC)}})}
 if(u.pathname==='/img')return rt.fulfill({json:{images:[{thumb:'https://img.test/a.png',full:'https://img.test/a.png'},{thumb:'https://img.test/b.png',full:'https://img.test/b.png'}]}});
 if(u.pathname==='/test')return rt.fulfill({json:{groq:'OK (llama)',gemini:'Erreur : quota',cloudflare:'OK',nvidia:'non configurée'}});
 rt.fulfill({status:404,json:{error:'x'}})});
await p.route('https://img.test/**',rt=>rt.fulfill({body:Buffer.from(PNG,'base64'),contentType:'image/png',headers:{'access-control-allow-origin':'*'}}));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(500);
// settings
await p.evaluate(()=>localStorage.setItem('dinerApp.ai',JSON.stringify({u:'https://relay.test',k:'secret'})));await p.reload();await p.waitForTimeout(500);await p.click('#goSet');await p.click('[data-sp="ai"]');await p.click('#aiT');await p.waitForTimeout(600);
console.log('test:',await p.textContent('#aiM'));await p.locator('#aiBox').screenshot({path:'/tmp/ce-soir-tests/s1.png'});
// import link
await p.evaluate(()=>{const b=document.createElement('button');b.id='impR';document.body.append(b);b.click()});await p.waitForTimeout(200);
await p.screenshot({path:'/tmp/ce-soir-tests/s2.png'});
await p.fill('#impU','https://www.instagram.com/reel/ABC123/?igsh=x');await p.click('#impLink');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ce-soir-tests/busy.png'});await p.waitForTimeout(2500);await p.click('[data-ed]');await p.waitForTimeout(300);
console.log('title',await p.inputValue('#eT'),'| est note',await p.locator('.note').first().textContent().catch(()=>'none'),'| photo',await p.locator('.edph img').count());
await p.screenshot({path:'/tmp/ce-soir-tests/s3.png'});
await p.click('#edFind');await p.waitForTimeout(4000);console.log('grid',await p.locator('.phg button').count(),'video frames',await p.locator('.phg .vt').count());await p.screenshot({path:'/tmp/ce-soir-tests/frames.png'});await p.click('[data-php="1"]');await p.waitForTimeout(400);
await p.click('#edF button[type=submit]');await p.waitForTimeout(400);
console.log('sheet est',await p.locator('text=Quantités estimées').count());
// fridge ideas
await p.click('#back');await p.waitForTimeout(500);await p.click('[data-t="home"]');await p.click('#vfGo');await p.waitForTimeout(200);
await p.fill('#vfIn','feta');await p.press('#vfIn','Enter');await p.waitForTimeout(200);await p.click('#vfAI');await p.waitForTimeout(800);
console.log('ideas',await p.locator('.idea').count());await p.screenshot({path:'/tmp/ce-soir-tests/s4.png'});
await p.click('[data-idea="2"]');await p.waitForTimeout(800);console.log('mine',await p.evaluate(()=>JSON.parse(localStorage.getItem('dinerApp.mine')).map(x=>x.t+(x.ph?' +ph':''))));
console.log('calls',calls.join(','),'errs',errs);await b.close()})();
