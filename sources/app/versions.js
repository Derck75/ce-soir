// ---------- Hors connexion et nouvelles versions : la suivante se prépare en arrière-plan, puis s'applique au retour dans l'app quand rien n'est en cours ----------
const VERSION=(document.querySelector('meta[name="version"]')?.content||'').replace('ce-soir-v','');
let swReg=null,partiA=0,verifA=0;
const occupe=()=>!!(S.open||S.edit||S.vfOn||S.job||S.jobBg||S.chatBusy||S.phB||timers.length||document.querySelector('.pop.on,.sht.on,#menu,#phc,#fzp')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName));
// L'écran, le défilement et le niveau choisi sont retrouvés après le rechargement
function appliquer(){const w=swReg?.waiting;if(!w)return false;
 LS.set('reprise',{at:Date.now(),y:$('app').scrollTop,tab:S.tab,sp:S.sp||'',lv:S.lv,fz:S.fz,q:S.q,cs:S.cs});
 navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});w.postMessage('appliquer');return true}
function reprise(){const x=LS.get('reprise',null);if(!x)return null;try{localStorage.removeItem('dinerApp.reprise')}catch(e){}return Date.now()-x.at<3e4?x:null}
if('serviceWorker' in navigator&&LOCKH){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{swReg=r},()=>{}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){partiA=Date.now();return}
  if(Date.now()-partiA>3e5&&!occupe()&&appliquer())return;
  if(Date.now()-verifA>9e5){verifA=Date.now();swReg?.update().catch(()=>{})}});
 document.addEventListener('click',e=>{if(e.target.closest('#majGo'))appliquer()})}
