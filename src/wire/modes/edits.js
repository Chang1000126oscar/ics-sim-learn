/* ---------- edits ---------- */
function freeSpot(type,props){const tmp={type,props};const {w,h}=sizeOf(tmp);const r=svg.getBoundingClientRect();
  const c={x:(r.width/2-view.x)/view.z-w/2,y:(r.height/2-view.y)/view.z-h/2};
  const hit=(x,y)=>M.els.some(e=>{const s=sizeOf(e);return x<e.x+s.w+14&&x+w+14>e.x&&y<e.y+s.h+14&&y+h+14>e.y;});
  for(let rad=0;rad<1200;rad+=30){for(let a=0;a<16;a++){const x=Math.round((c.x+Math.cos(a/16*6.283)*rad)/10)*10,y=Math.round((c.y+Math.sin(a/16*6.283)*rad)/10)*10;if(!hit(x,y))return {x,y};if(rad===0)break;}}return c;}
function addEl(type){let props=defaultProps(type);props.tag=nextTag(type);if(type==='ems2'){type='ems';props=Object.assign(defaultProps('ems'),{tag:props.tag,ct:'1b'});}if(type==='sk8p'){type='sk8';props=Object.assign(defaultProps('sk8'),{tag:props.tag,m:'p2cf'});}if(type==='tbsu'){type='tbs';props=Object.assign(defaultProps('tbs'),{tag:props.tag,kind:'uk'});}if(type==='tbu'){type='tbd';props=Object.assign(defaultProps('tbd'),{tag:props.tag,kind:'uk',col:'gy'});}if(type==='comp'){type='mtr';props=defaultProps('mtr');props.load='comp';let n=0;M.els.forEach(e=>{const m=(e.props.tag||'').match(/^AC(\d+)$/);if(m)n=Math.max(n,+m[1]);});props.tag='AC'+(n+1);Object.assign(props,{pmax:10,prate:0.5,leak:0.1,trate:1.5,p0:0});}
  if(type==='aux'||type==='auxs'){const sl=type==='auxs'?'side':'front';const s0=sel&&sel.el&&byId[sel.el];const free=M.els.filter(e=>e.type==='mc'&&!mountedOn(e,sl));const h=(s0&&s0.type==='mc'&&!mountedOn(s0,sl))?s0:free[free.length-1];if(h)props.host=h.id;}const p=freeSpot(type,props);const el={id:nextId++,type,x:p.x,y:p.y,props};M.els.push(el);reindex();
  if(props.plug){const s0=sel&&sel.el&&byId[sel.el];const ht=PLUG[type];const h=(s0&&s0.type===ht&&!mountedOn(s0))?s0:M.els.filter(e=>e.type===ht&&!mountedOn(e)).pop();if(h){el.props.host=h.id;toast(`${el.props.tag} 插上 ${h.props.tag}`);}}
  syncMounts();sel={el:el.id};commit();refreshPanels();}
