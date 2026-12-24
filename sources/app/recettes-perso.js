// ---------- recettes retirées, recettes perso, vide-frigo, IA ----------
// Repas mangé aujourd'hui : noté une seule fois par plat, retiré si on retouche le bouton
function mange(id,oui){const d=today();if(oui===hist.some(x=>x.id===id&&x.d===d))return;hist=oui?[{id,d},...hist].slice(0,60):hist.filter(x=>x.id!==id||x.d!==d);LS.set('hist',hist)}
let hist=LS.get('hist',[]),hidden=LS.get('hidden',[]),mine=LS.get('mine',[]),gk=LS.get('gk',''),gmodel=LS.get('gmodel','');
CU.perso='Perso';
const DEFIMG={b:'',m:[['chunks','#c98a4a',0,0]],g:['#3a7d44','#f6d365']};
// Toute recette venue d'un fichier, de la synchro ou du stockage passe ici : types vérifiés, rien qui puisse s'exécuter
const PHOK=/^(data:image\/(jpe?g|png|webp|gif);base64,[\w+/=]+|img\/[\w.-]+(\?v=\w+)?|ph\/[\w-]+\.jpg(\?v=[\w.-]+)?|f:[0-9a-f]{64})$/i,URLOK=/^(data:image\/(jpe?g|png|webp|gif);base64,[\w+/=]+|https?:\/\/[^\s"'<>`]+)$/i,idOk=x=>typeof x==='string'&&/^[\w-]{1,80}$/.test(x);
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),arr=x=>Array.isArray(x)?x:[],txt=(v,n=4000)=>typeof v==='string'?v.slice(0,n):typeof v==='number'?String(v):'';
// Un titre tient sur une ligne : il repart dans les demandes faites à l'IA
const titre=t=>txt(t,300).replace(/\s+/g,' ').trim().slice(0,90)||'Sans titre';
function cleanR(m){if(!isObj(m)||!idOk(m.id))return null;const num=(v,a,b)=>+v>=a&&+v<=b?+v:undefined;
 const o={...m,t:titre(m.t),d:txt(m.d),l:[1,2,3].includes(+m.l)?+m.l:1,a:arr(m.a).filter(a=>Object.hasOwn(AP,a)),cu:Object.hasOwn(CU,m.cu)?m.cu:'perso',tm:num(m.tm,1,2880)||20,bx:m.bx?1:0,x:arr(m.x).filter(t=>Object.hasOwn(XE,t)),img:DEFIMG,
  i:arr(m.i).filter(x=>Array.isArray(x)&&txt(x[2])).map(x=>[num(x[0],0,1e6)||0,/^[\p{L}. ]{0,20}$/u.test(x[1])?txt(x[1]):'',txt(x[2],200),x[3]?1:0]),s:arr(m.s).map(s=>txt(s)).filter(Boolean),tip:txt(m.tip),own:1};
 if(!o.a.length)o.a=['poele'];
 const opt=(k,v)=>{if(!(k in m))return;if(v===undefined)delete o[k];else o[k]=v};
 const ph=txt(m.ph,3e6).replace(/^https?:\/\/[^/]+(?=\/ph\/[\w-]+\.jpg)\//i,'');opt('ph',PHOK.test(ph)?ph:'');opt('src',txt(m.src,2000));opt('vid',txt(m.vid,2000));opt('q',txt(m.q,200));opt('est',arr(m.est).map(x=>txt(x,200)));opt('by',m.by===0||m.by===1?m.by:undefined);opt('from',idOk(m.from)?m.from:undefined);opt('ta',num(m.ta,1,2880));opt('v',num(m.v,0,50));opt('fz',m.fz?1:0);opt('fixed',m.fixed?1:0);opt('pan',m.pan?1:0);opt('at',num(m.at,0,1e14));opt('alts',arr(m.alts).filter(x=>isObj(x)&&URLOK.test(x.thumb)&&URLOK.test(x.full)));return o}
// Réponse de l'assistant : listes toujours en listes, textes toujours en textes
const cleanMsg=m=>{if(!isObj(m))return null;const ids=x=>arr(x).filter(y=>isObj(y)&&idOk(y.id)),names=x=>arr(x).map(y=>txt(y,80).trim()).filter(Boolean);if(m.role==='u')return{role:'u',text:txt(m.text)};
 return{role:'a',text:txt(m.text),picks:ids(m.picks).map(x=>({id:x.id,why:txt(x.why,200)})),plan:ids(m.plan).filter(x=>[0,1,2,3,4,5,6].includes(+x.day)).map(x=>({day:+x.day,id:x.id})),cart:names(m.cart),finished:names(m.finished),recipe:isObj(m.recipe)?m.recipe:null,done:isObj(m.done)?m.done:{},...(m.err?{err:1}:{})}};
const cleanChats=C=>arr(C).filter(c=>isObj(c)&&idOk(c.id)).map(c=>({id:c.id,ts:+c.ts||0,msgs:arr(c.msgs).map(cleanMsg).filter(Boolean)}));
mine=arr(mine).map(cleanR).filter(Boolean);
// Ajoute une recette perso. Faux si elle est vide ou si le téléphone n'a plus de place : rien n'est alors gardé.
function addMine(r){if(!r.i.length||!r.s.length){toast('Cette recette est incomplète, redemande-la');return false}const old=mine;mine=mine.concat(r);if(!LS.set('mine',mine)){mine=old;return false}R.push(r);return true}
mine.forEach(m=>{if(!R.find(r=>r.id===m.id))R.push(m)});
const PANX=new Set(['gratin-bar-flemme','repas-flemme']);function panNorm(r){const m=String(r.t||'').match(/^(?:tout dans le panier|le repas de la flemme)\s*:\s*(.+)/i);if(m){r.pan=1;r.t=m[1].charAt(0).toUpperCase()+m[1].slice(1)}else if(PANX.has(r.id))r.pan=1;return r}R.forEach(panNorm);
// Avis de chacun (Faire le tri) : vt = {id:{0:1|-1,1:1|-1}}. Une recette que quelqu'un a écartée et que personne n'aime disparaît.
let vt=LS.get('vt',{});
const vOf=(r,p)=>(vt[r.id]||{})[p]||0;
const likedBy=r=>[0,1].filter(p=>vOf(r,p)===1||(r.own&&r.by===p));
const outByVt=r=>{const v=vt[r.id];if(!v)return false;const a=Object.values(v);return a.includes(-1)&&!a.includes(1)};
const replaced=r=>!r.own&&mine.some(m=>m.from===r.id);
const isHidden=r=>hidden.includes(r.id)||outByVt(r)||replaced(r);
