const UNITS={g:'g',gr:'g',grammes:'g',kg:'kg',cl:'cl',ml:'ml',l:'l',cs:'cs','c.s':'cs','c.s.':'cs','càs':'cs','cas':'cs',cuillère:'cs',cuillères:'cs',cc:'cc','c.c':'cc','c.c.':'cc','càc':'cc','cac':'cc',pc:'pc','pièce':'pc','pièces':'pc',tranche:'pc',tranches:'pc',boîte:'pc','boîtes':'pc',sachet:'pc',sachets:'pc',pincée:'',gousse:'pc',gousses:'pc'};
function parseIng(line,base){line=line.replace(/^[\s\-•*·▪️✅🔸🔹👉]+/u,'').trim();if(!line)return null;
 const m=line.match(/^(\d+(?:[.,]\d+)?|\d+\/\d+|½|¼)\s*([a-zA-Zàâçéèêëîïôûùüÿ.]+)?\s*(?:de |d')?(.*)$/i);
 let q=0,u='',n=line;
 if(m){q=m[1]==='½'?.5:m[1]==='¼'?.25:m[1].includes('/')?(+m[1].split('/')[0]/+m[1].split('/')[1]):parseFloat(m[1].replace(',','.'));const uu=(m[2]||'').toLowerCase();if(/^(gousses?|tranches?|bo[iî]tes?|sachets?|pinc[ée]es?|brins?|feuilles?|filets?|pots?)$/.test(uu)){u='';n=line.slice(m[1].length).trim()}else if(uu in UNITS){u=UNITS[uu];n=m[3]}else{u=uu?'':'pc';n=((m[2]||'')+' '+m[3]).trim()}if(u==='ml'){u='cl';q=q/10}}
 if(q&&base&&base!==2)q=Math.round(q*2/base*10)/10;
 const pa=/^(sel|poivre|huile|épices|sucre)\b/i.test(n);return[q,u,n.trim(),pa?1:0]}
const PANTRY=/^(sel|poivre|huile|épices?|sucre|vinaigre|paprika|cumin|curry en poudre|herbes de provence|ail en poudre|origan)\b/i;
// Ingrédient venant de l'IA, quelle que soit sa forme (tableau dans le désordre, objet, texte)
function normIng(x){if(x==null)return null;if(typeof x==='string')return parseIng(x,2);
 if(!Array.isArray(x)&&typeof x==='object'){const g=(...k)=>{for(const kk of k)if(x[kk]!=null&&x[kk]!=='')return x[kk]};x=[g('q','qty','quantite','quantité','quantity','qte'),g('u','unit','unite','unité'),g('n','name','nom','ingredient','ingrédient','produit'),g('p','pantry','placard')]}
 if(!Array.isArray(x))return null;
 const num=v=>typeof v==='number'?v:(typeof v==='string'&&/^\s*\d+([.,]\d+)?\s*$/.test(v))?parseFloat(v.replace(',','.')):NaN,isU=v=>typeof v==='string'&&(v.trim()===''||v.trim().toLowerCase() in UNITS);
 let n=x.find(v=>typeof v==='string'&&v.trim()&&isNaN(num(v))&&!isU(v))||'';if(!n||!/[a-zà-ÿ]{2}/i.test(n))return null;
 let q=[x[0],x[1]].map(num).find(v=>!isNaN(v))||0;let u=x.slice(0,3).find(v=>typeof v==='string'&&v.trim()&&v.trim().toLowerCase() in UNITS);u=u?UNITS[u.trim().toLowerCase()]:'';
 if(!q&&/^\s*(\d|½|¼)/.test(n)){const p=parseIng(n,2);if(p){q=p[0];u=p[1];n=p[2]}}
 return[q,u,String(n).trim(),x[3]===1||x[3]===true||x[3]==='1'||PANTRY.test(n)?1:0]}
function parseCaption(txt){const L=txt.split(/\n+/).map(s=>s.trim()).filter(Boolean);const out={t:'',i:[],s:[],d:''};let mode='';
 L.forEach((l,k)=>{const low=l.toLowerCase();
  if(!out.t&&k===0&&!/^\d/.test(l)){out.t=l.replace(/[#@].*$/,'').replace(/[^\p{L}\p{N}\s'’,:!-]/gu,'').trim().slice(0,80);return}
  if(/^(ingr[ée]dients?|pour \d|il (vous|te) faut)/i.test(low)){mode='i';return}
  if(/^(pr[ée]paration|[ée]tapes?|recette|instructions?|la recette)\b/i.test(low)){mode='s';return}
  if(/^#/.test(l))return;
  if(mode==='s'||/^\d+[.)]\s|^(étape|step)\s*\d/i.test(l)){out.s.push(l.replace(/^(\d+[.)]|étape\s*\d+\s*:?)\s*/i,''));return}
  if(mode==='i'||/^[\-•*·]|^\d+\s*(g|kg|cl|ml|cs|cc|c\.)/i.test(l)){const x=parseIng(l,2);if(x)out.i.push(x);return}
  if(!out.d)out.d=l.slice(0,140)});
 return out}
async function compress(file,max=700){const url=URL.createObjectURL(file);const im=new Image();im.src=url;await im.decode();const sc=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/jpeg',.72)}
