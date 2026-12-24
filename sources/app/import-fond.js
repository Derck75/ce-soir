// ---------- Import en arrière-plan sur le relais : continue même si on quitte l'app ----------
const relOn=()=>!!(ai.u&&ai.k);
const me=()=>{const v=LS.get('me',-1);return v===0||v===1?v:-1};
const pn=i=>pf[i]?.name||'Personne '+(i+1);
const IMPST=['Je lis la recette','Je la mets au propre et je vérifie les quantités','Je lui trouve une belle photo'];
const impSteps=J=>J.url?IMPST:IMPST.slice(1);
let impT=0,impErr=0;
async function bgImport(p,rid,auto){if(S.impBusy||LS.get('impJob',null)){toast('Un import est déjà en cours, attends qu\'il finisse');return}S.impBusy=1;impErr=0;const st=p.url?IMPST:IMPST.slice(1);S.job=null;prog(st,0);if(auto){S.jobBg=true;drawBusy();drawPill()}
 try{const {id}=await relay('/import',{...p,tastes:ctxTastes()});LS.set('impJob',{id,at:Date.now(),url:p.url?1:0,lien:p.url||'',rid:rid||'',auto:auto?1:0});S.impP=p;S.imp=false;pollImp()}
 catch(e){if(/Chemin inconnu|arrière-plan/.test(e.message)){S.noBg=1;S.impBusy=0;S.job=null;if(p.url)return importLink(p.url);
  const parts=[...(p.imgs||[]).map(d=>({inline_data:{mime_type:'image/jpeg',data:d}})),...(p.text?[{text:p.text}]:[])];S.edit=S.edit||{l:1,a:['air'],base:2};return aiImport(parts,{st:['Préparation','L\'IA lit la recette','Recherche de la photo']})}
  prog(st,0,e.message,()=>bgImport(p,rid,auto))}finally{S.impBusy=0}}
async function pollImp(){clearTimeout(impT);const J=LS.get('impJob',null);if(!J||!relOn())return;const st=impSteps(J),p=S.impP||J.lien&&{url:J.lien},encore=p&&(()=>bgImport(p,J.rid,J.auto));
 if(!S.job||S.job.done||S.job.err){S.job=null;prog(st,0);if(S.impResume){S.jobBg=true;drawBusy();drawPill()}}S.impResume=false;
 if(S.impPoll)return;S.impPoll=1;let s;try{s=await relay('/import?id='+J.id)}catch(e){S.impPoll=0;impErr++;const stop=/code refusé/.test(e.message)||Date.now()-J.at>(/connexion|introuvable/i.test(e.message)?24*60:15)*60e3;if(stop){LS.set('impJob',null);prog(st,S.job?.cur||0,e.message,encore);return}if(impErr===5)toast('Import en attente : '+e.message);impT=setTimeout(pollImp,4000);return}S.impPoll=0;impErr=0;if(LS.get('impJob',null)?.id!==J.id)return;
 if(s.status==='complete'&&s.output){let r;try{r=await impSave(s.output,J.rid,J.id)}catch(e){LS.set('impJob',null);prog(st,st.length-1,e.message,encore);return}
  LS.set('impJob',null);haptic();
  if(J.auto)jobEnd(()=>{render();toast('« '+r.t+' » a été relue et corrigée',()=>openR(r.id))});
  else if($('eT'))jobEnd(()=>toast('« '+r.t+' » est ajoutée',()=>{closeR();S.tab='rec';render();openR(r.id)}));
  else jobEnd(()=>{S.tab='rec';S.rf='mine';render();openR(r.id)});return}
 if(/errored|terminated/.test(s.status)||Date.now()-J.at>15*60e3){LS.set('impJob',null);prog(st,S.job?.cur||0,(s.error||'L\'import n\'a pas abouti.').replace(/^Error:\s*/,''),encore);return}
 const cur=Math.max(0,Math.min(st.length-1,J.url?s.k:s.k-1));if(S.job&&cur!==S.job.cur)prog(st,cur);
 impT=setTimeout(pollImp,1500)}
