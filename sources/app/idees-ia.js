async function aiFridge(){const st=['L\'IA regarde tes ingrédients','Elle invente 3 recettes'];prog(st,0);S.ideas=null;
 try{setTimeout(()=>S.job&&S.job.cur===0&&prog(st,1),1500);const o=await gAsk([{text:`Ingrédients que j'ai : ${S.vf.join(', ')}. Placard : sel, poivre, huile d'olive, épices courantes, sauce soja, sauce Maggi, miel, ketchup. Propose 3 recettes du soir qui utilisent surtout ces ingrédients et rien d'autre à acheter (au pire 1 produit du petit supermarché) : 1) un plat classique qui existe vraiment, 2) une variante maligne, 3) une création originale et un peu folle mais qui reste bonne et cohérente. Pour chacune ajoute "kind":"classique"|"variante"|"création". JSON : {"ideas":[recette,recette,recette]} où chaque recette suit ce format : ${RSCHEMA} ${ctxTastes()}.`}]);
  S.ideas=(o.ideas||[]).map(x=>Object.assign(fromAI(x),{kind:x.kind||'',q:x.q||'',est:x.est||[]}));jobEnd(()=>openFridge())}catch(e){prog(st,0,e.message)}}
async function keepIdea(k){const x=S.ideas[k];const r=Object.assign({},x,{id:'perso-'+Date.now().toString(36),img:DEFIMG,x:[],own:1});delete r.kind;
 if(r.q){try{const L=await findPhotos(r.q);if(L[0])r.ph=await urlToPh(L[0].full)}catch(e){}}
 if(!addMine(r)){openFridge();return}S.vfOn=false;openR(r.id)}
async function aiAsk(q){S.aiBusy=true;S.aiRes=null;render();
 try{const cat=R.filter(r=>visible(r)&&!isHidden(r)).map(r=>`${r.id}|${r.t}|${LV[r.l].n}|${r.tm}min|prépa ${ta(r)}min|manque ${stockScore(r).miss.length}`).join('\n');
  const day=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const o=await gAsk([{text:`Tu es l'assistant de l'app de repas d'un couple. Nous sommes ${day}. ${ctxTastes()}.
À la maison : ${homeItems().filter(([n])=>home[n]).map(([n])=>n).join(', ')}.
Planning (0=lundi … 6=dimanche) : ${JSON.stringify(week)}. Mangé récemment : ${hist.slice(0,10).map(x=>x.id+' '+x.d).join(', ')||'rien'}. Favoris : ${favs.join(', ')||'aucun'}.
Catalogue (id|titre|niveau|total|prépa|ingrédients manquants) :
${cat}
Demande : « ${q} »
Réponds en JSON : {"reply":"réponse courte et précise en français","picks":[{"id":"id du catalogue","why":"raison en 10 mots"}],"plan":[{"day":0-6,"id":"id"}],"cart":["produit à acheter"],"finished":["nom exact d'un produit À la maison qui est fini"],"recipe":null ou une nouvelle recette si et seulement si on te demande d'en créer une}. Champs vides si inutiles. Utilise uniquement des id du catalogue. En semaine privilégie Flemme, le week-end Intermédiaire ou Élaboré. Évite ce qui a été mangé ces 4 derniers jours. Format de recipe : ${RSCHEMA}`}]);
  S.aiRes=o}catch(e){S.aiRes={reply:'Erreur : '+e.message}}S.aiBusy=false;render()}
function aiPick(){chatOpen();chatSend('Propose-moi 3 plats pour ce soir.')}
function vAsk(){if(!aiOn())return'';const o=S.aiRes;const ok=x=>R.find(r=>r.id===x);
 return`<form id="askF" class="ask"><input id="askI" placeholder="Demande à l'IA…" autocomplete="off" aria-label="Demander à l'IA"><button class="btn" ${S.aiBusy?'disabled':''}>${S.aiBusy?'…':'Demander'}</button></form>
 ${o?`<div class="box aio"><p>${esc(o.reply||'')}</p>${(o.picks||[]).filter(x=>ok(x.id)).map(x=>`<button class="aip" data-o="${x.id}"><b>${esc(ok(x.id).t)}</b><span>${esc(x.why||'')}</span></button>`).join('')}
 <div class="rw">${(o.plan||[]).filter(x=>ok(x.id)).length?`<button class="btn" id="aiPlan">Mettre au planning (${o.plan.filter(x=>ok(x.id)).map(x=>DAYS[x.day]?.slice(0,3)).join(', ')})</button>`:''}${(o.cart||[]).length?`<button class="btn s" id="aiCart">Ajouter aux courses : ${esc(o.cart.join(', '))}</button>`:''}${(o.finished||[]).length?`<button class="btn s" id="aiFin">Marquer fini : ${esc(o.finished.join(', '))}</button>`:''}${o.recipe?`<button class="btn" id="aiRec">Garder la recette « ${esc(o.recipe.t||'')} »</button>`:''}<button class="btn s" id="aiX">Fermer</button></div></div>`:''}`}
