// ---------- état ----------
const LS={get(k,d){try{const v=localStorage.getItem('dinerApp.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('dinerApp.'+k,JSON.stringify(v));return true}catch(e){lsFull();return false}}};
// Stockage plein : on le dit (après la bulle de l'action en cours, pour ne pas être recouvert)
let lsT=0;const FULLMSG='Pas enregistré : le stockage du téléphone est plein';function lsFull(){clearTimeout(lsT);lsT=setTimeout(()=>toast(FULLMSG),60)}
let gph=LS.get('gph',{});
const DEF_PF=[{name:'Lui',love:'Ketchup, huile d\'olive et balsamique, magret, maïs-thon, pâtes, riz',excl:['poivron'],allergy:'Sans lactose (lait et crème sans lactose)',lf:true},{name:'Elle',love:'Cuisine asiatique, sauce Maggi, teriyaki, phở, riz coco, chocolat',excl:['grosse pièce rouge'],allergy:'',lf:false}];
let S={fz:'',tab:'rec',lv:1,q:'',open:'',pp:2,view:'ing',miss:new Map(),mode:''};
let week=semaineIso(LS.get('week',{})),timers=[],need=LS.get('need',{}),favs=LS.get('favs',[]),pf=LS.get('pf3',DEF_PF),cart=LS.get('cart',[]),chk=LS.get('chk',{}),xtra=LS.get('xtra',[]),hav=LS.get('hav',{}),defP=LS.get('defPortions',2);
if(JSON.stringify(week)!==JSON.stringify(LS.get('week',{})))LS.set('week',week);
