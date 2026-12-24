// ---------- événements ----------
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.f){togFav(d.f);if(t.classList.contains('fv')){const on=favs.includes(d.f);t.setAttribute('aria-pressed',on);t.querySelector('svg').setAttribute('fill',on?'currentColor':'none');t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');haptic();return}if(t.closest('#sheet'))renderSheet();else render();return}
 if(d.o){openR(d.o);return}
 if(d.t){if($('chat'))chatClose();if($('tri'))triClose();let nt=d.t;if(nt==='ai'&&S.tab==='ai')nt=S.ptab||'home';else if(nt==='ai')S.ptab=S.tab;const ch=S.tab!==nt;S.tab=nt;closeR();render();appTop();if(ch)pgIn();haptic();return}
 if(d.z!==undefined){S.fz=d.z;render();return}
 if(d.l){const l=+d.l;if(l===1&&S.lv===1&&t.closest('.lvseg')){fzPop(t);return}const sg=t.closest('.lvseg');if(sg){sg.style.setProperty('--i',l-1);sg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t))}haptic();S.lv=l;S.fz='';S.q='';S.reroll=0;S.home=S.lv===1;S.aiRes=null;const dk0=$('deck');if(dk0)dk0.classList.add('lvout');setTimeout(()=>{render();const dk=$('deck');if(dk){dk.classList.add('lvin');setTimeout(()=>dk.classList.remove('lvin'),700)}setTimeout(()=>(window.requestIdleCallback||setTimeout)(deckWarm),600)},sg?110:0);return}
 if(d.a!==undefined){S.ap=d.a;render();return}
 if(d.c!==undefined){S.cu=d.c;render();return}
 if(d.mi!==undefined){subPop(+d.mi);return}
 if(d.md){S.mode=d.md;renderSheet();return}
 if(d.cs){S.cs=d.cs;render();return}
 if(d.fv){S.fv=d.fv;render();return}
 if(d.ate){if(!hist.some(x=>x.id===d.ate&&x.d===today())){hist.unshift({id:d.ate,d:today()});hist=hist.slice(0,60);LS.set('hist',hist)}S.ate=d.ate;renderSheet();return}
 if(d.fin!==undefined){const n=d.fin;if(home[n]){delete home[n];need[n]=1}else{home[n]=1;delete need[n]}LS.set('home',home);LS.set('need',need);renderSheet();return}
 if(d.hide){if(!hidden.includes(d.hide))hidden.push(d.hide);LS.set('hidden',hidden);closeR();render();return}
 if(d.unh){hidden=hidden.filter(x=>x!==d.unh);LS.set('hidden',hidden);if(vt[d.unh]){Object.keys(vt[d.unh]).forEach(p=>{if(vt[d.unh][p]===-1)delete vt[d.unh][p]});LS.set('vt',vt)}render();return}
 if(t.id==='newR'){edOpen({l:1,a:['air'],base:2},false);return}
 if(t.id==='impR'){edOpen({l:1,a:['air'],base:2},true);return}
 if(d.ed&&!mine.some(m=>m.id===d.ed)){const o=R.find(x=>x.id===d.ed);if(!o)return;const c=JSON.parse(JSON.stringify(o));c.id=o.id+'-v'+Date.now().toString(36).slice(-4);c.own=1;c.from=o.id;const mm=me();if(mm>=0)c.by=mm;if(!c.ph){const mm2=/src="([^"]+)"/.exec(pic(o));if(mm2)c.ph=mm2[1]}
  c.base=2;c.copyOf=o.id;edOpen(c,false);return}
 if(d.ed){const r=mine.find(m=>m.id===d.ed);edOpen({...JSON.parse(JSON.stringify(r)),base:2},false,r.vid||'');return}
 if(t.id==='edX'){S.edit=null;S.impTx='';closeR();render();return}
 if(d.el){keepEdit();S.edit.l=+d.el;renderSheetEdit();return}
 if(d.ea){keepEdit();const a=S.edit.a||[];S.edit.a=a.includes(d.ea)?a.filter(x=>x!==d.ea):[...a,d.ea];renderSheetEdit();return}
 if(t.id==='edDel'){const old=mine.find(m=>m.id===S.edit.id),k=R.findIndex(x=>x.id===old.id);mine=mine.filter(m=>m!==old);LS.set('mine',mine);if(k>=0)R.splice(k,1);S.edit=null;closeR();render();toast('Recette supprimée',()=>{if(mine.some(m=>m.id===old.id))return;mine=mine.concat(old);LS.set('mine',mine);R.push(old);render()},'Annuler');return}
 if(t.id==='impGo'){const o=parseCaption($('impT').value);keepEdit();Object.assign(S.edit,{t:o.t||S.edit.t,d:o.d||S.edit.d,i:o.i.length?o.i:S.edit.i,s:o.s.length?o.s:S.edit.s});S.imp=false;S.impTx='';renderSheetEdit();return}
 if(t.id==='impAI'){aiImport([{text:$('impT').value}]);return}
 if(t.id==='vfGo'){openFridge();return}
 if(t.id==='vfX'){closeR();render();return}
 if(d.vf!==undefined){S.vf=S.vf.includes(d.vf)?S.vf.filter(x=>x!==d.vf):[...S.vf,d.vf];openFridge();return}
 if(t.id==='vfSave'){const c=vfCompose(S.vf);if(c&&addMine(c)){S.vfOn=false;openR(c.id)}return}
 if(t.id==='vfAI'){aiFridge();return}
 if(t.id==='aiPick'){aiPick();return}
 if(t.id==='bkE'){doExport();return}
 if(d.hv!==undefined){const n=d.hv;if(home[n]){delete home[n];need[n]=1}else{home[n]=1;delete need[n]}LS.set('home',home);LS.set('need',need);render();return}
 if(d.hx!==undefined){homeX=homeX.filter(x=>x!==d.hx);delete home[d.hx];delete need[d.hx];LS.set('homeX',homeX);LS.set('home',home);LS.set('need',need);render();return}
 if(t.id==='homeT'){S.home=!S.home;render();return}
 if(t.id==='instX'){LS.set('instX',1);render();return}
 if(t.id==='zapGo'){zapOpen();return}
 if(t.id==='wkGo'){S.tab='week';render();appTop();return}
 if(t.id==='zX'){zapClose();return}
 if(t.id==='zN'){zapDecide(false);return}
 if(t.id==='zY'){zapDecide(true);return}
 if(t.id==='zV'){openR(zq[zi].id);return}
 if(d.tm){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}tmStart(+d.tm,d.tl||'');return}
 if(d.pl!==undefined){const i=+d.pl;week[i]===S.open?delete week[i]:week[i]=S.open;LS.set('week',week);renderSheet();return}
 if(d.rw!==undefined){const r=pickFor(+d.rw,week[d.rw]);if(r){week[d.rw]=r.id;LS.set('week',week)}render();return}
 if(d.xw!==undefined){delete week[d.xw];LS.set('week',week);render();return}
 if(t.id==='fillW'){for(let i=0;i<7;i++)if(!week[i]){const r=pickFor(i);if(r)week[i]=r.id}LS.set('week',week);render();return}
 if(t.id==='clrW'){week={};LS.set('week',week);render();return}
 if(t.id==='cartW'){Object.values(week).forEach(id=>{if(!cart.find(c=>c.id===id))cart.push({id,p:defP})});LS.set('cart',cart);render();haptic();toast('Semaine ajoutée aux courses',()=>{S.tab='cart';render();appTop()});return}
 if(t.id==='reroll'){S.reroll=(S.reroll||0)+1;render();return}
 if(t.id==='back'){closeR();return}
 if(t.id==='pm'||t.id==='pp'){const i=NP.indexOf(S.pp)+(t.id==='pp'?1:-1);if(NP[i]){S.pp=NP[i];renderSheet();snap()}return}
 if(t.id==='box'){S.box=!S.box;renderSheet();snap();return}
 if(d.v){S.view=d.v;renderSheet();snap();return}
 if(t.id==='addC'){const r=R.find(x=>x.id===S.open),p=S.pp+(S.box&&r.bx?1:0),c=cart.find(x=>x.id===S.open);if(c){cart=cart.filter(x=>x.id!==S.open);}else{cart=[...cart,{id:S.open,p}];toast('Ajouté aux courses',()=>{closeR();S.tab='cart';S.cs='list';render();appTop()});r.i.forEach((x,k)=>delete chk[S.open+':'+k]);LS.set('chk',chk)}LS.set('cart',cart);render();return}
 if(d.rm){cart=cart.filter(x=>x.id!==d.rm);LS.set('cart',cart);render();return}
 if(d.n){need[d.n]?delete need[d.n]:need[d.n]=1;LS.set('need',need);render();return}
 if(d.k){chk[d.k]=!chk[d.k];LS.set('chk',chk);haptic();if(t.classList.contains('cr')){t.classList.toggle('on',chk[d.k]);t.setAttribute('aria-checked',chk[d.k]);t.querySelector('.ck2').innerHTML=chk[d.k]?IC.check:'';setTimeout(()=>{if(S.tab==='cart')render()},380)}else{t.setAttribute('aria-checked',chk[d.k]);t.querySelector('i').innerHTML=chk[d.k]?IC.check:''}return}
 if(d.xx!==undefined){xtra=xtra.filter(n=>n!==d.xx);delete chk['x:'+d.xx];LS.set('xtra',xtra);LS.set('chk',chk);render();return}
 if(d.fin2!==undefined){const n=d.fin2;delete home[n];need[n]=1;LS.set('home',home);LS.set('need',need);haptic();render();return}
 if(d.hav!==undefined||d.buy!==undefined){const key=d.hav??d.buy,toHome=d.hav!==undefined;const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));const it=[...G.items,...G.home].find(x=>x.key===key);if(!it)return;const was=JSON.parse(JSON.stringify({home,need,homeX,chk}));
  if(toHome)toStock(it);else toBuy(it.hv);LS.set('home',home);LS.set('need',need);
  delete chk[key];LS.set('chk',chk);haptic();const row=t.closest('.crw');if(row&&!S.hold)morph(()=>{});else render();toast('',()=>morph(()=>{home=was.home;need=was.need;homeX=was.homeX;chk=was.chk;for(const k in was)LS.set(k,was[k])}),'Annuler');return}
 if(d.cpp){const c=cart.find(x=>x.id===d.cpp);if(!c)return;c.p=Math.max(1,Math.min(12,c.p+ +d.dv));LS.set('cart',cart);haptic();const y=$('app').scrollTop;render();$('app').scrollTop=y;return}
 if(t.id==='hmTg'){S.hmOpen=!S.hmOpen;haptic();render();return}
 if(t.id==='swHintX'){LS.set('swHint',1);S.swKeep=0;t.closest('.swh')?.remove();return}
 if(t.id==='cartDone'){LS.set('skip',{});const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));G.items.filter(x=>x.on).forEach(x=>{if(x.x)xtra=xtra.filter(n=>n!==x.n);else toStock(x);delete chk[x.key]});LS.set('home',home);LS.set('need',need);LS.set('xtra',xtra);LS.set('chk',chk);haptic();render();toast('Rangé à la maison');return}
 if(t.id==='cartMenu'){menu([['phGo','Mettre à jour avec des photos'],['noteGo','Envoyer dans la note partagée'],['clrChk','Tout décocher'],['clrAll','Vider la liste',1]]);return}
 if(t.id==='clrChk'){chk={};LS.set('chk',chk);render();return}
 if(t.id==='clrAll'){cart=[];chk={};need={};xtra=[];hav={};LS.set('hav',hav);LS.set('xtra',xtra);LS.set('need',need);LS.set('cart',cart);LS.set('chk',chk);render();return}
 if(t.id==='copyAll'){const G=cartGroups(cart.filter(c=>R.some(r=>r.id===c.id)));const txt='Courses\n'+G.rayons.map(([ry,L])=>{const T=L.filter(x=>!x.on);return T.length?ry.replace(/^\S+\s/,'')+'\n'+T.map(x=>'- '+(x.q?x.q+' ':'')+x.n).join('\n'):''}).filter(Boolean).join('\n\n');if(navigator.share)navigator.share({title:'Courses',text:txt}).catch(()=>{});else navigator.clipboard?.writeText(txt).then(()=>toast('Liste copiée'),()=>{});return}
 if(d.x){const p=pf[+d.i];p.excl=p.excl.includes(d.x)?p.excl.filter(v=>v!==d.x):[...p.excl,d.x];LS.set('pf3',pf);t.setAttribute('aria-pressed',p.excl.includes(d.x));return}
 if(d.lf!==undefined){const p=pf[+d.lf];p.lf=!p.lf;LS.set('pf3',pf);t.setAttribute('aria-checked',p.lf);return}
 if(d.dp){defP=+d.dp;LS.set('defPortions',defP);render();return}
});
document.addEventListener('submit',e=>{if(e.target.id==='edF'){e.preventDefault();keepEdit();saveEdit();return}if(e.target.id==='addX'){e.preventDefault();const v=$('xIn').value.trim();if(v&&!xtra.includes(v)){xtra.push(v);LS.set('xtra',xtra);haptic()}render();setTimeout(()=>$('xIn')?.focus(),30);return}if(e.target.id==='addH'){e.preventDefault();const v=$('hIn').value.trim();if(!v)return;const hv=haveOf(v),ex=homeX.find(x=>x.toLowerCase()===v.toLowerCase()),ik=!hv&&!ex&&ingKnown(v);if(!hv&&!ex&&!ik){toast(`« ${v} » n'est utilisé dans aucune recette`);haptic();return}const k=hv?hv.name:ex||ik;if(!hv&&!ex)homeX.push(k);home[k]=1;delete need[k];LS.set('homeX',homeX);LS.set('home',home);LS.set('need',need);haptic();render();toast(`« ${k} » est dans le stock`)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='hIn'){const q=canonIng(t.value);let n=0;document.querySelectorAll('#hList .box').forEach(b=>{let k=0;b.querySelectorAll('.hr').forEach(r=>{const ok=!q||canonIng(r.textContent).includes(q);r.hidden=!ok;if(ok)k++});b.hidden=!k;n+=k});const no=$('hNone');if(no)no.hidden=!!n;return}if(t.id==='q'){S.q=t.value;render();return}if(t.dataset.k){pf[+t.dataset.i][t.dataset.k]=t.value;LS.set('pf3',pf)}});
addEventListener('keydown',e=>{if($('zap').classList.contains('on')&&!S.open){if(e.key==='ArrowRight')zapDecide(true);if(e.key==='ArrowLeft')zapDecide(false);if(e.key==='Escape')zapClose();return}if(e.key==='Escape'&&S.open)closeR()});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(R.some(r=>r.id===id))openR(id)});

