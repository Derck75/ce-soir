// ---------- vues ----------
function vMine(){return`<div class="rw"><button class="btn" id="newR">＋ Créer une recette</button><button class="btn s" id="impR">Importer (Instagram, texte, capture)</button></div>
 <div class="grid">${mine.length?mine.map(card).join(''):'<div class="empty">Vos recettes à vous : créez-en une, ou importez la légende d\'un post Instagram.</div>'}</div>`}
function vEdit(){const e=S.edit||{};const v=k=>esc(e[k]??'');
 return`<div class="sh-in"><div class="sh-bd" style="margin-top:0;padding-top:calc(16px + var(--sat))"><button class="backl" id="edX">${IC.back} Annuler</button>
 <h2>${S.imp?'Importer une recette':e.id&&mine.find(m=>m.id===e.id)?'Modifier la recette':'Nouvelle recette'}</h2>
 ${!S.imp&&e.est&&e.est.length?`<p class="note">≈ Quantités estimées par l'IA : ${esc(e.est.join(', '))}. Vérifie-les avant d'enregistrer.</p>`:''}
 ${S.imp?vImport():''}
 ${S.imp?'':`<form id="edF" class="who">
 <label>Photo</label><div class="edph">${e.ph?`<img src="${e.ph}" alt="">`:''}<label class="btn s">${e.ph?'Changer':'Ajouter'} une photo<input type="file" id="edPh" accept="image/*" hidden></label><button type="button" class="btn s" id="edFind">${S.impVid?'Photos de la vidéo':'Trouver une photo'}</button></div>${S.phs?`<div class="phg">${S.phs.length?S.phs.map((x,k)=>`<button type="button" data-php="${k}"><img src="${x.v?x.thumb:esc(x.thumb)}" alt="" loading="lazy"${x.v?'':' crossorigin="anonymous"'}>${x.v?'<small class="vt">Vidéo</small>':''}</button>`).join(''):'<p class="sm">Recherche…</p>'}</div>`:''}<p id="phM" class="sm" aria-live="polite"></p>
 <label for="eT">Titre</label><input id="eT" value="${v('t')}" required>
 <label for="eD">En une phrase</label><input id="eD" value="${v('d')}">
 <label>Niveau</label><div class="ex pick">${[1,2,3].map(l=>`<button type="button" data-el="${l}" aria-pressed="${(e.l||1)===l}">${LV[l].n}</button>`).join('')}</div>
 <label>Appareil</label><div class="ex pick">${Object.entries(AP).map(([k,n])=>`<button type="button" data-ea="${k}" aria-pressed="${(e.a||[]).includes(k)}">${n}</button>`).join('')}</div>
 <label for="eM">Temps total (min)</label><input id="eM" type="number" inputmode="numeric" value="${e.tm||20}">
 <label for="eN">La recette d'origine est pour combien ?</label><input id="eN" type="number" inputmode="numeric" value="${e.base||2}">
 <label for="eI">Ingrédients, un par ligne (ex. : 200 g saumon)</label><textarea id="eI" rows="7">${esc((e.i||[]).map(([q,u,n])=>`${q?q+' ':''}${u?u+' ':''}${n}`).join('\n'))}</textarea>
 <label for="eS">Étapes, une par ligne</label><textarea id="eS" rows="7">${esc((e.s||[]).join('\n'))}</textarea>
 <label for="eP">Astuce</label><input id="eP" value="${v('tip')}">
 <label for="eU">Lien d'origine (Instagram…)</label><input id="eU" value="${v('src')}" inputmode="url">
 <div class="rw"><button class="btn" type="submit">Enregistrer</button>${e.id&&mine.find(m=>m.id===e.id)?`<button class="btn s" type="button" id="edDel">Supprimer</button>`:''}</div></form>`}</div></div>`}
function fillEdit(o){S.edit=Object.assign({},S.edit||{},o);if(o.base)S.edit.base=2;renderSheetEdit()}
function renderSheetEdit(){const sh=$('sheet');window.swipeReset&&swipeReset();sh.classList.add('on');sh.innerHTML=vEdit();$('cta').innerHTML='';if(S.edSig==null)S.edSig=edSig()}
// Fermer sans enregistrer garde un brouillon, proposé tout de suite puis à la prochaine ouverture du formulaire
const edSig=()=>['eT','eD','eM','eN','eI','eS','eP','eU'].map(i=>$(i)?.value||'').join('\n')+(S.edit?.ph||'').length+(S.edit?.l||1)+(S.edit?.a||[]).join();
function edOpen(e,imp,vid=''){const D=S.draft;S.open='';S.edit=!imp&&D&&(D.copyOf||D.id||'')===(e.copyOf||e.id||'')?D:e;const back=S.edit===D&&!!D;S.imp=imp;S.impVid=vid;S.vfr=null;S.edSig=back?'':null;S.draft=null;renderSheetEdit();if(back)toast('Brouillon repris',()=>{S.edit=e;S.edSig=null;renderSheetEdit()},'Repartir de zéro')}
function keepDraft(){if(!S.edit)return;if($('impT')){S.impTx=$('impT').value;return}if(!$('eT')||S.edSig==null||edSig()===S.edSig)return;keepEdit();const e=S.edit;S.draft=e;setTimeout(()=>toast('Brouillon gardé',()=>edOpen(e,false,e.vid||''),'Reprendre'),80)}
// « Placard » (sel, ketchup…) reste noté quand on modifie une recette
function editIng(e,base){const P=new Set((e.i||[]).filter(x=>x[3]).map(x=>canonIng(x[2])));return $('eI').value.split('\n').map(l=>parseIng(l,base)).filter(Boolean).map(x=>P.has(canonIng(x[2]))?[x[0],x[1],x[2],1]:x)}
function saveEdit(){const e=S.edit||{};const base=+$('eN').value||2;
 const keep=Object.assign({},e);['base','phs','copyOf'].forEach(k=>delete keep[k]);
 const r={...keep,id:e.id||('perso-'+Date.now().toString(36)),by:e.by??(me()>=0?me():undefined),t:$('eT').value.trim()||'Sans titre',d:$('eD').value.trim(),l:e.l||1,a:(e.a&&e.a.length)?e.a:['poele'],cu:e.cu||'perso',tm:+$('eM').value||20,bx:e.bx?1:0,x:e.x||[],img:DEFIMG,
  i:editIng(e,base),s:$('eS').value.split('\n').map(s=>s.trim()).filter(Boolean),tip:$('eP').value.trim(),src:$('eU').value.trim(),ph:e.ph||'',est:e.est||[],own:1};
 const next=mine.filter(m=>m.id!==r.id).concat(r);if(!LS.set('mine',next))return;// plein : le formulaire reste ouvert, rien n'est perdu
 mine=next;const k=R.findIndex(x=>x.id===r.id);if(k>=0)R[k]=r;else R.push(r);
 S.edit=null;S.draft=null;S.imp=false;S.tab='rec';if(!e.copyOf)S.rf='mine';openR(r.id);render();if(e.copyOf)toast('Ta version remplace la recette d\'origine')}
