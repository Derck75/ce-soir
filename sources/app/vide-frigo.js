// ---------- vide-frigo sans IA ----------
// Féculent : ce qu'on cherche, son nom, l'étape, et celle d'une maison sans air fryer
const STARCH=[[/riz/i,'Riz','Riz express 2 min au micro-ondes, ou riz cuit 11 min à l\'eau salée.'],[/pâtes|spaghetti|penne|fusilli/i,'Pâtes','Pâtes dans l\'eau bouillante salée, temps du paquet.'],[/nouilles/i,'Nouilles','Nouilles 3 à 4 min dans l\'eau bouillante, égoutte, un filet d\'huile.'],[/semoule/i,'Semoule','Semoule : même volume d\'eau bouillante salée, couvre 5 min, égrène à la fourchette.'],[/frites/i,'Frites','Frites : tiroir du bas, AIR FRY 200 °C, 18 à 22 min, secoue 3 fois.','Frites : au four, 220 °C, 25 min, retourne à mi-cuisson.'],[/rissolées|pommes de terre/i,'Pommes de terre','Rissolées : tiroir du bas, AIR FRY 200 °C, 18 à 20 min, 1 cs d\'huile, secoue 3 fois.','Rissolées : à la poêle avec 2 cs d\'huile, 5 min à couvert puis 12 à 15 min en remuant.'],[/patate douce/i,'Patate douce','Patate douce en cubes : tiroir du bas, AIR FRY 190 °C, 15 à 18 min, secoue 2 fois.','Patate douce en cubes : à la poêle avec 1 cs d\'huile, 10 min à couvert puis 5 min pour dorer.'],[/gratin/i,'Gratin dauphinois','Gratin : tiroir du bas, BAKE 180 °C, 25 à 30 min.','Gratin : au four, 200 °C, 35 min.'],[/tortilla|wrap/i,'Tortillas','Tortillas : 20 s par face à la poêle sèche.'],[/pain|pita/i,'Pain','Pain : tiroir du haut, GRILL 220 °C, 2 à 4 min.','Pain : 1 min par face à la poêle sèche.']];
// Sauce : ce qu'il faut à la maison, son style, l'étape, et tout ce qu'elle contient. Les allergies lisent cette liste, la recette gardée la reprend.
const FLAV=[[/sauce soja|maggi/i,/miel/i,'asie','Sauce : 2 cs de sauce soja (ou Maggi) + 1 cs de miel, 1 min à la poêle, enrobe.',[[2,'cs','sauce soja',1],[1,'cs','miel',1]]],
 [/lait de coco/i,/curry/i,'inde','Sauce : 20 cl de lait de coco + 2 cc de curry + sel, 4 min à frémir.',[[20,'cl','lait de coco',0],[2,'cc','curry en poudre',1]]],
 [/pesto/i,null,'it','Sauce : 2 cs de pesto mélangées hors du feu.',[[2,'cs','pesto',0]]],
 [/tomates concassées|coulis/i,null,'it','Sauce : coulis + 1 cc d\'origan + sel, 8 min à feu doux.',[[200,'g','coulis de tomate',0],[1,'cc','origan',1]]],
 [/skyr/i,/citron/i,'orient','Sauce : 150 g de skyr + jus de ½ citron + ail en poudre + sel.',[[150,'g','skyr',0],[.5,'pc','citron',0],[1,'cc','ail en poudre',1]]],
 [/ketchup/i,null,'street','Sauce : ketchup et un trait de sauce soja.',[[2,'cs','ketchup',1],[1,'cc','sauce soja',1]]]];
const SANS_SAUCE=[null,null,'fr','Assaisonnement : huile d\'olive, sel, poivre, un trait de citron ou de vinaigre balsamique.',[]];
function homeHas(rx){return homeItems().some(([n,k])=>home[n]&&(rx.test(n)||k.source&&rx.test(k.source)))}
// Étape lisible : « SAUMON » en titre, puis une phrase par ligne
function vfStep(s){const m=/^([^:.]{2,40})\s*:\s*(.+)$/.exec(s);const lines=t=>t.split(/(?<=\.)\s+(?=[A-ZÀ-Ü0-9])/).map(esc).join('<br>');return m?`<b class="cmpk">${emi(m[1])||''} ${esc(m[1].toUpperCase())}</b><br>${lines(m[2])}`:lines(s)}
function vfCompose(sel){const has=rx=>sel.some(n=>rx.test(n)),air=eqA('air');
 const P=PROT.filter(p=>!/Frites|Pommes de terre|Patate douce|Gratin|Légumes|Plat ou dessert|Gnocchis/.test(p.n)&&sel.some(n=>p.k.test(n)));
 const V=PROT.find(p=>p.n==='Légumes'&&sel.some(n=>p.k.test(n)));
 const S0=STARCH.find(([k,,,sans])=>has(k)&&(air||!/au four/.test(sans)||eqA('four'))),cuire=S0&&(air?pourIci(S0[2]):S0[3]||S0[2]);
 const pref=S0&&/Riz|Nouilles/.test(S0[1])?['asie','inde']:S0&&/Pâtes|Pain/.test(S0[1])?['it','street']:S0&&/Semoule|Tortillas/.test(S0[1])?['orient','street']:['asie','it','orient','street','inde'];
 // Une sauce que quelqu'un ne peut pas manger n'est jamais proposée. Parmi les autres, celle qui va le mieux avec le féculent.
 const rang=F=>{const i=pref.indexOf(F[2]);return i<0?99:i},F=FLAV.filter(([a,b,,,dans])=>homeHas(a)&&(!b||homeHas(b))&&!dans.some(x=>evite(x[2]))).sort((x,y)=>rang(x)-rang(y))[0]||SANS_SAUCE;
 if(!P.length&&!S0)return null;
 const p=P[0],name=[p?.n,S0?.[1]?.toLowerCase(),V?'légumes':''].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase());
 const s=[];if(S0&&/micro|eau|semoule/.test(S0[2]))s.push(cuire);
 const poele=(x,nom)=>`${nom} à la poêle : ${x.pan.join(' ')}`;
 if(p)s.push(air||!p.pan?`${p.n} : ${auAir(p.air)}. ${conseilIci(p.air.g)}`.trim():poele(p,p.n));
 if(V)s.push(!air?poele(V,'Légumes'):`Légumes : ${auAir({...V.air,z:p&&p.air.z==='haut'?'bas':'haut'})}.${!p?'':cosori()?' Lance avec SYNC pour finir en même temps.':' Fais-les juste avant et garde-les au chaud.'}`);
 if(S0&&!/micro|eau|semoule/.test(S0[2]))s.push(cuire+(p&&air?` Si ${cosori()?'le tiroir':'l\'air fryer'} est pris, fais-le avant et garde au chaud.`:''));
 s.push(F[3]);s.push('Assemble dans les assiettes.');
 return{id:'vf-'+Date.now().toString(36),t:name+(F[2]==='asie'?' façon teriyaki':F[2]==='inde'?' au curry coco':F[2]==='it'?' à l\'italienne':F[2]==='orient'?', sauce skyr citron':''),l:1,a:[air?'air':'poele'],cu:F[2],tm:25,d:'Composé avec ce qui reste à la maison.',x:[],img:DEFIMG,i:[...sel.map(n=>[0,'',n,0]),...F[4].filter(x=>!sel.some(n=>canonIng(n)===canonIng(x[2])))],s,tip:p?`C'est cuit quand… ${p.ok}`:'',own:1,vf:1}}
