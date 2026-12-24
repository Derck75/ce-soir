// ---------- Réglages > Partage, et la ligne « Hors connexion » de Courses et de Semaine ----------
const enAttente=()=>LS.get('fyq',[]).length+(LS.get('fyp',null)?.ops?.length||0);
function etatPartage(){const n=enAttente(),s=n?` · ${n} changement${n>1?'s':''} à envoyer`:'';
 if(!(ai.u&&ai.k))return{t:'Relais non branché'};
 if(LS.get('fyOff',0))return{t:fyMsg||'Arrêté sur ce téléphone'};
 if(navigator.onLine===false)return{t:'Hors connexion'+s,ko:1};
 if(fyMsg)return{t:fyMsg+s,ko:1};
 const f=LS.get('fy',null);return f?{t:n?'Envoi en cours':'À jour',at:f.at,ok:1}:{t:'Connexion…'}}
// Affichée seulement quand le partage devrait marcher et ne marche pas
function lignePartage(){const e=etatPartage();return`<p class="fyl" data-fy${partageOn()&&e.ko?'':' hidden'}>${esc(e.t)}</p>`}
function etatMaj(){const e=etatPartage(),c=document.querySelector('[data-fy]');if(c){c.hidden=!(partageOn()&&e.ko);c.textContent=e.t}const p=$('fyE');if(p)p.innerHTML=etatHtml()}
const etatHtml=()=>{const e=etatPartage();return`${e.ok?'✓ ':''}${esc(e.t)}${e.ok&&e.at?` <small>${new Date(e.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small>`:''}`};
function vSync(){const on=partageOn(),relie=!!(ai.u&&ai.k);
 return`<div class="box"><h3 id="fyE" aria-live="polite">${etatHtml()}</h3>${ONLINE_OK?'':`<p class="note warn">${OFFMSG}</p>`}
 <p class="sm">${relie?'Courses, stock, semaine, recettes et avis sont les mêmes sur tous les téléphones activés avec cette adresse et ce code.':'Branche d\'abord le relais dans Activation.'}</p>
 ${relie?`<div class="rw">${on?'<button class="btn" id="fyNow">Synchroniser</button><button class="btn s" id="fyStop">Arrêter sur ce téléphone</button>':'<button class="btn" id="fyGo">Activer le partage</button>'}</div>`:''}</div>
 ${on?'<button class="lnk" id="fyDel" style="display:block;margin:6px auto">Tout effacer du relais</button>':''}`}
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='fyNow'){haptic();t.disabled=true;await enCours;await partager({force:1});if(t.isConnected)t.disabled=false;return}
 if(t.id==='fyStop'){haptic();arreter();render();return}
 if(t.id==='fyGo'){haptic();oublier('fyOff');fyMsg='';rouvrir=1;render();await partager({force:1});if(S.sp==='sync')render();return}
 // Deux touches pour effacer : la première demande confirmation sur le bouton même
 if(t.id==='fyDel'){haptic();if(!t.dataset.ok){t.dataset.ok=1;t.textContent='Toucher encore pour effacer';setTimeout(()=>{if(t.isConnected){delete t.dataset.ok;t.textContent='Tout effacer du relais'}},4000);return}
  t.disabled=true;t.textContent='Effacement…';try{if(!await reprendrePhotos())throw new Error('Pas assez de place pour reprendre les photos ici : exporte d\'abord une sauvegarde.');await envoyer('/api/foyer/effacer',{},15000);arreter();fyMsg='Relais effacé. Tes données sont toujours sur ce téléphone.'}catch(x){toast(x.message)}render()}});
