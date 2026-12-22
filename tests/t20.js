const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({});const out=new Set();let errs=0;const shots=process.argv[2]==='shots';
for(const w of shots?[390]:[360,390,430]){for(const cs of shots?['light','dark']:['light']){const c=await b.newContext({viewport:{width:w,height:844},deviceScaleFactor:shots?2:1,colorScheme:cs,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1'});const p=await c.newPage();p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.evaluate(()=>localStorage.setItem('dinerApp.instX','1'));await p.reload();await p.waitForTimeout(500);
 const chk=async s=>{await p.waitForTimeout(450);const r=await p.evaluate(()=>{const o=[];document.querySelectorAll('body *').forEach(e=>{if(e.closest('svg,.chips,.ph,.sh-ph,.sheet:not(.on),#busy:not(.on),#toast'))return;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1))o.push(e.tagName+'.'+e.className+':'+(e.textContent||'').trim().slice(0,30))});return o.concat(document.documentElement.scrollWidth>innerWidth?['SCROLLW']:[])});r.forEach(x=>out.add(s+' '+x+' @'+w));if(shots)await p.screenshot({path:`/tmp/ce-soir-tests/${s}-${cs}.png`})};
 await chk('home');
 await p.click('#pNext');await p.waitForTimeout(500);await chk('home2');
 for(const t of ['rec','ai','week','cart']){await p.click(`[data-t="${t}"]`);await chk(t)}
 await p.click('[data-t="rec"]');await p.click('[data-rf="fav"]');await chk('recfav');await p.click('[data-rf="all"]');
 await p.click('[data-t="home"]');await p.click('#goSet');await chk('set');await p.click('[data-sp="ai"]');await chk('adv');await p.click('#spBack');await p.click('[data-sp="look"]');await chk('look');await p.click('[data-th="dark"]');await chk('lookdark');await p.click('[data-th="auto"]');await p.click('#spBack');await p.click('[data-sp="profil"]');await chk('profil');await p.click('#spBack');await p.click('[data-sp="act"]');await chk('act');
 await p.click('[data-t="home"]');await p.click('#pcard');await chk('sheet');
 await p.click('#planT');await chk('sheetplan');await p.click('.cook');await p.waitForTimeout(500);if(await p.$('[data-ckm]')){await chk('cookpick');await p.click('[data-ckm]');await p.waitForTimeout(400)}await chk('cook');await p.click('#ckN');await p.click('#ckN');await p.waitForTimeout(400);await chk('cook2');await p.click('#ckX');await p.waitForTimeout(500);await p.click('[data-v="st"]');await chk('steps');
 await p.click('#back');await p.waitForTimeout(500);
 await p.click('[data-t="ai"]');await p.click('#impR');await chk('import');await p.click('#edX');await p.waitForTimeout(400);
 await p.click('[data-t="home"]');await p.click('[data-t="ai"]');await p.click('#newR');await chk('editor');await p.click('#edX');await p.waitForTimeout(400);
 await p.click('[data-t="home"]');await p.click('#vfGo');await chk('fridge');await p.click('#vfX');await p.waitForTimeout(400);await p.click('[data-t="home"]');await p.click('#goSet');await p.click('[data-sp="gouts"]');await chk('gouts');for(const g of ['reg','excl','cui','eq']){await p.click('[data-gs="'+g+'"]');await chk('g'+g);await p.click('#gsBack')}
 await c.close()}}
console.log([...out].slice(0,40).join('\n')||'no overflow');console.log('errs',errs);await b.close()})();
