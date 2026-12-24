// ---------- Courses : glisser un plat (gauche = retirer, droite = en attente) ----------
(()=>{let w=null,sx=0,sy=0,dx=0,lock=0,arm=0,lt=0,lx=0,v=0;
 const rm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 addEventListener('touchstart',e=>{w=null;const el=e.target.closest?.('.cdw');if(!el||e.touches.length>1||el.classList.contains('gone'))return;w=el;sx=lx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;lock=0;arm=0;v=0;lt=e.timeStamp},{passive:true});
 addEventListener('touchmove',e=>{if(!w)return;const X=e.touches[0].clientX,x=X-sx,y=e.touches[0].clientY-sy;
  if(!lock){if(Math.abs(x)<8&&Math.abs(y)<8)return;lock=Math.abs(x)>Math.abs(y)*1.3?1:2;if(lock===1)w.classList.add('drag')}
  if(lock!==1){w=null;return}e.preventDefault();
  const dt=Math.max(1,e.timeStamp-lt);v=.7*v+.3*((X-lx)/dt);lx=X;lt=e.timeStamp;
  const W=w.offsetWidth,lim=Math.min(110,W*.3),cap=W*.62,a=Math.abs(x);
  dx=Math.sign(x)*(a<cap?a:cap+(a-cap)*.3);
  const p=Math.min(1,Math.abs(dx)/lim);w.style.setProperty('--p',p.toFixed(3));w.style.setProperty('--gap',Math.abs(dx)+'px');
  w.classList.toggle('sl',dx>0);w.classList.toggle('sr',dx<0);
  const now=Math.abs(dx)>=lim;if(now!==!!arm){arm=now?1:0;w.classList.toggle('arm',now);if(now)haptic()}
  const c=w.querySelector('.cd');c.style.transition='none';c.style.transform=`translateX(${dx}px)`},{passive:false});
 const settle=(el,c)=>{c.style.transition=rm()?'transform .15s ease':'transform .42s var(--spring)';c.style.transform='';el.style.setProperty('--p',0);el.classList.remove('arm');setTimeout(()=>{el.classList.remove('sl','sr','drag');c.style.transition=''},420)};
 const end=()=>{if(!w)return;const el=w,c=el.querySelector('.cd'),id=el.dataset.sw;w=null;if(lock!==1)return;
  const W=el.offsetWidth,lim=Math.min(110,W*.3),fling=Math.abs(v)>.55&&Math.abs(dx)>36&&Math.sign(v)===Math.sign(dx);
  if(!(Math.abs(dx)>=lim||fling)){settle(el,c);return}
  if(!arm)haptic();
  if(el.dataset.swi!==undefined){itemSwipe(el,c,el.dataset.swi,dx<0,v);return}
 if(dx<0)removeDish(el,c,id,v);
  else{el.classList.add('arm');cart=cart.map(x=>x.id===id?{...x,off:x.off?0:1}:x);LS.set('cart',cart);const on=cart.find(x=>x.id===id)?.off;el.classList.toggle('off',!!on);
   settle(el,c);setTimeout(()=>{render();toast(on?'Mis en attente : ses ingrédients sortent de la liste':'Remis dans la liste')},430)}};
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',end,{passive:true});
 document.addEventListener('click',e=>{if(lock===1&&e.target.closest('.cdw')){e.stopPropagation();e.preventDefault();lock=0}},true)})();

// Retrait d'un plat : la carte part, la ligne se replie, les ingrédients qui ne servaient qu'à lui s'effacent, puis « Annuler » possible
function itemSwipe(el,c,key,del,v){LS.set('swHint',1);const W=el.offsetWidth;el.classList.add('gone',del?'sr':'sl','arm');el.style.setProperty('--p',1);
 c.style.transition='transform .22s cubic-bezier(.3,.6,.4,1)';c.style.transform=`translateX(${del?-W-24:W+24}px)`;
 setTimeout(()=>morph(()=>{if(!del){const b=document.createElement('button');b.dataset.hav=key;b.hidden=true;document.body.append(b);b.click();b.remove();return}
  const it=cartGroups(cart.filter(x=>R.some(r=>r.id===x.id))).items.find(x=>x.key===key),undo=defaisable(['xtra','need','skip'],()=>{
   if(key.startsWith('x:')){xtra=xtra.filter(x=>x!==key.slice(2));LS.set('xtra',xtra)}
   else if(key.startsWith('need:')){delete need[key.slice(5)];LS.set('need',need)}
   else LS.set('skip',{...LS.get('skip',{}),[key]:it?it.dish:[]})});
  toast('',()=>morph(undo),'Annuler')}),130)}
// Un plat quitte la liste, avec les articles écartés pour lui et les coches qui ne servaient qu'à lui : remis plus tard, il revient entier. Rend de quoi annuler.
function sortDesCourses(id){return defaisable(['cart','skip','chk'],()=>{cart=cart.filter(x=>x.id!==id);LS.set('cart',cart);
 const n={};for(const [k,L] of Object.entries(LS.get('skip',{}))){const r=L.filter(x=>x!==id);if(r.length)n[k]=r}LS.set('skip',n);recocher()})}
