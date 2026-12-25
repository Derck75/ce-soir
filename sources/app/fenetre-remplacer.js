// ---------- Mini fenêtre « Remplacer » : liste claire des remplaçants, avec infos ----------
function subPop(ix){const r=R.find(x=>x.id===S.open);if(!r)return;const it=r.i[ix];if(!it)return;const t=subOf(it[2],r),O=subOpts(t),cur=S.miss.get(ix);O.o=O.o.filter(o=>!algNom(o.full||o.n));if(!O.o.length&&!O.note)O.none=1;
 let b=$('sbp');if(!b){b=document.createElement('div');b.id='sbp';b.className='pop';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.append(b)}
 S.sbi=ix;S.sbo=O.o;
 b.innerHTML=`<div class="pp"><i class="grab" aria-hidden="true"></i><div class="pph"><span class="ppi">${emi(it[2])||'•'}</span><div><small>À remplacer</small><b>${esc((x=>x.charAt(0).toUpperCase()+x.slice(1))(nm(it[2]).replace(/\s*\(.*?\)/g,'')))}</b></div><button class="ppx" id="sbX" aria-label="Fermer">×</button></div>
 ${O.o.length?`<div class="ppl">${O.o.map((o,k)=>`<button data-sbo="${k}" aria-pressed="${!!cur&&cur.n===o.n}"><i>${o.e}</i><span><b>${esc(o.n)}</b>${o.info?`<small>${esc(o.info)}</small>`:''}</span><em aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></em></button>`).join('')}</div>`:''}
 ${O.note||O.none?`<p class="ppn">${O.none?'<b>Pas de remplaçant.</b> ':''}${esc(O.note)}</p>`:''}
 ${cur?`<button class="ppk" id="sbKeep">Garder ${esc(nm(it[2]).replace(/\s*\(.*?\)/g,''))}</button>`:''}</div>`;
 popOpen(b)}
function popOpen(b){b.style.opacity='';const p=b.firstElementChild;if(p){p.style.transform='';p.style.transition=''}requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('on')));haptic()}
function popClose(b){if(!b)return;b.classList.remove('on');document.activeElement?.blur?.()}
document.addEventListener('click',e=>{const b=$('sbp');if(!b||!b.classList.contains('on'))return;if(e.target===b){popClose(b);return}const t=e.target.closest('button');if(!t||!b.contains(t))return;
 if(t.id==='sbX'){popClose(b);return}
 if(t.id==='sbKeep'){S.miss.delete(S.sbi);popClose(b);haptic();renderSheet();return}
 if(t.dataset.sbo!==undefined){const o=S.sbo[+t.dataset.sbo];if(!o)return;S.miss.set(S.sbi,o);b.querySelectorAll('[data-sbo]').forEach(x=>x.setAttribute('aria-pressed',x===t));haptic();setTimeout(()=>{popClose(b);renderSheet()},160)}});

