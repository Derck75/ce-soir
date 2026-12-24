function start(d){d={...d,...reprise()};Object.assign(S,{fz:d.fz||'',tab:d.tab||'home',sp:d.sp||'',lv:d.lv||1,q:d.q||'',cs:d.cs||S.cs});render();if(d.y)$('app').scrollTop=d.y;if(d.msg)setTimeout(()=>toast(d.msg),400);
 const id=d.open||location.hash.slice(1);if(R.some(r=>r.id===id)){openR(id);if(d.pp)S.pp=d.pp;S.view=d.view||'ing';renderSheet()}}
window.__d={doImport:(...a)=>doImport(...a),bkPrepare:()=>bkPrepare(),importLink:(...a)=>importLink(...a),chatSend:(...a)=>chatSend(...a),R,SH,pic,subOf,subChips,subOpts,normIng,emo,get favs(){return favs},get cart(){return cart}};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
