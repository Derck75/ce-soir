// ---------- Conversation avec l'assistant ----------
// Plusieurs conversations, gardées sur le téléphone (les 20 dernières)
(()=>{let C=LS.get('chats',null);if(C)C=cleanChats(C);else{const old=LS.get('chat',[]);C=old.length?[{id:'c'+Date.now().toString(36),ts:Date.now(),msgs:old}]:[];LS.set('chats',C)}S.cvs=C;S.cv=C[0]?.id||null;S.chat=C[0]?.msgs||[]})();
const chatsList=()=>S.cvs.filter(c=>c.msgs.length).sort((a,b)=>b.ts-a.ts);
const cvTitle=c=>String(c.msgs.find(m=>m.role==='u')?.text||'Conversation').slice(0,60);
function cvSub(c){const a=[...c.msgs].reverse().find(m=>m.role==='a'),d=new Date(c.ts),t0=new Date();t0.setHours(0,0,0,0);const w=d>=t0?d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):d>=new Date(t0-864e5)?'Hier':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});return w+(a&&a.text?' · '+a.text.slice(0,60):'')}
function cvOpen(id){const c=S.cvs.find(x=>x.id===id);if(!c)return;S.cv=id;S.chat=c.msgs;chatOpen()}
function cvDel(id,row){const i=S.cvs.findIndex(x=>x.id===id);if(i<0)return;const c=S.cvs[i];S.cvs.splice(i,1);LS.set('chats',S.cvs);if(S.cv===id){S.cv=null;S.chat=[]}
 const done=()=>{render();toast('',()=>{S.cvs.splice(i,0,c);LS.set('chats',S.cvs);render()},'Annuler')};
 if(row){row.style.height=row.offsetHeight+'px';row.classList.add('gone');requestAnimationFrame(()=>{row.style.height='0px'});setTimeout(done,300)}else done()}
function chatSave(){if(S.chat.length){let c=S.cvs.find(x=>x.id===S.cv);if(!c){c={id:'c'+Date.now().toString(36),ts:Date.now(),msgs:S.chat};S.cv=c.id;S.cvs.unshift(c)}c.msgs=S.chat=S.chat.slice(-40);c.ts=Date.now()}S.cvs=S.cvs.filter(x=>x.msgs.length).sort((a,b)=>b.ts-a.ts).slice(0,20);LS.set('chats',S.cvs)}
function chatOpen(fresh){if(fresh){S.chat=[];S.cv=null}let c=$('chat');if(!c){c=document.createElement('div');c.id='chat';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');document.body.append(c)}
 c.innerHTML=`<div class="chh"><button class="ib" id="chatX" aria-label="Fermer">${IC.back}</button><b>Assistant</b><button class="chn" id="chatNew2"${S.chat.length?'':' hidden'}>${IC.plus}Nouvelle</button></div><div class="chl" id="chl"></div>
 <form class="chf" id="chatF"><textarea id="chatI" rows="1" placeholder="Demande ce que tu veux…" aria-label="Message"></textarea>${relOn()&&window.MediaRecorder?`<button type="button" class="chmic" id="chMic" aria-label="Dicter">${IC.mic}</button>`:''}<button class="chs" aria-label="Envoyer">${IC.up}</button></form>`;
 chatDraw();document.body.classList.add('chaton');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));chatFit();haptic()}
function chatClose(){const c=$('chat');if(!c)return;c.classList.remove('on');document.body.classList.remove('chaton');document.activeElement?.blur?.();setTimeout(()=>{if(!c.classList.contains('on'))c.remove()},300);render()}
function chatFit(){const c=$('chat'),v=window.visualViewport;if(!c||!v)return;c.style.height=v.height+'px';c.style.top=v.offsetTop+'px'}
window.visualViewport&&['resize','scroll'].forEach(ev=>visualViewport.addEventListener(ev,chatFit));
function chatDraw(scroll=true){const l=$('chl');if(!l)return;const n2=$('chatNew2');if(n2)n2.hidden=!S.chat.length;
 l.innerHTML=S.chat.length?S.chat.map((m,i)=>m.role==='u'?`<div class="msg u"><p>${esc(m.text)}</p></div>`:chatA(m,i)).join('')+(S.chatBusy===S.cv?'<div class="msg a typing"><i></i><i></i><i></i></div>':'')
 :`<div class="che"><span>👋</span><h2>Tu cherches une idée&nbsp;?</h2><div class="hqa">${QA.map(([k,e,t])=>`<button class="hq" data-qa="${k}"><i>${e}</i><b>${t}</b></button>`).join('')}</div></div>`;
 if(scroll)requestAnimationFrame(()=>{l.scrollTop=l.scrollHeight})}
