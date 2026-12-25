// ---------- Clavier (Mac) : Échap ferme ce qui est au-dessus, 1 à 4 changent d'onglet, N ajoute, / cherche, ← → passent les étapes ----------
// Du dessus vers le dessous. Chaque couche se ferme avec son propre bouton ; sans bouton, un toucher à côté suffit.
const COUCHES=[['#fzp.on',''],['#menu.on','#menuX'],['#phc','#pcX'],['.pop.on','.ppx'],['#tri.on','#triX'],['#busy.on:not(.min)','#jobX,#jobBg'],['#chat.on','#chatX'],['#cook.on','#ckX'],['#wkp.on','#wpX'],['#sheet.on','#back,#edX,#vfX'],['#app .backl','']];
const couche=()=>{for(const [c,b] of COUCHES){const e=document.querySelector(c);if(e)return{c,e,b}}};
addEventListener('keydown',e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;const champ=e.target.closest?.('input,textarea,select'),k=couche();
 if(e.key==='Escape'){if(champ&&(!k||k.c==='#app .backl')){champ.blur();return}if(!k)return;e.preventDefault();(k.b?k.e.querySelector(k.b):k.c==='#fzp.on'?document.body:k.e)?.click();return}
 if(champ)return;if(k?.c==='#cook.on'){if(/^Arrow(Left|Right)$/.test(e.key))ckGo(S.ck+(e.key==='ArrowRight'?1:-1));return}
 if(k&&k.c!=='#app .backl'||!activated()||S.debut)return;
 // Les touches physiques : sur un clavier français, les chiffres demandent Maj
 const n=/^(?:Digit|Numpad)([1-4])$/.exec(e.code),va=t=>{e.preventDefault();document.querySelector(`#tabs [data-t=${t}]`).click()};
 if(n)va(['home','rec','week','cart'][n[1]-1]);else if(e.key.toLowerCase()==='n')va('ai');else if(e.key==='/'){va('rec');$('q')?.focus()}});
