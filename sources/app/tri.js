// ---------- Faire le tri : chacun garde ce qu'il aime, d'un geste ----------
IC.undo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 5L4 9.5 8.5 14M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/></svg>';
IC.ok='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
IC.x='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';IC.undo='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
IC.tri='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="11" height="14" rx="2.5" transform="rotate(-8 9.5 13)"/><path d="M14 4.5l4.6 1.6a2 2 0 0 1 1.2 2.5l-3 9"/></svg>';
function triQueue(m){return R.filter(r=>visible(r)&&!hidden.includes(r.id)&&!replaced(r)&&!(r.own&&r.by===m)&&!vOf(r,m)).sort((a,b)=>(outByVt(b)?1:0)-(outByVt(a)?1:0)||(a.l-b.l))}
function triOpen(){const m=me();if(m<0){toast('Choisis d\'abord ton profil',()=>{S.tab='me';S.sp='profil';render();appTop()},'Choisir');return}
 S.tri={m,q:triQueue(m).map(r=>r.id),i:0,k:0,x:0,last:[]};let o=$('tri');if(!o){o=document.createElement('div');o.id='tri';document.body.append(o)}triDraw();requestAnimationFrame(()=>o.classList.add('on'));haptic()}
function triClose(){const o=$('tri');if(o){o.classList.remove('on');setTimeout(()=>o.remove(),300)}S.tri=null;render()}
function triCard(r,k){const ot=1-S.tri.m;return`<div class="trc" data-k="${k}"${k?' aria-hidden="true"':' id="triC"'}><div class="trph">${pic(r)}</div><div class="trtx">${outByVt(r)?`<span class="trn p${ot}">${esc(pn(ot))} l'a écartée</span>`:''}<b>${esc(r.t)}</b><small>${fmtT(r.tm)} · ${LV[r.l].n}${r.bx?' · Gamelle':''}</small><i class="trl trl-n">Pas pour moi</i><i class="trl trl-y">J'aime</i></div></div>`}
function triDraw(){const T=S.tri,o=$('tri');if(!T||!o)return;const n=T.q.length,r=R.find(x=>x.id===T.q[T.i]),r2=R.find(x=>x.id===T.q[T.i+1]);
 o.innerHTML=`<div class="trh"><button class="ib" id="triX" aria-label="Fermer">${IC.x||'×'}</button><div class="trt"><b>Faire le tri</b><span>${Math.min(T.i+1,n)} / ${n}</span></div><button class="ib" id="triU" aria-label="Annuler le dernier" ${T.last.length?'':'disabled'}>${IC.undo||'↺'}</button></div>
 <div class="trbar"><i style="width:${n?Math.round(T.i/n*100):100}%"></i></div>
 ${r?`<div class="trd">${r2?triCard(r2,1):''}${triCard(r,0)}</div><div class="tra"><button class="trno" data-tv="-1" aria-label="Pas pour moi">${IC.x||'✕'}</button><button class="trsk" data-tv="0">Passer</button><button class="tryes p${T.m}" data-tv="1" aria-label="J'aime">${IC.heart(true)}</button></div>`
 :`<div class="trend"><span>🎉</span><b>C'est trié !</b><p>${T.k} recette${T.k>1?'s':''} gardée${T.k>1?'s':''}, ${T.x} écartée${T.x>1?'s':''}.</p><button class="btn" id="triSee">Voir ma liste</button></div>`}`}
function triVote(v,fly){const T=S.tri;if(!T)return;const id=T.q[T.i];if(!id)return;const prev=(vt[id]||{})[T.m]||0;
 if(v){vt[id]={...(vt[id]||{}),[T.m]:v};LS.set('vt',vt);v>0?T.k++:T.x++}T.last.push([id,prev,v]);T.i++;haptic();
 const c=$('triC');if(c&&!fly){c.style.transition='transform .32s cubic-bezier(.3,.6,.4,1),opacity .32s';c.style.transform=`translateX(${(v<0?-1:1)*(innerWidth+80)}px) rotate(${v<0?-14:14}deg)`;c.style.opacity='0'}
 setTimeout(triDraw,fly?0:200)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='triGo'){triOpen();return}
 if(t.id==='triX'){triClose();return}
 if(t.id==='triSee'){const m=S.tri?.m;triClose();S.tab='rec';S.rf='p'+m;render();appTop();return}
 if(t.id==='triU'){const T=S.tri;const l=T?.last.pop();if(!l)return;const [id,prev,v]=l;if(v){if(prev)vt[id]={...(vt[id]||{}),[T.m]:prev};else if(vt[id]){delete vt[id][T.m];if(!Object.keys(vt[id]).length)delete vt[id]}LS.set('vt',vt);v>0?T.k--:T.x--}T.i--;haptic();triDraw();return}
 if(t.dataset.tv!==undefined&&t.closest('#tri')){triVote(+t.dataset.tv);return}});
(()=>{let c=null,sx=0,sy=0,dx=0,lock=0;
 addEventListener('touchstart',e=>{c=e.target.closest('#triC');if(!c)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;lock=0},{passive:true});
 addEventListener('touchmove',e=>{if(!c)return;const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;if(!lock){if(Math.abs(x)<8&&Math.abs(y)<8)return;lock=Math.abs(x)>Math.abs(y)?1:2}if(lock!==1)return;
  dx=x;c.style.transition='none';c.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;c.style.setProperty('--y',Math.max(0,Math.min(1,dx/120)).toFixed(2));c.style.setProperty('--n',Math.max(0,Math.min(1,-dx/120)).toFixed(2))},{passive:true});
 addEventListener('touchend',()=>{if(!c)return;const el=c;c=null;if(lock!==1)return;
  if(Math.abs(dx)>100){el.style.transition='transform .28s ease-out,opacity .28s';el.style.transform=`translateX(${Math.sign(dx)*(innerWidth+80)}px) rotate(${dx/10}deg)`;el.style.opacity='0';setTimeout(()=>triVote(dx>0?1:-1,1),200)}
  else{el.style.transition='transform .45s cubic-bezier(.2,.9,.25,1.18)';el.style.transform='';el.style.setProperty('--y',0);el.style.setProperty('--n',0)}},{passive:true})})();

// Ce soir : toucher la carte ouvre toujours la recette ; on change en glissant, avec « Autre idée » ou les flèches du clavier
addEventListener('keydown',e=>{if(S.tab!=='home'||S.open||S.edit||e.metaKey||e.ctrlKey||e.altKey||!$('deck')||$('chat')||$('tri')||$('menu')||document.querySelector('.pop.on')||e.target.closest?.('input,textarea,select,.lvs,[role=group]'))return;
 if(e.key==='ArrowRight')deckGo(1);else if(e.key==='ArrowLeft'&&(S.pi||0)>0)deckGo(-1)});

// Appareil photo : zoom à deux doigts (ou 1× / 2×), appliqué aussi à la photo prise
function pcZoom(z){if(!S.ph)return;z=Math.max(1,Math.min(4,z));S.ph.z=z;const v=$('pcVid');if(v)v.style.transform=`scale(${z})`;const b=$('pcZ');if(b)b.textContent=(Math.round(z*10)/10).toString().replace('.',',')+'×'}
document.addEventListener('click',e=>{if(e.target.closest('#pcZ')){haptic();pcZoom((S.ph?.z||1)<1.5?2:1)}});
(()=>{let d0=0,z0=1;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 addEventListener('touchstart',e=>{if(e.touches.length===2&&e.target.closest('.pcv')){d0=dist(e.touches);z0=S.ph?.z||1}},{passive:true});
 addEventListener('touchmove',e=>{if(d0&&e.touches.length===2){e.preventDefault();pcZoom(z0*dist(e.touches)/d0)}},{passive:false});
 addEventListener('touchend',e=>{if(e.touches.length<2)d0=0},{passive:true})})();

// Dictée par IA (Whisper via le relais) : toucher pour parler, retoucher pour arrêter
IC.mic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
let micR=null;
document.addEventListener('click',async e=>{const b=e.target.closest('#chMic');if(!b)return;e.preventDefault();haptic();
 if(micR){micR.stop();return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});const mt=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t))||'';const rec=new MediaRecorder(st,mt?{mimeType:mt}:{});const ch=[];
  rec.ondataavailable=ev=>ev.data.size&&ch.push(ev.data);
  rec.onstop=async()=>{st.getTracks().forEach(t=>t.stop());micR=null;const m=$('chMic');m&&m.classList.remove('rec');m&&m.classList.add('busy');
   try{const blob=new Blob(ch,{type:(rec.mimeType||'audio/webm').split(';')[0]});ch.length=0;if(blob.size<1500)return;
    const r=await fetch(ai.u.replace(/\/+$/,'')+'/stt',{method:'POST',headers:{'content-type':blob.type,'x-app-token':ai.k},body:blob});const j=await r.json().catch(()=>({}));if(!r.ok||j.error)throw new Error(r.status===401?'code du relais refusé':txt(j.error,80)||'erreur '+r.status);
    const t=$('chatI');if(j.text&&t){t.value=(t.value?t.value.trim()+' ':'')+j.text.trim();t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}else toast('Je n\'ai rien entendu')}
   catch(err){toast('Dictée impossible : '+netErr(err).message)}finally{$('chMic')?.classList.remove('busy')}};
  rec.start();micR=rec;b.classList.add('rec');setTimeout(()=>{if(micR===rec)rec.stop()},60000)}
 catch(err){toast('Micro refusé : autorise-le dans les réglages de l\'iPhone')}});

// Fiche recette : fermeture façon iOS (la fiche part à droite, la page dessous revient en avant)
function under(p){const a=$('app');if(!a)return;a.style.transition='none';a.style.transform=`scale(${(.95+.05*p).toFixed(4)})`;a.style.filter=`brightness(${(.82+.18*p).toFixed(3)})`}
function underReset(t){const a=$('app');if(!a)return;a.style.transition=`transform ${t}s cubic-bezier(.22,1,.36,1),filter ${t}s`;a.style.transform='';a.style.filter='';setTimeout(()=>{a.style.transition=''},t*1000+30)}
function sheetOut(){const sh=$('sheet');if(!sh||!sh.classList.contains('on')){closeR();return}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){closeR();render();return}
 const cur=(sh.style.transform.match(/-?[\d.]+/)||[0])[0];if(!+cur)under(0);
 requestAnimationFrame(()=>{sh.style.transition='transform .34s cubic-bezier(.25,.8,.25,1)';sh.style.transform=`translateX(${innerWidth+24}px)`;underReset(.36)});
 setTimeout(()=>{sh.style.transition='none';closeR();render();requestAnimationFrame(()=>{sh.style.transform='';sh.style.transition=''})},350)}
document.addEventListener('click',e=>{if(e.target.closest('#back')&&$('sheet')?.classList.contains('on')&&!S.edit){e.stopImmediatePropagation();e.preventDefault();haptic();sheetOut()}},true);
