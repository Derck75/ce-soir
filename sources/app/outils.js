Object.keys(need).forEach(k=>{if(/^\d+:\d+$/.test(k))delete need[k]});
S.pp=defP;
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const excluded=()=>[...new Set(pf.flatMap(p=>p.excl))];
const lf=()=>pf.some(p=>p.lf);
const fmtT=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
const NP=[2,3,4,6];
const DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const FR={0.25:'¼',0.5:'½',0.75:'¾'};
function qty(q,u,p,fixed){if(!q)return'';let v=fixed?q:q*p/2;
 if(u==='g'||u==='ml'){v=v<50?Math.round(v/5)*5:v<300?Math.round(v/10)*10:Math.round(v/25)*25;return v>=1000&&u==='g'?(v/1000).toLocaleString('fr-FR')+' kg':v+' '+u}
 if(u==='cl')return Math.round(v)+' cl';
 if(u==='l'||u==='kg'){v=Math.round(v*4)/4;return v.toLocaleString('fr-FR')+' '+u}
 v=Math.round(v*2)/2;const w=Math.floor(v),f=v-w;const s=((w?w:'')+(FR[f]||''))||'½';
 return u==='pc'?s:s+' '+({cs:'c.s.',cc:'c.c.',cm:'cm'}[u]||u)}
const LFRX=/^(crème|lait(?! de coco)|beurre|yaourt)/i;
const nm=n=>lf()&&LFRX.test(n)?n+' sans lactose':n;
const people=()=>pf.map(p=>p.name).filter(Boolean).join(' & ');