function addWire(a,b){if(a.el===b.el&&a.t===b.t)return false;if(typeof LRN_ONLY!=='undefined'&&LRN_ONLY){newColor='y';newSize='1.25';}/* 教學版：拉出來的線固定 1.25 mm² 黃色（Chang 2026-12-20） */if(M.wires.some(w=>(w.a[0]===a.el&&w.a[1]===a.t&&w.b[0]===b.el&&w.b[1]===b.t)||(w.b[0]===a.el&&w.b[1]===a.t&&w.a[0]===b.el&&w.a[1]===b.t))){toast('這兩個螺絲已經接過了',true);return false;}
  let lug=null,lw='';if(newLug.std==='none')newLug.std='jp';if(newLug.std==='eu')lug={a:{std:'eu'},b:{std:'eu'}};else{const mk=q=>{const sm=scrM(byId[q.el],q.t),m=newLug.m==='auto'?sm:newLug.m;return {q,sm,m};},E2=[mk(a),mk(b)];
    const ns=E2.find(x=>!lugHas(newLug.sh,newSize,x.m));if(ns){toast(`${newSize}mm² 的 ${newLug.sh} 型端子沒有 M${ns.m} 孔的（${tname(ns.q)}），${newLug.sh==='Y'?'換 O 型或':'要'}換線徑`,true);return false;}
    const sm=E2.find(x=>parseFloat(x.m)<parseFloat(x.sm));if(sm){toast(`${tname(sm.q)} 是 M${sm.sm} 螺絲，M${sm.m} 孔太小，螺絲穿不過去`,true);return false;}
    const bg=E2.find(x=>parseFloat(x.m)>parseFloat(x.sm));if(bg){toast(`${tname(bg.q)} 是 M${bg.sm} 螺絲，M${bg.m} 孔太大，接觸面小、容易鬆脫發熱，不能這樣鎖`,true);return false;}
    const cv=newLug.std==='jp'&&newLug.cov?{cov:newLug.cov}:{};lug={a:Object.assign({std:newLug.std,sh:newLug.sh,m:E2[0].m},cv),b:Object.assign({std:newLug.std,sh:newLug.sh,m:E2[1].m},cv)};}
  /* 接到有蓋板的器具：那一頭自動用 Y 型（只能 Y 型） */
  /* 接到軌道式斷路器（箱型端子）：那一頭自動換成管型端子 */
  if(lug)[['a',a],['b',b]].forEach(([e,q])=>{if(!termBox(byId[q.el])||lug[e].std==='eu')return;lug[e]={std:'eu'};lw=`${tname(q)} 是箱型端子，只能插管型端子，這頭自動換成管型`;});
  if(lug)[['a',a],['b',b]].forEach(([e,q])=>{const L=lug[e];if(!(termCov(byId[q.el])||(termClamp(byId[q.el])&&L.std==='jp'&&L.sh==='O'))||(L.std==='jp'&&L.sh==='Y'))return;const sm=scrM(byId[q.el],q.t);if(!lugHas('Y',newSize,sm))return;lug[e]={std:'jp',sh:'Y',m:sm};lw=termCov(byId[q.el])?`${tname(q)} 有端子蓋板，只能壓 Y 型，這頭自動換成 Y 型`:`${tname(q)} 是壓板式端子，O 型套不進去，這頭自動換成 Y 型`;});
  const nw={id:nextId++,a:[a.el,a.t],b:[b.el,b.t],c:newColor,sz:newSize};if(lug)nw.lug=lug;if(lw)setTimeout(()=>toast(lw,true),0);if(a.wp&&a.wp.length){const P=buildPts(a,b,a.wp);if(P)nw.pts=P;}M.wires.push(nw);commit();refreshPanels();const wc=wireCount(),over=[a,b].filter(q=>(wc[KEY(q.el,q.t)]||0)>2);
  if(over.length)toast(`${over.map(q=>tname(q)).join('、')} 已經接了 ${wc[KEY(over[0].el,over[0].t)]} 條（一個端子最多 2 條）`,true);else toast(`已接上：${tname(a)} → ${tname(b)}`);return true;}
function rotateSel(){if(!sel||!sel.el)return;const el=byId[sel.el];if(!el||/^src/.test(el.type))return;if(el.props.locked){toast('螺絲鎖著，先鬆開螺絲才能轉',true);return;}if(!isBoard(el)&&lockSet().has(el.id)){toast(/^(tbd|tbs)$/.test(el.type)&&tbAsm(el).some(x=>x.type==='tbs'&&x.props.locked)?'固定座鎖緊中，先鬆開固定座的螺絲才能轉':'器具板鎖定中，先解除鎖定才能轉',true);return;}if(canMount(el)&&hostOf(el)){toast('裝在上面的器具會跟著底座轉，請旋轉底座',true);return;}const s0=sizeOf(el),cx=el.x+s0.w/2,cy=el.y+s0.h/2;
  el.rot=((el.rot||0)+90)%360;const s1=sizeOf(el);el.x=Math.round((cx-s1.w/2)/5)*5;el.y=Math.round((cy-s1.h/2)/5)*5;
  M.wires.forEach(w=>{if(w.a[0]===el.id||w.b[0]===el.id)delete w.pts;});syncMounts();commit();renderInsp();}
