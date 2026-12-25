function render(){if(S.hold)return;
 const ae=document.activeElement,wasQ=ae&&ae.id==='q',pos=wasQ?ae.selectionStart:0;
 document.body.classList.toggle('locked',!activated()||!!S.debut);$('app').innerHTML=!activated()?vLock():S.tab==='home'?vHome():S.tab==='rec'?vRecipes():S.tab==='ai'?vAssistant():S.tab==='week'?vWeek():S.tab==='cart'?vCart():vMe();
 if(wasQ&&$('q')){$('q').focus();try{$('q').setSelectionRange(pos,pos)}catch(e){}}
 drawTabs(cartGroups(cart.filter(c=>R.some(r=>r.id===c.id))).items.filter(x=>!x.on).length);
 renderSheet();snap()}
const TABS=[['home','Ce soir'],['rec','Recettes'],['ai',''],['week','Semaine'],['cart','Courses']];
function drawTabs(n){const tb=$('tabs'),cur=S.tab==='me'?'home':S.tab;
 document.body.dataset.tab=S.tab;if(S.tab!=='cart')S.swKeep=0;
 if(!tb.querySelector('.tind'))tb.innerHTML='<i class="tind" aria-hidden="true"></i>'+TABS.map(([k,l])=>k==='ai'?`<button data-t="ai" class="tplus" title="Touche N" aria-label="Ajouter ou demander à l'assistant"><i>${IC.plus}</i><span class="tl">Ajouter</span></button>`:`<button data-t="${k}" title="Touche ${{home:1,rec:2,week:3,cart:4}[k]}"><span class="tic">${IC[k]}</span><span class="tl">${l}</span></button>`).join('');
 const ix=TABS.findIndex(([k])=>k===cur);tb.querySelectorAll('button').forEach(b=>{if(b.dataset.t===cur)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 tb.style.setProperty('--ti',Math.max(ix,0));tb.classList.toggle('noind',cur==='ai');
 const cb=tb.querySelector('[data-t="cart"]');let bd=cb.querySelector('.badge');if(n){if(!bd){bd=document.createElement('span');bd.className='badge';cb.append(bd)}if(bd.textContent!==String(n)){bd.textContent=n;bd.classList.remove('bump');void bd.offsetWidth;bd.classList.add('bump')}}else bd?.remove()}
function renderSheet(){const sh=$('sheet'),on=!!S.open;wake(on&&S.view==='st');sh.classList.toggle('on',on);
 $('cta').innerHTML='';if(on){clearTimeout(sh._t);const st=sh.scrollTop;sh.innerHTML=vSheet();if(sh.scrollTop!==st)sh.scrollTop=st;const b=$('shbar'),ph=sh.querySelector('.sh-ph');if(b&&ph&&st>barAt(ph)){b.classList.add('solid','noanim');requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.remove('noanim')))}requestAnimationFrame(()=>sh.dispatchEvent(new Event('scroll')))}else if(!S.edit&&!S.vfOn){clearTimeout(sh._t);sh._t=setTimeout(()=>{if(!sh.classList.contains('on'))sh.innerHTML=''},420)}}
let wl=null;function wake(on){if(on&&LS.get('wakeOff',0))return;try{if(on&&!wl&&navigator.wakeLock)navigator.wakeLock.request('screen').then(x=>wl=x,()=>{});if(!on&&wl){wl.release();wl=null}}catch(e){}}
function openR(id){if(!R.some(r=>r.id===id)){render();return}window.swipeReset&&swipeReset();S.planOn=false;S.open=id;S.pp=cart.find(c=>c.id===id)?.p||defP;S.view='ing';S.miss=new Map();S.mode=modeDe(R.find(r=>r.id===id));renderSheet();$('sheet').scrollTop=0;try{history.replaceState(null,'','#'+id)}catch(e){}snap()}
function closeR(){kbOff();keepDraft();if(S.ck>=0&&$('cook'))closeCook();const id=S.open;S.open='';horsListe(id);S.edit=null;S.imp=false;S.vfOn=false;renderSheet();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}snap()}
function pgIn(){const a=$('app');a.classList.remove('pgin');void a.offsetWidth;a.classList.add('pgin');clearTimeout(a._pg);a._pg=setTimeout(()=>a.classList.remove('pgin'),400)}
function snap(){window.claude?.hot?.snapshot?.(()=>({fz:S.fz,tab:S.tab,lv:S.lv,q:S.q,open:S.open,pp:S.pp,view:S.view}))}
const togFav=id=>{favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];LS.set('favs',favs)};

