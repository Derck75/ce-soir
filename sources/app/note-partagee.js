// ---------- Envoyer la liste dans la note partagée (via un raccourci iPhone) ----------
function cartText(){const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));const T=G.items.filter(x=>!x.on);if(!T.length)return'';
 const d=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 return`Courses du ${d}\n`+G.rayons.map(([ry,L])=>{const X=L.filter(x=>!x.on);return X.length?'\n'+ry.replace(/^\S+\s/,'')+'\n'+X.map(x=>'- '+(x.q?x.q+' ':'')+x.n).join('\n'):''}).filter(Boolean).join('\n')}
function noteGo(){const txt=cartText();if(!txt){toast('Rien à acheter pour l\'instant');return}const sc=LS.get('scName','');
 if(sc){location.href='shortcuts://run-shortcut?name='+encodeURIComponent(sc)+'&input=text&text='+encodeURIComponent(txt);return}noteSetup()}
function noteSetup(){let b=$('ntp');if(!b){b=document.createElement('div');b.id='ntp';b.className='pop';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}
 b.innerHTML=`<div class="pp"><i class="grab" aria-hidden="true"></i><div class="pph"><span class="ppi">📝</span><div><small>Une seule fois</small><b>Note partagée</b></div><button class="ppx" id="ntX" aria-label="Fermer">×</button></div>
 <ol class="nsteps"><li>Ouvre l'app <b>Raccourcis</b>, touche <b>＋</b>.</li><li>Ajoute l'action <b>Ajouter à la note</b> (app Notes).</li><li>Choisis votre <b>note partagée</b>, et en texte : <b>Entrée du raccourci</b>.</li><li>Nomme le raccourci <b>Courses</b>, puis reviens ici.</li></ol>
 <div class="nin"><input id="ntN" value="${esc(LS.get('scName','')||'Courses')}" aria-label="Nom du raccourci" autocomplete="off"></div>
 <button class="ppgo" id="ntGo">Envoyer la liste</button><button class="ppk" id="ntShare">Plutôt partager une fois</button></div>`;popOpen(b)}
document.addEventListener('click',e=>{const t=e.target.closest('button');const b=$('ntp');
 if(t?.id==='noteGo'){setTimeout(noteGo,230);return}
 if(!b||!b.classList.contains('on'))return;if(e.target===b||t?.id==='ntX'){popClose(b);return}
 if(t?.id==='ntGo'){const n=$('ntN').value.trim()||'Courses';LS.set('scName',n);popClose(b);setTimeout(noteGo,150);return}
 if(t?.id==='ntShare'){popClose(b);const txt=cartText();if(navigator.share)navigator.share({title:'Courses',text:txt}).catch(()=>{});else{navigator.clipboard?.writeText(txt);toast('Liste copiée')}}});

