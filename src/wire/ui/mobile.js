(function(){const mq=matchMedia('(max-width:820px)');const P=document.getElementById('pal'),S=document.getElementById('side'),bP=document.getElementById('mbPal'),bS=document.getElementById('mbSide');
  function set(which){const op=which==='pal',os=which==='side';P.classList.toggle('open',op);S.classList.toggle('open',os);bP.setAttribute('aria-pressed',String(op));bS.setAttribute('aria-pressed',String(os));}
  window.mbSet=set;
  bP.addEventListener('click',()=>set(P.classList.contains('open')?null:'pal'));
  bS.addEventListener('click',()=>set(S.classList.contains('open')?null:'side'));
  document.querySelectorAll('[data-closesheet]').forEach(b=>b.addEventListener('click',()=>set(null)));
  P.addEventListener('click',e=>{if(mq.matches&&e.target.closest('[data-add]'))setTimeout(()=>set(null),60);});
  document.getElementById('stage').addEventListener('pointerdown',()=>{if(mq.matches&&(P.classList.contains('open')||S.classList.contains('open')))set(null);});
  mq.addEventListener('change',()=>set(null));})();
