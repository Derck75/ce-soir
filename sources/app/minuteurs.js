// ---------- Minuteurs : pastille discrète, détail au toucher, alerte même app fermée (notification via le relais) ----------
const TPLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',TPAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>',TX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',TOK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const TCLK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9.5 2.5h5"/></svg>',TBEL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
let actx;timers=LS.get('tmrs',[]);
const tmSave=()=>LS.set('tmrs',timers);
const tmLeft=t=>t.paused?t.left:Math.max(0,t.end-Date.now());
const fmtS=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function chime(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume();const T=actx.currentTime;[0,1.3,2.6].forEach(o=>[[1318.5,0],[1046.5,.16]].forEach(([f,d])=>{const os=actx.createOscillator(),g=actx.createGain();os.type='sine';os.frequency.value=f;g.gain.setValueAtTime(0,T+o+d);g.gain.linearRampToValueAtTime(.18,T+o+d+.02);g.gain.exponentialRampToValueAtTime(.001,T+o+d+.9);os.connect(g).connect(actx.destination);os.start(T+o+d);os.stop(T+o+d+1)}))}catch(e){}try{navigator.vibrate?.([200,120,200])}catch(e){}}
function drawTimers(){const box=$('tms');if(!box)return;
 timers.forEach(t=>{if(!t.paused&&tmLeft(t)<=0&&!t.rang){t.rang=1;tmSave();chime();haptic();if(S.tmo==null)S.tmo=t.id}});
 const sig=timers.map(t=>[t.id,t.paused,!t.paused&&tmLeft(t)<=0,S.tmo===t.id].join()).join('|')+(S.tmAsk?'A':'');
 if(box._sig===sig){timers.forEach(t=>{const b=box.querySelector(`[data-tmt="${t.id}"] b`);if(b&&!(t.paused===false&&tmLeft(t)<=0))b.textContent=fmtS(tmLeft(t))});return}
 box._sig=sig;
 box.innerHTML=timers.map(t=>{const ms=tmLeft(t),dn=!t.paused&&ms<=0,op=S.tmo===t.id;
  return`<div class="tmc${dn?' done':''}${op?' open':''}${t.paused?' pz':''}"><button class="tmp" data-tmt="${t.id}" aria-expanded="${op}" aria-label="Minuteur ${esc([t.r,t.st].filter(Boolean).join(', '))}"><i>${dn?TBEL:TCLK}</i><b>${dn?'Prêt':fmtS(ms)}</b></button>${op?`<span class="tmk">${dn?`<button class="tmr ok" data-tmx="${t.id}" aria-label="Arrêter">${TOK}</button>`:`<button class="tmr" data-tmz="${t.id}" aria-label="${t.paused?'Reprendre':'Pause'}">${t.paused?TPLAY:TPAUSE}</button><button class="tmr x" data-tmx="${t.id}" aria-label="Annuler">${TX}</button>`}</span>`:''}</div>`}).join('')
+(S.tmAsk?`<div class="tmask"><b>Être prévenu même app fermée&nbsp;?</b><p>Une notification sonne à la fin du minuteur, même sur l'écran d'accueil.</p><div><button id="tmAskNo">Plus tard</button><button class="go" id="tmAskOk">Activer</button></div></div>`:'')}
function tmPos(){const box=$('tms');if(!box||!timers.length)return;let y=null;
 const ck=document.querySelector('#cook.on .ckf'),tb=document.querySelector('.tabs');
 if(ck)y=innerHeight-ck.getBoundingClientRect().top+10;else if(!S.open&&tb&&!document.body.classList.contains('kb'))y=innerHeight-tb.getBoundingClientRect().top+10;
 box.style.bottom=y==null?'':Math.round(y)+'px'}
// Tap fiable sur iPhone : on agit au touchend (sans attendre le click)
(()=>{let sx=0,sy=0;addEventListener('touchstart',e=>{if(!e.target.closest('#tms'))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{const b=e.target.closest('#tms button');if(!b)return;const t=e.changedTouches[0];if(Math.hypot(t.clientX-sx,t.clientY-sy)>10)return;e.preventDefault();b.click()},{passive:false})})();
setInterval(()=>{if(timers.length){drawTimers();tmPos()}},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&timers.length)drawTimers()});
// La même étape touchée deux fois de suite ne lance pas deux minuteurs
function tmStart(min,lab){if(timers.some(t=>t.lab===lab&&t.min===min&&Date.now()-t.at<3000))return;requestAnimationFrame(tmPos);const [r,...st]=String(lab).split(' · ');const t={id:'t'+Date.now().toString(36),at:Date.now(),lab,end:Date.now()+min*6e4,min,r:r||'',st:st.join(' · ').replace(/^étape/,'Étape')};
 timers.push(t);tmSave();S.tmo=null;haptic();
 if(pushOk()&&Notification.permission==='default'&&!LS.get('tmAsked',0))S.tmAsk=1;drawTimers();tmPush(t)}
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&relOn()&&!!navigator.serviceWorker.controller;
const u8k=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');s+='==='.slice((s.length+3)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function pushSub(){const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(sub)return sub;let k=LS.get('vapk','');if(!k){k=(await relay('/push/key')).key;LS.set('vapk',k)}return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8k(k)})}
async function tmPush(t){if(!pushOk()||Notification.permission!=='granted'||t.paused)return false;const fin=t.end;try{const sub=await pushSub();const o=await relay('/timer',{sub:sub.toJSON(),at:fin,title:'⏱ '+(t.r||'Minuteur'),body:(t.st?t.st+' : ':'')+'c\'est prêt !',tag:t.id});
  // Arrêté, mis en pause ou repris pendant l'envoi : cette alerte-là ne doit plus sonner
  if(!timers.includes(t)||t.paused||t.end!==fin){relay('/timer/cancel',{id:o.id}).catch(()=>{});return true}
  t.pid=o.id;tmSave();return true}catch(e){return false}}
