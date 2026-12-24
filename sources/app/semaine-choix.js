// ---------- Semaine : choisir soi-même un plat (mini fenêtre) ----------
function wkSugg(i){const lv=i>4?[2,3]:[1];const ok=r=>visible(r)&&!isHidden(r)&&r.cu!=='dessert'&&!Object.values(week).includes(r.id);
 const sc=r=>(favs.includes(r.id)?3:0)+(lv.includes(r.l)?2:0)+(stockScore(r).miss.length<=1?1:0)+(r.own?1:0)+Math.random()*1.5;
 return R.filter(ok).map(r=>[r,sc(r)]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])}
function wkCards(L){return L.map(r=>`<button data-wpick="${r.id}"><div class="ph">${pic(r)}</div><span>${esc(r.t)}</span><small>${LV[r.l].n} · ${fmtT(r.tm)}</small></button>`).join('')}
function wkOpen(i){let b=$('wkp');if(!b){b=document.createElement('div');b.id='wkp';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}
 S.wpi=i;S.wsug=wkSugg(i);b.innerHTML=`<div class="wk"><div class="wkh"><b>${DAYS[i]}</b><button id="wpX" aria-label="Fermer">×</button></div>
 <label class="srch">${IC.srch}<input id="wpQ" type="search" placeholder="Chercher un plat…" autocomplete="off" enterkeyhint="search"></label>
 <div class="wks" id="wpT">Suggestions</div><div class="wkg" id="wpG">${wkCards(S.wsug)}</div></div>`;
 requestAnimationFrame(()=>b.classList.add('on'));haptic()}
function wkClose(){const b=$('wkp');if(b){b.classList.remove('on');document.activeElement?.blur?.()}}
document.addEventListener('input',e=>{if(e.target.id!=='wpQ')return;const q=e.target.value.trim();const Q=qParse(q.toLowerCase());
 const L=q?R.filter(r=>visible(r)&&!isHidden(r)&&qMatch(r,Q)).slice(0,30):S.wsug;$('wpT').textContent=q?(L.length?L.length+' résultat'+(L.length>1?'s':''):'Aucun plat trouvé'):'Suggestions';$('wpG').innerHTML=wkCards(L)});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target.id==='wkp'){wkClose();return}if(!t)return;const d=t.dataset;
 if(d.wp!==undefined){wkOpen(+d.wp);return}
 if(t.id==='wpX'){wkClose();return}
 if(d.wpick){week[S.wpi]=d.wpick;LS.set('week',week);wkClose();haptic();render();return}});

