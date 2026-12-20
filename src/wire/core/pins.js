'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY=(id,t)=>id+':'+t;
/* 功能腳位 → 實際端子：props.pmap = {功能:端子}（自訂腳位用） */
function KE(id,f){const el=typeof byId!=='undefined'?byId[id]:null;const m=el&&el.props&&el.props.pmap;
  if(el&&el.type==='thr'&&el.props.host!=null&&/^L[123]$/.test(f)&&typeof hostOf==='function'){const h=hostOf(el);if(h)return h.type==='thb'?KE(h.id,f):KE(h.id,'T'+f[1]);}
  if(el&&el.props&&el.props.plug&&typeof hostOf==='function'){const h=hostOf(el);if(h)return h.id+':'+(m&&m[f]||(DEFPIN[el.type]||{})[f]||f);}
  return id+':'+(m&&m[f]||f);}
const PHV={R:'var(--phR)',S:'var(--phS)',T:'var(--phT)'};
const LAMPN={R:'紅',G:'綠',Y:'黃',O:'橘',W:'白'},PBN={G:'綠',R:'紅',Y:'黃',K:'黑'};

