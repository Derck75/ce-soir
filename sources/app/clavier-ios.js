// ---------- clavier iOS : la barre d'onglets ne doit pas rester en l'air ----------
function isTyping(){const a=document.activeElement;return !!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!/^(checkbox|radio|file|button|submit)$/.test(a.type||'')}
function kbNudge(){requestAnimationFrame(()=>{window.scrollTo(0,1);window.scrollTo(0,0)})}
function kbOff(){if(isTyping())document.activeElement.blur();document.body.classList.remove('kb');setTimeout(kbNudge,60);setTimeout(kbNudge,400)}
document.addEventListener('focusin',()=>{if(isTyping())document.body.classList.add('kb')});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!isTyping()){document.body.classList.remove('kb');kbNudge();setTimeout(kbNudge,350)}},80));
window.visualViewport&&visualViewport.addEventListener('resize',()=>{if(!isTyping())setTimeout(kbNudge,50)});
// toute la bulle est touchable
document.addEventListener('click',e=>{const t=e.target.closest('#toast');if(!t||e.target.closest('#toastGo'))return;t.classList.remove('on');!t._undo&&t._go&&t._go()});