/* 實物上：板子上還鎖著器具、軌道就拆不下來；鋁軌螺絲鎖著也拆不下來（Chang 2026-12-19） */
function delBlock(ids){const S=new Set(ids);for(const id of S){const b=byId[id];if(!b)continue;
  if(isBoard(b)){const k=structKids(b).filter(i=>i!==id);if(k.length)return `${b.props.tag||'板子'} 上面還有 ${k.length} 個器具／軌道，要先拆下來才能刪掉板子`;}
  if(isRail(b)&&b.props.locked)return `${b.props.tag||'軌道'} 的螺絲還鎖著，先鬆開才能拆`;}return null;}
function delSel(){{const ids=multi.size?[...multi]:sel&&sel.el?[sel.el]:[];const m=delBlock(ids);if(m){toast(m,true);return;}}if(multi.size||multiW.size){const ids=multi,wi=multiW;M.els=M.els.filter(e=>!ids.has(e.id));M.wires=M.wires.filter(w=>!wi.has(w.id)&&!ids.has(w.a[0])&&!ids.has(w.b[0]));ids.forEach(id=>delete rt.d[id]);multi=new Set();multiW=new Set();reindex();commit();refreshPanels();return;}
  if(!sel)return;if(sel.wire)M.wires=M.wires.filter(w=>w.id!==sel.wire);if(sel.el){M.els=M.els.filter(e=>e.id!==sel.el);M.wires=M.wires.filter(w=>w.a[0]!==sel.el&&w.b[0]!==sel.el);delete rt.d[sel.el];reindex();}sel=null;commit();refreshPanels();}
const trashEl=()=>document.getElementById('trash');
function overTrash(e){const t=trashEl();if(!t||!e)return false;const r=t.getBoundingClientRect();return e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-6&&e.clientY<=r.bottom+6;}
function trashHover(e){const t=trashEl();if(!t)return;const on=!!(e&&overTrash(e));t.classList.toggle('hot',on);t.classList.toggle('show',!!e||on);}
function delIds(ids){const S=new Set(ids);M.els.forEach(e=>{if(e.props&&e.props.host!=null&&S.has(e.props.host))S.add(e.id);});const n=S.size;
  M.els=M.els.filter(e=>!S.has(e.id));M.wires=M.wires.filter(w=>!S.has(w.a[0])&&!S.has(w.b[0]));S.forEach(id=>delete rt.d[id]);
  M.els.forEach(e=>{if(e.props){if(e.props.rail!=null&&S.has(e.props.rail))delete e.props.rail;if(e.props.panel!=null&&S.has(e.props.panel)){delete e.props.panel;delete e.props.hole;}}});
  sel=null;multi=new Set();pending=null;reindex();commit();refreshPanels();return n;}
function trashDrop(d){{const c=d.kind==='move'?[d.id]:d.sid!=null?[d.sid]:d.orig.map(q=>q[0]);const m=delBlock(c);if(m){restore(hist[hi]);toast(m,true);return;}}let ids;if(d.kind==='move'){ids=[d.id];if(d.pair)ids.push(d.pair[0]);}
  else if(d.sid!=null){ids=[d.sid];d.orig.forEach(([id,x,y])=>{if(id!==d.sid&&byId[id]){byId[id].x=x;byId[id].y=y;}});(d.wo||[]).forEach(([w,P])=>{w.pts=P;});}
  else ids=d.orig.map(q=>q[0]);
  const names=ids.map(id=>byId[id]&&byId[id].props.tag).filter(Boolean);const n=delIds(ids);toast(n>1?`已刪除 ${names.slice(0,3).join('、')}${n>3?' 等 '+n+' 個':''}`:`已刪除 ${names[0]||''}`);}
function wireOrig(ids){const S=new Set(ids);M.els.forEach(e=>{if(e.props&&e.props.host!=null&&S.has(e.props.host))S.add(e.id);});
  const BX=[...S].map(id=>byId[id]).filter(Boolean).map(e=>{const z=sizeOf(e);return [e.x-2,e.y-2,e.x+z.w+2,e.y+z.h+2];}),inB=q=>BX.some(r=>q.x>r[0]&&q.x<r[2]&&q.y>r[1]&&q.y<r[3]);
  return M.wires.filter(w=>w.pts&&w.pts.length&&(S.has(w.a[0])||S.has(w.b[0]))).map(w=>{const ia=S.has(w.a[0]),ib=S.has(w.b[0]),P=w.pts.map(q=>({x:q.x,y:q.y}));
    if(ia&&ib)return [w,P];const fx=ia?termPos(byId[w.b[0]],w.b[1]):termPos(byId[w.a[0]],w.a[1]),mv=ia?termPos(byId[w.a[0]],w.a[1]):termPos(byId[w.b[0]],w.b[1]);if(!fx||!mv)return [w,P];
    /* 從會動的那頭算起，還在被搬的器具範圍內的折點跟著走；第一個在外面的折點只沿著那段線的方向伸縮 */
    const Q=ia?P:P.slice().reverse();let m=0;while(m<Q.length&&inB(Q[m]))m++;const prev=m?Q[m-1]:mv,nxt=m<Q.length?Q[m]:fx;
    return [w,P,{rev:!ia,m,h:Math.abs(nxt.y-prev.y)<Math.abs(nxt.x-prev.x),fx}];});}