function tmUnpush(t){if(t.pid){relay('/timer/cancel',{id:t.pid}).catch(()=>{});t.pid=''}}
document.addEventListener('click',e=>{const t=e.target.closest('button');
 if(!t){if(S.tmo&&!e.target.closest('#tms')){S.tmo=null;drawTimers()}return}const d=t.dataset;
 if(d.tmt){S.tmo=S.tmo===d.tmt?null:d.tmt;haptic();drawTimers();tmPos();return}
 const T=id=>timers.find(x=>x.id===id);
 if(d.tmx){const x=T(d.tmx);if(x)tmUnpush(x);timers=timers.filter(y=>y.id!==d.tmx);S.tmo=null;tmSave();haptic();drawTimers();return}
 if(d.tmz){const x=T(d.tmz);if(!x)return;if(x.paused){x.end=Date.now()+x.left;x.paused=false;tmPush(x)}else{x.left=tmLeft(x);x.paused=true;tmUnpush(x)}tmSave();haptic();drawTimers();return}
 if(t.id==='tmAskNo'){S.tmAsk=0;LS.set('tmAsked',1);drawTimers();return}
 if(t.id==='tmAskOk'){S.tmAsk=0;LS.set('tmAsked',1);drawTimers();Notification.requestPermission().then(p=>{if(p==='granted'){Promise.all(timers.filter(x=>!x.pid&&!x.paused).map(tmPush)).then(L=>toast(L.every(Boolean)?'Tu seras prévenu même app fermée':'Alerte non programmée : garde l\'app ouverte'))}});return}
 if(S.tmo&&!t.closest('#tms')){S.tmo=null;drawTimers()}});

// Conversations : glisser vers la gauche pour supprimer (comme les plats dans Courses)
(()=>{let w=null,c=null,x0=0,y0=0,dx=0,lock=0,t0=0,arm=false;
 addEventListener('touchstart',e=>{w=e.target.closest('.cvw');if(!w||e.touches.length>1){w=null;return}c=w.querySelector('.cvr');const p=e.touches[0];x0=p.clientX;y0=p.clientY;dx=0;lock=0;t0=performance.now();arm=false;c.style.transition='none'},{passive:true});
 addEventListener('touchmove',e=>{if(!w)return;const p=e.touches[0],mx=p.clientX-x0,my=p.clientY-y0;if(!lock){if(Math.abs(mx)<8&&Math.abs(my)<8)return;lock=Math.abs(mx)>Math.abs(my)?1:2}if(lock!==1)return;e.preventDefault();
  const W=w.offsetWidth,lim=Math.min(110,W*.3);dx=Math.min(0,mx);if(dx<-W*.6)dx=-W*.6+(dx+W*.6)*.3;c.style.transform=`translateX(${dx}px)`;w.style.setProperty('--gap',(-dx)+'px');const a=-dx>lim;if(a!==arm){arm=a;w.classList.toggle('arm',a);if(a)haptic()}},{passive:false});
 addEventListener('touchend',()=>{if(!w)return;const W=w.offsetWidth,v=-dx/Math.max(1,performance.now()-t0),go=arm||(v>.55&&-dx>36);c.style.transition='transform .3s cubic-bezier(.3,1.2,.5,1)';
  if(lock===1&&go){c.style.transition='transform .22s ease-in';c.style.transform=`translateX(${-W}px)`;haptic();const ww=w;setTimeout(()=>cvDel(ww.dataset.cvw,ww),200)}else{c.style.transform='';w.classList.remove('arm');w.style.setProperty('--gap','0px')}
  if(lock===1)S.cvSw=Date.now();w=null},{passive:true});
 addEventListener('touchcancel',()=>{if(w){c.style.transition='';c.style.transform='';w.classList.remove('arm')}w=null},{passive:true})})();
document.addEventListener('submit',e=>{if(e.target.id!=='hubLF')return;e.preventDefault();const v=($('hubLI')?.value||'').trim();if(/^https?:\/\//.test(v)){$('hubLI').blur();importLink(v)}else if(v)toast('Ce n\'est pas un lien : il doit commencer par https://')});
document.addEventListener('input',e=>{if(e.target.id!=='hubLI')return;const b=$('hubLink');if(b)b.textContent=e.target.value.trim()?'Importer':'Coller'});