// Un plat proposé par l'IA n'est montré, et rangé dans la semaine, que s'il convient à tout le monde
const platOk=id=>R.find(r=>r.id===id&&visible(r)&&!isHidden(r));
function chatA(m,i){const ok=platOk,D=m.done||{};let h=`<div class="msg a" data-mi="${i}">${m.text?`<p>${esc(deNom(m.text))}</p>`:''}${m.err&&i===S.chat.length-1&&!S.chatBusy?'<button class="mbtn" id="chatEnc">Réessayer</button>':''}`;
 const P=(m.picks||[]).filter(x=>ok(x.id));
 if(P.length)h+=`<div class="mpk">${P.map(x=>{const r=ok(x.id),st=D['p'+r.id]||'';return`<div class="mp"><button class="mpo" data-o="${r.id}"><span class="th">${pic(r)}</span><span class="mpt"><b>${esc(r.t)}</b><small>${fmtT(r.tm)}${x.why?' · '+esc(x.why):''}</small></span></button>
  <div class="mpa"><button data-ct="${i}|${r.id}"${st==='soir'?' class="on"':''}>${st==='soir'?'✓ Ce soir':'Ce soir'}</button><button data-cw="${i}|${r.id}"${/^j/.test(st)?' class="on"':''}>${/^j/.test(st)?'✓ '+DSHORT[+st.slice(1)]:'Planifier'}</button><button data-cc="${i}|${r.id}"${D['c'+r.id]?' class="on"':''}>${D['c'+r.id]?'✓ Courses':'Courses'}</button></div>
  ${S.cwOpen===i+'|'+r.id?`<div class="mpd">${septJours().map(({k,j})=>`<button data-cd="${i}|${r.id}|${k}"${auMenu(k)?' class="busy"':''}>${DSHORT[j]}${auMenu(k)?'<i></i>':''}</button>`).join('')}</div>`:''}</div>`}).join('')}</div>`;
 const PL=(m.plan||[]).filter(x=>ok(x.id));
 if(PL.length)h+=`<div class="mbx"><h5>Planning proposé</h5>${PL.map(x=>`<div class="mpr"><span>${DSHORT[x.day]}</span><b>${esc(ok(x.id).t)}</b></div>`).join('')}<button class="mbtn${D.plan?' on':''}" data-cpl="${i}">${D.plan?'✓ Ajouté au planning':'Ajouter au planning'}</button></div>`;
 if((m.cart||[]).length)h+=`<div class="mbx"><h5>À acheter</h5><div class="mch">${m.cart.map(n=>`<span>${emi(n)||''}${esc(n)}</span>`).join('')}</div><button class="mbtn${D.cart?' on':''}" data-ccart="${i}">${D.cart?'✓ Ajouté aux courses':'Ajouter aux courses'}</button></div>`;
 if((m.finished||[]).length)h+=`<div class="mbx"><h5>Fini à la maison</h5><div class="mch">${m.finished.map(n=>`<span>${esc(n)}</span>`).join('')}</div><button class="mbtn${D.fin?' on':''}" data-cfin="${i}">${D.fin?'✓ Marqué à racheter':'Marquer à racheter'}</button></div>`;
 if(m.recipe)h+=`<div class="mbx"><h5>Nouvelle recette</h5><b class="mrt">${esc(m.recipe.t||'')}</b>${algNote({...fromAI(m.recipe),own:1})}<button class="mbtn${D.rec?' on':''}" data-crec="${i}">${D.rec?'✓ Gardée dans Mes recettes':'Garder la recette'}</button></div>`;
 return h+'</div>'}
// Ce que l'IA lit du catalogue : les plats qui parlent de la demande, puis les plus faisables, de chaque niveau. 45 lignes au lieu de toutes : réponse plus rapide, quotas gratuits qui durent.
function catalogueIA(q){const min=isoJ(jourPlus(-14)),mange=new Set(hist.filter(x=>x.d>=min).map(x=>x.id)),W=qParse(q).w,CL=cuiLike(),n=[0,24,12,9];
 const L=R.filter(r=>visible(r)&&!isHidden(r)&&eqOk(r)).map(r=>{const foin=NORM(r.t+' '+(CU[r.cu]||'')+' '+r.i.map(x=>x[2]).join(' ')),mots=W.filter(w=>foin.includes(w)).length,m=stockScore(r).miss.length;
  return{r,m,mots,note:9*mots+(favs.includes(r.id)?4:0)+(CL.has(r.cu)?1:0)-Math.min(m,4)-(mange.has(r.id)?6:0)}}).sort((a,b)=>b.note-a.note);
 let mots=20;return L.filter(x=>x.mots&&mots-->0||n[x.r.l]-->0).map(({r,m})=>`${r.id}${r.own?' '+r.t:''}|${r.l}|${r.tm}|${m}${favs.includes(r.id)?'|★':''}`).join('\n')}