function wireShift(wo,dx,dy){(wo||[]).forEach(([w,P,f])=>{if(!f){w.pts=P.map(q=>({x:q.x+dx,y:q.y+dy}));return;}
  const Q=(f.rev?P.slice().reverse():P).map((q,i)=>i<f.m?{x:q.x+dx,y:q.y+dy}:{x:q.x,y:q.y});
  if(f.m<Q.length){const q=Q[f.m];if(f.h)q.y+=dy;else q.x+=dx;const n=Q[f.m+1]||f.fx;if(Math.abs(n.x-q.x)>.5&&Math.abs(n.y-q.y)>.5)Q.splice(f.m+1,0,f.h?{x:q.x,y:n.y}:{x:n.x,y:q.y});}
  else if(Q.length){const q=Q[Q.length-1];if(f.h)q.y=f.fx.y;else q.x=f.fx.x;}
  w.pts=f.rev?Q.reverse():Q;});}
function selIds(){return multi.size?[...multi]:sel&&sel.el?[sel.el]:[];}
function dupEls(ids){if(!ids.length)return;const set=new Set(ids),map={};ids.forEach(id=>{const o=byId[id];if(!o)return;const props=JSON.parse(JSON.stringify(o.props));if(!/^src/.test(o.type))props.tag=nextTag(o.type);
    const n={id:nextId++,type:o.type,x:o.x+40,y:o.y+40,rot:o.rot||0,props};M.els.push(n);map[id]=n.id;reindex();});
  M.els.forEach(e=>{if(Object.values(map).includes(e.id)&&e.props.host!=null)e.props.host=map[e.props.host]!=null?map[e.props.host]:null;});syncMounts();
  M.wires.filter(w=>set.has(w.a[0])&&set.has(w.b[0])).forEach(w=>{const n=JSON.parse(JSON.stringify(w));n.id=nextId++;n.a=[map[w.a[0]],w.a[1]];n.b=[map[w.b[0]],w.b[1]];if(n.pts)n.pts=n.pts.map(q=>({x:q.x+40,y:q.y+40}));M.wires.push(n);});
  const nids=Object.values(map);if(nids.length===1){sel={el:nids[0]};multi=new Set();}else{multi=new Set(nids);sel=null;}commit();refreshPanels();toast(`已複製 ${nids.length} 個器具`);}
function nudge(dx,dy){const ids=[...new Set(selIds().flatMap(id=>{const q=pairOf(byId[id]);return q?[id,q.id]:[id];}))];if(!ids.length)return;const LK=lockSet();ids.forEach(id=>{const e=byId[id];if(canMount(e)&&hostOf(e))return;if(e.props.locked||LK.has(id))return;e.x+=dx;e.y+=dy;});syncMounts();commit();}
function wireNet(k0){const adj=new Map(),add=(a,b)=>{(adj.get(a)||adj.set(a,[]).get(a)).push(b);(adj.get(b)||adj.set(b,[]).get(b)).push(a);};
  M.wires.forEach(w=>add(KEY(w.a[0],w.a[1]),KEY(w.b[0],w.b[1])));M.els.forEach(el=>{if(/^tb[rd]?$/.test(el.type)||el.type==='pe')DEF[el.type].sw(el).forEach(([a,b])=>add(KEY(el.id,a),KEY(el.id,b)));});
  const seen=new Set([k0]),q=[k0];while(q.length){const k=q.pop();(adj.get(k)||[]).forEach(n=>{if(!seen.has(n)){seen.add(n);q.push(n);}});}return seen;}
