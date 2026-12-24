// ---------- pile de cartes façon Tinder : la suivante est déjà chargée dessous ----------
function deckIdx(d){const n=getDeck().length||1;return((((S.pi||0)+d)%n)+n)%n}
function deckCard(r,k){const miss=stockScore(r).miss.length;return`<button class="pcard" ${k?'tabindex="-1" aria-hidden="true"':'id="pcard"'} data-o="${r.id}" data-k="${k}" aria-label="${esc(r.t)}"><div class="ph">${pic(r,1)}</div>
 <div class="ov"><div class="tg3">${r.pan?`<span class="pan">Un seul bac</span>`:''}<span>${fmtT(r.tm)}</span><span>${esc(r.a.map(a=>AP[a]).join(' · '))}</span>${miss?'':'<span class="ok">✓ À la maison</span>'}</div><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p></div></button>`}
function deckMeta(){const D=getDeck(),n=D.length,i=deckIdx(0),r=D[i];seenAdd(r);const g=$('pGo');if(g&&r)g.dataset.o=r.id}
function deckNext(sx,card){const D=getDeck(),n=D.length,deck=$('deck');if(n<2)return;if(!deck){S.pi=(S.pi||0)+1;render();return}card=card||$('pcard');if(!card)return;
 S.pi=(S.pi||0)+1;card.removeAttribute('id');card.dataset.k='out';card.style.pointerEvents='none';
 card.style.transition='transform .42s cubic-bezier(.25,.7,.35,1),opacity .42s ease';card.style.transform=`translateX(${sx*(innerWidth+140)}px) translateY(30px) rotate(${sx*16}deg)`;card.style.opacity='0';setTimeout(()=>card.remove(),450);
 const c1=deck.querySelector('.pcard[data-k="1"]'),c2=deck.querySelector('.pcard[data-k="2"]');
 if(c1){c1.style.transition='';c1.style.transform='';c1.dataset.k='0';c1.id='pcard';c1.removeAttribute('tabindex');c1.removeAttribute('aria-hidden')}
 const c3=deck.querySelector('.pcard[data-k="3"]');if(c2)c2.dataset.k='1';if(c3)c3.dataset.k='2';if(n>3)deck.insertAdjacentHTML('afterbegin',deckCard(D[deckIdx(3)],3));deckMeta()}
function deckPrev(){const D=getDeck(),n=D.length,deck=$('deck');if(n<2)return;if(!deck){S.pi=(S.pi||0)-1;render();return}
 S.pi=(S.pi||0)-1;deck.querySelector('.pcard[data-k="3"]')?.remove();const c0=$('pcard'),c1=deck.querySelector('.pcard[data-k="1"]'),c2p=deck.querySelector('.pcard[data-k="2"]');
 if(c2p)c2p.dataset.k='3';if(c1)c1.dataset.k='2';if(c0){c0.removeAttribute('id');c0.dataset.k='1';c0.setAttribute('tabindex','-1');c0.setAttribute('aria-hidden','true')}
 deck.insertAdjacentHTML('beforeend',deckCard(D[deckIdx(0)],0));const nc=$('pcard');nc.style.transition='none';nc.style.transform=`translateX(${-Math.round(innerWidth*.92)}px) translateY(18px) rotate(-11deg)`;
 nc.getBoundingClientRect();nc.style.transition='transform .46s cubic-bezier(.18,1.12,.32,1)';nc.style.transform='';setTimeout(()=>{nc.style.transition=''},480);deckMeta()}
function deckGo(dir){haptic();dir>0?deckNext(-1):deckPrev()}
(()=>{let c=null,sx=0,sy=0,dx=0,lock=0,lx=0,lt=0,v=0,moved=false;const nx=()=>$('deck')?.querySelector('.pcard[data-k="1"]');
 addEventListener('touchstart',e=>{c=e.target.closest('#pcard');if(!c||e.touches.length>1){c=null;return}const p=e.touches[0];sx=lx=p.clientX;sy=p.clientY;dx=0;v=0;lock=0;moved=false;lt=performance.now()},{passive:true});
 addEventListener('touchmove',e=>{if(!c)return;const p=e.touches[0],x=p.clientX-sx,y=p.clientY-sy;if(!lock){if(Math.abs(x)<12&&Math.abs(y)<12)return;lock=Math.abs(x)>Math.abs(y)?1:2}if(lock!==1)return;
  moved=true;const now=performance.now();v=.7*v+.3*((p.clientX-lx)/Math.max(1,now-lt));lx=p.clientX;lt=now;dx=x;
  c.style.transition='none';c.style.transform=`translateX(${dx}px) translateY(${Math.abs(dx)*.04}px) rotate(${dx/20}deg)`;
  const n=nx();if(n){const pr=Math.min(1,Math.abs(dx)/170);n.style.transition='none';n.style.transform=`translateY(${22*(1-pr)}px) scale(${.94+.06*pr})`}},{passive:true});
 const end=cancel=>{if(!c)return;const card=c;c=null;setTimeout(()=>moved=false,350);if(lock!==1)return;const go=!cancel&&(Math.abs(dx)>95||(Math.abs(v)>.5&&Math.abs(dx)>45));
  if(go){haptic();const n=nx();if(n){n.style.transition='';n.style.transform=''}if(dx>0&&(S.pi||0)>0){card.style.transition='';card.style.transform='';deckPrev()}else deckNext(dx<0?-1:1,card)}
  else{card.style.transition='transform .5s cubic-bezier(.2,.9,.25,1.18)';card.style.transform='';const n=nx();if(n){n.style.transition='transform .5s cubic-bezier(.2,.9,.25,1.18)';n.style.transform=''}}};
 addEventListener('touchend',()=>end(false),{passive:true});addEventListener('touchcancel',()=>end(true),{passive:true});
 document.addEventListener('click',e=>{if(moved&&e.target.closest('#pcard')){e.stopPropagation();e.preventDefault();moved=false}},true)})();

