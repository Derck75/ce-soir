const BG={1:'#ffe7a3',2:'#ffd6cc',3:'#e9dfcf'};
function svgPic(r){const rand=rng(r.id),im=r.img;let o=`<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(r.t)}"><rect width="400" height="400" fill="${BG[r.l]}"/>`;
 for(let k=0;k<6;k++)o+=`<circle cx="${rand()*400}" cy="${rand()*400}" r="${30+rand()*50}" fill="#fff" opacity=".2"/>`;
 o+=`<g transform="translate(0,50)"><ellipse cx="206" cy="162" rx="134" ry="120" fill="#000" opacity=".1"/><ellipse cx="200" cy="150" rx="130" ry="118" fill="#fff"/><ellipse cx="200" cy="150" rx="106" ry="95" fill="#f7f4ef"/>`;
 if(im.b)o+=blob(200,152,80,im.b,rand,10,.16);
 for(const [s,c,x,y] of im.m)o+=SH[s](c,(s==='toast'?x:200+x),(s==='toast'?y:150+y),0,rand);
 for(let k=0;k<22;k++){const a=rand()*6.28,d=Math.sqrt(rand())*82;o+=`<circle cx="${200+Math.cos(a)*d}" cy="${150+Math.sin(a)*d*.88}" r="${1.8+rand()*2.4}" fill="${im.g[k%im.g.length]}"/>`}
 return o+'</g></svg>'}
// Photo d'un plat ('' = dessin). Les grilles et listes prennent la miniature, la fiche et les grandes cartes la photo entière (g).
// r.ph : image gardée dans la recette (data:), photo du dépôt (img/, avec son empreinte) ou du relais, sans l'adresse (ph/ : faite par l'IA ; f: : photo d'une recette perso)
const phDepot=(id,g)=>`img/${g?id+'.jpg':'p/'+id+'.webp'}?v=${PH[id]}`;
const phSrc=(p,g)=>{const m=/^img\/([\w-]+)\.jpg/.exec(p);return m&&PH[m[1]]?phDepot(m[1],g):/^ph\//.test(p)?ai.u&&ai.u+'/'+p:/^f:/.test(p)?ai.u&&ai.u+'/photo/'+p.slice(2):p};
const phUrl=(r,g)=>gph[r.id]&&ai.u?`${ai.u}/ph/${r.id}.jpg?v=${encodeURIComponent(gph[r.id])}`:r.ph?phSrc(r.ph,g):PH[r.id]?phDepot(r.id,g):'';
const pic=(r,g)=>{const u=phUrl(r,g);return u?`<img src="${esc(u)}" data-r="${esc(r.id)}" alt="${esc(r.t)}"${/^https?:/.test(u)?' crossorigin="anonymous"':''}${u.startsWith('data:')?'':' loading="lazy"'} decoding="async">`:svgPic(r)};
// Photo introuvable ou hors connexion : celle du relais cède la place à celle de l'app, la miniature à la grande, puis vient le dessin du plat. Jamais d'image cassée.
document.addEventListener('error',e=>{const im=e.target,r=im.tagName==='IMG'&&im.dataset.r&&R.find(x=>x.id===im.dataset.r);if(!r)return;
 const s=im.getAttribute('src');if(!s.startsWith('img/')&&PH[r.id])im.src=phDepot(r.id,1);else if(s.startsWith('img/p/'))im.src=phUrl(r,1);else im.outerHTML=svgPic(r)},true);
