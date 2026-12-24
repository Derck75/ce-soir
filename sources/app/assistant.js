// ---------- Assistant ----------
const QA=[['tonight','🍽️','Idées pour ce soir'],['new','✨','Inventer une recette'],['week','🗓️','Remplir ma semaine'],['fridge','🥕','Cuisiner avec ce que j\'ai']];
const QAQ={tonight:'Propose-moi 3 plats pour ce soir.',week:'Remplis les jours libres de ma semaine.',new:'Invente-moi une nouvelle recette pour ce soir, selon nos goûts et ce qu\'on a à la maison, avec la recette complète.'};
const SOC='<span class="soc"><i style="background:linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)"></i><i style="background:#111"></i><i style="background:#ff0033"></i><i style="background:var(--soft2)"></i></span>';
function vAssistant(){const on=aiOn(),rel=!!(ai.u&&ai.k),CV=chatsList();
 return`<div class="wrap pg hub">
 <section class="hcard add"><small class="hk">${IC.rec}Mes recettes</small><h2>Ajouter une recette</h2>
 <form class="hlf${rel?'':' off'}" id="hubLF" autocomplete="off"><span class="lki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg></span><input id="hubLI" type="url" inputmode="url" placeholder="Lien Instagram, TikTok, site…" aria-label="Lien de la recette" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"${rel?'':' disabled'}><button type="button" class="hlb" id="hubLink"${rel?'':' disabled'}>Coller</button></form>
 <div class="htiles"><label class="ht${on?'':' off'}">${IC.pics}<span>Photos</span><input type="file" id="hubPh" accept="image/*" multiple hidden${on?'':' disabled'}></label><button class="ht" id="impR">${IC.txt}<span>Texte</span></button><button class="ht" id="newR">${IC.pen}<span>À la main</span></button></div>
 ${on?'':'<p class="hnote">Pour importer avec l\'IA, branche-la dans Réglages > IA et import.</p>'}</section>
 <section class="hcard chef"><small class="hk">${IC.ai}Assistant</small><h2>Demande à ton chef</h2>
 ${on?`<button class="hgo" id="chatNew">${IC.plus}Nouvelle conversation</button>${CV.length?`<div class="cvl">${CV.slice(0,6).map(c=>`<div class="cvw" data-cvw="${c.id}"><div class="cvdel" aria-hidden="true"><i>${IC.trash}</i><span>Supprimer</span></div><button class="cvr" data-cv="${c.id}"><span><b>${esc(cvTitle(c))}</b><small>${esc(cvSub(c))}</small></span>${IC.chev}</button></div>`).join('')}</div>`:''}`:'<button class="hgo" id="goAdv">Régler l\'IA</button>'}</section>
 <h3 class="hqh">Actions rapides</h3>
 <div class="hqa">${QA.map(([k,e,t])=>`<button class="hq" data-qa="${k}"${on||k==='stock'?'':' disabled'}><i>${e}</i><b>${t}</b></button>`).join('')}</div></div>`}
