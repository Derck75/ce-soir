const BG={1:'#ffe7a3',2:'#ffd6cc',3:'#e9dfcf'};
function svgPic(r){const rand=rng(r.id),im=r.img;let o=`<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(r.t)}"><rect width="400" height="400" fill="${BG[r.l]}"/>`;
 for(let k=0;k<6;k++)o+=`<circle cx="${rand()*400}" cy="${rand()*400}" r="${30+rand()*50}" fill="#fff" opacity=".2"/>`;
 o+=`<g transform="translate(0,50)"><ellipse cx="206" cy="162" rx="134" ry="120" fill="#000" opacity=".1"/><ellipse cx="200" cy="150" rx="130" ry="118" fill="#fff"/><ellipse cx="200" cy="150" rx="106" ry="95" fill="#f7f4ef"/>`;
 if(im.b)o+=blob(200,152,80,im.b,rand,10,.16);
 for(const [s,c,x,y] of im.m)o+=SH[s](c,(s==='toast'?x:200+x),(s==='toast'?y:150+y),0,rand);
 for(let k=0;k<22;k++){const a=rand()*6.28,d=Math.sqrt(rand())*82;o+=`<circle cx="${200+Math.cos(a)*d}" cy="${150+Math.sin(a)*d*.88}" r="${1.8+rand()*2.4}" fill="${im.g[k%im.g.length]}"/>`}
 return o+'</g></svg>'}
// r.ph : image gardée dans la recette (data:), photo du dépôt (img/) ou photo du relais (ph/, sans l'adresse)
const phSrc=p=>/^ph\//.test(p)?ai.u+'/'+p:p;
const pic=r=>gph[r.id]&&ai.u?`<img src="${esc(ai.u)}/ph/${r.id}.jpg?v=${esc(gph[r.id])}" alt="${esc(r.t)}" loading="lazy" decoding="async">`:r.ph?`<img src="${esc(phSrc(r.ph))}" alt="${esc(r.t)}">`:PH[r.id]?`<img src="img/${r.id}.jpg${r.pan?'?v=2':''}" alt="${esc(r.t)}" loading="lazy" decoding="async">`:svgPic(r);
