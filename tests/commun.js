// Outils partagés par les tests récents : petit serveur local, page façon iPhone avec un état de départ, bilan.
// Rien ne sort sur Internet : toute adresse extérieure est coupée, sauf si le test répond à sa place.
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'};
module.exports=async()=>{const bad=[],b=await chromium.launch();
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split(/[?#]/)[0]);fs.readFile(path.join(__dirname,'..',u==='/'?'index.html':u),(e,d)=>{r.writeHead(e?404:200,{'content-type':TYPES[path.extname(u)]||'text/html'});r.end(e?'':d)})});
 await new Promise(k=>srv.listen(0,k));const url='http://localhost:'+srv.address().port+'/index.html';
 return{b,url,ok:(c,m)=>{if(!c)bad.push(m)},
  // init : valeurs de départ (sans le préfixe « dinerApp. »), opt : réglages du navigateur
  page:async(init={},opt={})=>{const {ctx,...o}=opt,c=ctx||await b.newContext({...devices['iPhone 15'],deviceScaleFactor:1,serviceWorkers:'block',...o});if(!ctx)await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad.push('erreur JS : '+e.message));
   await p.addInitScript(o=>{if(!localStorage.getItem('ok')){localStorage.setItem('ok','1');for(const k in o)localStorage.setItem('dinerApp.'+k,JSON.stringify(o[k]))}},{instX:1,...init});await p.goto(url);await p.waitForTimeout(300);return p},
  // Relie une page au vrai code du relais (tests/relais.js), à l'adresse https://relais.test. avant(requête) peut rendre 'coupe' (rien ne part) ou 'perdu' (reçu, mais la réponse se perd)
  relier:async(p,rel,avant=()=>{})=>{await p.route('https://relais.test/**',async r=>{const q=r.request(),H=await q.allHeaders(),sort=await avant(q);if(sort==='coupe')return r.abort();
    const R=await fetch(rel.url+q.url().slice(19),{method:q.method(),headers:Object.fromEntries(['x-app-token','content-type'].filter(k=>H[k]).map(k=>[k,H[k]])),body:q.postDataBuffer()||undefined});
    if(sort==='perdu')return r.abort();await r.fulfill({status:R.status,headers:Object.fromEntries(R.headers),body:Buffer.from(await R.arrayBuffer())}).catch(()=>{})})},
  ls:(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem('dinerApp.'+k)),k),
  rec:(id,i,o={})=>({id,t:id,d:'',l:1,a:['poele'],cu:'fr',tm:10,bx:0,x:[],i,s:['Cuire.'],tip:'',own:1,...o}),
  toast:p=>p.evaluate(()=>document.getElementById('toast')?.textContent||''),
  fin:async()=>{console.log(bad.length?'PROBLÈMES ('+bad.length+')\n'+[...new Set(bad)].join('\n'):'TOUT EST BON');await b.close();srv.close();process.exit(bad.length?1:0)}}};
