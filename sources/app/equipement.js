// ---------- Équipement de la maison : ce qui manque écarte des recettes, choisit la cuisson et part dans les demandes à l'IA ----------
const EQL=[['air','🍟','Air fryer'],['four','🔥','Four'],['plaq','🍳','Plaques et poêle'],['micro','📡','Micro-ondes'],['cuiz','🍚','Cuiseur à riz'],['mix','🥤','Mixeur']];
// Tout est là tant qu'on n'a pas dit le contraire. Le Cosori Turbo Tower (deux tiroirs, modes et temps du fabricant) se choisit.
const eqA=(k,q=LS.get('eq',{}))=>q[k]!==0,cosori=()=>{const q=LS.get('eq',{});return q.air!==0&&q.cosori===1};
// Faisable ici : chaque appareil demandé est là, ou une autre cuisson existe (four et air fryer dans la même recette : l'un ou l'autre)
function eqOk(r){const q=LS.get('eq',{});if(eqA('air',q)&&eqA('four',q)&&eqA('plaq',q))return true;const alt=modes(r).alt;
 return r.a.every(x=>x==='air'?eqA('air',q)||r.a.includes('four')&&eqA('four',q)||alt==='poele'&&eqA('plaq',q):x==='four'?eqA('four',q)||r.a.includes('air')&&eqA('air',q):x==='poele'?eqA('plaq',q)||alt==='air'&&eqA('air',q):true)}
// Cuisson affichée d'abord, et s'il y a vraiment un choix à faire
const aPour=m=>eqA(m==='air'?'air':'plaq');
function modeDe(r){const M=modes(r);return M.alt&&!aPour(M.base)&&aPour(M.alt)?M.alt:M.base}
const deuxCuissons=r=>{const M=modes(r);return!!M.alt&&aPour(M.base)&&aPour(M.alt)};
// Sans les deux tiroirs du Cosori : ni tiroir, ni nom de mode, juste la température et le temps
const pourIci=s=>cosori()?s:s.replace(/(?<!le )tiroir du (?:haut|bas),? ?(?:AIR FRY |ROAST |BAKE |GRILL )?/gi,m=>(m[0]==='T'?'A':'a')+'ir fryer ').replace(/le tiroir du (?:haut|bas)/gi,'l\'air fryer').replace(/ : appuie sur SYNC[^.]*/g,'').replace(/ avec SYNC\b/g,'').replace(/\b(AIR FRY|ROAST|BAKE|GRILL) (?=\d)/g,'');
const auAir=a=>cosori()?`tiroir du ${a.z}, ${a.f} ${a.t} °C, ${a.m}`:`air fryer ${a.t} °C, ${a.m}`;
const conseilIci=g=>cosori()?g:g.split(/(?<=\.) /).filter(s=>!/tiroir|double chauffe|crisper|\bbas\b/i.test(s)).join(' ');
// Pour l'IA : comment parler de l'air fryer, et ce que la maison n'a pas
function equipIA(){const M=EQL.filter(([k])=>!eqA(k)).map(x=>x[2].toLowerCase());
 return(eqA('air')?cosori()?'Air fryer Cosori Turbo Tower : tiroir du haut 4,3 L (poissons, légumes, panés), tiroir du bas 6,5 L avec chauffe haut et bas (gros morceaux, frites, gratins, gâteaux), modes AIR FRY, ROAST, BAKE, GRILL, SYNC quand les deux servent ; écris « Tiroir du bas, AIR FRY 200 °C, 18 min, secoue à mi-cuisson »':'Air fryer à un seul panier ; écris « Air fryer 200 °C, 18 min, secoue à mi-cuisson »':'')+(M.length?`${eqA('air')?'. ':''}N'ont pas : ${M.join(', ')}`:'')}
