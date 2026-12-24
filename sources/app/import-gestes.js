document.addEventListener('submit',e=>{if(e.target.id==='vfF'){e.preventDefault();const v=$('vfIn').value.trim();if(v){S.vf=[...new Set([...(S.vf||[]),v.replace(/^./,c=>c.toUpperCase())])];openFridge();setTimeout(()=>$('vfIn')?.focus(),50)}}});
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='impPaste'){let v='';try{v=await navigator.clipboard.readText()}catch(x){}if(!v){$('impU').focus();prog(['Lien'],0,'Impossible de lire le presse-papiers : colle le lien dans le champ.');return}$('impU').value=v;importLink(v);return}
 if(t.id==='impLink'){importLink($('impU').value);return}
 if(t.id==='edFind'){edFind();return}
 if(t.dataset.php!=null){const x=S.phs[+t.dataset.php];keepEdit();if(x.v){S.edit.ph=await compress(await (await fetch(x.full)).blob(),900);renderSheetEdit();return}$('phM').textContent='Chargement…';try{S.edit.ph=await urlToPh(x.full);renderSheetEdit()}catch(err){try{S.edit.ph=await urlToPh(x.thumb);renderSheetEdit()}catch(e2){$('phM').textContent='Cette photo ne se charge pas, choisis-en une autre.'}}return}
 if(t.dataset.idea!=null){t.disabled=true;t.textContent='…';keepIdea(+t.dataset.idea);return}
 if(t.id==='aiS'){const u=relUrl($('aiU').value);if($('aiU').value.trim()&&!u){$('aiM').textContent='Cette adresse n\'est pas valable.';return}ai={u,k:$('aiK').value.trim()};LS.set('ai',ai);gk=$('gkI').value.trim();gmodel='';LS.set('gk',gk);LS.set('gmodel','');render();setTimeout(()=>{$('aiBox')?.scrollIntoView({block:'center'});aiOn()&&aiTest()},60);return}
 if(t.id==='aiT'){aiTest();return}
 if(t.id==='aiD'){ai={u:'',k:''};gk='';LS.set('ai',ai);LS.set('gk','');render();return}
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='edPh'&&t.files[0]){keepEdit();S.edit.ph=await compress(t.files[0]);renderSheetEdit()}
 if(t.id==='impImg'&&t.files.length){const parts=[];for(const f of [...t.files].slice(0,6)){const d=await compress(f,relOn()?1000:1400);parts.push({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}})}const txt=$('impT')?.value;if(txt)parts.push({text:txt});aiImport(parts)}
 if(t.id==='bkI'&&t.files[0]){try{await doImport(t.files[0])}catch(err){$('bkM').textContent=err.message}t.value=''}
});

