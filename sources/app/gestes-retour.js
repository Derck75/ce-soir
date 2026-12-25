// ---------- glisser vers la droite pour revenir, glisser la proposition ----------
(()=>{let sx=0,sy=0,dx=0,lock=0,mode='',moved=false;
 addEventListener('touchstart',e=>{const t=e.touches[0],sh=$('sheet');mode='';
  const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&ae.type!=='checkbox')return;
  if(e.touches.length>1)return;
  if(sh.classList.contains('on')&&sh.contains(e.target)&&!e.target.closest('.chips,.plan,.ex,.mode,input,textarea,select,.phg,.ts'))mode='sheet';
  if(!mode)return;sx=t.clientX;sy=t.clientY;dx=0;lock=0;moved=false},{passive:true});
 addEventListener('touchmove',e=>{if(!mode)return;const t=e.touches[0],x=t.clientX-sx,y=t.clientY-sy;
  if(!lock){if(Math.abs(x)<10&&Math.abs(y)<10)return;lock=Math.abs(x)>Math.abs(y)*1.2&&(mode==='deck'||x>0)?1:2}
  if(lock!==1)return;moved=true;dx=mode==='sheet'?Math.max(0,x):x;const el=mode==='sheet'?$('sheet'):$('pcard');if(!el)return;
  el.style.transition='none';el.style.transform=mode==='sheet'?`translateX(${dx}px)`:`translateX(${dx}px) rotate(${dx/30}deg)`;if(mode==='sheet')under(Math.min(1,dx/innerWidth))},{passive:true});
 const reset=()=>{const sh=$('sheet'),c=$('pcard');if(sh){sh.style.transition='';sh.style.transform=''}if(c){c.style.transition='';c.style.transform=''}};
 window.swipeReset=reset;
 addEventListener('touchcancel',()=>{mode='';lock=0;dx=0;reset()},{passive:true});
 addEventListener('touchend',()=>{if(!mode)return;const m=mode;mode='';if(lock!==1)return;
  if(m==='sheet'){const sh=$('sheet');if(dx>Math.min(110,innerWidth*.27)){haptic();sheetOut()}else{sh.style.transition='transform .42s cubic-bezier(.22,1.15,.36,1)';sh.style.transform='';underReset(.42);setTimeout(()=>{sh.style.transition=''},440)}return}
  const c=$('pcard');if(!c)return;if(Math.abs(dx)>70){haptic();LS.set('swN',LS.get('swN',0)+1);deckGo(dx<0?1:-1)}else{c.style.transition='transform .25s var(--ease)';c.style.transform=''}},{passive:true});
 document.addEventListener('click',e=>{if(moved&&e.target.closest('#pcard')){e.stopPropagation();e.preventDefault();moved=false}},true)})();

