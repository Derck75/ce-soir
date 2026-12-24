function keepEdit(){if(!$('eT'))return;const e=S.edit=S.edit||{};const base=+$('eN').value||2;
 Object.assign(e,{t:$('eT').value,d:$('eD').value,tm:+$('eM').value||20,base:2,i:editIng(e,base),s:$('eS').value.split('\n').map(s=>s.trim()).filter(Boolean),tip:$('eP').value,src:$('eU').value})}
function fromAI(o){return{t:txt(o.t,160)||'Sans titre',d:txt(o.d),l:[1,2,3].includes(+o.l)?+o.l:1,a:arr(o.a).filter(a=>AP[a]),cu:CU[o.cu]?o.cu:'perso',tm:+o.tm||20,bx:o.bx?1:0,i:arr(o.i).map(normIng).filter(Boolean),s:arr(o.s).map(s=>txt(s)).filter(Boolean),tip:txt(o.tip)}}
function vImport(){const on=aiOn(),rel=!!(ai.u&&ai.k);return`<div class="imp">
 <p class="sm">Colle le lien d'un post Instagram, d'un TikTok, d'une vidéo YouTube ou d'un site de recettes. L'IA remplit tout : temps, quantités pour 2, étapes et photo.</p>
 <button class="btn big" id="impPaste" ${rel?'':'disabled'}>Coller le lien copié</button>
 <div class="rw"><input id="impU" placeholder="https://www.instagram.com/reel/…" inputmode="url" autocomplete="off" style="flex:1"><button class="btn s" id="impLink" ${rel?'':'disabled'}>Importer</button></div>
 ${rel?'':`<p class="sm">${on?'Pour lire les liens, ajoute le relais IA dans Réglages > IA et import. En attendant, utilise une capture ou le texte.':'Pour importer avec l\'IA, configure-la dans Réglages > IA et import.'}</p>`}
 <div class="or"><span>ou</span></div>
 <label class="btn s big" ${on?'':'aria-disabled="true"'}>Depuis des captures d'écran<input type="file" id="impImg" accept="image/*" multiple hidden ${on?'':'disabled'}></label>
 <div class="or"><span>ou</span></div>
 <textarea id="impT" rows="5" placeholder="Colle la légende ou le texte de la recette">${esc(S.impTx||'')}</textarea>
 <div class="rw">${on?'<button class="btn" id="impAI">Importer ce texte</button>':''}<button class="btn s" id="impGo">Remplir sans IA</button></div>
 <div id="impM" class="prog" aria-live="polite"></div></div>`}
// Même lien, sans les marqueurs de partage (igsh, utm…)
const urlKey=u=>{try{const x=new URL(u);[...x.searchParams.keys()].forEach(k=>{if(/^(utm_|igsh|igshid|si$|fbclid|feature$|_r$|_t$)/.test(k))x.searchParams.delete(k)});return x.host.replace(/^(www|m)\./,'')+x.pathname.replace(/\/+$/,'')+x.search}catch(e){return''}};
async function importLink(u){u=(u||'').trim().match(/https?:\/\/\S+/)?.[0];if(!u){prog(['Lien'],0,'Colle un lien qui commence par https://');return}
 const dj=mine.find(m=>urlKey(m.src)===urlKey(u));if(dj){toast('Déjà dans tes recettes',()=>openR(dj.id),'Ouvrir');return}
 if(relOn()&&!S.noBg)return bgImport({url:u});
 const st=['Je lis la recette','Je la mets au propre et je vérifie les quantités','Je lui trouve une belle photo'];let k=0;prog(st,0);
 try{const d=await relay('/link',{url:u});S.impVid=d.video||'';S.vfr=null;k=1;prog(st,1);
  const parts=[{text:`Source : ${u}\nTitre : ${d.title||''}\nTexte du post :\n${d.text||'(pas de légende)'}${d.transcript?'\nCe qui est dit dans la vidéo :\n'+d.transcript:''}`}];
  if(d.image)parts.push({inline_data:{mime_type:'image/jpeg',data:(await compress(await (await fetch(d.image)).blob(),900)).split(',')[1]}});
  await aiImport(parts,{src:u,image:d.image,st,noText:!d.text&&!d.transcript})}catch(e){prog(st,k,e.message)}}
