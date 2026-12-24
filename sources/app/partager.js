// ---------- partage d'une recette ----------
function shareR(r){const txt=`${r.t}\n\nIngrédients (2 pers.) :\n${r.i.map(([q,u,n])=>'- '+(q?q+(u?' '+u:'')+' ':'')+nm(n)).join('\n')}\n\nÉtapes :\n${r.s.map((s,k)=>(k+1)+'. '+s).join('\n')}`;
 if(navigator.share)navigator.share({title:r.t,text:txt}).catch(()=>{});else{navigator.clipboard?.writeText(txt);toast('Recette copiée')}}

document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='goSet'){S.tab='me';S.sp='';render();appTop();pgIn();return}
 if(t.id==='setBack'){S.tab='home';render();appTop();return}
 if(t.id==='goAdv'){S.tab='me';S.sp='ai';render();appTop();return}
 if(t.id==='advT'){S.adv=!S.adv;render();return}
 if(t.id==='pNext'){t.classList.remove('roll');void t.offsetWidth;t.classList.add('roll');deckGo(1);return}
 if(t.id==='pPrev'){deckGo(-1);return}
 if(d.rf){S.rf=d.rf;render();return}
 if(d.ask){aiAsk(d.ask);return}
 if(t.id==='planT'){S.planOn=!S.planOn;renderSheet();return}
 if(t.id==='shareR'){const r=R.find(x=>x.id===S.open);if(r)shareR(r);return}
 if(t.id==='ckGo'){const r=R.find(x=>x.id===S.open);S.ckPick=!!(r&&modes(r).alt);openCook(0);return}
 if(t.dataset.ckm){S.mode=t.dataset.ckm;S.ckPick=false;haptic();drawCook('now');renderSheet();return}
 if(t.id==='ckX'){closeCook();return}
 if(t.id==='ckP'){ckGo(S.ck-1);return}
 if(t.id==='ckN'){const n=ckSteps(R.find(x=>x.id===S.open)).length;if(S.ck>=n-1){closeCook();toast('Bon appétit !')}else ckGo(S.ck+1);return}});

