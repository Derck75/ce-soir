// Audit avant mise en ligne : erreurs JS, débordements, textes cassés, images cassées, champs < 16 px, éléments qui bougent
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({});const bad=[];let errs=0;
// Six réglages (3 largeurs, clair et sombre), trois à la fois
const un=async([w,cs])=>{
 const c=await b.newContext({viewport:{width:w,height:w>400?932:844},deviceScaleFactor:1,colorScheme:cs,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1'});
 const p=await c.newPage();p.on('pageerror',e=>{errs++;bad.push(`JS ${e.message} @${w}/${cs}`)});
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');
 await p.evaluate(()=>{const R=window.__d.R;localStorage.setItem('dinerApp.instX','1');localStorage.setItem('dinerApp.cart',JSON.stringify([{id:R[2].id,p:2},{id:R[30].id,p:3}]));localStorage.setItem('dinerApp.xtra','["Papier cuisson"]')});
 await p.reload();await p.waitForTimeout(500);
 const audit=async name=>{await p.waitForTimeout(420);const r=await p.evaluate(()=>{const o=[];const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0};
  document.querySelectorAll('body *').forEach(e=>{if(e.closest('svg,.chips,.crs,.ph,.sh-ph,.sheet:not(.on),#busy:not(.on),#toast,.pop:not(.on),#wkp:not(.on),.cdb'))return;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1)&&vis(e))o.push('DÉBORDE '+e.tagName+'.'+e.className+' «'+(e.textContent||'').trim().slice(0,25)+'»')});
  if(document.documentElement.scrollWidth>innerWidth)o.push('SCROLL HORIZONTAL');
  const txt=document.body.innerText;const m=txt.match(/.{0,20}\b(undefined|NaN|null|\[object \w+\])\b.{0,20}/);if(m)o.push('TEXTE CASSÉ «'+m[0]+'»');
  document.querySelectorAll('img').forEach(i=>{if(vis(i)&&i.complete&&!i.naturalWidth)o.push('IMAGE CASSÉE '+(i.src||'').slice(0,60))});
  document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]),textarea,select').forEach(i=>{if(vis(i)&&parseFloat(getComputedStyle(i).fontSize)<16)o.push('CHAMP < 16px (zoom iOS) #'+i.id)});
  const t=document.getElementById('tabs');if(t&&getComputedStyle(t).display!=='none'){const r=t.getBoundingClientRect();if(Math.abs(r.bottom-(innerHeight-10))>40)o.push('BARRE DU BAS DÉPLACÉE '+Math.round(r.bottom))}
  return o});r.forEach(x=>bad.push(`${name} @${w}/${cs} : ${x}`))};
 const click=async(sel,name)=>{try{await p.click(sel,{timeout:2500})}catch(e){bad.push(`${name||sel} @${w}/${cs} : impossible de cliquer ${sel}`)}};
 await audit('Ce soir');
 for(const t of ['rec','ai','week','cart']){await click(`[data-t="${t}"]`);await audit('onglet '+t)}
 // semaine : ajouter / retirer un plat ne doit rien déplacer
 await click('[data-t="week"]');await p.waitForTimeout(300);
 const pos=()=>p.evaluate(()=>[...document.querySelectorAll('.day')].map(d=>Math.round(d.getBoundingClientRect().top)).join(','));
 const before=await pos();await click('.day:nth-of-type(4) [data-rw]','semaine ✦');await p.waitForTimeout(500);const after=await pos();if(before!==after)bad.push(`semaine @${w}/${cs} : les jours bougent quand on ajoute un plat`);
 await click('.day:nth-of-type(5) [data-wp]','semaine choisir');await audit('fenêtre choisir un plat');await p.keyboard.press('Escape');await p.evaluate(()=>wkClose&&wkClose());await p.waitForTimeout(300);
 const b2=await pos();await click('[data-wm]','semaine ⋯');await audit('menu du jour');await click('#wkDel','semaine retirer');await p.waitForTimeout(400);if(b2!==await pos())bad.push(`semaine @${w}/${cs} : les jours bougent quand on retire un plat`);
 // courses
 await click('[data-t="cart"]');await audit('courses');await click('[data-cs="home"]');await audit('stock maison');await click('[data-cs="list"]');
 await click('#cartMenu');await audit('menu courses');await click('#menuX');await p.waitForTimeout(300);
 // réglages
 await click('[data-t="home"]');await click('#goSet');await audit('réglages');
 for(const sp of ['profil','gouts','cuisine','look','act','ai','sync','save','hid']){if(await p.locator(`[data-sp="${sp}"]`).count()){await click(`[data-sp="${sp}"]`);await audit('réglages '+sp);await click('#spBack')}}
 // fiche recette + remplacer + étapes + mode cuisine
 await click('[data-t="home"]');await click('#pcard','carte du jour');await audit('fiche');
 let tops=0;
 if(await p.locator('.ing [data-mi]').count()){await p.locator('.ing [data-mi]').first().click();await audit('fenêtre remplacer');tops=await p.evaluate(()=>document.querySelector('.ing')?.getBoundingClientRect().top);await click('#sbp [data-sbo="0"]');await p.waitForTimeout(400);
  const t2=await p.evaluate(()=>document.querySelector('.ing')?.getBoundingClientRect().top);if(Math.abs(t2-tops)>2)bad.push(`fiche @${w}/${cs} : la liste bouge après « Remplacer »`)}
 await click('[data-v="st"]');await audit('étapes');await click('#back');await p.waitForTimeout(400);
 await click('[data-t="ai"]');await click('#impR');await audit('import');await click('#edX');await p.waitForTimeout(300);
 await click('[data-t="home"]');await click('[data-t="ai"]');await click('#newR');await audit('éditeur');await click('#edX');await p.waitForTimeout(300);
 await click('[data-t="home"]');await click('#vfGo');await audit('j\'ai que ça');
 await c.close()};
const reste=[360,390,430].flatMap(w=>['light','dark'].map(cs=>[w,cs]));
await Promise.all([1,2,3].map(async()=>{while(reste.length)await un(reste.shift())}));
console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+[...new Set(bad)].slice(0,60).join('\n'):'AUDIT OK');console.log('errs',errs);await b.close();process.exit(bad.length?1:0)})();