async function aiImport(parts,o={}){if(relOn()&&!o.st){const imgs=parts.filter(x=>x.inline_data).map(x=>x.inline_data.data).slice(0,3),text=parts.filter(x=>x.text).map(x=>x.text).join('\n');return bgImport({text,imgs})}S.edit=S.edit||{l:1,a:['air'],base:2};const st=o.st||['L\'IA lit la recette','Recherche de la photo'];const k0=o.st?1:0;prog(st,k0);
 try{keepEdit();const r=await gAsk([...parts,{text:'Extrait la recette de ce contenu (post Instagram, TikTok, capture, page web ou texte). '+RSCHEMA+' '+ctxTastes()+'. Garde la recette d\'origine, n\'invente pas un autre plat. Si le temps total manque, estime-le. Si des quantités manquent, estime-les pour 2 personnes et liste ces ingrédients dans "est". Si les étapes manquent, écris-les de façon précise.'+(o.noText?' Il n\'y a pas de légende : déduis la recette du titre et de l\'image, et mets tous les ingrédients dans "est".':'')}]);
  const src=o.src||S.edit.src;Object.assign(S.edit,fromAI(r),{est:arr(r.est).map(x=>txt(x)),q:txt(r.q),src});S.edSig='';
  prog(st,k0+1);
  if(o.image)S.edit.ph=await urlToPh(o.image);else if(r.q){try{const L=await findPhotos(r.q);S.phs=L;if(L[0])S.edit.ph=await urlToPh(L[0].full)}catch(e){}}
  S.imp=false;jobEnd(()=>renderSheetEdit())}catch(e){prog(st,k0,e.message)}}
async function edFind(){keepEdit();const e=S.edit;S.phs=[];renderSheetEdit();let fr=[],web=[],err='';const upd=()=>{S.phs=[...fr,...web];renderSheetEdit()};
 if(e.alts?.length){web=e.alts.slice();upd()}
 const pv=S.impVid&&ai.u&&ai.k?vidFrames(S.impVid).then(L=>{fr=L;upd()}).catch(()=>{}):null;
 try{let q=e.q;if(!q&&aiOn()){try{q=(await gAsk([{text:`Donne 3 à 5 mots en anglais pour chercher une photo du plat « ${e.t} ». JSON : {"q":"..."}`}])).q}catch(x){}}
  const more=await findPhotos(q||e.t||'dinner');const seen=new Set(web.map(x=>x.full));web=web.concat(more.filter(x=>!seen.has(x.full)))}catch(x){err=x.message}
 if(pv)await pv;upd();if(!S.phs.length)$('phM').textContent=err?'Erreur : '+err:'Aucune photo trouvée.'}
// Images tirées de la vidéo importée (plusieurs moments), via le relais
async function vidFrames(u){if(S.vfr)return S.vfr;const r=await fetch(ai.u.replace(/\/+$/,'')+'/vid?u='+encodeURIComponent(u),{headers:{'x-app-token':ai.k}});if(!r.ok)throw new Error('vidéo '+r.status);
 const url=URL.createObjectURL(new Blob([await r.blob()],{type:'video/mp4'}));const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;
 try{await new Promise((ok,ko)=>{v.onloadeddata=ok;v.onerror=()=>ko(new Error('vidéo illisible'));setTimeout(()=>ko(new Error('délai')),20000);v.load()});
  try{await v.play();v.pause()}catch(e){}
  const d=v.duration&&isFinite(v.duration)?v.duration:10,vw=v.videoWidth||720,vh=v.videoHeight||1280,W=Math.min(720,vw),H=Math.round(W*vh/vw),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),out=[];
  for(const f of [.06,.18,.3,.42,.54,.66,.78,.9]){await new Promise(ok=>{const t=setTimeout(ok,5000);v.onseeked=()=>{clearTimeout(t);ok()};v.currentTime=Math.max(0,Math.min(d-.15,d*f))});
   g.drawImage(v,0,0,W,H);const px=g.getImageData(0,0,W,H).data;let sum=0,n=0;for(let i=0;i<px.length;i+=4*997){sum+=px[i]+px[i+1]+px[i+2];n++}if(n&&sum/n/3<18)continue;
   const du=c.toDataURL('image/jpeg',.84);out.push({thumb:du,full:du,v:1})}
  S.vfr=out;return out}finally{URL.revokeObjectURL(url)}}
