// ---------- Dates : celles du téléphone, jamais l'heure universelle. Le planning est rangé par date (AAAA-MM-JJ) ----------
const DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],DSHORT=DAYS.map(d=>d.slice(0,3));
const isoJ=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,today=()=>isoJ(new Date());
const numJour=d=>(d.getDay()+6)%7;// 0 = lundi
// Dans n jours, pris à midi : un changement d'heure ne fait pas sauter de jour
const jourPlus=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d},jourDe=k=>new Date(k+'T12:00');
// Les sept dîners affichés, d'aujourd'hui à dans six jours ; et la date du prochain lundi, mardi… (0 à 6)
const septJours=()=>Array.from({length:7},(_,n)=>{const d=jourPlus(n);return{k:isoJ(d),d,j:numJour(d)}});
const dateDuJour=j=>isoJ(jourPlus((+j-numJour(new Date())+7)%7));
// Ancien planning (0 = lundi … 6 = dimanche) : rangé aux dates de la semaine en cours. Au-delà de deux semaines, on oublie.
function semaineIso(w){const o={},min=isoJ(jourPlus(-14)),l=numJour(new Date());
 for(const [k,v] of Object.entries(w||{})){const c=/^[0-6]$/.test(k)?isoJ(jourPlus(k-l)):k;if(/^\d{4}-\d\d-\d\d$/.test(c)&&c>=min)o[c]=v}return o}