async function chatSend(q){q=String(q||'').trim();if(!q)return;if(S.chatBusy){toast('Attends la fin de la réponse');return}if(!$('chat'))chatOpen();S.chat.push({role:'u',text:q});chatSave();S.chatBusy=S.cv;chatDraw();
 // La réponse va dans la conversation qui l'a demandée, même si une autre est ouverte entre-temps
 const cv=S.cvs.find(c=>c.id===S.cv),repond=m=>{if(S.cv===cv.id)S.chat.push(m);else if(S.cvs.includes(cv)){cv.msgs.push(m);cv.ts=Date.now()}};
 try{const now=new Date(),day=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}),court=(t,n)=>t.length>n?t.slice(0,n)+'…':t;
  const hst=S.chat.slice(0,-1).filter(m=>!m.err).slice(-6).map(m=>(m.role==='u'?'Toi : ':'Assistant : ')+court(m.text||'',300)+((m.picks||[]).length?' (propositions : '+m.picks.map(x=>x.id).join(', ')+')':'')).join('\n');
  // La forme d'une recette, longue à lire pour l'IA, ne part que si on parle d'en créer une
  const creer=/invent|imagin|improvis|cr[ée]{1,2}|nouve|recette/i.test(S.chat.filter(m=>m.role==='u').slice(-2).map(m=>m.text).join(' '));
  const o=await gAsk([{text:`Tu es le chef d'un foyer, dans une conversation. Nous sommes ${day} (jour ${numJour(now)}, 0=lundi). ${ctxTastes(creer)}.
À la maison : ${homeItems().filter(([n])=>home[n]).map(([n])=>n).join(', ')||'rien de noté'}.
Dîners prévus : ${septJours().filter(x=>auMenu(x.k)).map(x=>DAYS[x.j].toLowerCase()+' '+week[x.k]).join(', ')||'aucun'}. Mangé récemment : ${hist.slice(0,5).map(x=>x.id+' '+x.d).join(', ')||'rien'}.
Catalogue, les plats les plus adaptés (id|niveau 1 flemme 2 moyen 3 élaboré|minutes|ingrédients manquants|★ favori) :
${catalogueIA(q)}
${hst?'Conversation :\n'+hst+'\n':''}Nouveau message : « ${court(q,1500)} »
Réponds en JSON : {"reply":"réponse naturelle, courte, en français, sans liste à puces","picks":[{"id":"id du catalogue","why":"raison en 6 mots max"}],"plan":[{"day":0-6,"id":"id"}],"cart":["produit à acheter"],"finished":["produit À la maison qui est fini"],"recipe":${creer?'null, ou une nouvelle recette si on te demande d\'en créer une':'null'}}.
Règles : champs vides si inutiles, 3 picks maximum, seulement des id du catalogue. "plan" seulement si on te demande de remplir la semaine : un plat par jour libre. Pour ce soir : des picks, pas de plan. En semaine plutôt niveau 1, le week-end 2 ou 3.${creer?' Forme de recipe : '+RSCHEMA:''}`}]);
  const seen=new Set();o.plan=arr(o.plan).filter(x=>x&&x.day>=0&&x.day<7&&!seen.has(+x.day)&&seen.add(+x.day)).sort((a,b)=>a.day-b.day);if(!/semaine|planning|planifi|jours|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|week-end/i.test(q))o.plan=[];
  repond(cleanMsg({role:'a',text:o.reply,picks:arr(o.picks).slice(0,4),plan:o.plan,cart:o.cart,finished:o.finished,recipe:o.recipe}))}
 catch(e){repond({role:'a',text:'Je n\'ai pas pu répondre : '+e.message,err:1,done:{}})}
 S.chatBusy='';chatSave();chatDraw();haptic()}
