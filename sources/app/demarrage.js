function start(d){d=d||{};havMig();Object.assign(S,{fz:d.fz||'',tab:d.tab||'home',lv:d.lv||1,ap:'',cu:'',q:d.q||''});render();
 const id=d.open||location.hash.slice(1);if(R.some(r=>r.id===id)){openR(id);if(d.pp)S.pp=d.pp;S.box=!!d.box;S.view=d.view||'ing';renderSheet()}}
window.__d={doImport:(...a)=>doImport(...a),importLink:(...a)=>importLink(...a),chatSend:(...a)=>chatSend(...a),R,SH,pic,subOf,subChips,subOpts,normIng,emo,get favs(){return favs},get cart(){return cart}};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
