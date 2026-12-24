// ---------- mode cuisine : une étape en grand, les autres visibles en petit ----------
const CKSTOP=new Set(['surgelé','surgelés','surgelée','surgelées','congélo','picard','frais','fraîche','fraîches','poudre','petit','petite','petits','grosse','gros','sans','lactose','pour','avec','bien','tranches','morceaux','boîte','bocal','sachet','feuilles','cuillère','environ','émincé','émincés','râpé','râpée','haché','hachés','hachée','prédécoupées','mélange']);
function ckSteps(r){if(!r)return[];const md=S.mode||modes(r).base;return[{h:'Avant de commencer',s:'Sors tout ce qu\'il faut et prépare ton plan de travail.',mep:1},...stepsFor(r,md)]}
function ckIng(r,st){const pp=S.pp+(S.box&&r.bx?1:0);const t=(st.s||'').toLowerCase();
 return r.i.filter(([q,u,n,pa])=>{if(st.mep)return!pa;const w=nm(n).toLowerCase().replace(/\(.*?\)/g,' ').split(/[^a-zà-ÿœæ-]+/).filter(x=>x.length>3&&!CKSTOP.has(x));return w.some(x=>t.includes(x.length>5?x.slice(0,x.length-1):x))})
  .map(([q,u,n,pa])=>({e:emi(n),q:qty(q,u,pp,r.fixed&&!pa&&n===r.i[0][2]),n:nm(n).replace(/\s*\((surgel|congélo|picard)[^)]*\)/i,'')}))}
const CKOK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICAIR='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="5" width="26" height="31" rx="7"/><path d="M7 17h26"/><circle cx="20" cy="11" r="2.2"/><rect x="12" y="22" width="16" height="9" rx="3"/><path d="M17 26.5h6"/></svg>',ICPAN='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="17" cy="23" rx="13" ry="9"/><path d="M29.5 20.5L38 16.5"/><path d="M12 12c0-2 2-2 2-4M18 12c0-2 2-2 2-4" opacity=".55"/></svg>';
function vCook(){const r=R.find(x=>x.id===S.open);if(!r)return'';
 if(S.ckPick){const M=modes(r);return`<div class="ckh"><button class="ib" id="ckX" aria-label="Fermer">×</button><div class="ckt"><span class="ckt2">${esc(r.t)}</span></div><span></span></div>
 <div class="ckpick"><h2>Comment tu la cuisines&nbsp;?</h2>${[M.base,M.alt].map(m=>`<button data-ckm="${m}"><i>${m==='air'?ICAIR:ICPAN}</i><span><b>${m==='air'?'Air fryer':'Poêle'}</b><small>${m==='air'?'Zéro surveillance, presque rien à laver':'Plus de goût, une poêle à laver'}</small>${m===M.base?'<span class="rec">Conseillé</span>':''}</span></button>`).join('')}</div>`}const L=ckSteps(r),n=L.length,k=Math.max(0,Math.min(S.ck,n-1));
 return`<div class="ckh"><button class="ib" id="ckX" aria-label="Fermer">×</button><div class="ckt"><b>Étape ${k+1}</b> sur ${n}<span class="ckt2">${esc(r.t)}</span></div><span></span></div>
 <div class="ckbar" aria-hidden="true">${L.map((_,i)=>`<i class="${i<k?'d':i===k?'c':''}"></i>`).join('')}</div>
 <div class="ckb" id="ckb">${L.map((st,i)=>{const cur=i===k,ing=cur?ckIng(r,st):[],m=(st.s||'').match(/(\d+)(?:\s*(?:à|-)\s*\d+)?\s*min/);
  return`<div class="cks${cur?' cur':i<k?' done':''}" data-ck="${i}"${cur?' aria-current="step"':''}><span class="ckn">${i<k?CKOK:i+1}</span><div>${st.h?`<b class="ckhh">${esc(st.h)}</b>`:''}<p>${esc(st.s)}</p>${ing.length?`<ul class="cki">${ing.map(x=>`<li><i class="em">${x.e||'•'}</i><span>${x.q?`<b>${esc(x.q)}</b> `:''}${esc(x.n)}</span></li>`).join('')}</ul>`:''}${cur&&m?`<button class="tmb" data-tm="${m[1]}" data-tl="${esc(r.t.slice(0,40))} · étape ${i+1}">⏱ Minuteur ${m[1]} min</button>`:''}</div></div>`}).join('')}</div>
 <div class="ckf"><button class="btn s" id="ckP" ${k===0?'disabled':''}>Précédent</button><button class="btn" id="ckN">${k===n-1?'C\'est prêt':'Étape suivante'}</button></div>`}
function drawCook(scroll){let c=$('cook');if(!c){c=document.createElement('div');c.id='cook';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Mode cuisine');$('ovl').append(c)}
 c.innerHTML=vCook();if(scroll!==false)requestAnimationFrame(()=>{const cur=c.querySelector('.cks.cur'),b=$('ckb');if(cur&&b)b.scrollTo({top:Math.max(0,cur.offsetTop-b.offsetTop-70),behavior:scroll==='now'?'auto':'smooth'})})}
function openCook(k){S.ck=k||0;kbOff();drawCook('now');requestAnimationFrame(()=>$('cook').classList.add('on'));wake(true);haptic()}
function closeCook(){const c=$('cook');if(c)c.classList.remove('on');S.ck=-1;wake(false)}
function ckGo(k){if(S.ckPick)return;const n=ckSteps(R.find(x=>x.id===S.open)).length;if(k<0||k>=n)return;S.ck=k;haptic();drawCook()}
document.addEventListener('click',e=>{const s=e.target.closest('#cook .cks:not(.cur)');if(s)ckGo(+s.dataset.ck)});
(()=>{let x0=0,y0=0,on=false;addEventListener('touchstart',e=>{on=!!e.target.closest('#cook .ckb');if(on){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
 addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>70&&Math.abs(dy)<45){const n=ckSteps(R.find(x=>x.id===S.open)).length;if(dx<0&&S.ck<n-1)ckGo(S.ck+1);else if(dx>0&&S.ck>0)ckGo(S.ck-1);else if(dx>0&&S.ck===0)closeCook()}},{passive:true});
 addEventListener('touchcancel',()=>{on=false},{passive:true})})();

// hors connexion (seulement sur le site GitHub Pages)
if('serviceWorker' in navigator&&location.protocol==='https:'&&/github\.io$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// barre du haut de la fiche : devient opaque avec le titre quand la photo est passée
$('sheet').addEventListener('scroll',e=>{const b=$('shbar'),ph=e.target.querySelector('.sh-ph');if(!b||!ph)return;b.classList.toggle('solid',e.target.scrollTop>barAt(ph))},{passive:true});

// feuille d'actions iOS (menus « ⋯ »)
function menu(items){let m=$('menu');if(m)m.remove();m=document.createElement('div');m.id='menu';m.innerHTML=`<div class="mn"><div class="mg">${items.map(([id,t,dg])=>`<button id="${id}" class="${dg?'dg':''}">${esc(t)}</button>`).join('')}</div><div class="mg"><button class="mc" id="menuX">Annuler</button></div></div>`;document.body.append(m);requestAnimationFrame(()=>m.classList.add('on'));haptic()}
document.addEventListener('click',e=>{const m=$('menu');if(!m)return;if(e.target===m||e.target.closest('#menu button')){m.classList.remove('on');setTimeout(()=>m.remove(),220)}});

