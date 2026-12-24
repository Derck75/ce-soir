// ---------- Recettes : tout, avec recherche et un seul rang de filtres ----------
const RF0=[['fav','Favoris'],['home','Avec ce qu\'on a'],['quick','15 min max'],['l1','Flemme'],['l2','Intermédiaire'],['l3','Élaboré'],['dessert','Desserts']];
const mineOf=(r,m)=>r.own&&(m<0||r.by==null||r.by===m);
function rfList(){return[['all','Tout'],['p0',pn(0)],['p1',pn(1)],...RF0]}
function defRF(){const m=me();return m>=0&&R.some(r=>!isHidden(r)&&likedBy(r).includes(m))?'p'+m:'all'}
const rfNorm=f=>f==='mine'?(me()>=0?'p'+me():'p0'):f==='other'?(me()>=0?'p'+(1-me()):'p1'):f;
function recList(){const Q=qParse(S.q.trim().toLowerCase()),f=rfNorm(S.rf||defRF()),m=me();
 return R.filter(r=>visible(r)&&!isHidden(r)&&qMatch(r,Q)&&(f==='all'||f==='fav'&&favs.includes(r.id)||(f==='p0'||f==='p1')&&likedBy(r).includes(+f[1])||f==='l1'&&r.l===1&&r.cu!=='dessert'||f==='l2'&&r.l===2&&r.cu!=='dessert'||f==='l3'&&r.l===3&&r.cu!=='dessert'||f==='quick'&&r.tm<=15||f==='home'&&!stockScore(r).miss.length||f==='dessert'&&r.cu==='dessert')).sort((a,b)=>f[0]==='p'?(b.at||0)-(a.at||0):0)}
function vRecipes(){const L=recList(),f=rfNorm(S.rf||defRF()),RF=rfList(),m=me();
 return`<div class="wrap pg"><div class="pgh"><h1>Recettes</h1><button class="hplus trib" id="triGo">${IC.tri}Faire le tri</button></div>
 <label class="srch">${IC.srch}<input id="q" type="search" placeholder="« saumon 15 min », « riz poulet »…" value="${esc(S.q)}" aria-label="Chercher une recette" autocomplete="off"></label>
 <div class="chips" role="group" aria-label="Filtrer">${RF.map(([k,nn])=>`<button class="chip${k[0]==='p'?' c'+k:''}" data-rf="${k}" aria-pressed="${f===k}">${esc(nn)}</button>`).join('')}</div>
 <div class="sec"><h2>${esc((RF.find(x=>x[0]===f)||RF[0])[1])}</h2><span>${L.length} recette${L.length>1?'s':''}</span></div>
 ${f[0]==='p'&&m<0?`<button class="hint" data-sp="profil">Choisis ton profil dans Réglages pour avoir ta propre liste. ${IC.chev}</button>`:''}
 <div class="grid">${L.length?L.map(card).join(''):`<div class="empty">${f==='fav'?'Touche le ♥ d\'une recette pour la retrouver ici.':f==='p'+m?`<b>Ta liste est vide.</b><br>Fais le tri pour garder ce que tu aimes, ou importe tes recettes.<div class="rw" style="justify-content:center;margin-top:12px"><button class="btn" id="triGo">Faire le tri</button></div>`:f[0]==='p'?esc(pn(+f[1]))+' n\'a encore rien gardé.':f==='mine'?`<b>Tes recettes importées arrivent ici.</b><br>Colle le lien d'un post Instagram, d'un TikTok ou d'un site : l'IA remplit tout.<div class="rw" style="justify-content:center;margin-top:12px"><button class="btn" id="impR">Importer une recette</button><button class="btn s" id="newR">L'écrire</button></div>`:f==='other'?esc(pn(1-m))+' n\'a pas encore importé de recette.':'Rien ne correspond. Essaie un autre mot ou un autre filtre.'}</div>`}</div></div>`}

