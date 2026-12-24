// ---------- chargement premium (import, idées IA) ----------
let JT={t0:0,k:-1,p:0,raf:0};const TAU=[8,10,5,5];
// encore : ce que « Réessayer » relance après un échec
function prog(steps,cur,err,encore){if(!S.job||S.job.done){JT={t0:performance.now(),k:cur,p:0,raf:0};S.jobBg=false}S.job={steps,cur,err,encore};if(err)S.jobBg=false;drawBusy();drawPill();jobTick()}
function jobPct(){const j=S.job;if(!j)return 0;if(j.done||j.err)return 1;const N=j.steps.length;if(JT.k!==j.cur){JT.k=j.cur;JT.t0=performance.now()}
 const lo=j.cur/N,hi=(j.cur+1)/N,t=(performance.now()-JT.t0)/1000,tau=TAU[j.cur]||6;JT.p=Math.max(JT.p,lo+(hi-lo)*.93*(1-Math.exp(-t/tau)));return JT.p}
function jobTick(){cancelAnimationFrame(JT.raf);const f=()=>{const j=S.job;if(!j)return;const p=jobPct();
 const bar=document.querySelector('#busy .bar i');if(bar)bar.style.width=(p*100).toFixed(1)+'%';const pc=document.querySelector('#busy .pct');if(pc)pc.textContent=Math.round(p*100)+' %';
 const pr=document.querySelector('#jobPill .pr');if(pr)pr.style.strokeDashoffset=(119.4*(1-p)).toFixed(1);if(!j.done&&!j.err)JT.raf=requestAnimationFrame(f)};JT.raf=requestAnimationFrame(f)}
function jobEnd(go){const j=S.job;S.jobGo=go;if(!j){go();return}S.job={...j,cur:j.steps.length,done:1};drawBusy();drawPill();jobTick();haptic();
 if(S.jobBg)return;setTimeout(()=>{S.job=null;drawBusy();drawPill();go()},520)}
function jobOpen(){const j=S.job;if(!j)return;if(j.done){S.job=null;S.jobBg=false;drawBusy();drawPill();S.jobGo&&S.jobGo();return}S.jobBg=false;drawBusy();drawPill()}
function drawBusy(){let b=$('busy');if(!b){b=document.createElement('div');b.id='busy';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.innerHTML='<div class="bz"></div>';document.body.append(b)}
 const j=S.job;b.classList.toggle('on',!!j&&!S.jobBg);b.classList.toggle('min',!!j&&!!S.jobBg);if(!j)return;
 const p=Math.round(jobPct()*100);
 b.querySelector('.bz').innerHTML=`<div class="ring${j.err?' ko':j.done?' ok':''}"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20"/><circle class="arc" cx="24" cy="24" r="20"/></svg><span>${j.err?'!':j.done?'✓':IC.ai}</span></div>
 <h3>${j.err?'Ça n\'a pas marché':j.done?'C\'est prêt':'La recette arrive'}</h3>${j.err?`<p class="sm">${esc(j.err)}</p>`:`<div class="bar"><i style="width:${p}%"></i></div><div class="pct" aria-hidden="true">${p} %</div>`}
 ${j.err?`${j.encore?'<button class="btn big" id="jobRe">Réessayer</button>':''}<button class="btn s big" id="jobX">Fermer</button>`:`<ol class="bst">${j.steps.map((t,k)=>`<li class="${k<j.cur?'ok':k===j.cur?'on':''}">${esc(t)}</li>`).join('')}</ol>${j.done?'':'<button class="btn s big" id="jobBg">Continuer à utiliser l\'app</button>'}`}`}
function drawPill(){let b=$('jobPill');const j=S.job,show=!!j&&!!S.jobBg;
 if(!b){b=document.createElement('button');b.id='jobPill';b.setAttribute('aria-label','Import en cours');b.innerHTML='<svg viewBox="0 0 44 44"><circle class="tr" cx="22" cy="22" r="19"/><circle class="pr" cx="22" cy="22" r="19"/></svg><span></span>';document.body.append(b)}
 b.classList.toggle('on',show);if(!j)return;if(j.done&&show&&!b._t)b._t=setTimeout(()=>{b._t=0;if(S.job?.done&&S.jobBg){S.job=null;S.jobBg=false;b.classList.remove('on')}},7000);if(!j.done)b._t=0;b.classList.toggle('done',!!j.done);b.classList.toggle('ko',!!j.err);
 b.querySelector('span').innerHTML=j.err?'!':j.done?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':IC.ai;
 b.setAttribute('aria-label',j.err?'Import en erreur':j.done?'Recette prête : ouvrir':'Import en cours')}
// Sans texte, la bulle se réduit au seul bouton « Annuler » : on a déjà vu ce qui vient de partir
function toast(msg,go,lbl){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.append(t)}t.classList.toggle('mini',!msg);t.innerHTML=`${msg?`<span>${esc(msg)}</span>`:''}${go?`<button id="toastGo">${msg?'':IC.undo}${lbl||'Voir'}</button>`:''}`;t._go=go;t._undo=!!lbl;t.classList.add('on');haptic();clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),lbl?4500:go?3200:2200)}
// Une bulle se ferme dès qu'on touche ailleurs
addEventListener('pointerdown',e=>{const t=$('toast');if(t&&t.classList.contains('on')&&!e.target.closest('#toast')){clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),120)}},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='jobBg'){S.jobBg=true;drawBusy();drawPill();haptic();return}
 if(b.id==='jobPill'){jobOpen();haptic();return}
 if(b.id==='jobRe'){const f=S.job?.encore;S.job=null;haptic();f&&f();return}
 if(b.id==='jobX'){S.job=null;S.jobBg=false;drawBusy();drawPill();return}
 if(b.id==='toastGo'){const t=$('toast');t.classList.remove('on');t._go&&t._go();return}});