// tache : numéro de l'import. L'app fermée au mauvais moment refait l'enregistrement, sans créer de deuxième recette.
async function impSave(o,rid,tache){const idN='perso-'+tache.replace(/^imp-/,''),old=mine.find(m=>m.id===(rid||idN));const x=o.recipe||{};const b=fromAI(x);
 let ph='';if(o.ph){try{ph=await urlToPh(o.ph)}catch(e){}}
 const r=Object.assign(b,{id:old?old.id:idN,x:arr(x.x).filter(t=>XE[t]),img:DEFIMG,ta:Math.max(1,+x.ta||0)||undefined,v:+x.v||undefined,fz:x.fz?1:0,est:arr(x.est).map(t=>txt(t)),q:txt(x.q),src:o.src||'',ph,alts:(o.alts||[]).slice(0,9),vid:o.video||'',own:1,by:me()>=0?me():undefined,at:Date.now()});
 if(!r.s.length||!r.i.length)throw new Error('La recette lue est incomplète, réessaie.');
 if(old){if(!r.ph)r.ph=old.ph;if(old.by!=null)r.by=old.by}
 const put=()=>old?mine.map(m=>m.id===old.id?r:m):mine.concat(r);if(!LS.set('mine',put())){r.ph='';if(!LS.set('mine',put()))throw new Error(FULLMSG+'.')}
 mine=put();const k=R.findIndex(x=>x.id===r.id);if(k>=0)R[k]=r;else R.push(r);S.impTx='';return r}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&LS.get('impJob',null)){S.impResume=!S.job;pollImp()}});
// Fiches mal lues (ingrédients sans nom) : on les réimporte une fois, tout seul, avec la double vérification.
const badIng=r=>r&&(r.i||[]).filter(x=>!/[a-zà-ÿ]{2}/i.test(String(x[2]||''))).length>=2;
function autoFix(){if(!relOn()||LS.get('impJob',null)||S.job)return;const done=LS.get('fixTried',[]);const r=mine.find(m=>badIng(m)&&/^https?:/.test(m.src||'')&&!done.includes(m.id));if(!r)return;LS.set('fixTried',done.concat(r.id));bgImport({url:r.src},r.id,1)}
setTimeout(()=>{if(LS.get('impJob',null)){S.impResume=true;pollImp()}else setTimeout(autoFix,2500)},800);

// J'ai que ça : 1 à 4 photos du frigo, l'IA coche ce qu'elle voit. Les photos restent en mémoire le temps de l'analyse, puis sont oubliées.
document.addEventListener('click',e=>{if(!e.target.closest('#vfCam'))return;let i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.hidden=true;document.body.append(i);
 i.addEventListener('change',async()=>{const fs=[...i.files].slice(0,4);i.remove();if(!fs.length)return;const b=$('vfCam');b&&b.classList.add('busy');toast('Je regarde tes photos…');
  try{const parts=[];for(const f of fs)parts.push({inline_data:{mime_type:'image/jpeg',data:(await compress(f,1000)).split(',')[1]}});
   const names=homeItems().map(([n])=>n);parts.push({text:`Photos d'un frigo, congélateur ou placard. Liste les aliments visibles. Si un aliment correspond à un nom de cette liste, recopie EXACTEMENT ce nom : ${names.join(' | ')}. Sinon donne un nom court en français. Réponds uniquement en JSON : {"items":["nom", ...]}`});
   const o=await gAsk(parts,true);parts.length=0;const got=(o.items||[]).map(x=>String(x).trim()).filter(x=>x&&x.length<50).map(x=>x.replace(/^./,c=>c.toUpperCase()));
   S.vf=[...new Set([...(S.vf||[]),...got])];openFridge();toast(got.length?`${got.length} aliment${got.length>1?'s':''} trouvé${got.length>1?'s':''}`:'Rien reconnu, essaie plus près')}
  catch(err){toast('Analyse impossible : '+String(err.message||err).slice(0,70))}finally{$('vfCam')?.classList.remove('busy')}});i.click()});
