// ---------- Allergies et aliments écartés : lus dans les ingrédients, pas seulement dans les étiquettes ----------
// Une étiquette oubliée (recette importée, inventée par l'IA ou mal saisie) ne doit jamais laisser passer un allergène.
const ALG=[['gluten','Gluten','pain'],['lait','Lait','lait'],['œufs','Œufs','oeuf'],['arachides','Arachides','cacahuete'],['fruits à coque','Fruits à coque','noisette'],['sésame','Sésame','sesame'],['soja','Soja','soja'],['moutarde','Moutarde','moutarde'],['céleri','Céleri',''],['poisson','Poisson','bar'],['crustacés','Crustacés','crevette'],['mollusques','Mollusques','moules']];
Object.assign(XE,{'lait':'🥛','fruits à coque':'🌰','sésame':'🫘','soja':'🫛','moutarde':'🌭','céleri':'🥬','crustacés':'🦐','mollusques':'🦪'});
const ALGK=new Set(ALG.map(a=>a[0]));
// Ce ne sont jamais de simples goûts : lus dans les ingrédients même s'ils sont rangés dans « Aliments non consommés »
const JAMAIS=new Set(['arachides','gluten','lactose']);
const nrm=s=>String(s).toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'").replace(/vinaigre( de (vin|cidre|xeres|riz))?( ou cidre)?( (blanc|rouge))?/g,'vinaigre');
const LAITIER=/\blait\b(?! (de|d')\s?(coco|amande|avoine|soja|riz|noisette))|\bcreme\b(?! (de coco|de marron|d'amande))|\bbeurre\b(?! de (cacahuete|cacao))|yaourt|yogourt|\bskyr|\bfromages?\b|parmesan|pecorino|mozza|burrata|\bfeta|\bchevre\b|cheddar|emmental|gruyere|\bcomte\b|raclette|reblochon|camembert|\bbrie\b|roquefort|gorgonzola|ricotta|mascarpone|philadelphia|vache qui rit|halloumi|paneer|gratin dauphinois|bechamel|\bnaans?\b|tortellini|brioche|\bpesto|petits?-beurre|speculoos|tzatziki|\bghee|puree en flocons|pates? feuilletee|curry japonais|croissant|(?<!sucre )\bglaces?\b(?! pilee)|fond de veau/;
const FROMAGE=/\bfromages?\b(?! blanc)|parmesan|pecorino|mozza|burrata|\bfeta|\bchevre\b|cheddar|emmental|gruyere|\bcomte\b|raclette|reblochon|camembert|\bbrie\b|roquefort|gorgonzola|ricotta|mascarpone|philadelphia|vache qui rit|halloumi|paneer|tortellini/;
const CRUSTACES='crevette|gambas|langoustine|homard|\\bcrabe|ecrevisse|langouste|surimi',MOLLUSQUES='\\bmoules\\b(?! a )|\\bhuitres?\\b|palourde|\\bcoques\\b|calamar|encornet|seiche|poulpe|bulot|saint-jacques|st-jacques|petoncle|escargot';
const DANS={
 'gluten':/\bpates?\b(?! (de|d')\s?(curry|tamarin|piment|cacahuete|amande|sesame|datte|crevette|haricot))|spaghetti|penne|fusilli|linguine|tagliatelle|macaroni|coquillettes|rigatoni|farfalle|lasagne|ravioli|raviole|tortellini|gnocchi|vermicelles?\b(?! de riz)|\bnouilles?\b(?! (de riz|de sarrasin|de konjac))|\bramen|\budon|\bsoba|semoule|couscous|boulgour|\bble\b|\bfarine\b(?! (de|d')\s?(riz|mais|sarrasin|pois|chataigne|coco|amande))|\bpains?\b|baguette|brioche|biscotte|chapelure|\bpanko|crouton|\bnaans?\b|\bpitas?\b|\btortillas?\b(?! de mais)|\bwraps?\b|\bbricks?\b|\bfilo\b|gyoza|\bnems?\b|crepes?\b|biscuit|speculoos|petits?-beurre|boudoir|\bbiere|\bfrik\b|langues d'oiseau|\borge\b|seigle|epeautre|avoine|\bsoja \+|\+ soja|sauce soja|ou soja|^soja\b|: soja|\bmaggi\b|hoisin|teriyaki|\bkecap|gochujang|\bmiso\b|curry japonais|sauce d'huitre|worcestershire|corn-?flakes|\bpanee?s?\b|nuggets|cordon bleu|pizza|quiche(?! sans pate)|cookie|gateau|muffin|croissant|seitan|oignons? frits?|fond de veau/,
 'lait':LAITIER,'lactose':LAITIER,'fromage':FROMAGE,
 'œufs':/\boeufs?\b|\bmayo|meringue|brioche|bearnaise|hollandaise|boudoir|aioli|surimi|pates? (fraiche|aux oeufs)|tagliatelle|lasagne|gnocchi|tortellini|carbonara|biscuit|gaufre|crepes?\b|\bomelette|quiche|\bpanee?s?\b|nuggets|cordon bleu/,
 'arachides':/fruits secs|cacahuete|arachide|peanut|\bsatay|\bsate\b|massaman|pad thai/,
 'fruits à coque':/fruits secs|\bnoix\b(?! (de (coco|beurre|muscade|saint|st|boeuf|veau|porc|jambon)|muscade|saisies))|noisette|amande|pistache|\bcajou|pecan|macadamia|\bpignons?\b|praline|\bpesto|frangipane|nutella|pate a tartiner|gianduja|nougat/,
 'sésame':/sesame|tahin|houmous|hummus|gomasio|zaatar|za'atar|halva|furikake/,
 'soja':/\bsoja\b|\btofu|edamame|\bmiso\b|tempeh|teriyaki|\bkecap|hoisin|gochujang|\bmaggi\b|sauce d'huitre|curry japonais|\btamari\b|chocolat|\bnems?\b/,
 'moutarde':/moutarde|\bmayo|vinaigrette|bearnaise|remoulade|\bcurry\b(?! (vert|rouge|massaman))|mustard/,
 'céleri':/celeri|\bbouillons?\b|bouquet garni|fond de veau|fumet|\bcubes? (de )?(volaille|boeuf|legumes)/,
 'poisson':/poisson|saumon|cabillaud|\bthon\b|\bbars?\b|daurade|dorade|sardine|maquereau|truite|\bcolin\b|\blieu\b|merlu|\bsole\b|lotte|anchois|\bmorue|haddock|hareng|\braie\b|espadon|rouget|\btarama|surimi|\bnuoc|worcestershire|\bcaviar|bonite|dashi|\bnems?\b/,
 'crustacés':new RegExp(CRUSTACES+'|pate de curry|\\bnems?\\b|fruits de mer'),
 'mollusques':new RegExp(MOLLUSQUES+'|fruits de mer'),'fruits de mer':new RegExp(CRUSTACES+'|'+MOLLUSQUES+'|fruits de mer'),
 'porc':/\bporc\b|\bjambon\b(?! de (dinde|poulet|volaille))|serrano|\blardons?\b(?! de (dinde|volaille))|\bbacon|chorizo|\bsaucisses?\b(?! de (volaille|boeuf|poulet))|saucisson|pancetta|guanciale|coppa|speck|rillettes|andouille|boudin\b|chipolata/,
 'agneau':/agneau|merguez|mouton|gigot/,'canard':/canard|magret|foie gras/,
 'champignons':/champignon|\bcepes?\b|forestiere|shiitake|girolle|pleurote|morille|chanterelle|truffe/,'poivron':/poivron|piquillo|ratatouille/,
 'coriandre':/coriandre(?! moulue| en poudre| en grains)/,'alcool':/\bvin (blanc|rouge|rose|jaune)|\bbiere|cognac|\brhum|whisky|\bporto\b|marsala|\bsake\b|vodka|liqueur|armagnac|calvados|champagne|\bcidre\b|\bmirin/,
 'piquant':/\bpiments?\b(?! (doux|d'espelette))|sriracha|harissa|gochujang|tabasco|sambal|cayenne|\bchili|jalapeno|\bwasabi|pate de curry (rouge|vert)|\bkimchi/,
 'grosse pièce rouge':/entrecote|cote de boeuf|faux-filet|tournedos|chateaubriand|rosbif|tomahawk|pave de (boeuf|rumsteck)/};
const dansM=new Map();
// Un ingrédient dit « sans lactose » ou « sans gluten » n'en porte pas l'étiquette ; les protéines de lait, elles, y sont toujours
function porte(nom,t){const k=t+'|'+nom;let v=dansM.get(k);if(v===undefined){const n=nrm(nom);v=!!DANS[t]&&DANS[t].test(n)&&!((t==='lactose'||t==='gluten')&&n.includes('sans '+t));dansM.set(k,v)}return v}
// Dans une recette perso, un allergène cité seulement au titre ou dans une étape compte aussi
const CITES=new Set(['arachides','fruits à coque','sésame','œufs','poisson','crustacés','mollusques','fruits de mer']);
function contient(r,t,strict){return arr(r.x).includes(t)||((strict||!!r.own)&&(r.i.some(x=>porte(x[2],t))||(!!r.own&&CITES.has(t)&&[r.t,...arr(r.s)].some(s=>porte(s,t)))))}
// « Allergie aux noix » écrit en toutes lettres vaut un choix dans la liste
const ALGTX={'gluten':/gluten|coeliaque|\bble\b/,'lait':/proteines? de lait|\blait\b|\baplv\b/,'œufs':/\boeufs?\b/,'arachides':/arachide|cacahu/,'fruits à coque':/\bnoix\b(?! de (coco|muscade))|fruits? a coque|noisette|amande|cajou|pistache/,'sésame':/sesame/,'soja':/soja/,'moutarde':/moutarde/,'céleri':/celeri/,'poisson':/poisson/,'crustacés':/crustace|crevette|fruits de mer/,'mollusques':/mollusque|huitre|\bmoules?\b|fruits de mer/};
const algTexte=s=>{const n=nrm(s||'').replace(/\(.*?\)/g,' ').replace(/lait sans lactose/g,' ');return Object.keys(ALGTX).filter(t=>ALGTX[t].test(n))};
const algDe=p=>Array.isArray(p.alg)?p.alg:algTexte(p.allergy);
const ecarts=()=>{const M=new Map();pf.forEach(p=>{p.excl.forEach(t=>M.set(t,M.get(t)||JAMAIS.has(t)));algDe(p).forEach(t=>M.set(t,true))});return[...M]};
// Ce qu'une recette contient et que quelqu'un évite. Vide : on peut la proposer.
const conflit=r=>ecarts().filter(([t,s])=>contient(r,t,s)).map(x=>x[0]);
const algNote=r=>{const L=conflit(r);return L.length?`<div class="note warn">Contient : ${esc(L.join(', '))}</div>`:''};
const evite=n=>ecarts().some(([t])=>porte(n,t));
const algNom=n=>ecarts().some(([t,s])=>s&&porte(n,t));