/* 線號：按「依電位編線號」後進入自動模式（M.autoNo），之後每次改線都自動補號：
   接到既有電位的線用那個電位的號碼；新電位接著往下編；電位被拆成兩段時，其中一段換新號。 */
function numGroups(){const par=new Map(),f=k=>{let r=k;while(par.has(r)&&par.get(r)!==r)r=par.get(r);if(!par.has(r))par.set(r,r);return r;},u=(a,b)=>{const x=f(a),y=f(b);if(x!==y)par.set(x,y);};
  M.wires.forEach(w=>u(KEY(w.a[0],w.a[1]),KEY(w.b[0],w.b[1])));M.els.forEach(el=>{if(/^tb[rd]?$/.test(el.type)||el.type==='pe')DEF[el.type].sw(el).forEach(([a,b])=>u(KEY(el.id,a),KEY(el.id,b)));});
  const g=new Map();M.wires.forEach(w=>{const r=f(KEY(w.a[0],w.a[1]));if(!g.has(r))g.set(r,[]);g.get(r).push(w);});
  const pos=w=>{const a=termPos(byId[w.a[0]],w.a[1])||{x:1e5,y:1e5},b=termPos(byId[w.b[0]],w.b[1])||{x:1e5,y:1e5};return Math.min(a.y,b.y)*10000+Math.min(a.x,b.x);};
  return [...g.values()].sort((A,B)=>Math.min(...A.map(pos))-Math.min(...B.map(pos)));}
function numSync(){if(!M.autoNo||!M.wires.length)return;const G=numGroups(),used=new Set(),num=v=>{const n=parseInt(v,10);return isNaN(n)?null:n;};
  let mx=0;M.wires.forEach(w=>{if(w.noM)return;const n=num(w.no);if(n!=null)mx=Math.max(mx,n);});
  /* 自己打的（w.noM）照打的留著，不算進重複、也不會被改（Chang 2026-12-19：有時不是線號） */
  G.forEach(ws=>{ws=ws.filter(w=>!w.noM);if(!ws.length)return;const ns=ws.map(w=>w.no).filter(v=>v!=null&&v!==''&&!used.has(String(v)));let no=ns.length?ns.sort((a,b)=>(num(a)??1e9)-(num(b)??1e9))[0]:String(++mx);used.add(String(no));ws.forEach(w=>w.no=String(no));});}
function autoNumber(){const par=new Map(),f=k=>{let r=k;while(par.has(r)&&par.get(r)!==r)r=par.get(r);if(!par.has(r))par.set(r,r);return r;},u=(a,b)=>{const x=f(a),y=f(b);if(x!==y)par.set(x,y);};
  M.wires.forEach(w=>u(KEY(w.a[0],w.a[1]),KEY(w.b[0],w.b[1])));M.els.forEach(el=>{if(/^tb[rd]?$/.test(el.type)||el.type==='pe')DEF[el.type].sw(el).forEach(([a,b])=>u(KEY(el.id,a),KEY(el.id,b)));});
  const g=new Map();M.wires.forEach(w=>{const r=f(KEY(w.a[0],w.a[1]));if(!g.has(r))g.set(r,[]);g.get(r).push(w);});
  const pos=w=>{const a=termPos(byId[w.a[0]],w.a[1])||{x:1e5,y:1e5},b=termPos(byId[w.b[0]],w.b[1])||{x:1e5,y:1e5};return Math.min(a.y,b.y)*10000+Math.min(a.x,b.x);};
  [...g.values()].sort((A,B)=>Math.min(...A.map(pos))-Math.min(...B.map(pos))).forEach((ws,i)=>ws.forEach(w=>{if(!w.noM)w.no=String(i+1);}));M.autoNo=true;showNo=true;try{localStorage.setItem('pwsim-shownum','1');}catch(e){}commit();renderInsp();toast(`已編 ${g.size} 個線號（同一電位同一號）`);}
function pruneWires(el){const ids=new Set(termsOf(el).map(t=>t.id));M.wires=M.wires.filter(w=>!((w.a[0]===el.id&&!ids.has(w.a[1]))||(w.b[0]===el.id&&!ids.has(w.b[1]))));}

