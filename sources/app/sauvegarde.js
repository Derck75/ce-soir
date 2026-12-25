function vBackup(){return`<div class="box"><h3>Tout dans un fichier</h3><p class="sm">Recettes, photos, stock, courses, semaine, goûts et conversations.</p><div class="rw"><button class="btn" id="bkE">Exporter</button><label class="btn s" style="display:inline-flex;align-items:center">Importer<input type="file" id="bkI" accept="application/json,.json" hidden></label><span id="bkM" class="sm" aria-live="polite" style="align-self:center"></span></div></div>`}
// Chaque donnée exportée a son contrôle à l'import : ce qui n'a pas la bonne forme est écarté, rien n'est écrit si le fichier n'est pas une sauvegarde
const nameOk=n=>typeof n==='string'&&!!n.trim()&&n.length<=120,mapOf=(o,ok,f)=>isObj(o)?Object.fromEntries(Object.entries(o).filter(([k,v])=>ok(k,v)).map(([k,v])=>[k,f(v)])):null;
const flags=o=>mapOf(o,(k,v)=>nameOk(k)&&!!v,()=>1),names=o=>Array.isArray(o)?[...new Set(o.filter(nameOk))]:null,idList=o=>Array.isArray(o)?[...new Set(o.filter(x=>idOk(x)))]:null;
const uniqBy=(L,f)=>[...new Map(L.map(x=>[f(x),x])).values()],join2=(a,b)=>[...new Set([...arr(a),...b])],merge=(a,b)=>({...(isObj(a)?a:{}),...b});
// Une sauvegarde complète ce téléphone, elle n'y remplace rien : l'autre téléphone recevrait la perte aussi.
// Courses et semaine s'ajoutent (en double, la version d'ici reste). Stock et coches, qui datent vite, ne reviennent que si rien n'est noté ici. Les allergies des deux s'additionnent.
const vide=o=>!o||!Object.keys(o).length,ici=(a,b)=>merge(b,a);
const gouts=(a,b)=>!arr(a).length?b:b.map((p,i)=>{if(JSON.stringify(a[i])===JSON.stringify(DEF_PF[i]))return p;const L=join2(algDe(a[i]),algDe(p));return L.length>algDe(a[i]).length?{...a[i],alg:L}:a[i]});
const BK={ // clé : [contrôle, fusion avec ce qui est déjà sur ce téléphone]
 mine:[o=>Array.isArray(o)?o.map(cleanR).filter(Boolean):null,(a,b)=>uniqBy([...b,...arr(a)],x=>x.id)],// en double : la version du téléphone gagne
 hist:[o=>Array.isArray(o)?o.filter(x=>isObj(x)&&idOk(x.id)&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(x=>({id:x.id,d:x.d})):null,(a,b)=>uniqBy([...arr(a),...b],x=>x.id+x.d).sort((x,y)=>x.d<y.d?1:-1).slice(0,60)],
 favs:[idList,join2],hidden:[idList,join2],homeX:[names,join2],xtra:[names,join2],
 home:[flags,(a,b)=>vide(home)?b:home],need:[flags,(a,b)=>vide(home)?ici(need,b):need],chk:[o=>mapOf(o,(k,v)=>nameOk(k)&&!!v,v=>v.q>0?{q:+v.q}:1),(a,b)=>cart.length||xtra.length?chk:b],
 cart:[o=>Array.isArray(o)?uniqBy(o.filter(x=>isObj(x)&&idOk(x.id)).map(x=>({id:x.id,p:Math.max(1,Math.min(12,Math.round(+x.p)||2)),...(x.off?{off:1}:{})})),x=>x.id):null,(a,b)=>[...cart,...b.filter(x=>!cart.some(c=>c.id===x.id))]],
 week:[o=>isObj(o)?mapOf(semaineIso(o),(k,v)=>idOk(v),v=>v):null,ici],
 skip:[o=>mapOf(o,(k,v)=>nameOk(k)&&Array.isArray(v),idList),(a,b)=>{const o={...a};for(const k in b){const L=b[k].filter(id=>!cart.some(c=>c.id===id));if(L.length)o[k]=join2(o[k],L)}return o}],
 vt:[o=>mapOf(o,(k,v)=>idOk(k)&&isObj(v),v=>mapOf(v,(p,x)=>/^[01]$/.test(p)&&(x===1||x===-1),x=>x)),(a,b)=>{const o={...b};for(const id in a)o[id]=ici(a[id],b[id]);return o}],// chaque profil a son avis
 gph:[o=>mapOf(o,(k,v)=>idOk(k)&&/^[\w.-]{1,40}$/.test(v),v=>v),ici],
 eq:[o=>mapOf(o,(k,v)=>/^\w{1,20}$/.test(k)&&(v===0||v===1),v=>v),ici],
 defPortions:[o=>NP.includes(o)?o:null,(a,b)=>a??b],
 pf3:[o=>Array.isArray(o)&&o.length===2&&o.every(isObj)?o.map((p,i)=>({...DEF_PF[i],name:txt(p.name,40),love:txt(p.love,600),allergy:txt(p.allergy,300),excl:arr(p.excl).filter(x=>Object.hasOwn(XE,x)),lf:!!p.lf,...(Array.isArray(p.alg)?{alg:p.alg.filter(x=>ALGK.has(x))}:{}),...(Array.isArray(p.cui)?{cui:p.cui.filter(x=>/^\w{1,20}$/.test(x))}:{})})):null,gouts],
 chats:[cleanChats,(a,b)=>uniqBy([...b,...arr(a)],x=>x.id).sort((x,y)=>y.ts-x.ts).slice(0,20)]};
function bkData(){const o={v:2,at:new Date().toISOString()};Object.keys(BK).forEach(k=>o[k]=LS.get(k,null));return o}
// Le fichier est prêt avant qu'on touche Exporter : iOS n'ouvre le partage que dans la foulée du geste. Les photos gardées au relais y reviennent.
let bkF=null,bkT=0;
async function bkPrepare(){bkF=null;const o=bkData();if(o.mine)o.mine=await Promise.all(o.mine.map(async m=>m.ph?{...m,ph:await photoIci(m.ph)??m.ph}:m));bkT=Date.now();return bkF=new File([JSON.stringify(o)],'ce-soir-sauvegarde.json',{type:'application/json'})}
async function doExport(){const m=$('bkM');if(m)m.textContent='';let f=bkF;if(!f||Date.now()-bkT>6e4){if(m)m.textContent='Préparation…';f=await bkPrepare();if(m)m.textContent=''}
 if(navigator.canShare?.({files:[f]}))navigator.share({files:[f],title:'Ce soir : sauvegarde'}).catch(e=>{if(e.name==='NotAllowedError'&&m)m.textContent='Le fichier est prêt, touche encore Exporter.'});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}}
