function vWeek(){
 const t=new Date(),dow=(t.getDay()+6)%7,mon=new Date(t);mon.setDate(t.getDate()-dow);
 const n=Object.keys(week).length;
 return`<div class="wrap pg"><h1>La semaine</h1>
 <div class="wka"><button class="btn" id="fillW">✦ ${n?'Compléter':'Remplir'}</button><button class="btn s" id="cartW" ${n?'':'disabled'}>${IC.cart} Courses</button><button class="btn s" id="clrW" ${n?'':'disabled'}>Vider</button></div>
 ${DAYS.map((d,i)=>{const r=R.find(x=>x.id===week[i]);const dt=new Date(mon);dt.setDate(mon.getDate()+i);return`<div class="day${i>4?' we':''}${i===dow?' td':''}"><div class="dn">${d.slice(0,3)}<small>${dt.getDate()}</small></div>${r?`<button class="th" data-o="${r.id}" aria-label="Ouvrir">${pic(r)}</button><button class="tt" data-o="${r.id}"><span class="tl">${esc(r.t)}</span><small>${LV[r.l].n} · ${fmtT(r.tm)}</small></button>`:`<span class="th em0">🍽️</span><span class="tt mu">Rien de prévu</span>`}<span class="wb"><button class="ib" data-rw="${i}" aria-label="${r?'Autre idée':'Proposer une idée'}">${r?'↻':'✦'}</button><button class="ib ch" data-wp="${i}" aria-label="Choisir moi-même">${IC.srch}</button>${r?`<button class="ib" data-xw="${i}" aria-label="Retirer">×</button>`:''}</span></div>`}).join('')}
 </div>`}
function pickFor(i,avoid){const _p=pickFor0(i,avoid);return _p}
function pickFor0(i,avoid){const lv=i>4?(Math.random()<.5?2:3):1;let L=R.filter(r=>r.l===lv&&visible(r)&&!isHidden(r)&&r.cu!=='dessert'&&!Object.values(week).includes(r.id)&&r.id!==avoid);const H=L.filter(r=>stockScore(r).miss.length<=1);if(H.length>=4&&Math.random()<.7)L=H;const F=L.filter(r=>favs.includes(r.id));if(F.length&&Math.random()<.7)L=F;return L[Math.floor(Math.random()*L.length)]}
