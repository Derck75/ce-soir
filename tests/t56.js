// Dates : tout suit le jour du téléphone (même après minuit), le planning est rangé par date, l'ancien est repris, rien d'écarté n'est proposé.
(async()=>{const {b,page,ls,rec,ok,fin}=await require('./commun.js')();const {devices}=require('playwright');
const le=async(quand,etat)=>{const c=await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,serviceWorkers:'block',timezoneId:'Europe/Paris',locale:'fr-FR'});await c.clock.install({time:new Date(quand)});return page(etat,{ctx:c})};
const jours=p=>p.evaluate(()=>[...document.querySelectorAll('.day')].map(d=>d.querySelector('.dn').innerText.replace(/\s+/g,' ')+(d.querySelector('.tl')?' : '+d.querySelector('.tl').textContent:'')));
// Vendredi 26 à 0 h 30 à Paris (encore jeudi en heure universelle) : « mangé » est noté au 26, le planning commence vendredi
let p=await le('2026-12-26T00:30:00+01:00',{week:{4:'bo-bun',5:'pad-thai',0:'bourguignon',6:'coq-au-vin'}});
await p.evaluate(()=>openR('bo-bun'));await p.click('[data-ate]');ok((await ls(p,'hist'))[0].d==='2026-12-26','repas noté à la mauvaise date : '+JSON.stringify(await ls(p,'hist')));
await p.evaluate(()=>closeR());await p.click('[data-t="week"]');let J=await jours(p);
ok(J.length===7&&/^SAM 26/i.test(J[0])&&/^VEN 1/i.test(J[6]),'jours affichés : '+J.join(' | '));
// Ancien planning (samedi 26 = 5, dimanche 27 = 6, vendredi 25 et lundi 21 passés) rangé à ses dates
ok(JSON.stringify(await ls(p,'week'))==='{"2026-12-21":"bourguignon","2026-12-25":"bo-bun","2026-12-26":"pad-thai","2026-12-27":"coq-au-vin"}','ancien planning mal repris : '+JSON.stringify(await ls(p,'week')));
ok(/Pad thaï/.test(J[0])&&/Coq au vin/.test(J[1])&&!J.slice(2).some(x=>/:/.test(x)),'plats mal placés : '+J.join(' | '));
// Compléter, vider, annuler : le passé n'est jamais touché, l'annulation n'écrase pas un plat choisi entre-temps
await p.click('#fillW');let w=await ls(p,'week');ok(septDates(w,'2026-12-26')===7,'semaine pas complète : '+JSON.stringify(w));ok(w['2026-12-26']==='pad-thai','plat déjà prévu remplacé');
ok(new Set(Object.values(w)).size===Object.values(w).length,'même plat deux fois');
await p.click('#clrW');w=await ls(p,'week');ok(septDates(w,'2026-12-26')===0&&w['2026-12-21']==='bourguignon','vider efface aussi le passé ou pas tout : '+JSON.stringify(w));
await p.evaluate(()=>{week['2026-12-28']='omurice';LS.set('week',week)}).catch(()=>{});await p.click('#toastGo');w=await ls(p,'week');ok(septDates(w,'2026-12-26')===7,'annuler ne remet pas la semaine');await p.context().close();
// Dimanche soir : lundi prochain est bien demain, y compris depuis la fiche et l'assistant
p=await le('2026-12-27T20:00:00+01:00',{ai:{u:'https://relais.test',k:'x'},syNoAuto:1,chats:[{id:'c1',ts:Date.now(),msgs:[{role:'u',text:'La semaine ?'},{role:'a',text:'Voilà.',plan:[{day:0,id:'bo-bun'},{day:6,id:'pad-thai'}],done:{}}]}]});
await p.evaluate(()=>openR('omurice'));
await p.click('#planT');if(await p.locator('[data-pl]').count()){ok((await p.locator('[data-pl]').allTextContents()).join()==='Dim,Lun,Mar,Mer,Jeu,Ven,Sam','jours de la fiche : '+(await p.locator('[data-pl]').allTextContents()).join());await p.locator('[data-pl]').nth(2).click();ok((await ls(p,'week'))['2026-12-29']==='omurice','fiche : mauvais jour')}else ok(false,'pas de choix du jour dans la fiche');
await p.evaluate(()=>closeR());await p.click('[data-t="ai"]');await p.click('[data-cv]');await p.click('[data-cpl]');w=await ls(p,'week');ok(w['2026-12-28']==='bo-bun'&&w['2026-12-27']==='pad-thai','assistant : '+JSON.stringify(w));await p.context().close();
// Changement d'heure (nuit du 24 au 25 octobre) : sept jours distincts ; plat mangé il y a dix jours, sans four ou contenant un allergène jamais proposé
const pf=(o={})=>[{name:'A',love:'',excl:[],allergy:'',lf:false,...o},{name:'B',love:'',excl:[],allergy:'',lf:false}];
p=await le('2026-10-24T23:30:00+02:00',{eq:{four:0},pf3:pf({alg:['arachides']}),hist:[{id:'omurice',d:'2026-10-14'}]});await p.click('[data-t="week"]');J=await jours(p);
ok(J.map(x=>x.match(/\d+/)[0]).join()==='24,25,26,27,28,29,30','changement d\'heure : '+J.join(' | '));
const vus=new Set();for(let k=0;k<12;k++){await p.click('#fillW');Object.values(await ls(p,'week')).forEach(x=>vus.add(x));await p.click('#clrW')}
ok(!vus.has('omurice'),'plat mangé il y a dix jours reproposé');ok(!vus.has('pad-thai')&&!vus.has('bo-bun'),'allergène proposé dans la semaine');
ok(!(await p.evaluate(L=>L.filter(id=>__d.R.find(r=>r.id===id)?.a==='four'),[...vus])).length,'plat au four proposé sans four');
await fin()})();
function septDates(w,d0){const d=new Date(d0+'T12:00');let n=0;for(let i=0;i<7;i++){const x=new Date(d);x.setDate(d.getDate()+i);if(w[x.toISOString().slice(0,10)])n++}return n}