// Des plats entrent dans la liste. Rend le nombre de plats ajoutés.
function auxCourses(plats){const neufs=plats.filter(x=>!cart.some(c=>c.id===x.id));if(neufs.length){cart=[...cart,...neufs];LS.set('cart',cart);recocher(neufs.map(x=>x.id))}return neufs.length}
// Une coche vaut pour la quantité prise : elle s'efface si plus aucun plat n'a besoin de l'article, ou si un plat ajouté en demande davantage
function recocher(ajoutes=[]){const reste=new Set(cartGroups(cart.map(c=>({...c,off:0}))).items.filter(x=>!x.dish?.some(id=>ajoutes.includes(id))).map(x=>x.key)),n=Object.fromEntries(Object.entries(chk).filter(([k,v])=>v&&reste.has(k)));
 if(Object.keys(n).length<Object.keys(chk).length)LS.set('chk',chk=n)}
function removeDish(el,c,id,v=0){
 const quick=matchMedia('(prefers-reduced-motion:reduce)').matches,W=el.offsetWidth;
 if(!cart.some(x=>x.id===id))return;
 el.classList.add('gone','sr','arm');el.style.setProperty('--p',1);el.style.setProperty('--gap',W+'px');el.querySelector('.cdb.r .cbi').style.transition=`width ${quick?0:220}ms cubic-bezier(.2,.8,.2,1)`;
 const left=Math.abs(-W-parseFloat((c.style.transform.match(/-?[\d.]+/)||[0])[0]));
 const t1=quick?0:Math.round(Math.max(160,Math.min(260,left/Math.max(.9,Math.abs(v)))));
 c.style.transition=`transform ${t1}ms cubic-bezier(.3,.6,.4,1)`;c.style.transform=`translateX(${-W-24}px)`;
 setTimeout(()=>{let undo;morph(()=>{undo=sortDesCourses(id)});toast('',()=>{haptic();morph(undo)},'Annuler')},Math.round(t1*.6));
}
// Change la liste en douceur : ce qui disparaît s'efface en fondu pendant que la suite remonte, ce qui arrive fait l'inverse.
// On compare la liste affichée à la prochaine : un plat retiré emporte ainsi ses ingrédients et les titres devenus inutiles.
const MOK='.csec,.cdl,.cdw,.ry,.swh,.cprog,.empty2,.hm2 .crw,.dn .crw';
function moKey(e){const h=e.querySelector('h3');return e.dataset.swi!==undefined?'i:'+e.dataset.swi:e.dataset.sw?'d:'+e.dataset.sw:e.matches('.ry')?'r:'+(h?h.textContent:e.className):e.matches('.csec')?'s:'+e.firstChild.textContent.split('·')[0].trim():e.matches('.crw')?'c:'+(e.querySelector('[data-k]')?.dataset.k||e.querySelector('[data-buy]')?.dataset.buy):e.className}
function moMap(root){const M=new Map();root.querySelectorAll(MOK).forEach(e=>M.set(moKey(e),e));return M}
const moTop=L=>L.filter(e=>!L.some(p=>p!==e&&p.contains(e)));
function moAnim(e,back){const cs=getComputedStyle(e),n=e.nextElementSibling,gap=parseFloat(getComputedStyle(e.parentElement).rowGap)||0;
 const A={height:e.offsetHeight+'px',marginTop:cs.marginTop,marginBottom:cs.marginBottom,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom},Z={height:'0px',paddingTop:'0px',paddingBottom:'0px',marginTop:n?cs.marginTop:-gap+'px',marginBottom:n?-gap-(parseFloat(getComputedStyle(n).marginTop)||0)+'px':'0px'};
 e.style.overflow='hidden';e.style.boxSizing='border-box';e.style.pointerEvents='none';
 const o={duration:420,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'};
 if(back){const a=e.animate([Z,A],o);e.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:420,easing:'ease-out',fill:'both'});a.onfinish=()=>{e.getAnimations().forEach(x=>x.cancel());e.style.overflow=e.style.boxSizing=e.style.pointerEvents=''};return a}
 e.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'both'});return e.animate([A,Z],{...o,delay:70})}
function morph(change){const on=S.tab==='cart'&&S.cs!=='home'&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!on){change();render();return}
 S.hold=1;try{change()}finally{S.hold=0}
 const app=$('app'),old=moMap(app),nx=document.createElement('div');nx.innerHTML=vCart();const neu=moMap(nx);
 const gone=moTop([...old].filter(([k])=>!neu.has(k)).map(x=>x[1])),fresh=new Set([...neu.keys()].filter(k=>!old.has(k)));
 for(const [k,e] of old){const m=neu.get(k);if(m&&e.matches('.csec,.cprog')&&e.innerHTML!==m.innerHTML)e.innerHTML=m.innerHTML}
 const first=app.querySelector('.wrap>:first-child'),show=()=>{if(!first.isConnected)return;render();moTop([...moMap(app)].filter(([k])=>fresh.has(k)).map(x=>x[1])).forEach(e=>moAnim(e,1))};
 if(!gone.length){show();return}
 gone.forEach(e=>e.classList.contains('cdw')&&e.classList.add('col'));Promise.all(gone.map(e=>moAnim(e).finished)).then(show,show)}

