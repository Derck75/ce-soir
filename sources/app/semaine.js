// ---------- Semaine : les dîners d'aujourd'hui à dans six jours ----------
const auMenu=k=>R.find(r=>r.id===week[k]);
function vWeek(){const J=septJours(),n=J.filter(x=>auMenu(x.k)).length;
 return`<div class="wrap pg"><h1>La semaine</h1>${lignePartage()}
 <div class="wka"><button class="btn" id="fillW"${n===7?' disabled':''}>✦ ${n?'Compléter':'Remplir'}</button><button class="btn s" id="cartW" ${n?'':'disabled'}>${IC.cart} Courses</button><button class="btn s" id="clrW" ${n?'':'disabled'}>Vider</button></div>
 ${J.map(({k,d,j},i)=>{const r=auMenu(k),evite=r?conflit(r):[];return`<div class="day${j>4?' we':''}${i?'':' td'}"><div class="dn">${DSHORT[j]}<small>${d.getDate()}</small></div>${r?`<button class="th" data-o="${r.id}" aria-label="Ouvrir">${pic(r)}</button><button class="tt" data-o="${r.id}"><span class="tl">${esc(r.t)}</span><small${evite.length?' class="evite"':''}>${evite.length?'Contient : '+esc(evite.join(', ')):LV[r.l].n+' · '+fmtT(r.tm)}</small></button>`:`<span class="th em0">🍽️</span><span class="tt mu">Rien de prévu</span>`}<span class="wb">${r?`<button class="ib" data-wm="${k}" aria-label="Changer ou retirer">${IC.more}</button>`:`<button class="ib" data-rw="${k}" aria-label="Proposer une idée">✦</button><button class="ib ch" data-wp="${k}" aria-label="Choisir moi-même">${IC.srch}</button>`}</span></div>`}).join('')}
 </div>`}
const nivJour=k=>numJour(jourDe(k))>4?[2,3]:[1];
// Plats possibles : goûts, allergies et équipements respectés, rien de mangé ni de prévu à deux semaines près (sauf s'il reste trop peu de choix)
function possibles(lv,sauf){const min=isoJ(jourPlus(-14)),V=new Set([...hist.filter(x=>x.d>=min).map(x=>x.id),...Object.values(week)]);
 const L=R.filter(r=>(!lv||lv.includes(r.l))&&visible(r)&&!isHidden(r)&&eqOk(r)&&r.cu!=='dessert'&&r.id!==sauf),N=L.filter(r=>!V.has(r.id));return N.length>2?N:L}
function pickFor(k,sauf){const lv=nivJour(k);let L=possibles([lv[Math.random()*lv.length|0]],sauf);const H=L.filter(r=>stockScore(r).miss.length<=1);if(H.length>=4&&Math.random()<.7)L=H;const F=L.filter(r=>favs.includes(r.id));if(F.length&&Math.random()<.7)L=F;return L[Math.floor(Math.random()*L.length)]}
const weekSave=()=>{LS.set('week',week);render()};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.wm){S.wk=d.wm;menu([['wkAlt','Autre idée'],['wkPick','Choisir un plat'],['wkDel','Retirer',1]]);return}
 if(d.rw||t.id==='wkAlt'){const k=d.rw||S.wk,r=pickFor(k,week[k]);if(r){week[k]=r.id;weekSave()}haptic();return}
 if(t.id==='wkPick'){wkOpen(S.wk);return}
 if(t.id==='wkDel'){const k=S.wk,id=week[k];delete week[k];weekSave();toast('',()=>{if(!week[k]){week[k]=id;weekSave()}},'Annuler');return}
 if(t.id==='fillW'){for(const {k} of septJours())if(!auMenu(k)){const r=pickFor(k);if(r)week[k]=r.id}weekSave();return}
 // Vider ne touche que les jours affichés ; annuler ne remplace pas ce qui aurait été prévu entre-temps
 if(t.id==='clrW'){const av={};for(const {k} of septJours())if(week[k]){av[k]=week[k];delete week[k]}weekSave();toast('',()=>{for(const k in av)if(!week[k])week[k]=av[k];weekSave()},'Annuler');return}
 if(t.id==='cartW'){const ids=[...new Set(septJours().map(x=>auMenu(x.k)?.id).filter(id=>id&&!cart.some(c=>c.id===id)))];ids.forEach(id=>cart.push({id,p:defP}));LS.set('cart',cart);render();haptic();
  toast(ids.length?'Semaine ajoutée aux courses':'Déjà dans les courses',()=>{S.tab='cart';render();appTop()})}});
