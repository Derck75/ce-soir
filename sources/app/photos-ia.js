// ---------- Photos des recettes recréées par l'IA (naturelles), gardées par le relais ----------
const PHV='3.',phNew=id=>String(gph[id]||'').startsWith(PHV);
const phTodo=()=>Object.keys(PHP).filter(id=>R.some(r=>r.id===id)&&!phNew(id));
function phPrompt(r){return PHP[r.id]?PHP[r.id].replace(/,?\s*soft natural (window )?daylight|,?\s*realistic(?= |,|\.)|,?\s*home-cooked look/gi,''):`Photo of ${r.t} (French home cooking), showing ${r.i.filter(x=>!x[3]).slice(0,5).map(x=>x[2].replace(/\s*\(.*?\)/g,'')).join(', ')}`}
async function phGen(id){const r=R.find(x=>x.id===id);if(!r)throw new Error('Recette introuvable');const o=await relay('/gen',{id,prompt:phPrompt(r)});gph[id]=PHV+o.v;LS.set('gph',gph);return o}
async function phBatch(){if(S.phB)return;S.phB={n:0,err:''};phRef();
 for(const id of phTodo().slice(0,12)){if(!S.phB||S.phB.stop)break;try{await phGen(id);S.phB.n++}catch(e){const m=String(e.message||e);S.phB.err=/429|quota|neuron|limit|Aucune IA image/i.test(m)?'Aucune IA image n’a répondu. Détail : '+m.replace(/^.*?\(/,'').replace(/\)$/,'').slice(0,300):m;break}phRef()}
 const n=S.phB?.n||0,err=S.phB?.err||'';S.phB=null;phRef();if(n)toast(`${n} nouvelle${n>1?'s':''} photo${n>1?'s':''}`);if(err)S.phErr=err;phRef()}
function phRef(){if(S.tab==='me'&&S.sp==='ph'){const y=$('app').scrollTop;render();$('app').scrollTop=y}}
function vPhotos(){const todo=phTodo(),done=Object.keys(gph).filter(id=>R.some(r=>r.id===id)&&phNew(id)),B=S.phB,tot=Object.keys(PHP).length;
 return`<p>Les photos qui ne ressemblaient pas au plat sont recréées par l'IA, façon photo prise à la maison. Touche une photo pour la refaire ou revenir à l'ancienne.</p>
 <div class="box"><div class="phst"><b>${done.length}</b><span>sur ${tot} photos refaites</span></div><div class="phbar"><i style="width:${Math.round(done.length/Math.max(tot,1)*100)}%"></i></div>
 ${B?`<p class="sm" style="margin-top:10px"><span class="spin"></span> Création en arrière-plan…</p><button class="btn s" id="phStop" style="margin-top:10px;width:100%">Mettre en pause</button>`:todo.length?`<button class="btn" id="phAll" style="margin-top:12px;width:100%">Créer les ${todo.length} photo${todo.length>1?'s':''} restante${todo.length>1?'s':''}</button>`:'<p class="sm" style="margin-top:10px">Toutes les photos signalées sont refaites.</p>'}
 ${S.phErr?`<p class="note warn" style="margin-top:10px">${esc(S.phErr)}</p>`:''}</div>
 ${done.length?`<div class="phgr">${done.map(id=>{const r=R.find(x=>x.id===id);return`<button data-phx="${id}" aria-label="${esc(r.t)}">${pic(r)}<span>${esc(r.t)}</span></button>`}).join('')}</div>`:''}`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='phAll'){S.phErr='';phBatch();return}
 if(t.id==='phStop'){if(S.phB)S.phB.stop=1;return}
 if(d.phx){S.phSel=d.phx;menu([['phRedo','Refaire cette photo'],['phOld','Revenir à l\'ancienne photo',1]]);return}
 if(t.id==='phRedo'||d.gph){const id=d.gph||S.phSel;toast('Nouvelle photo en préparation…');phGen(id).then(()=>{toast('Nouvelle photo prête');render();if(S.open===id)renderSheet()}).catch(err=>toast('Photo impossible : '+String(err.message||err).slice(0,80)));return}
 if(t.id==='phOld'){delete gph[S.phSel];LS.set('gph',gph);render();return}});

setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>{try{deckWarm()}catch(e){}}),1500);
// Glisser vers la droite = retour, sur toutes les pages qui ont un bouton retour (Réglages et sous-pages)
(()=>{let pg=null,bk=null,sx=0,sy=0,dx=0,lock=0;
 addEventListener('touchstart',e=>{pg=null;if(e.touches.length>1||S.open||$('cook')?.classList.contains('on')||document.querySelector('.pop.on,#menu,#phc'))return;
  const t=e.target;if(t.closest('input,textarea,select,.chips,.cvw,.lvseg,.seg2,.seg3,[data-cs],.tabs,.tms'))return;
  const a=$('app');bk=a?.querySelector('.backl');if(!bk||!a.contains(t))return;pg=a.firstElementChild;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;lock=0},{passive:true});
 addEventListener('touchmove',e=>{if(!pg)return;const x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;
  if(!lock){if(Math.abs(x)<10&&Math.abs(y)<10)return;lock=(x>0&&Math.abs(x)>Math.abs(y)*1.4)?1:2}if(lock!==1)return;
  dx=Math.max(0,x);pg.style.transition='none';pg.style.transform=`translateX(${dx*.85}px)`;pg.style.opacity=String(1-Math.min(dx/innerWidth,.5)*.6)},{passive:true});
 const end=()=>{if(!pg)return;const p=pg,b=bk;pg=null;if(lock!==1)return;
  if(dx>Math.min(110,innerWidth*.28)){haptic();p.style.transition='transform .18s ease-out,opacity .18s';p.style.transform=`translateX(${innerWidth*.6}px)`;p.style.opacity='0';setTimeout(()=>b.click(),150)}
  else{p.style.transition='transform .35s cubic-bezier(.2,.9,.25,1.1),opacity .3s';p.style.transform='';p.style.opacity=''}};
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',end,{passive:true})})();

