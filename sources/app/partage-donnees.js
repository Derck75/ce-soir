// ---------- Ce que les téléphones partagent, mis à plat : un chemin par élément (["favs","bo-bun"], ["week","2026-12-25"], ["r","perso-1"]…) ----------
// On n'échange que l'élément touché : deux téléphones qui changent deux choses différentes ne s'effacent jamais l'un l'autre.
// Restent sur le téléphone : le relais et son code, le profil choisi, les conversations, l'apparence.
const PARTAGE=['mine','favs','hidden','homeX','xtra','home','need','chk','gph','eq','week','skip','vt','cart','hist','pf3','defPortions'];
const LISTES=new Set(['favs','hidden','homeX','xtra']),CHPF=['name','love','excl','allergy','lf','cui','alg'],CHLI=new Set(['excl','alg','cui']);
const cleDe=p=>p[0]==='r'?'mine':p[0];
// Même contenu, même écriture : l'ordre des champs ne compte pas
const range=x=>Array.isArray(x)?x.map(range):isObj(x)?Object.fromEntries(Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>[k,range(x[k])])):x;
// Recette telle qu'elle voyage : sans le dessin (toujours le même), ni les photos pas encore déposées au relais
const legere=m=>{const {img,own,...o}=m;if(!o.ph||/^data:/.test(o.ph))delete o.ph;if(o.alts)o.alts=o.alts.filter(x=>!/^data:/.test(x.thumb+x.full));return range(o)};
// Une donnée de l'app (clé k) vers ses chemins : Map(chemin → valeur), tout en texte pour comparer simplement
function aplat(k,v,M=new Map()){const met=(p,x)=>M.set(JSON.stringify(p),JSON.stringify(x));
 if(v==null)return M;
 if(k==='mine')arr(v).forEach(m=>met(['r',m.id],legere(m)));
 else if(LISTES.has(k))arr(v).forEach(x=>met([k,String(x)],1));
 else if(k==='cart')arr(v).forEach(x=>met([k,x.id],{p:x.p,...(x.off?{off:1}:{})}));
 else if(k==='hist')arr(v).forEach(x=>met([k,x.d+'|'+x.id],1));
 else if(k==='vt')Object.entries(v).forEach(([id,o])=>Object.entries(o||{}).forEach(([p,x])=>met([k,id,p],x)));
 // Goûts : chaque allergie, aliment écarté ou cuisine est un élément à part, deux choix faits au même moment s'additionnent. La liste elle-même est notée aussi : vide veut dire « aucune ».
 else if(k==='pf3')arr(v).forEach((o,i)=>CHPF.forEach(c=>{if(o[c]===undefined)return;met([k,String(i),c],CHLI.has(c)?1:o[c]);if(CHLI.has(c))arr(o[c]).forEach(x=>met([k,String(i),c+'|'+x],1))}));
 else if(k==='defPortions')met([k],v);
 else Object.entries(v).forEach(([c,x])=>{if(x||k==='eq')met([k,c],x)});// équipement à 0 : « on n'en a pas »
 return M}
const toutAplat=(lire=k=>k==='mine'?mine:LS.get(k,null))=>{const M=new Map();PARTAGE.forEach(k=>aplat(k,lire(k),M));return M};
// L'inverse, avec les mêmes contrôles qu'à l'import d'une sauvegarde : ce qui n'a pas la bonne forme est écarté
function rebati(k,M){const E=[...M].map(([c,x])=>[JSON.parse(c).slice(1),JSON.parse(x)]);let v;
 if(k==='mine')v=E.map(([[id],m])=>({...m,id}));
 else if(LISTES.has(k))v=E.map(([[x]])=>x);
 else if(k==='cart')v=E.map(([[id],o])=>({...o,id}));
 else if(k==='hist')v=E.map(([[x]])=>({d:x.slice(0,10),id:x.slice(11)})).sort((a,b)=>a.d<b.d?1:-1).slice(0,60);
 else if(k==='vt'){v=Object.create(null);E.forEach(([[id,p],x])=>{(v[id]=v[id]||Object.create(null))[p]=x})}
 else if(k==='pf3'){v=[{},{}];E.forEach(([[i,c],x])=>{const o=v[+i===1?1:0],[n,choix]=c.split('|');if(!CHPF.includes(n))return;if(!CHLI.has(n))o[n]=x;else{o[n]=arr(o[n]);if(choix)o[n].push(choix)}})}
 else if(k==='defPortions')v=E.length?E[0][1]:2;
 else v=Object.fromEntries(E.map(([[c],x])=>[c,x]));
 return BK[k][0](v)}
