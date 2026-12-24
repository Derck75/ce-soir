// Le vrai code du relais (relais/worker.js) dans Node : base du foyer en mémoire (SQLite), KV en mémoire, aucun service réel appelé.
// const r=await require('./relais.js')({env,sites}) → r.url, r.env, r.appels ; sites : {'api.groq.com':(url,opt)=>Response…}
const {DatabaseSync}=require('node:sqlite'),{registerHooks}=require('node:module'),http=require('http'),path=require('path');
registerHooks({resolve:(s,c,n)=>s==='cloudflare:workers'?{shortCircuit:true,url:'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}export class WorkflowEntrypoint{constructor(c,e){this.ctx=c;this.env=e}}'}:n(s,c),
 load:(u,c,n)=>/\/relais\/[\w-]+\.js$/.test(u)&&!u.includes('/tests/')?n(u,{...c,format:'module'}):n(u,c)});
function base(Classe,env){const db=new DatabaseSync(':memory:');
 const sql={databaseSize:0,exec(q,...a){if(!a.length&&/;\s*\S/.test(q)){db.exec(q);return{toArray:()=>[]}}
  const L=db.prepare(q).all(...a.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x)).map(o=>({...o}));return{toArray:()=>L}}};
 let dedans=0;const storage={sql,transactionSync(f){if(dedans)return f();dedans=1;db.exec('BEGIN');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}finally{dedans=0}}};
 return new Classe({storage,blockConcurrencyWhile:f=>f()},env)}
module.exports=async({env={},sites={},code='code-de-test-assez-long',port=0}={})=>{
 const kv=new Map(),JOBS={get:async(k,t)=>{const v=kv.get(k)?.v;return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v,o={})=>{kv.set(k,{v,metadata:o.metadata})},delete:async k=>{kv.delete(k)},list:async({prefix='',cursor}={})=>{const L=[...kv.keys()].filter(k=>k.startsWith(prefix)).sort(),i=cursor?L.findIndex(k=>k>cursor):0,P=i<0?[]:L.slice(i,i+3);return{keys:P.map(name=>({name})),list_complete:i<0||i+3>=L.length,cursor:P.at(-1)}},getWithMetadata:async k=>({value:kv.get(k)?.v??null,metadata:kv.get(k)?.metadata??null})};
 const vrai=globalThis.fetch,appels=[];
 globalThis.fetch=async(u,o={})=>{const h=new URL(u).hostname;if(h==='localhost')return vrai(u,o);appels.push({u:String(u),o});const f=sites[h]||sites['*'];if(!f)throw new TypeError('réseau coupé pour le test : '+h);
  return new Promise((ok,ko)=>{o.signal?.addEventListener('abort',()=>ko(o.signal.reason||new DOMException('délai','TimeoutError')));Promise.resolve(f(String(u),o)).then(ok,ko)})};
 const W=await import(path.join(__dirname,'../relais/worker.js'));let F;
 const E={APP_TOKEN:code,JOBS,...env};if(env.FOYER!==null)E.FOYER={jurisdiction(j){this.lieu=j;return this},idFromName:n=>n,get:()=>(F=F||base(W.Foyer,E))};
 const srv=http.createServer(async(q,r)=>{const m=[];for await(const x of q)m.push(x);
  try{const R=await W.default.fetch(new Request('http://'+q.headers.host+q.url,{method:q.method,headers:{'cf-connecting-ip':'1.2.3.4',...q.headers},body:/GET|HEAD|OPTIONS/.test(q.method)?undefined:Buffer.concat(m)}),E);
   r.writeHead(R.status,Object.fromEntries(R.headers));r.end(Buffer.from(await R.arrayBuffer()))}catch(e){r.writeHead(500);r.end(String(e.stack))}});
 await new Promise(k=>srv.listen(port,k));
 return{url:'http://localhost:'+srv.address().port,env:E,code,kv,appels,srv,W,foyer:()=>E.FOYER.get()}};