async function doImport(file){let o;try{o=JSON.parse(await file.text())}catch(e){throw new Error('Ce fichier est illisible.')}
 if(!isObj(o)||!o.v||!o.at)throw new Error('Ce n\'est pas une sauvegarde de Ce soir.');
 const out={};Object.entries(BK).forEach(([k,[ok,mix]])=>{if(o[k]==null)return;const v=ok(o[k]);if(v==null)return;out[k]=mix?mix(LS.get(k,null),v):v});
 if(!Object.keys(out).length)throw new Error('Cette sauvegarde est vide.');
 if(out.home&&out.need)Object.keys(out.home).forEach(k=>delete out.need[k]);
 // Les photos vont au relais quand il y en a un. Sans lui elles restent dans le téléphone ; s'il est plein, mieux vaut les recettes sans leurs photos que rien.
 if(out.mine&&partageOn())for(const m of out.mine)if(/^data:/.test(m.ph||'')&&!mine.some(x=>x.id===m.id))try{m.ph=await photoAuRelais(m.ph)}catch(e){break}
 let sans=0;if(!ecrireTout(out,LS.set)){const av=new Set(mine.map(m=>m.id));if(out.mine)out.mine=out.mine.map(m=>/^data:/.test(m.ph||'')&&!av.has(m.id)?(sans++,{...m,ph:''}):m);if(!sans||!ecrireTout(out,LS.set))throw new Error('Stockage plein : rien n\'a été importé.')}
 LS.set('reprise',{at:Date.now(),tab:'me',sp:'save',msg:sans?`Importé, mais sans ${sans} photo${sans>1?'s':''} : le téléphone est plein`:'Sauvegarde importée'});
 location.reload()}