// Chemins dont la valeur n'est pas la même dans A et dans B
const differences=(A,B)=>{const L=[];B.forEach((x,c)=>{if(A.get(c)!==x)L.push(c)});A.forEach((x,c)=>{if(!B.has(c))L.push(c)});return L};

// ---------- Écrire plusieurs données d'un coup : tout ou rien, puis l'app relit ce qui a changé ----------
function ecrireTout(o,ecrire){const av={};for(const k of Object.keys(o)){av[k]=localStorage.getItem('dinerApp.'+k);
  if(!ecrire(k,o[k])){Object.entries(av).forEach(([q,v])=>v==null?localStorage.removeItem('dinerApp.'+q):localStorage.setItem('dinerApp.'+q,v));return false}}
 return true}
// Un geste qui se défait. « Annuler » ne remet que ce que ce geste a changé : ce qui a bougé depuis, ici ou sur l'autre téléphone, reste.
function defaisable(cles,geste){const lire=k=>aplat(k,LS.get(k,null)),avant=cles.map(lire);geste();
 const fait=cles.map((k,i)=>{const M=lire(k);return differences(avant[i],M).map(c=>[c,M.get(c)])});
 return()=>{const neuf={};cles.forEach((k,i)=>{const M=lire(k),A=avant[i];let n=0;
   fait[i].forEach(([c,x])=>{if(M.get(c)!==x)return;n++;A.has(c)?M.set(c,A.get(c)):M.delete(c)});if(!n)return;
   // Chaque élément reprend sa place, ce qui est arrivé depuis se met à la suite
   const v=rebati(k,new Map([...[...A.keys()].filter(c=>M.has(c)),...[...M.keys()].filter(c=>!A.has(c))].map(c=>[c,M.get(c)])));if(v!=null)neuf[k]=v});
  if(ecrireTout(neuf,(k,v)=>LS.set(k,v)))for(const k in neuf)RELIRE[k]?.(neuf[k])}}
const RELIRE={favs:v=>favs=v,hidden:v=>hidden=v,homeX:v=>homeX=v,xtra:v=>xtra=v,home:v=>home=v,need:v=>need=v,chk:v=>chk=v,gph:v=>gph=v,week:v=>week=v,vt:v=>vt=v,cart:v=>cart=v,hist:v=>hist=v,pf3:v=>pf=v,defPortions:v=>defP=v,mine:poserMiennes};
// Recettes perso : la liste générale suit (ajoutées, remplacées, retirées). Celle qu'on est en train de lire ou de cuisiner reste jusqu'à sa fermeture.
const horsListe=id=>{const i=R.findIndex(r=>r.id===id);if(i>=0&&R[i].own&&!mine.some(m=>m.id===id))R.splice(i,1)};
function poserMiennes(L){const avant=new Map(mine.map(m=>[m.id,m])),apres=new Map(L.map(m=>[m.id,m]));mine=L;ingIdx=null;
 avant.forEach((m,id)=>{if(!apres.has(id)&&id!==S.open)horsListe(id)});
 apres.forEach((m,id)=>{if(avant.get(id)===m)return;panNorm(m);const i=R.findIndex(r=>r.id===id);if(i<0)R.push(m);else R[i]=m})}