function chatMark(i,k,v){const m=S.chat[i];if(!m)return;m.done=m.done||{};m.done[k]=v;chatSave();const l=$('chl'),y=l?.scrollTop;chatDraw(false);if(l)l.scrollTop=y}
document.addEventListener('submit',e=>{if(e.target.id==='chatF'){e.preventDefault();if(S.chatBusy){toast('Attends la fin de la réponse');return}const t=$('chatI');const q=t.value;t.value='';t.style.height='';chatSend(q)}});
document.addEventListener('input',e=>{if(e.target.id==='chatI'){const t=e.target;t.style.height='';t.style.height=Math.min(t.scrollHeight,120)+'px'}});
document.addEventListener('keydown',e=>{if(e.target.id==='chatI'&&e.key==='Enter'&&!e.shiftKey&&!/iPhone|iPad/.test(navigator.userAgent)){e.preventDefault();$('chatF').requestSubmit()}});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='chatNew'||t.id==='chatNew2'){chatOpen(true);setTimeout(()=>$('chatI')?.focus(),350);return}
 if(t.id==='chatX'){chatClose();return}
 if(t.id==='chatEnc'){const q=S.chat.findLast(m=>m.role==='u');if(q){S.chat=S.chat.slice(0,S.chat.lastIndexOf(q));chatSend(q.text)}return}
 if(d.qa){const k=d.qa;if(k==='fridge'){if($('chat'))chatClose();openFridge();return}if(k==='stock'){phOpen();return}chatSend(QAQ[k]);return}
 if(t.id==='hubLink'){const I=$('hubLI'),typed=(I?.value||'').trim();if(/^https?:\/\//.test(typed)){importLink(typed);return}(async()=>{let v='';try{v=await navigator.clipboard.readText()}catch(x){}v=(v.match(/https?:\/\/\S+/)||[''])[0];if(v){if(I)I.value=v;haptic();importLink(v)}else{I?.focus();toast('Rien à coller : écris ou colle le lien dans la case')}})();return}
 if(t.dataset.cv){if(Date.now()-(S.cvSw||0)>400)cvOpen(t.dataset.cv);return}
 if(!$('chat')?.contains(t))return;
 const ap=s=>s.split('|');
 if(d.ct){const[i,id]=ap(d.ct);week[today()]=id;LS.set('week',week);chatMark(+i,'p'+id,'soir');toast('Prévu pour ce soir');return}
 if(d.cw){S.cwOpen=S.cwOpen===d.cw?'':d.cw;const l=$('chl'),y=l.scrollTop;chatDraw(false);l.scrollTop=y;return}
 if(d.cd){const[i,id,k]=ap(d.cd);week[k]=id;LS.set('week',week);S.cwOpen='';const j=numJour(jourDe(k));chatMark(+i,'p'+id,'j'+j);toast('Prévu '+DAYS[j].toLowerCase());return}
 if(d.cc){const[i,id]=ap(d.cc);auxCourses([{id,p:defP}]);chatMark(+i,'c'+id,1);toast('Ajouté aux courses');return}
 if(d.cpl){const m=S.chat[+d.cpl];(m.plan||[]).forEach(x=>{if(platOk(x.id))week[dateDuJour(x.day)]=x.id});LS.set('week',week);chatMark(+d.cpl,'plan',1);toast('Planning mis à jour');return}
 if(d.ccart){const m=S.chat[+d.ccart];m.cart.forEach(toBuy);LS.set('home',home);LS.set('need',need);chatMark(+d.ccart,'cart',1);return}
 if(d.cfin){const m=S.chat[+d.cfin];(m.finished||[]).forEach(n=>{if(home[n]){delete home[n];need[n]=1}});LS.set('home',home);LS.set('need',need);chatMark(+d.cfin,'fin',1);return}
 if(d.crec){const m=S.chat[+d.crec];if(m.done?.rec)return;const r=Object.assign(fromAI(m.recipe),{id:'perso-'+Date.now().toString(36),img:DEFIMG,x:[],own:1});if(!addMine(r))return;chatMark(+d.crec,'rec',1);toast('Gardée dans Mes recettes');return}
 if(t.classList.contains('mpo')){chatClose()}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='hubPh'&&t.files.length){const fs=[...t.files].slice(0,6);t.value='';const parts=[];for(const f of fs){const d=await compress(f,relOn()?1000:1400);parts.push({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}})}aiImport(parts)}});

document.addEventListener('pointerdown',e=>{const t=e.target.closest('.tplus');if(!t)return;t.classList.remove('ping');void t.offsetWidth;t.classList.add('ping');clearTimeout(t._p);t._p=setTimeout(()=>t.classList.remove('ping'),800)},{passive:true});

// Toucher à côté d'une fenêtre la ferme (sauf pendant une analyse)
document.addEventListener('click',e=>{const b=e.target;if(!b.classList||!b.classList.contains('pop')||!b.classList.contains('on'))return;if(b.id==='php'&&S.ph&&S.ph.step==='run')return;popClose(b);if(b.id==='php')S.ph=null},true);

