// Options de remplacement détaillées, pour la mini fenêtre : nom court, icône, info (« pour gratiner », « 2 min de moins »…)
function subOpts(t){if(!t)return{o:[],note:''};const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
 if(/^pas de remplaçant/i.test(t))return{o:[],note:cap(t.replace(/^pas de remplaçant( fiable)?( ici)?\s*,?\s*/i,'').trim()||'Pas de remplaçant pour celui-ci.'),none:1};
 let note='',pre='';const par=[];let s=t.replace(/\(([^)]*)\)/g,(m,a)=>{par.push(a.trim());return'§'+(par.length-1)});
 s=s.replace(/^(pour (lier|paner))\s*:\s*/i,(m,a)=>{pre=cap(a);return''});
 const raw=s.split(/\s*,\s*ou\s+|\s*,\s*|\s+ou\s+/).map(x=>x.trim()).filter(Boolean);const out=[];
 for(const x of raw){if(/^au choix$/i.test(x))continue;if(/^(même |sinon|hors|garde |c'est )/i.test(x)){note+=(note?' · ':'')+cap(x.replace(/§(\d+)/g,(m,k)=>par[k]));continue}
  if(/^(rien|passe-t)/i.test(x)){out.push({n:'Sans',e:'🚫',info:'On s\'en passe'});continue}
  let info=[];let y=x.replace(/\s*§(\d+)/g,(m,k)=>{info.push(par[k]);return''}).trim();
  const tail=y.match(/\s+((pour|avant|dans|ajoutée?s?|hors|qui|même)\s.*|\d+\s*min.*|\(.*)$/i);if(tail){info.unshift(tail[1]);y=y.slice(0,tail.index)}
  const ps=y.split(/\s*\+\s*/).map(z=>subChips(z)[0]).filter(Boolean);if(!ps.length)continue;const n=cap(ps.map((c,k)=>k?c.n.charAt(0).toLowerCase()+c.n.slice(1):c.n).join(' + '));const c=ps[0];
  out.push({n,e:emi(y)||c.e,info:cap(info.join(' · ').trim()),full:x.replace(/§(\d+)/g,(m,k)=>'('+par[k]+')')})}
 if(pre)out.forEach(o=>o.info=o.info?pre+' · '+o.info:pre);
 return{o:out.slice(0,5),note}}
