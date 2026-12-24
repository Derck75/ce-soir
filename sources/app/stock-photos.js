// ---------- Mettre à jour le stock avec des photos (sac, ticket de caisse, frigo, placards) ----------
const PHZ={frigo:'Frigo',congelo:'Congélo',placard:'Placard'};
// ---------- Photos du stock : on mitraille le frigo, les placards, le sac ou le ticket ; rien ne change avant validation ----------
const XSV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function phOpen(){if(!aiOn()){toast('Branche d\'abord l\'IA dans Réglages > IA et import');return}
 if(S.ph&&S.ph.st)pcStop();S.ph={step:'cam',shots:[],full:false};let c=$('phc');if(!c){c=document.createElement('div');c.id='phc';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Photos du stock');document.body.append(c)}
 c.className='';c.innerHTML=`<div class="pchd"><button class="pcx" id="pcX" aria-label="Fermer">${XSV}</button><b>Mettre à jour le stock</b><span></span></div>
 <div class="pcv"><video id="pcVid" playsinline muted autoplay></video><button class="pcz" id="pcZ" aria-label="Zoom">1×</button><button class="pcopen" id="pcOpen">${IC.cam}<b>Ouvrir l'appareil photo</b></button><div class="pctip" id="pcTip"><i>${IC.cam}</i><p><b>Photographie tout ce que tu veux</b>Frigo, placard, sac, ticket. Rien ne change avant que tu valides.</p></div><div class="pcfl" id="pcFl"></div></div>
 <div class="pcth" id="pcTh"></div>
 
 <div class="pcbar"><button class="pcg" id="pcGal">${IC.pics}<span>Galerie</span></button><button class="pcs" id="pcShot" aria-label="Prendre la photo"><i></i></button><button class="pcok" id="pcGo" disabled><b id="pcGoN">0</b><span>Analyser</span></button></div>`;
 requestAnimationFrame(()=>c.classList.add('on'));document.body.classList.add('camon');pcStart();haptic()}
function pcStart(){const c=$('phc'),v=$('pcVid');if(!navigator.mediaDevices?.getUserMedia){c.classList.add('nocam');return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false}).then(st=>{if(!S.ph||S.ph.step!=='cam'){st.getTracks().forEach(t=>t.stop());return}S.ph.st=st;v.srcObject=st;v.play().catch(()=>{});c.classList.add('live')}).catch(()=>c.classList.add('nocam'))}
function pcStop(){S.ph?.st?.getTracks().forEach(t=>t.stop());if(S.ph)S.ph.st=null}
function pcClose(){pcStop();const c=$('phc');document.body.classList.remove('camon');if(c){c.classList.remove('on');setTimeout(()=>{if(!c.classList.contains('on'))c.innerHTML=''},350)}}
function pcAdd(d){const P=S.ph;if(!P)return;P.shots.push(d);$('pcTip')?.classList.add('gone');const th=$('pcTh');th.insertAdjacentHTML('beforeend',`<button data-pcd="${P.shots.length-1}" aria-label="Retirer cette photo"><img src="${d}" alt=""><i>${XSV}</i></button>`);th.scrollLeft=th.scrollWidth;pcCount()}
function pcCount(){const n=S.ph.shots.filter(Boolean).length,g=$('pcGo');g.disabled=!n;$('pcGoN').textContent=n;$('phc').classList.toggle('has',!!n)}
function pcShot(){const v=$('pcVid'),c=$('phc');if(!S.ph?.st||!v.videoWidth){pcPick(true);return}
 const sc=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),cv=document.createElement('canvas');const z=S.ph.z||1,sw=v.videoWidth/z,sh=v.videoHeight/z;cv.width=Math.round(sw*sc*Math.min(z,2));cv.height=Math.round(sh*sc*Math.min(z,2));cv.getContext('2d').drawImage(v,(v.videoWidth-sw)/2,(v.videoHeight-sh)/2,sw,sh,0,0,cv.width,cv.height);
 const f=$('pcFl');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');haptic();pcAdd(cv.toDataURL('image/jpeg',.82))}
