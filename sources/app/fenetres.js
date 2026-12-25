// ---------- Toutes les fenêtres : on les ferme en glissant vers le bas, avec un fondu ----------
(()=>{const POPS=[['sbp','.pp',()=>popClose($('sbp'))],['ntp','.pp',()=>popClose($('ntp'))],['php','.pp',()=>{popClose($('php'));S.ph=null}],['wkp','.wk',()=>wkClose()],['menu','.mn',()=>{const m=$('menu');m.classList.remove('on');setTimeout(()=>m.remove(),220)}],['busy','.bz',()=>{if(S.job&&!S.job.done&&!S.job.err){S.jobBg=true}else{S.job=null;S.jobBg=false}drawBusy();drawPill()}]];
 let cur=null,y0=0,x0=0,dy=0,t0=0,lock=0;
 addEventListener('touchstart',e=>{cur=null;if(e.touches.length>1)return;const tg=e.target;
  for(const [id,ps,close] of POPS){const root=$(id);if(!root||!root.contains(tg)||!root.classList.contains('on')||root.classList.contains('min'))continue;
   if(tg.closest('input,textarea,select'))return;const p=root.querySelector(ps);if(!p)return;
   const sc=tg.closest('.ppl,.wkg,.bst,.nsteps');if(sc&&sc.scrollTop>0)return;
   cur={root,p,close};y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0;lock=0;t0=Date.now();return}},{passive:true});
 addEventListener('touchmove',e=>{if(!cur)return;const y=e.touches[0].clientY-y0,x=e.touches[0].clientX-x0;
  if(!lock){if(Math.abs(y)<8&&Math.abs(x)<8)return;lock=y>0&&Math.abs(y)>Math.abs(x)?1:2}
  if(lock!==1){cur=null;return}e.preventDefault();dy=Math.max(0,y);const k=dy>0?dy*.92:0;
  cur.p.style.transition='none';cur.p.style.transform=`translateY(${k}px)`;cur.root.style.transition='none';cur.root.style.opacity=String(Math.max(.35,1-dy/(cur.p.offsetHeight*1.4)))},{passive:false});
 const end=()=>{if(!cur)return;const {root,p,close}=cur;cur=null;if(lock!==1)return;const v=dy/Math.max(1,Date.now()-t0);
  if(dy>Math.min(120,p.offsetHeight*.3)||(v>.6&&dy>30)){haptic();p.style.transition='transform .26s cubic-bezier(.2,.8,.2,1)';p.style.transform=`translateY(${Math.max(dy+80,p.offsetHeight*.6)}px)`;root.style.transition='opacity .24s ease';root.style.opacity='0';
   setTimeout(()=>{close();setTimeout(()=>{p.style.transition='none';p.style.transform='';root.style.transition='';root.style.opacity='';requestAnimationFrame(()=>{p.style.transition=''})},260)},200)}
  else{p.style.transition='transform .3s var(--spring)';p.style.transform='';root.style.transition='opacity .2s';root.style.opacity='';setTimeout(()=>{p.style.transition='';root.style.transition=''},320)}};
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',end,{passive:true})})();