function pcPick(cam){let i=$('pcIn');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='pcIn';i.hidden=true;document.body.append(i);i.addEventListener('change',async()=>{const fs=[...i.files].filter(f=>/^image\//.test(f.type)||!f.type).slice(0,20);i.value='';for(const f of fs){try{pcAdd(await compress(f,1280))}catch(e){}}})}
 if(cam){i.setAttribute('capture','environment');i.multiple=false}else{i.removeAttribute('capture');i.multiple=true}i.click()}
function phPop(){let b=$('php');if(!b){b=document.createElement('div');b.id='php';b.className='pop';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}return b}
// Après l'analyse : « Ajouter » (on ne retire rien) ou « Remplacer tout le stock » (ce qui n'est pas sur les photos sort)
function phMiss(P){P.items=P.items.filter(x=>x.k!=='miss');const took=P.took||new Set();
 if(P.full)phNames().forEach(n=>{if(home[n]&&!took.has(n))P.items.push({k:'miss',n,st:n,on:true,why:'Pas sur les photos'})});
 else if(P.zones&&P.zones.size){const G=HOME.filter(([g])=>[...P.zones].some(z=>PHZ[z]===g));G.forEach(([,L])=>L.forEach(([n])=>{if(home[n]&&!took.has(n))P.items.push({k:'miss',n,st:n,on:false,why:'Marquer comme fini'})}))}}
function phDraw(){const b=$('php');if(!b||!S.ph)return;const P=S.ph,ok=aiOn();
 const head=(ic,sm,t)=>`<i class="grab" aria-hidden="true"></i><div class="pph"><span class="ppi">${ic}</span><div><small>${sm}</small><b>${t}</b></div><button class="ppx" id="phX" aria-label="Fermer">×</button></div>`;
 let h='';
 if(P.step==='run')h=head(IC.cam,'Analyse','Tes photos')+`<div class="phr"><div class="phbar"><i style="width:${Math.round(100*(P.done+.35)/P.tot)}%"></i></div><p><span class="spin"></span> L'IA regarde ${P.n} photo${P.n>1?'s':''}…</p><div class="phth">${P.th.map(t=>`<img src="${t}" alt="">`).join('')}</div></div>`;
 else if(P.step==='err')h=head('⚠️','Analyse','Ça n\'a pas marché')+`<p class="ppn">${esc(P.err)}</p><button class="ppgo" id="phAgain">Réessayer</button><button class="ppk" id="phX2">Annuler</button>`;
 else{const seen=P.items.filter(x=>x.k==='seen'),miss=P.items.filter(x=>x.k==='miss'),n=P.items.filter(x=>x.on).length;
  const row=(x,i)=>`<button data-phi="${i}" aria-pressed="${x.on}"><i>${emi(x.st||x.n)||'•'}</i><span><b>${esc(x.st||x.n)}</b><small>${esc(x.why)}</small></span><em aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></em></button>`;
  h=head(IC.cam,`${seen.length} produit${seen.length>1?'s':''} trouvé${seen.length>1?'s':''}`,'À vérifier')+`<div class="phmode" role="group" aria-label="Mode"><button data-phmode="0" aria-pressed="${!P.full}">Ajouter au stock</button><button data-phmode="1" aria-pressed="${!!P.full}">Remplacer tout le stock</button></div><div class="ppl phl">${seen.length?`<h4>Vu sur les photos</h4>${seen.map(x=>row(x,P.items.indexOf(x))).join('')}`:'<p class="ppn">Aucun produit reconnu. Essaie une photo plus proche ou mieux éclairée.</p>'}${miss.length?`<h4>Pas sur les photos</h4><p class="phm">${P.full?'Coché : sort du stock et repart dans la liste de courses.':'Coche ce qui est vraiment fini : ça repart dans la liste de courses.'}</p>${miss.map(x=>row(x,P.items.indexOf(x))).join('')}`:''}</div>
  <button class="ppgo" id="phOk"${n?'':' disabled'}>${n?`Mettre à jour (${n})`:'Rien de coché'}</button><button class="ppk" id="phX2">Annuler</button>`}
 b.innerHTML=`<div class="pp">${h}</div>`}
function phNames(){return [...HOME.flatMap(([,L])=>L.map(([n])=>n)),...homeX]}
async function phRun(imgs){const P=S.ph;imgs=imgs.filter(Boolean).slice(0,20);if(!imgs.length)return;
 P.step='run';P.n=imgs.length;P.done=0;P.th=imgs;P.tot=Math.ceil(imgs.length/3);const b=phPop();phDraw();popOpen(b);
 const names=phNames(),found=new Map();let zones=new Set();
 const prompt=`Tu regardes des photos prises chez nous : l'intérieur du frigo, du congélateur ou des placards, ou des courses qu'on vient d'acheter (sac, produits posés sur la table, ticket de caisse).
Liste chaque produit ALIMENTAIRE que tu identifies avec certitude. Sur un ticket de caisse, décode les abréviations (ex. « PAV SAUMON » = pavés de saumon ; Picard = surgelé). Ignore les sacs, les prix, les totaux et les produits non alimentaires.
Si un produit correspond à un nom de cette liste, recopie EXACTEMENT ce nom : ${names.join(' | ')}.
Sinon, donne un nom court en français, sans marque (ex. « Tofu », « Yaourts nature »).
Pour chaque produit, "a" vaut true s'il vient d'un sac de courses, de produits posés juste achetés ou d'un ticket de caisse, sinon false.
Réponds uniquement en JSON : {"zones":["frigo","congelo","placard" (seulement ceux visibles)],"items":[{"n":"nom","q":"quantité visible ou chaîne vide","c":confiance de 0 à 1,"a":true ou false}]}`;
 try{for(let k=0;k<imgs.length;k+=3){const parts=[...imgs.slice(k,k+3).map(d=>({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}})),{text:prompt}];
   const o=await gAsk(parts,true);(o.zones||[]).forEach(z=>PHZ[z]&&zones.add(z));
   for(const it of o.items||[]){const n=String(it.n||'').trim();if(!n||n.length>60)continue;const key=NORM(n);const c=+it.c||.7;if(!found.has(key)||found.get(key).c<c)found.set(key,{n:n.charAt(0).toUpperCase()+n.slice(1),q:String(it.q||'').trim(),c,a:!!it.a||(found.get(key)?.a||false)})}
   P.done++;phDraw()}}
 catch(e){P.step='err';P.err=e.message||'Erreur de l\'IA.';phDraw();return}
 const exact=new Map(names.map(n=>[NORM(n),n])),items=[],took=new Set();
 for(const x of found.values()){const st=exact.get(NORM(x.n))||haveOf(x.n)?.name||ingKnown(x.n)||null;if(!st)continue;if(st&&took.has(st))continue;if(st)took.add(st);
  const q=x.q?x.q+' · ':'';items.push({k:'seen',n:x.n,st,a:x.a,on:!!st&&x.c>=.5,why:q+(st?(home[st]?'déjà au stock':'ajouté au stock'):'nouveau, à ajouter au stock')})}
 items.sort((a,b)=>(b.on-a.on)||(!!b.st-!!a.st));
 P.took=took;P.zones=zones;P.items=items;phMiss(P);P.step='review';phDraw();haptic()}
function phApply(){const P=S.ph;let a=0,f=0;const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));
 for(const x of P.items){if(!x.on)continue;
  if(x.k==='miss'){delete home[x.st];need[x.st]=1;f++;continue}
  let nm=x.st;if(!nm){nm=x.n;if(!homeX.includes(nm))homeX.push(nm)}home[nm]=1;delete need[nm];a++;
  if(x.a)G.items.forEach(it=>{if(it.hv===nm||haveOf(it.n)?.name===nm||NORM(it.n).includes(NORM(x.n)))chk[it.key]=1})}
 LS.set('home',home);LS.set('need',need);LS.set('homeX',homeX);LS.set('chk',chk);popClose($('php'));S.ph=null;render();
 toast(`Stock mis à jour : ${a} produit${a>1?'s':''} ajouté${a>1?'s':''}${f?`, ${f} à racheter`:''}`)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='phGo'){setTimeout(()=>phOpen(),230);return}
 if(t.id==='phGo2'){phOpen();return}
 if($('phc')?.contains(t)){
  if(t.id==='pcX'){pcClose();S.ph=null;return}
  if(t.id==='pcShot'){pcShot();return}
  if(t.id==='pcOpen'){pcPick(true);return}
  if(t.id==='pcGal'){pcPick(false);return}
  if(t.id==='pcFull'){S.ph.full=!S.ph.full;t.setAttribute('aria-checked',S.ph.full);haptic();return}
  if(t.dataset.pcd!=null){S.ph.shots[+t.dataset.pcd]=null;t.classList.add('bye');setTimeout(()=>t.remove(),220);pcCount();haptic();return}
  if(t.id==='pcGo'){const imgs=S.ph.shots.filter(Boolean);pcClose();phRun(imgs);return}
  return}
 if(!$('php')?.contains(t))return;
 if(t.id==='phX'||t.id==='phX2'){popClose($('php'));S.ph=null;return}
 if(t.id==='phAgain'){const imgs=S.ph.th;phRun(imgs);return}
 if(t.dataset.phi!==undefined){const x=S.ph.items[+t.dataset.phi];x.on=!x.on;t.setAttribute('aria-pressed',x.on);haptic();const n=S.ph.items.filter(y=>y.on).length,g=$('phOk');g.disabled=!n;g.textContent=n?`Mettre à jour (${n})`:'Rien de coché';return}
 if(t.id==='phOk'){phApply();return}
 if(t.dataset.phmode!==undefined&&S.ph){S.ph.full=t.dataset.phmode==='1';phMiss(S.ph);haptic();phDraw();return}});

