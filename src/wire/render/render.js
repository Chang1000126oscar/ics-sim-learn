/* ---------- rendering ---------- */
const svg=document.getElementById('svg'),world=document.getElementById('world'),gDev=document.getElementById('gDev'),gWire=document.getElementById('gWire'),gHit=document.getElementById('gHit'),gScr=document.getElementById('gScr'),gTop=document.getElementById('gTop'),gWire2=document.getElementById('gWire2'),gScr2=document.getElementById('gScr2'),gOver=document.getElementById('gOver'),gDrag=document.getElementById('gDrag');
let view={x:20,y:20,z:.8},dirty=true,statDirty=true,mouseW={x:0,y:0};
function applyView(){world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.z})`);}
function wireCount(){const c={};M.wires.forEach(w=>{[w.a,w.b].forEach(e=>{const k=KEY(e[0],e[1]);c[k]=(c[k]||0)+1;});});return c;}
/* ===== 自動走線的轉彎位置：照器具邊緣，不是照離端子多遠 =====
   整線時線是沿著器具邊緣彎：出了器具外框 LANE_MG（28＝10 mm，推的預設）才轉；兩個器具中間的線在中間轉；
   同一邊、往同一方向轉的好幾條線，一條一條往外排（間距 LANE_GAP），最靠轉彎方向那條在最裡面，才不會交叉 */
const LANE_MG=28,LANE_GAP=14;
function edgeD(E,t){const R=bodyRects(E),dx=Math.round(t.dx||0),dy=Math.round(t.dy||0);if(!(dx||dy))return 0;let d=0;
  /* 本體分好幾塊（例如 MC 上面的線圈凸座）時，中間小縫（8 以內）當成連在一起，要算到最外面那塊 */
  for(let n=0;n<6;n++){const px=t.x+dx*(d+.5),py=t.y+dy*(d+.5),ext=r=>dx>0?r[2]-t.x:dx<0?t.x-r[0]:dy>0?r[3]-t.y:t.y-r[1];let nd=d;R.forEach(r=>{if(px>=r[0]-8&&px<=r[2]+8&&py>=r[1]-8&&py<=r[3]+8)nd=Math.max(nd,ext(r));});if(nd<=d)break;d=nd;}return d;}
/* 出線方向上最近的別的器具有多遠（找不到回傳 Infinity） */
function nextBody(E,t){const dx=Math.round(t.dx||0),dy=Math.round(t.dy||0);let m=Infinity;M.els.forEach(O=>{if(O===E||STRUCT.has(O.type)||O.type==='duct'||O.props.host===E.id||E.props.host===O.id)return;bodyRects(O).forEach(r=>{
  if(dy?(t.x<r[0]||t.x>r[2]):(t.y<r[1]||t.y>r[3]))return;const d=dx>0?r[0]-t.x:dx<0?t.x-r[2]:dy>0?r[1]-t.y:t.y-r[3];if(d>0&&d<m)m=d;});});return m;}
/* 轉彎要多遠：出器具外框 LANE_MG；前面的器具比這還近，就在兩個器具中間轉；至少要過壓接端子 */
function turnLen(w,e,E,t){const d=edgeD(E,t),n=nextBody(E,t);return Math.max(lugLen(w,e),Math.min(d+LANE_MG,(d+n)/2));}
function elBox(E){return bodyRects(E).reduce((b,r)=>[Math.min(b[0],r[0]),Math.min(b[1],r[1]),Math.max(b[2],r[2]),Math.max(b[3],r[3])],[1e9,1e9,-1e9,-1e9]);}
/* 兩端出線方向相反、又不能直接對過去（S 形）：中間那段走在兩個器具中間；兩個器具重疊或同一個器具就繞到外側 */
function sideMid(EA,EB,a,b,vert){const A=elBox(EA),B=elBox(EB),i0=vert?0:1,i1=vert?2:3,pa=vert?a.x:a.y,pb=vert?b.x:b.y;
  if(EA!==EB){if(A[i1]<B[i0])return (A[i1]+B[i0])/2;if(B[i1]<A[i0])return (B[i1]+A[i0])/2;}
  const hi=Math.max(A[i1],B[i1])+LANE_MG,lo=Math.min(A[i0],B[i0])-LANE_MG;return (hi-pa)+(hi-pb)<=(pa-lo)+(pb-lo)?hi:lo;}
let LANEC=null;
function laneMap(){const sig=M.wires.length+'|'+M.els.length+'|'+M.els.reduce((s,e)=>s+e.x*7+e.y*13+(e.rot||0)*3+e.id,0)+'|'+M.wires.reduce((s,w)=>s+(w.pts?w.pts.length:0)+w.a[0]+w.b[0]*3,0);
  if(LANEC&&LANEC.m===M&&LANEC.sig===sig)return LANEC.map;const map=new Map(),G=new Map(),add=(k,it)=>{(G.get(k)||G.set(k,[]).get(k)).push(it);};
  M.wires.forEach(w=>{if(w.pts&&w.pts.length>=2)return;const EA=byId[w.a[0]],EB=byId[w.b[0]];if(!EA||!EB)return;const ha=termHi(EA,w.a[1]),hb=termHi(EB,w.b[1]);
    const a=termPos(EA,w.a[1]),b=termPos(EB,w.b[1]);if(!a||!b)return;const adx=Math.round(a.dx||0),ady=Math.round(a.dy||0),bdx=Math.round(b.dx||0),bdy=Math.round(b.dy||0);if(!(adx||ady)||!(bdx||bdy))return;
    const da=edgeD(EA,a),db=edgeD(EB,b),sa=turnLen(w,'a',EA,a),sb=turnLen(w,'b',EB,b),I={a:{st:sa},b:{st:sb}};map.set(w.id,I);I.base={a:{st:sa},b:{st:sb}};const av=!!ady,bv=!!bdy;
    /* 兩個器具中間（上面往下、下面往上，或左右對出）：在兩個器具邊緣的正中間轉 */
    const chan=(vert)=>{const p=vert?'y':'x',q=vert?'x':'y',fa=vert?ady:adx;const T=fa>0?a:b,B=fa>0?b:a,sT=fa>0?sa:sb,sB=fa>0?sb:sa,dT=fa>0?da:db,dB=fa>0?db:da;
      if(Math.abs(a[q]-b[q])<1||B[p]-T[p]<sT+sB)return false;const lo=T[p]+sT,hi=B[p]-sB,mid=Math.min(hi,Math.max(lo,((T[p]+dT)+(B[p]-dB))/2)),sg=Math.sign(Math.round(B[q]-T[q]));I.base.a.mid=mid;
      add('c:'+Math.min(EA.id,EB.id)+','+Math.max(EA.id,EB.id)+':'+p+sg,{I,ch:1,pos:T[q]*sg,mid,lo,hi});return true;};
    if(!ha&&!hb){if(av&&bv&&ady!==bdy&&chan(true))return;if(!av&&!bv&&adx!==bdx&&chan(false))return;}
    if(av&&bv&&ady!==bdy)I.a.xm=I.base.a.xm=sideMid(EA,EB,a,b,true);if(!av&&!bv&&adx!==bdx)I.a.ym2=I.base.a.ym2=sideMid(EA,EB,a,b,false);
    /* 墊高端子那頭的轉彎由 routeAround 決定（要壓過下面那顆），只排另一頭 */
    [['a',a,b,EA,av,ha],['b',b,a,EB,bv,hb]].forEach(([e,t,o,E,v,hi])=>{if(hi)return;const sg=v?Math.sign(Math.round(o.x-t.x)):Math.sign(Math.round(o.y-t.y));if(!sg)return;
      add('e:'+E.id+':'+(v?'v'+Math.round(t.dy):'h'+Math.round(t.dx))+':'+sg,{I,e,pos:(v?t.x:t.y)*sg});});});
  /* 照接線先後排：先接的在裡面，後接的往外加一格；舊線不會因為新接的線移位 */
  G.forEach(L=>{L.forEach((it,r)=>{if(it.ch)it.I.a.mid=Math.min(it.hi,Math.max(it.lo,it.mid+(r%2?1:-1)*Math.ceil(r/2)*LANE_GAP));else it.I[it.e].st+=r*LANE_GAP;});});
  LANEC={m:M,sig,map};queueMicrotask(()=>{LANEC=null;});return map;}
function autoPts(a,b,off){const G=10,snap=v=>Math.round(v/G)*G,ln=off||0,av=a.dy!==0,bv=b.dy!==0,ED=a.st!=null&&b.st!=null,S=32,Sa=ED?a.st:S,Sb=ED?b.st:S,sp=v=>ED?v:snap(v);let P;
  const A0={x:a.x,y:a.y},B0={x:b.x,y:b.y};/* 兩個端子正對著（例如 MC 的 T 接 TH-RY 的 L，上下對齊）：直接拉直線，不加左右彎 */if(Math.abs(a.x-b.x)<(a.tol||1)||Math.abs(a.y-b.y)<(a.tol||1)){const L=Math.hypot(b.x-a.x,b.y-a.y)||1,ux=(b.x-a.x)/L,uy=(b.y-a.y)/L;if(a.dx*ux+a.dy*uy>.5&&-(b.dx*ux+b.dy*uy)>.5)return [A0,B0];}
  if(av&&bv){const ahead=(a.dy>0&&b.y-a.y>=Sa+Sb)||(a.dy<0&&a.y-b.y>=Sa+Sb);
    if(a.dy!==b.dy&&Math.abs(a.x-b.x)<1&&ahead)P=[A0,B0];
    else if(a.dy!==b.dy&&ahead){const ym=(ED&&a.mid!=null?a.mid:snap((a.y+b.y)/2))+ln;P=[A0,{x:a.x,y:ym},{x:b.x,y:ym},B0];}
    else if(a.dy===b.dy){const ym=a.dy<0?sp(Math.min(a.y-Sa,b.y-Sb))-Math.abs(ln):sp(Math.max(a.y+Sa,b.y+Sb))+Math.abs(ln);P=[A0,{x:a.x,y:ym},{x:b.x,y:ym},B0];}
    else{const ya=sp(a.y+a.dy*Sa)+a.dy*Math.abs(ln),yb=sp(b.y+b.dy*Sb)+b.dy*Math.abs(ln),xm=(ED&&a.xm!=null?a.xm:snap((a.x+b.x)/2)+(Math.abs(a.x-b.x)<40?60:0))+ln;P=[A0,{x:a.x,y:ya},{x:xm,y:ya},{x:xm,y:yb},{x:b.x,y:yb},B0];}}
  else if(!av&&!bv){const ahead=(a.dx>0&&b.x-a.x>=Sa+Sb)||(a.dx<0&&a.x-b.x>=Sa+Sb);
    if(a.dx!==b.dx&&Math.abs(a.y-b.y)<1&&ahead)P=[A0,B0];
    else if(a.dx!==b.dx&&ahead){const xm=(ED&&a.mid!=null?a.mid:snap((a.x+b.x)/2))+ln;P=[A0,{x:xm,y:a.y},{x:xm,y:b.y},B0];}
    else if(a.dx===b.dx){const xm=a.dx<0?sp(Math.min(a.x-Sa,b.x-Sb))-Math.abs(ln):sp(Math.max(a.x+Sa,b.x+Sb))+Math.abs(ln);P=[A0,{x:xm,y:a.y},{x:xm,y:b.y},B0];}
    else{const xa=sp(a.x+a.dx*Sa)+a.dx*Math.abs(ln),xb=sp(b.x+b.dx*Sb)+b.dx*Math.abs(ln),ym=(ED&&a.ym2!=null?a.ym2:snap((a.y+b.y)/2)+(Math.abs(a.y-b.y)<40?60:0))+ln;P=[A0,{x:xa,y:a.y},{x:xa,y:ym},{x:xb,y:ym},{x:xb,y:b.y},B0];}}
  else{const v=av?a:b,h=av?b:a,ok=Math.sign(h.y-v.y)===v.dy&&Math.sign(v.x-h.x)===h.dx;let Q;
    if(ok)Q=[{x:v.x,y:v.y},{x:v.x,y:h.y},{x:h.x,y:h.y}];
    else{const vy=sp(v.y+v.dy*(v===a?Sa:Sb)),hx=sp(h.x+h.dx*(h===a?Sa:Sb));Q=[{x:v.x,y:v.y},{x:v.x,y:vy},{x:hx,y:vy},{x:hx,y:h.y},{x:h.x,y:h.y}];}
    P=av?Q:Q.reverse();}
  /* 端子（含套管）還沒結束就轉彎的話，改成先拉直一段再轉 */
  {const na=a.need||0,nb=b.need||0,Q=simplify(P);if(Q.length>2&&(Math.hypot(Q[1].x-Q[0].x,Q[1].y-Q[0].y)<na-.5||Math.hypot(Q[Q.length-1].x-Q[Q.length-2].x,Q[Q.length-1].y-Q[Q.length-2].y)<nb-.5)){
    const up=v=>ED?v:Math.ceil(v/G)*G,sa=up(Math.max(na,Sa)),sb=up(Math.max(nb,Sb)),A1={x:a.x+a.dx*sa,y:a.y+a.dy*sa},B1={x:b.x+b.dx*sb,y:b.y+b.dy*sb};
    if(av&&bv){const xm=Math.abs(A1.x-B1.x)<1?A1.x+60:snap((A1.x+B1.x)/2);P=[A0,A1,{x:xm,y:A1.y},{x:xm,y:B1.y},B1,B0];}
    else if(!av&&!bv){const ym=Math.abs(A1.y-B1.y)<1?A1.y+60:snap((A1.y+B1.y)/2);P=[A0,A1,{x:A1.x,y:ym},{x:B1.x,y:ym},B1,B0];}
    else if(av)P=[A0,A1,{x:B1.x,y:A1.y},B1,B0];else P=[A0,A1,{x:A1.x,y:B1.y},B1,B0];}}
  return simplify(P);}
function ptsD(P){return 'M'+P.map(q=>q.x+' '+q.y).join('L');}
function route(a,b,off){return ptsD(autoPts(a,b,off));}
/* ===== 自動走線記住結果：同樣的條件不重算；新接的線不會改到舊線（走線只看比自己早接的線） ===== */
const AP=new WeakMap();let PROPS_C=null;
function propsSig(){if(PROPS_C&&PROPS_C.m===M)return PROPS_C.s;const s=JSON.stringify(M.els.map(e=>e.props));PROPS_C={m:M,s};queueMicrotask(()=>{PROPS_C=null;});return s;}
function wirePts(w){if(w.pts&&w.pts.length)return wirePtsRaw(w);/* 有手動點（含只有一個對折點）就不走快取 */const i=M.wires.indexOf(w);if(i<0)return wirePtsRaw(w);
  /* 重畫中：同一條線算過就直接拿；器具位置、前面的線的簽名整次重畫只串一次 */
  if(RCACHE&&RCACHE.w&&RCACHE.w.has(w)){const P=RCACHE.w.get(w);return P&&P.map(q=>({...q}));}
  let eS,wS;if(RCACHE){if(RCACHE.eS==null){RCACHE.eS=M.els.map(e=>e.id+':'+e.x+','+e.y+','+(e.rot||0)).join(';')+'|'+propsSig();const pre=[''];M.wires.forEach((x,j)=>pre.push(pre[j]+(j?',':'')+x.id+':'+x.a+':'+x.b+(x.pts?JSON.stringify(x.pts):'')));RCACHE.wS=pre;RCACHE.w=new Map();}eS=RCACHE.eS;wS=RCACHE.wS[i];}
  else{eS=M.els.map(e=>e.id+':'+e.x+','+e.y+','+(e.rot||0)).join(';')+'|'+propsSig();wS=M.wires.slice(0,i).map(x=>x.id+':'+x.a+':'+x.b+(x.pts?JSON.stringify(x.pts):'')).join(',');}
  const k=eS+'|'+JSON.stringify([w.a,w.b,w.sz,w.lug])+'|'+wS;
  const c=AP.get(w);if(c&&c.k===k){if(RCACHE&&RCACHE.w)RCACHE.w.set(w,c.P);return c.P&&c.P.map(q=>({...q}));}const P=wirePtsRaw(w);AP.set(w,{k,P:P&&P.map(q=>({...q}))});if(RCACHE&&RCACHE.w)RCACHE.w.set(w,AP.get(w).P);return P;}
/* 比自己早接的線走過的段（跟自己同一顆螺絲的那段不算），新線不要疊在上面 */
function earlierSegs(w){const out=[],i=M.wires.indexOf(w);if(i<=0)return out;M.wires.slice(0,i).forEach(x=>{const P=wirePts(x);if(!P||P.length<2)return;const sh=e=>(x[e][0]===w.a[0]&&x[e][1]===w.a[1])||(x[e][0]===w.b[0]&&x[e][1]===w.b[1]);
  for(let j=0;j<P.length-1;j++){if((j===0&&sh('a'))||(j===P.length-2&&sh('b')))continue;out.push([P[j],P[j+1]]);}});return out;}
function segOverlap(A,B,ES){let n=0;const h=Math.abs(A.y-B.y)<.5,v=Math.abs(A.x-B.x)<.5;if(h===v)return 0;ES.forEach(([C,D])=>{if(h&&Math.abs(C.y-D.y)<.5&&Math.abs(C.y-A.y)<5)n+=Math.max(0,Math.min(Math.max(A.x,B.x),Math.max(C.x,D.x))-Math.max(Math.min(A.x,B.x),Math.min(C.x,D.x)));
  else if(v&&Math.abs(C.x-D.x)<.5&&Math.abs(C.x-A.x)<5)n+=Math.max(0,Math.min(Math.max(A.y,B.y),Math.max(C.y,D.y))-Math.max(Math.min(A.y,B.y),Math.min(C.y,D.y)));});return n;}
/* 每顆螺絲（有沒有接線都算）壓接端子會佔的位置：走線先讓開，之後再接線才不會被舊線壓到 */
function termZones(w,h){const Z=[],own=(E,id)=>(w.a[0]===E.id&&w.a[1]===id)||(w.b[0]===E.id&&w.b[1]===id);M.els.forEach(E=>{if(STRUCT.has(E.type))return;const T=termsOf(E);T.forEach(t=>{if(t.pin||own(E,t.id))return;
  if(['a','b'].some(f=>w[f][0]===E.id&&(T.find(x=>x.id===w[f][1])||{}).over===t.id))return;if(termLowAux(E,t.id))return;if(['a','b'].some(f=>w[f][0]===E.id&&t.over===w[f][1]))return;
  const q=termPos(E,t.id);if(!q||!(q.dx||q.dy))return;let L=28;M.wires.forEach(x=>['a','b'].forEach(e=>{if(x[e][0]===E.id&&x[e][1]===t.id)L=Math.max(L,lugLen(x,e));}));
  const ex=q.x+(q.dx||0)*L,ey=q.y+(q.dy||0)*L;Z.push([Math.min(q.x,ex)-((q.dy||0)?h:0),Math.min(q.y,ey)-((q.dx||0)?h:0),Math.max(q.x,ex)+((q.dy||0)?h:0),Math.max(q.y,ey)+((q.dx||0)?h:0)]);});});
  /* 早接的同一行上下跳線（95→97）在下層端子底下對折的那段：後面的線不能穿過去，也不能跟它疊在同一直線（Chang 2026-12-19） */
  const wi=M.wires.indexOf(w);M.wires.forEach((x,k)=>{if(wi>=0&&k>=wi)return;if(x.a[0]!==x.b[0])return;const E=byId[x.a[0]];if(!E)return;const ha=termHi(E,x.a[1]),hb=termHi(E,x.b[1]);if(!(ha||hb)||(ha&&hb))return;
    const P=wirePts(x);if(!P||P.length<3)return;const n=P.length,lo=ha?'b':'a',Dp=ha?P[n-1]:P[0],I=P.slice(1,n-1),q=termPos(E,x[lo][1]);if(!q||Math.abs(P[0].x-P[n-1].x)>3)return;const yL=Dp.y+(q.dy||0)*(lugLen(x,lo)+2),xs=I.map(p=>p.x).concat([Dp.x]),ys=I.map(p=>p.y).concat([yL]);const g=Math.max(h,LANE_GAP);Z.push([Math.min(...xs)-g,Math.min(...ys),Math.max(...xs)+g,Math.max(...ys)+h]);});
  return Z;}
function zoneHit(P,Z){for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];if(Z.some(r=>Math.min(A.x,B.x)<r[2]&&Math.max(A.x,B.x)>r[0]&&Math.min(A.y,B.y)<r[3]&&Math.max(A.y,B.y)>r[1]))return true;}return false;}
function pathOverlap(P,ES){let n=0;if(!P)return 0;for(let i=0;i<P.length-1;i++)n+=segOverlap(P[i],P[i+1],ES);return n;}
function wirePtsRaw(w){const a=termPos(byId[w.a[0]],w.a[1]),b=termPos(byId[w.b[0]],w.b[1]);if(!a||!b)return null;
  {const fa=w.lug?ferOff(w,'a'):0,fb=w.lug?ferOff(w,'b'):0,va={x:-(a.dy||0)*fa,y:(a.dx||0)*fa},vb={x:-(b.dy||0)*fb,y:(b.dx||0)*fb};
   /* 兩端正對、要拉直線時：兩支管型端子偏到同一側，線才會是直的 */
   const straight=(Math.abs(a.x-b.x)<1&&a.dy&&b.dy&&a.dy===-b.dy&&Math.sign(b.y-a.y)===a.dy)||(Math.abs(a.y-b.y)<1&&a.dx&&b.dx&&a.dx===-b.dx&&Math.sign(b.x-a.x)===a.dx);
   if(straight&&fa&&fb){vb.x=va.x;vb.y=va.y;}if(straight&&(fa||fb)&&!(fa&&fb))a.tol=5;
   a.x+=va.x;a.y+=va.y;b.x+=vb.x;b.y+=vb.y;}
  /* 手動只剩一個點：通常等於自動走線，不用；但如果是對折（95 直下、再直上到 97）就照手動的 */
  const fold1=w.pts&&w.pts.length===1&&(()=>{const q=w.pts[0];return (q.x-a.x)*(b.x-q.x)+(q.y-a.y)*(b.y-q.y)<-.25;})();
  if(!w.pts||(w.pts.length<2&&!fold1)){a.need=lugLen(w,'a');b.need=lugLen(w,'b');const LN=laneMap().get(w.id);if(LN){Object.assign(a,LN.a);Object.assign(b,LN.b);}
    /* 自動走線：試幾條不同的走道，挑不會壓過器具本體的那條 */
    if(termHi(byId[w.a[0]],w.a[1])||termHi(byId[w.b[0]],w.b[1])){const R=routeAround(w,a,b);if(R)return R;}
    const P0=autoPts(Object.assign({},a),Object.assign({},b),0);const dirOK=(()=>{if(!P0||P0.length<2)return true;const sg=(A,B)=>({x:Math.sign(Math.round(B.x-A.x)),y:Math.sign(Math.round(B.y-A.y))}),f=sg(P0[0],P0[1]),l=sg(P0[P0.length-2],P0[P0.length-1]);return (!(a.dx||a.dy)||f.x===Math.sign(Math.round(a.dx||0))&&f.y===Math.sign(Math.round(a.dy||0)))&&(!(b.dx||b.dy)||l.x===-Math.sign(Math.round(b.dx||0))&&l.y===-Math.sign(Math.round(b.dy||0)));})();
    let ES=null;const ovl=P=>{if(!ES)ES=earlierSegs(w);return pathOverlap(P,ES)>8;};
    const dirP=P=>{if(!P||P.length<2)return false;const sg=(A,B)=>({x:Math.sign(Math.round(B.x-A.x)),y:Math.sign(Math.round(B.y-A.y))}),f=sg(P[0],P[1]),l=sg(P[P.length-2],P[P.length-1]);
      return f.x===Math.sign(Math.round(a.dx||0))&&f.y===Math.sign(Math.round(a.dy||0))&&l.x===-Math.sign(Math.round(b.dx||0))&&l.y===-Math.sign(Math.round(b.dy||0));};
    let TZ=null;const good=P=>{if(!TZ)TZ=termZones(w,4);return !bodyCross(w,P,1)&&!pathUgly(w,P,a,b)&&!zoneHit(P,TZ)&&!pathRailX(P);};
    /* 候選：照規則那條 → 不往外排（貼器具邊緣那格）→ 舊的走法；不壓器具最優先，其次不疊在舊線上 */
    const strip=t=>{const q={...t};delete q.st;delete q.mid;delete q.xm;delete q.ym2;return q;};
    const C=[dirOK?P0:null];if(LN){const P1=autoPts(Object.assign(strip(a),LN.base.a),Object.assign(strip(b),LN.base.b),0);C.push(dirP(P1)?P1:null);const P2=autoPts(strip(a),strip(b),0);C.push(dirP(P2)?P2:null);}
    for(const P of C)if(P&&good(P)&&!ovl(P))return P;
    const R=routeAround(w,a,b);if(R&&good(R)&&!ovl(R))return R;
    /* 都有問題：挑問題最小的（壓器具＞壓到螺絲位置＞難看＞疊在舊線上），一樣就挑短的 */
    const L=P=>{let n=0;for(let i=0;i<P.length-1;i++)n+=Math.abs(P[i+1].x-P[i].x)+Math.abs(P[i+1].y-P[i].y);return n;};
    const score=P=>{if(!TZ)TZ=termZones(w,4);if(!ES)ES=earlierSegs(w);return bodyCross(w,P,1)*1e6+(pathRailX(P)?5e5:0)+(zoneHit(P,TZ)?1e4:0)+(pathUgly(w,P,a,b)?2e3:0)+pathOverlap(P,ES)*5+L(P)+P.length*10;};
    const all=C.filter(Boolean);if(R)all.push(R);for(const o of [30,-30,60,-60,100,-100,160,-160]){const P=autoPts(Object.assign({},a),Object.assign({},b),o);if(dirP(P)&&P.length<=P0.length+2)all.push(P);}
    let best=P0,bs=Infinity;all.forEach(P=>{const v=score(P);if(v<bs){bs=v;best=P;}});
    /* 最好的還是壓到器具或跨軌道（不能送電）：再試一次「裝在別的器具上的，底下主體不算障礙」的繞法；原本就合格的線不會走到這裡，路線不變 */
    if(bodyCross(w,best,1)||pathRailX(best)){const R2=routeAround(w,a,b,0,1);if(R2){const v=score(R2);if(v<bs){bs=v;best=R2;}}}
    return best;}
  const P=[{x:a.x,y:a.y},...w.pts.map(q=>({x:q.x,y:q.y})),{x:b.x,y:b.y}];const n=P.length;const al=(p,q)=>Math.abs(p.x-q.x)<.5||Math.abs(p.y-q.y)<.5;if(!al(a,P[1])){if(a.dy!==0)P[1].x=a.x;else P[1].y=a.y;}if(!al(b,P[n-2])){if(b.dy!==0)P[n-2].x=b.x;else P[n-2].y=b.y;}return simplify(ortho(P,a.dy!==0));}
function simplify(P){let Q=[P[0]];for(let i=1;i<P.length;i++){const q=P[i],l=Q[Q.length-1];if(Math.abs(q.x-l.x)<.5&&Math.abs(q.y-l.y)<.5&&i<P.length-1)continue;Q.push(q);}
  let ch=true;while(ch){ch=false;for(let i=1;i<Q.length-1;i++){const a=Q[i-1],b=Q[i],c=Q[i+1];/* 往下再對折往上（95→97 跳線）不是直線：折回去的點要留著 */if((b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y)<-.25)continue;if((Math.abs(a.x-b.x)<.5&&Math.abs(b.x-c.x)<.5)||(Math.abs(a.y-b.y)<.5&&Math.abs(b.y-c.y)<.5)){Q.splice(i,1);ch=true;break;}}}
  return Q;}
function nearestSeg(P,p){let best=0,bd=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;let u=L2?((p.x-a.x)*dx+(p.y-a.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));const d=Math.hypot(a.x+u*dx-p.x,a.y+u*dy-p.y);if(d<bd){bd=d;best=i;}}return best;}
function magnet(v,horiz,exW){const Rr=8/view.z;let best=null,bd=Rr;const chk=c=>{const d=Math.abs(c-v);if(d<bd){bd=d;best=c;}};
  M.wires.forEach(w=>{if(w.id===exW)return;const P=wirePts(w);if(!P)return;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(horiz&&Math.abs(a.y-b.y)<.5&&Math.abs(a.x-b.x)>.5)chk(a.y);if(!horiz&&Math.abs(a.x-b.x)<.5&&Math.abs(a.y-b.y)>.5)chk(a.x);}});
  M.els.forEach(el=>{if(covered(el))return;termsOf(el).forEach(q=>{const t=termPos(el,q.id);if(t)chk(horiz?t.y:t.x);});});
  return best!=null?{v:best,hit:true}:{v:Math.round(v/5)*5,hit:false};}
function wpLast(pd){const wp=pd.wp||[];if(wp.length)return wp[wp.length-1];const t=termPos(byId[pd.el],pd.t);return t?{x:t.x,y:t.y}:null;}
function snapPt(p,pd){const L=wpLast(pd),Rr=8/view.z,g=[];let x,y;
  if(L&&Math.abs(p.x-L.x)<Rr){x=L.x;g.push({h:false,v:x});}else{const m=magnet(p.x,false,-1);x=m.v;if(m.hit)g.push({h:false,v:x});}
  if(L&&Math.abs(p.y-L.y)<Rr){y=L.y;g.push({h:true,v:y});}else{const m=magnet(p.y,true,-1);y=m.v;if(m.hit)g.push({h:true,v:y});}
  return {x,y,g};}
function ortho(list,vert){const Q=[list[0]];let lv=vert;for(let i=1;i<list.length;i++){const p=Q[Q.length-1],c=list[i];
  if(Math.abs(p.x-c.x)<.5||Math.abs(p.y-c.y)<.5){Q.push(c);if(Math.abs(p.x-c.x)>.5||Math.abs(p.y-c.y)>.5)lv=Math.abs(p.x-c.x)<.5;}
  else if(lv){Q.push({x:c.x,y:p.y},c);lv=true;}else{Q.push({x:p.x,y:c.y},c);lv=false;}}return Q;}
function buildPts(a,b,wp){const ta=termPos(byId[a.el],a.t),tb=termPos(byId[b.el],b.t);if(!ta||!tb)return null;
  if(!wp.length)return null;const f=wp[0],v0=Math.abs(f.x-ta.x)<.5?true:Math.abs(f.y-ta.y)<.5?false:ta.dy!==0;
  const Q=simplify(ortho([{x:ta.x,y:ta.y},...wp,{x:tb.x,y:tb.y}],v0));const r=Q.slice(1,-1);return r.length>=2?r:r.length===1?[r[0],{...r[0]}]:null;}
function guideSvg(g){return g.map(q=>q.h?`<path d="M-6000 ${q.v}H6000" stroke="var(--on)" stroke-width="${1/view.z}" stroke-dasharray="${5/view.z} ${4/view.z}" pointer-events="none"/>`:`<path d="M${q.v} -6000V6000" stroke="var(--on)" stroke-width="${1/view.z}" stroke-dasharray="${5/view.z} ${4/view.z}" pointer-events="none"/>`).join('');}
function startSegDrag(w,p){let P=wirePts(w);if(!P)return null;let k=nearestSeg(P,p);
  /* 整條是直的、中間有對折（95 直下、對折直上到 97）：沒有橫線段可以抓，就把對折那點當成一段橫線段，拖它就是改對折的深度（Chang 2026-12-19） */
  {const vx=P.every(q=>Math.abs(q.x-P[0].x)<.5),vy=P.every(q=>Math.abs(q.y-P[0].y)<.5);if(vx||vy){let f=-1,fd=1e9;for(let i=1;i<P.length-1;i++){const a0=P[i-1],b0=P[i],c0=P[i+1];if((b0.x-a0.x)*(c0.x-b0.x)+(b0.y-a0.y)*(c0.y-b0.y)<-.25){const d=Math.hypot(b0.x-p.x,b0.y-p.y);if(d<fd){fd=d;f=i;}}}
    if(f>0){const Q=P.map(q=>({...q}));Q.splice(f,0,{...Q[f]});const A=Q[f];return {kind:'seg',wid:w.id,P:Q,k:f,horiz:vx,ox:p.x,oy:p.y,a0:{x:A.x,y:A.y},b0:{x:A.x,y:A.y},moved:false};}}}const a=P[0],b=P[P.length-1];
  const ta=termPos(byId[w.a[0]],w.a[1]),tb=termPos(byId[w.b[0]],w.b[1]);
  /* 拖第一段／最後一段時，從端子（含套管）後面才開始折，前面那段保持拉直 */
  const stub=(T,N,need)=>{const L=Math.hypot(N.x-T.x,N.y-T.y)||1,d=Math.min(need,L);return {x:T.x+(N.x-T.x)/L*d,y:T.y+(N.y-T.y)/L*d};};
  /* 折點至少要在端子後面、也要出了自己器具的外框，不然折出來那段會壓在器具上 */
  const outLen=(e,t0)=>{const E=byId[w[e][0]];if(!E)return 0;if(termHi(E,w[e][1]))return hiLen(w,e);const t=termPos(E,w[e][1])||t0,dx=t.dx||0,dy=t.dy||0;const R=bodyRects(E).find(r=>t.x>=r[0]-4&&t.x<=r[2]+4&&t.y>=r[1]-4&&t.y<=r[3]+4);if(!R)return 0;const d=dx>0?R[2]-t.x:dx<0?t.x-R[0]:dy>0?R[3]-t.y:dy<0?t.y-R[1]:0;return Math.max(0,d+9);};
  if(k===0){const c=stub(a,P[1],Math.max(lugLen(w,'a'),outLen('a',a)));P.splice(1,0,{...c},{...c});k=2;}
  if(k===P.length-2){const c=stub(b,P[P.length-2],Math.max(lugLen(w,'b'),outLen('b',b)));P.splice(P.length-1,0,{...c},{...c});}
  const A=P[k],B=P[k+1];const horiz=Math.abs(A.y-B.y)<.5&&Math.abs(A.x-B.x)>=.5;
  return {kind:'seg',wid:w.id,P,k,horiz,ox:p.x,oy:p.y,a0:{x:A.x,y:A.y},b0:{x:B.x,y:B.y},moved:false};}
/* 成束：好幾條線的中間段走在同一直線上、範圍有重疊，畫的時候往兩邊錯開一條線寬，排成緊貼的一束（Chang 2026-12-19）。
   只影響畫面，走線、檢查用的還是原本的座標；接端子的第一段／最後一段不動。束裡的順序看線離開時往哪邊轉，減少交叉 */
let BUNC=null;
function bundleMap(){if(BUNC)return BUNC;const R=new Map();R.bs=new Map();BUNC=R;queueMicrotask(()=>{BUNC=null;});
  const G=new Map(),PP=new Map();
  M.wires.forEach(w=>{const P0=wirePts(w);if(!P0||P0.length<4)return;const P=simplify(P0);if(P.length<4)return;PP.set(w.id,P);
    for(let i=1;i<P.length-2;i++){const a=P[i],b=P[i+1],h=Math.abs(a.y-b.y)<.5,v=Math.abs(a.x-b.x)<.5;if(h===v)continue;
      const c=h?a.y:a.x,lo=Math.min(h?a.x:a.y,h?b.x:b.y),hi=Math.max(h?a.x:a.y,h?b.x:b.y);if(hi-lo<1)continue;
      /* 往哪邊離開：前一點、後一點在這條線的哪一側（上／左＝負）；lowEnd＝前一點在這段的小的那頭 */
      const pv=h?P[i-1].y-c:P[i-1].x-c,nv=h?P[i+2].y-c:P[i+2].x-c,lowEnd=(h?P[i-1].x:P[i-1].y)<(h?P[i+2].x:P[i+2].y);
      const k=h?'h':'v';if(!G.has(k))G.set(k,[]);
      G.get(k).push({w,i,h,c,lo,hi,side:Math.sign(pv)+Math.sign(nv),pv:lowEnd?pv:nv,sw:SZW[w.sz]||2,sL:Math.sign(lowEnd?pv:nv),sR:Math.sign(lowEnd?nv:pv),nL:lowEnd?i-1:i+1,nR:lowEnd?i+1:i-1});}});
  /* 分束：同一直線上、範圍接得起來的算一束 */
  const CLS=[],SC=new Map(),key=(id,i)=>id+':'+i;
  /* 整線時，靠得很近的平行線（16 單位內，例如 805 跟 819 兩排）也算同一束：現場會綁在一起；沒整線就只有同一直線才算 */
  const NEAR=M.tidy?16:.4;G.forEach(L=>{const n=L.length,par=L.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const A=L[a],B=L[b];if(Math.abs(A.c-B.c)<=NEAR&&Math.min(A.hi,B.hi)-Math.max(A.lo,B.lo)>1)par[f(a)]=f(b);}
    const grp=new Map();L.forEach((s,i)=>{const r=f(i);if(!grp.has(r))grp.set(r,[]);grp.get(r).push(s);});
    grp.forEach(cl=>{const ids=[...new Set(cl.map(s=>s.w.id))];if(ids.length<2)return;cl.sort((a,b)=>a.lo-b.lo);
      /* 束的中心線：各段原本位置照長度平均 */const wt=cl.reduce((t,s)=>t+(s.hi-s.lo),0)||1,ctr=cl.reduce((t,s)=>t+s.c*(s.hi-s.lo),0)/wt;
      const C={segs:cl,ids,ctr};CLS.push(C);cl.forEach(s=>SC.set(key(s.w.id,s.i),C));});});
  CLS.forEach(C=>{const cl=C.segs,sc=new Map();cl.forEach(s=>{const o=sc.get(s.w.id)||{side:0,pv:0,ix:M.wires.indexOf(s.w)};o.side+=s.side;o.pv+=Math.sign(s.pv);sc.set(s.w.id,o);});
    C.sc=sc;C.ids.sort((a,b)=>{const A=sc.get(a),B=sc.get(b);return A.side-B.side||A.pv-B.pv||A.ix-B.ix;});
    const iv=id=>cl.filter(s=>s.w.id===id),ov=(A,B)=>A.some(a=>B.some(b=>Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>1)),slot=new Map();
    C.ids.forEach(id=>{let k=0;slot.forEach((v,j)=>{if(ov(iv(id),iv(j)))k=Math.max(k,v+1);});slot.set(id,k);});C.slot=slot;C.top=Math.max(...slot.values());});
  /* 整線：照線在束的兩頭往哪邊轉出去排，排好幾輪：
     1. 共用那段的一頭，先離開的那條放在它轉去的那一邊（往上轉的在上面）
     2. 同一個地方一起轉彎、轉進同一束的線（像一起在 1895 往上轉）：轉角要像 L 一樣一層包一層，順序照轉過去那一束的順序
     3. 都判斷不出來的，照整束的位置分數（越早轉出去越靠外） */
  const tidy=!!M.tidy,POS=new Map();
  if(tidy){CLS.forEach(C=>{const cl=C.segs,CL=Math.min(...cl.map(s=>s.lo)),CR=Math.max(...cl.map(s=>s.hi)),BIG=CR-CL+1,t=new Map();
      cl.forEach(s=>{const v=s.sL*(BIG+(s.lo-CL))+s.sR*(BIG+(CR-s.hi));t.set(s.w.id,(t.get(s.w.id)||0)+v);});C.t=t;C.by=new Map(C.ids.map(id=>[id,cl.filter(s=>s.w.id===id)]));
      C.ids.sort((a,b)=>t.get(a)-t.get(b)||C.sc.get(a).ix-C.sc.get(b).ix);});
    const setPos=()=>CLS.forEach(C=>{const n1=C.ids.length-1;C.ids.forEach((id,r)=>C.by.get(id).forEach(s=>POS.set(key(id,s.i),n1?r/n1:0)));});setPos();
    const corner=(A,B,sa,sb)=>{const pa=POS.get(key(A,sa)),pb=POS.get(key(B,sb));if(pa==null||pb==null||SC.get(key(A,sa))!==SC.get(key(B,sb)))return 0;return Math.sign(pb-pa);};
    for(let pass=0;pass<4;pass++){CLS.forEach(C=>{const D=new Map();
        for(let x=0;x<C.ids.length;x++)for(let y=x+1;y<C.ids.length;y++){const A=C.ids[x],B=C.ids[y];let d=0;
          C.by.get(A).forEach(s=>C.by.get(B).forEach(u=>{if(Math.min(s.hi,u.hi)-Math.max(s.lo,u.lo)<=1)return;
            if(s.lo>u.lo+.5)d-=s.sL;else if(u.lo>s.lo+.5)d+=u.sL;else if(s.sL!==u.sL)d+=(u.sL-s.sL)/2;else if(s.sL)d+=s.sL*corner(A,B,s.nL,u.nL);
            if(s.hi<u.hi-.5)d-=s.sR;else if(u.hi<s.hi-.5)d+=u.sR;else if(s.sR!==u.sR)d+=(u.sR-s.sR)/2;else if(s.sR)d-=s.sR*corner(A,B,s.nR,u.nR);}));
          if(d){D.set(A+'|'+B,d);D.set(B+'|'+A,-d);}}
        /* 判斷之間會互相矛盾（很多線擠在同一個轉角）：從分數排好的順序開始，一條一條拿出來、插回「違反最少」的位置，做幾輪 */
        const T=C.t;let out=C.ids.slice().sort((a,b)=>T.get(a)-T.get(b)||C.sc.get(a).ix-C.sc.get(b).ix);
        for(let it=0;it<3;it++){let moved=false;for(const id of out.slice()){const rest=out.filter(x=>x!==id),n=rest.length,cur=out.indexOf(id);
            /* cost[k]＝放在第 k 個位置時違反的量：前面的線如果「應該在它下面」、後面的線如果「應該在它上面」都算 */
            let c=0;for(const j of rest){const w=D.get(id+'|'+j)||0;if(w<0)c+=-w;}let best=c,bk=0;
            for(let k=0;k<n;k++){const w=D.get(id+'|'+rest[k])||0;c+=w>0?w:0;c-=w<0?-w:0;if(c<best-1e-9||(Math.abs(c-best)<1e-9&&Math.abs(k+1-cur)<Math.abs(bk-cur))){best=c;bk=k+1;}}
            if(bk!==cur){rest.splice(bk,0,id);out=rest;moved=true;}}if(!moved)break;}
        C.ids=out;});
      setPos();}}
  /* 像真的線束：最多 4 列、列距 0.65 條線外徑（Chang 2026-12-19：0.6「有點分」、0.33「太窄」、0.47／0.55「再寬」→ 0.65）。
     每條線整段固定一個位置（不沿路折，Chang「不要折」）。先照順序一條一個位置，再往中間「擠」：
     一段線往中間那格如果在它整段範圍內都沒有別的線，就移進去（只穿過空位，所以順序不變、不會多交叉）；
     擠完，前後接得上的線會共用位置，束裡就不會留空位（Chang「為什麼中間會沒有線」） */
  const OFF=new Map();
  CLS.forEach(C=>{const cl=C.segs,sw0=Math.max(...cl.map(s=>s.sw)),rk=new Map(C.ids.map((id,r)=>[id,r])),ov=(a,b)=>a!==b&&Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>1;
    const T=new Map(cl.map(s=>[s,rk.get(s.w.id)])),ctr=(C.ids.length-1)/2,nb=new Map(cl.map(s=>[s,cl.filter(u=>ov(s,u))]));
    for(let moved=true,g=0;moved&&g<200;g++){moved=false;
      cl.slice().sort((a,b)=>Math.abs(T.get(b)-ctr)-Math.abs(T.get(a)-ctr)).forEach(s=>{const t=T.get(s),d=Math.sign(ctr-t),to=t+d;if(!d||Math.abs(to-ctr)>=Math.abs(t-ctr))return;
        if(nb.get(s).some(u=>T.get(u)===to))return;T.set(s,to);moved=true;});}
    const tv=[...T.values()],mn=Math.min(...tv),mx=Math.max(...tv),n=mx-mn+1;if(n<2&&cl.every(s=>Math.abs(s.c-C.ctr)<.01))return;
    /* 超過 4 格就照比例併成 4 列（有的線疊在一起） */const K=Math.min(n,4),pitch=(sw0+2.4)*.65;
    cl.forEach(s=>{const tr=n>4?Math.round((T.get(s)-mn)*3/(n-1)):T.get(s)-mn,o=C.ctr+(tr-(K-1)/2)*pitch-s.c;if(n>1){const b=R.bs.get(s.w.id)||{segs:new Set(),pw:0,z:{}};b.segs.add(s.i);b.z[s.i]=-s.lo;b.pw=Math.max(b.pw,pitch);R.bs.set(s.w.id,b);}if(Math.abs(o)<.01)return;if(!OFF.has(s.w.id))OFF.set(s.w.id,{});OFF.get(s.w.id)[s.i]=o;});});
  OFF.forEach((O,id)=>{const P=PP.get(id),Q=P.map(q=>({x:q.x,y:q.y}));
    for(let j=1;j<P.length-1;j++){[j-1,j].forEach(i=>{const o=O[i];if(!o)return;const h=Math.abs(P[i].y-P[i+1].y)<.5;if(h)Q[j].y=P[j].y+o;else Q[j].x=P[j].x+o;});}
    R.set(id,Q);});
  return R;}
function dispPts(w){return bundleMap().get(w.id)||wirePts(w);}
function wpath(w){const P=dispPts(w);return P?ptsD(P):'';}
/* 有端子蓋板的器具：螺絲在蓋板裡面，線從外殼邊緣的縫鑽進去，所以殼裡那段線被蓋板蓋住、畫面上不畫（只看得到螺絲頭）（Chang 2026-12-19「蓋板還是沒有蓋在線上面」） */
function covTrim(w,P){const cut=(Q,id)=>{const E=byId[id];if(!E||!(termCov(E)||termBox(E))||Q.length<2)return Q;const z=sizeOf(E),x0=E.x,y0=E.y,x1=E.x+z.w,y1=E.y+z.h,In=q=>q.x>x0&&q.x<x1&&q.y>y0&&q.y<y1;
  if(!In(Q[0]))return Q;for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1];if(In(b))continue;let t=1;
    if(b.x!==a.x){const tx=((b.x>a.x?x1:x0)-a.x)/(b.x-a.x);if(tx>=0&&tx<t)t=tx;}if(b.y!==a.y){const ty=((b.y>a.y?y1:y0)-a.y)/(b.y-a.y);if(ty>=0&&ty<t)t=ty;}
    /* 線伸進插線口一點點（Chang：藏到邊緣，但可以延伸進去一點點）：線頭過殼邊緣 4 單位 */const L0=Math.hypot(b.x-a.x,b.y-a.y)||1;t=Math.max(0,t-4/L0);
    return [{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}].concat(Q.slice(i+1));}return Q;};
  /* 同一個器具自己兩個端子之間的跨接線也要藏（Chang 2026-12-19）；整條都在殼裡的才不動 */let Q=cut(P,w.a[0]);if(Q.length<2)return P;Q=cut(Q.slice().reverse(),w.b[0]).reverse();return Q;}
/* 線有沒有出線方向錯、彎在螺絲上、穿過器具：器具和線都沒變就用上次的結果（送電模式每一格都重畫，不用每次重算；Chang 2026-12-19） */
/* 那一層的內容跟上次一樣就不要重塞（瀏覽器重建幾千個元素很慢） */
/* 壓接端子層一次重畫只塞一次（以前塞兩次、內容不同，每次都要重建） */let LUGH=null;
function setH(n,v){if(n.__h===v)return;n.innerHTML=v;n.__h=v;}
const wSel=id=>!!(sel&&sel.wire===id||multiW.has(id));
let BADC={sig:null,m:new Map()};
function modelSig(){return JSON.stringify([M.els.map(e=>[e.id,e.x,e.y,e.rot||0,e.props]),M.wires]);}
function wireBadC(w){if(!RCACHE)return !!(exitBad(w).length||bendBad(w).length||bodyCross(w));if(RCACHE.ms==null){RCACHE.ms=modelSig();if(BADC.sig!==RCACHE.ms)BADC={sig:RCACHE.ms,m:new Map()};}
  let v=BADC.m.get(w.id);if(v===undefined){v=!!(exitBad(w).length||bendBad(w).length||bodyCross(w));BADC.m.set(w.id,v);}return v;}
function render(){if(RCACHE)return render0();RCACHE={t:new Map(),s:new Map()};try{return render0();}finally{RCACHE=null;}}
function render0(){
  const wc=wireCount(),N=rt.N,run=rt.mode==='run';
  let h='',hit='';
  syncMounts(drag&&drag.kind==='move'?drag.id:null);
  railSync(drag&&drag.kind==='move'&&drag.unlock?drag.id:null);
  panelSync(drag&&drag.kind==='move'?drag.id:null);
  let ordered=M.els.filter(e=>!canMount(e)).concat(M.els.filter(e=>canMount(e)));
  if(drag&&(drag.kind==='move'||drag.kind==='gmove')){const top=new Set(drag.kind==='move'?[drag.id]:drag.orig.map(o=>o[0]));M.els.forEach(e=>{if(canMount(e)&&e.props.host!=null&&top.has(e.props.host))top.add(e.id);});ordered=ordered.filter(e=>!top.has(e.id)).concat(ordered.filter(e=>top.has(e.id)&&!canMount(e)),ordered.filter(e=>top.has(e.id)&&canMount(e)));}
  ordered=ordered.filter(isBoard).concat(ordered.filter(e=>e.type==='duct'),ordered.filter(isRail),ordered.filter(e=>!STRUCT.has(e.type)));
  let DRG=null,hDrag='';if(drag&&drag.moved&&(drag.kind==='move'||drag.kind==='gmove')){DRG=new Set(drag.kind==='move'?[drag.id].concat(drag.pair?[drag.pair[0]]:[]):drag.orig.map(o=>o[0]));M.els.forEach(e=>{if(e.props&&e.props.host!=null&&DRG.has(e.props.host))DRG.add(e.id);});}
  let scrH='',hTop='';const scrMap={};for(const el of ordered){const pinDev=!!(el.props&&el.props.plug&&PLUG[el.type]);const h0=h,sh0=scrH.length;const {w,h:hh}=sizeOf(el);let terms='',scr='';
    const sk=!SKIN_EX.has(el.type);for(const t of termsOf(el)){const k=KEY(el.id,t.id);let ring='';
      if((wc[k]||0)>2)ring+=`<circle cx="${t.x}" cy="${t.y}" r="10" fill="none" stroke="var(--red)" stroke-width="1.6" stroke-dasharray="3 2"/>`;
      if(pending&&pending.el===el.id&&pending.t===t.id)ring+=`<circle cx="${t.x}" cy="${t.y}" r="9.5" fill="none" stroke="var(--steel)" stroke-width="2.2"/>`;
      const tp=termPos(el,t.id);const vis=!covered(el)&&!coveredT(el,t.id),ovis=!coveredT(el,t.id);const blade=el.type==='thr'&&/^L[123]$/.test(t.id);terms+=(t.pin||blade)?ring:(sk?(t.auxslot?`<rect class="pk pkw" x="${t.x-12}" y="${t.dir<0?t.y-17:t.y-13}" width="24" height="30" rx="3"/>`/* 士林上掛輔助接點：長螺絲槽 */:(q=>`<rect class="pk" x="${t.x-q}" y="${t.y-q}" width="${2*q}" height="${2*q}" rx="${3*(t.ss||1)}"/>`)(10*(t.ss||1))):'')/* 螺絲底下的黑框跟著螺絲大小（Chang：UK 型黑框太大） */+screw(t,SILVER.has(el.type))+(ovis?'':ring);if(ovis&&!t.pin){if((wc[k]||0)>0){const sv=screw(t,SILVER.has(el.type));scrMap[k]={el,sv,p:tp,low:!!t.low};scr+=sv;}scr+=ring;}else if(!t.pin&&el.type==='mc'&&/^T[123]$/.test(t.id)&&coveredT(el,t.id))scr+=screw(t,SILVER.has(el.type));if(!covered(el)&&!coveredT(el,t.id))hit+=`<circle class="term" data-el="${el.id}" data-t="${esc(t.id)}" cx="${tp.x}" cy="${tp.y}" r="11"><title>${esc(tname({el:el.id,t:t.id}))}</title></circle>`;}
    const selc=(sel&&sel.el===el.id)||multi.has(el.id)?`<rect class="selbox" x="-6" y="-6" width="${w+12}" height="${hh+12}" rx="8"/>`:'';
    const op=OPR(el,rt.mode).map(r=>`<rect class="opr" data-op="${el.id}"${r[4]?` data-sub="${r[4]}"`:''} x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4"/>`).join('');
    if(scr)scrH+=`<g transform="translate(${el.x} ${el.y})"><g transform="${rotT(el)}"><g${devStyle(el)}>${scr}</g></g></g>`;
    h+=`<g transform="translate(${el.x} ${el.y})"><g transform="${rotT(el)}"><g class="dev${sk?' skin':''}" data-el="${el.id}"${devStyle(el)}>${plate(el)}${DEF[el.type].draw(el,S(el.id))}</g>${op}${terms}</g>${selc}${hasCustom(el)?`<text class="nt ont olbl" x="${w}" y="-4" text-anchor="end">自訂腳位</text>`:''}${S(el.id).burnt?`<text class="nt redt olbl" x="0" y="-4" text-anchor="start">${/^mtr/.test(el.type)?'馬達燒毀':'線圈燒毀'}</text>`:S(el.id).weld?'<text class="nt redt olbl" x="0" y="-4" text-anchor="start">主接點熔著</text>':S(el.id).low&&rt.mode==="run"?'<text class="nt redt olbl" x="0" y="-4" text-anchor="start">電壓不對</text>':''}</g>`;if(DRG&&DRG.has(el.id)&&!STRUCT.has(el.type)){hDrag+=h.slice(h0.length)+scrH.slice(sh0);h=h0;scrH=scrH.slice(0,sh0);}else if(pinDev){hTop+=h.slice(h0.length);h=h0;}}
  setH(gDev,h);setH(gHit,hit);setH(gScr,scrH);let hLD='';{const gl=document.getElementById('gLug');if(gl)LUGH=(lugOrder().map(w=>{const x=lugSvg(w);if(DRG&&(DRG.has(w.a[0])||DRG.has(w.b[0]))){hLD+=x;return '';}return x;}).join(''));}setH(gTop,hTop);setH(gDrag,hDrag+hLD);
  M.wires.forEach(clampBend);
  const XR=railCross();if(rt.xrail!==XR.size){rt.xrail=XR.size;setTimeout(renderHud);}let wh='';const wHtml={};for(const w of M.wires){const d=(()=>{const P=dispPts(w);return P?ptsD(covTrim(w,P)):'';})();if(!d)continue;let col='var(--ink)',cls='',ol='';const p=run&&N?phaseAt(N,KEY(w.a[0],w.a[1])):null;
    if(wireView==='skin'){col=WC[w.c||'k'][1];ol=`<path class="wo" d="${d}"/>`;if(p==='X')cls=' short';}
    else if(run&&N){if(p==='X'){col='var(--short)';cls=' short';}else col=p?phCol(p):'var(--dead)';}
    if(run&&rt.wburn&&rt.wburn.has(w.id)){cls+=' wburn';col='#3b2b22';}else if(run&&rt.whot&&rt.whot.has(w.id))cls+=' whot';
    /* 拖動中（拉線段、移器具、拖線頭）先不報紅：還沒放下，不代表要放在那邊；放開才檢查（Chang 2026-12-19） */
    if(!(drag&&/^(seg|reend|move|gmove)$/.test(drag.kind))&&(XR.has(w.id)||wireBadC(w))){col='#e5483d';cls+=' xrail';if(ol)ol=ol.replace('class="wo"','class="wo" style="stroke:#ffb4ad"');}
    let hd='';
    const sw=(SZW[w.sz]||2)+(wSel(w.id)?1.4:0);
    const wi=wh.length;wh+=`<g class="wire${cls}${wSel(w.id)?' sel':''}" data-wire="${w.id}">${ol?ol.replace('class="wo"',`class="wo" style="stroke-width:${sw+2.4}"`):''}<path class="wv" d="${d}" stroke="${col}" style="stroke-width:${sw}"/><path class="wh" d="${d}"><title>${esc(tname({el:w.a[0],t:w.a[1]}))} ↔ ${esc(tname({el:w.b[0],t:w.b[1]}))}${w.no?'（線號 '+esc(w.no)+'）':''}</title></path>${hd}</g>`;wHtml[w.id]=wh.slice(wi);}
  let noH='';if(showNo&&M.wires.some(w=>w.no)){const TP=[];M.els.forEach(e=>{if(STRUCT&&STRUCT.has&&STRUCT.has(e.type))return;termsOf(e).forEach(t=>{const a=termPos(e,t.id);if(a)TP.push(a);});});const LB=[],seenT=new Set(),SEG=[],PLG=M.els.filter(e=>!(DRG&&DRG.has(e.id))&&e.props&&e.props.host!=null&&byId[e.props.host]&&/^sk/.test(byId[e.props.host].type)).map(e=>{const z=sizeOf(e);return [e.x,e.y,e.x+z.w,e.y+z.h];}),inPlg=c=>PLG.some(r=>c.x>r[0]-2&&c.x<r[2]+2&&c.y>r[1]-2&&c.y<r[3]+2);M.wires.forEach(w=>{const P=wirePts(w);if(P)for(let i=0;i<P.length-1;i++)SEG.push([w,P[i],P[i+1]]);});
    const at=(P,d)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b.x-a.x,b.y-a.y);if(d<=L)return {x:a.x+(b.x-a.x)/L*d,y:a.y+(b.y-a.y)/L*d,h:Math.abs(b.y-a.y)<Math.abs(b.x-a.x)};d-=L;}return null;};
    const len=P=>{let L=0;for(let i=0;i<P.length-1;i++)L+=Math.hypot(P[i+1].x-P[i].x,P[i+1].y-P[i].y);return L;};
    for(const w of M.wires){if(!w.no)continue;const P=dispPts(w);if(!P||P.length<2)continue;const tw=String(w.no).length*5.9+5,TL=len(P);
      [[P,KEY(w.a[0],w.a[1])],[P.slice().reverse(),KEY(w.b[0],w.b[1])]].forEach(([Q,tk])=>{if(seenT.has(tk+'#'+w.no))return;seenT.add(tk+'#'+w.no);let best=null;const ew=Q===P?w.a:w.b,tp=byId[ew[0]]&&termPos(byId[ew[0]],ew[1]),L1=(()=>{let L=0;for(let i=0;i<Q.length-1;i++){const l=Math.hypot(Q[i+1].x-Q[i].x,Q[i+1].y-Q[i].y);if(L>0||l>3){if(L>0){const a=Q[i-1],b=Q[i],c=Q[i+1];if(Math.abs((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x))>1)return L;}L+=l;}}return L;})(),ed=(()=>{for(let i=0;i<Q.length-1;i++){const dx=Q[i+1].x-Q[i].x,dy=Q[i+1].y-Q[i].y;if(Math.abs(dx)+Math.abs(dy)>3)return Math.abs(dx)>Math.abs(dy)?{x:Math.sign(dx),y:0}:{x:0,y:Math.sign(dy)};}return tp&&(tp.dx||tp.dy)?{x:tp.dx||0,y:tp.dy||0}:null;})();const o=Q[0],sameW=c=>SEG.some(([v,a,b])=>v!==w&&v.no!==w.no&&(v.c||'k')===(w.c||'k')&&(!ed||(ed.x?Math.abs(a.y-b.y)<.5:Math.abs(a.x-b.x)<.5))&&Math.min(a.x,b.x)-3<c.x+tw/2&&Math.max(a.x,b.x)+3>c.x-tw/2&&Math.min(a.y,b.y)-3<c.y+6.5&&Math.max(a.y,b.y)+3>c.y-6.5),
          scrOK=(c,m,own)=>!TP.some(t=>!(own&&Math.hypot(t.x-o.x,t.y-o.y)<1)&&Math.abs(t.x-c.x)<tw/2+m&&Math.abs(t.y-c.y)<6.5+m),lbOK=c=>!inPlg(c)&&!LB.some(l=>Math.abs(l.x-c.x)<(l.w+tw)/2+.2&&Math.abs(l.y-c.y)<13.5);
        let c0=null,s0=false,dSel=null,fixd=true;const he=h=>h?tw/2:6.5,he1=ed?he(!!ed.x):6.5,DS=[26,23,21,19,17,16.5],CAND=(ed?DS.filter(d=>ed.y?L1>=d+he1-1:L1>=d-7).map(d=>[d,true]):[]).concat(DS.map(d=>[d,false]));
        /* 往上下出線的線號不要壓在轉角上：放不進第一段就整個放到轉彎後那段（左右出線的短線維持放在同一排） */
        const onW=d=>{if(ed&&ed.y&&d+he1>L1+.5&&L1<TL-2){const q=at(Q,Math.min(TL,L1+2)),d2=L1+he(q?q.h:true)+2;if(d<d2)d=d2;}return d<TL-2?at(Q,d):null;};
        /* 端子朝側邊、線卻往上下走（像 MC 的 13/14、21/22）：線號放端子旁邊，跟同一排的對齊 */
        if(tp&&tp.dx&&!tp.dy&&ed&&ed.y){const c={x:o.x+tp.dx*(8+3+tw/2),y:o.y};if(scrOK(c,4,1)&&lbOK(c)){c0=c;s0=true;fixd=false;}}
        if(!s0)for(const [d,fx] of CAND){const c=fx?{x:o.x+ed.x*d,y:o.y+ed.y*d}:onW(d);if(!c)break;if(!c0)c0=c;if(scrOK(c,8.5,1)&&lbOK(c)){c0=c;s0=true;dSel=d;fixd=fx;break;}}
        if(s0)best=c0;
        if(!best){for(let d=17;d<=Math.min(90,TL-10);d+=2){const c=at(Q,d);if(!c)break;if(TP.some(t=>Math.hypot(t.x-o.x,t.y-o.y)>1&&Math.abs(t.x-c.x)<10&&Math.abs(t.y-c.y)<10))break;if(scrOK(c,8,1)&&lbOK(c)&&!sameW(c)){best=c;break;}}}
        if(!best&&c0&&!s0){const c1=ed?{x:o.x+ed.x,y:o.y+ed.y}:(at(Q,1)||o),vert=Math.abs(c1.x-o.x)<Math.abs(c1.y-o.y),off=vert?8+3+tw/2:8+3+6.5;
          const cs=vert?[{x:o.x+off,y:o.y},{x:o.x-off,y:o.y}]:[{x:o.x,y:o.y-off},{x:o.x,y:o.y+off}];for(const c of cs)if(scrOK(c,4,1)&&lbOK(c)&&!sameW(c)){best=c;break;}}
        if(!best)for(let d=26;d<=Math.min(90,Math.max(26,TL/2));d+=4){const c=at(Q,d);if(!c)break;if(scrOK(c,10)&&lbOK(c)&&!sameW(c)){best=c;break;}}
        if(!best)best=s0?c0:(at(Q,Math.min(26,TL/2))||c0);
        /* 有端子蓋板的器具（NFB、MPCB）：端子整個在蓋板裡、只看得到線，線號壓在外殼邊緣上（線一出殼就是線號管）（Chang 2026-12-19「應該要壓到邊緣」） */
        let dCov=null;{const EE=byId[ew[0]];if(EE&&termCov(EE)&&ed&&o){const z=sizeOf(EE),de=ed.y>0?EE.y+z.h-o.y:ed.y<0?o.y-EE.y:ed.x>0?EE.x+z.w-o.x:o.x-EE.x;if(de>0&&de<TL-2){const c=at(Q,de);if(c){best=c;dCov=de;}}}}
        if(!best)return;const L={x:best.x,y:best.y,w:tw,wire:w,o,ed,d:dCov!=null?dCov:best===c0&&s0&&ed&&fixd?dSel:null,el:ew[0]};LB.push(L);});}
    // 同一個器具、同一排（或同一欄）、往同方向出線的線號，對齊到大家都放得下的距離
    {const G=new Map();LB.forEach(L=>{if(L.d==null)return;const k=L.el+'|'+L.ed.x+','+L.ed.y+'|'+Math.round(L.ed.x?L.o.x:L.o.y);if(!G.has(k))G.set(k,[]);G.get(k).push(L);});
     G.forEach(g=>{if(g.length<2)return;const dm=Math.min(...g.map(L=>L.d));g.forEach(L=>{L.x=L.o.x+L.ed.x*dm;L.y=L.o.y+L.ed.y*dm;});});}
    const CV=M.els.filter(e=>e.type==='duct'&&e.props.cover).map(e=>{const z=sizeOf(e);return [e.x,e.y,e.x+z.w,e.y+z.h];});
    LB.forEach(L=>{if(CV.some(r=>L.x>r[0]&&L.x<r[2]&&L.y>r[1]&&L.y<r[3]))return;const w=L.wire,x=L.x,y=L.y,tw=L.w,wc=(WC[w.c||'k']||WC.k)[1],lt=/^(y|w)$/.test(w.c||'k');noH+=`<g pointer-events="none"><rect x="${x-tw/2}" y="${y-6.5}" width="${tw}" height="13" rx="2" fill="${wc}" stroke="${lt?'#6b6f73':'#d9dde0'}" stroke-width=".8"/><text x="${x}" y="${y+3.4}" text-anchor="middle" style="font:700 9.5px var(--font-mono,monospace);fill:${lt?'#1b1d1f':'#fff'}">${esc(w.no)}</text></g>`;});}
  /* 同一束的線：線芯再畫一次蓋在所有線的外框上面、粗到差不多碰到隔壁那條（只留一條很細的接縫），線跟線中間就不會露出一大條灰縫（Chang 2026-12-19「中間有空隙」） */
  {const B=bundleMap(),OV=[];let ov='';B.bs.forEach((b,id)=>{const w=M.wires.find(x=>x.id===id),Q=B.get(id);if(!w||!Q)return;
      let col=wireView==='skin'?WC[w.c||'k'][1]:null;if(!col)return;const g=wh.indexOf(`data-wire="${id}"`);if(g>=0){const m=wh.slice(g,g+600).match(/class="wv"[^>]*stroke="([^"]+)"/);if(m)col=m[1];}
      const sw=Math.max((SZW[w.sz]||2)+(wSel(id)?1.4:0),b.pw-.5);/* 留一條很細的接縫，看得出是好幾條線 */b.segs.forEach(i=>{const a=Q[i],c=Q[i+1];if(a&&c)OV.push([b.z[i]||0,`<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${c.x.toFixed(1)} ${c.y.toFixed(1)}" stroke="${col}" fill="none" stroke-linecap="butt" style="stroke-width:${sw.toFixed(2)};pointer-events:none"/>`]);});});
      /* 疊在同一軌的線：先進這一軌的（左邊／上面先開始的）蓋在上面，後進來的鑽到下面，這一軌看過去一條線完整走完才換下一條；以前照線的編號順序，一段蓋一段看起來被切開（Chang 2026-12-19「圖層切的很奇怪」） */
      OV.sort((p,q)=>p[0]-q[0]).forEach(x=>ov+=x[1]);wh+=ov;}
  setH(gWire,wh);
  {let w2='',s2='',dX='',dS='',w4D='';const PW=new Set();const sk=Object.keys(scrMap),lifted=new Map(),WP=[];if(sk.length)for(const w of M.wires){if(!wHtml[w.id])continue;const ka=KEY(w.a[0],w.a[1]),kb=KEY(w.b[0],w.b[1]);const P=dispPts(w);if(!P)continue;
    const E0=P[0],E1=P[P.length-1],atEnd=c=>Math.hypot(c.x-E0.x,c.y-E0.y)<3||Math.hypot(c.x-E1.x,c.y-E1.y)<3;let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const q of P){if(q.x<bx0)bx0=q.x;if(q.x>bx1)bx1=q.x;if(q.y<by0)by0=q.y;if(q.y>by1)by1=q.y;}const BB=[bx0,by0,bx1,by1];/* 線的外框：外框外面的螺絲不可能碰到這條線，不用逐段算 */WP.push([w,P,atEnd,BB]);let pass=termHi(byId[w.a[0]],w.a[1])||termHi(byId[w.b[0]],w.b[1]);for(const k of sk){const c=scrMap[k].p,own=k===ka||k===kb||atEnd(c);if(own){const ok=k===ka||atEnd(c)&&Math.hypot(c.x-E0.x,c.y-E0.y)<3?kb:ka;if(scrMap[k].low&&!termsOf(scrMap[k].el).some(t=>t.over)&&String(ok).split(':')[0]===String(k).split(':')[0]&&termLow(ok)===false){pass=true;break;}continue;}if(c.x<bx0-6||c.x>bx1+6||c.y<by0-6||c.y>by1+6)continue;for(let i=0;i<P.length-1&&!pass;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;let u=L2?((c.x-a.x)*dx+(c.y-a.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));if(Math.hypot(a.x+u*dx-c.x,a.y+u*dy-c.y)<6)pass=true;}if(pass)break;}
    if(pass&&DRG&&(DRG.has(w.a[0])||DRG.has(w.b[0]))){dX+=wHtml[w.id];PW.add(w.id);sk.filter(k=>atEnd(scrMap[k].p)||k===ka||k===kb).forEach(k=>{const q=scrMap[k];if(q)dS+=`<g transform="translate(${q.el.x} ${q.el.y})"><g transform="${rotT(q.el)}"><g${devStyle(q.el)}>${q.sv}</g></g></g>`;});}
    else if(pass){w2+=wHtml[w.id];PW.add(w.id);sk.filter(k=>(atEnd(scrMap[k].p)||k===ka||k===kb)&&!lifted.has(k)).forEach(k=>{const q=scrMap[k];if(q)lifted.set(k,q.p),s2+=`<g transform="translate(${q.el.x} ${q.el.y})"><g transform="${rotT(q.el)}"><g${devStyle(q.el)}>${q.sv}</g></g></g>`;});}}
  // 被抬上來的螺絲，不能蓋住從它上面經過的其他線：這些線再畫一次在螺絲上面
  let w3='',ci=0;if(lifted.size)for(const [lk,c] of lifted.entries()){let cw='';for(const [w,P,atEnd,BB] of WP){if(atEnd(c)||KEY(w.a[0],w.a[1])===lk||KEY(w.b[0],w.b[1])===lk)continue;if(c.x<BB[0]-11||c.x>BB[2]+11||c.y<BB[1]-11||c.y>BB[3]+11)continue;let hit=false;for(let i=0;i<P.length-1&&!hit;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;let u=L2?((c.x-a.x)*dx+(c.y-a.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));if(Math.hypot(a.x+u*dx-c.x,a.y+u*dy-c.y)<11)hit=true;}if(hit)cw+=wHtml[w.id];}
    if(cw){ci++;w3+=`<clipPath id="lsc${ci}"><rect x="${c.x-11}" y="${c.y-11}" width="22" height="22"/></clipPath><g clip-path="url(#lsc${ci})">${cw}</g>`;}}
  setH(gWire2,w2);let pl='';if(PW.size){const gl=document.getElementById('gLug');if(gl)LUGH=(lugOrder().map(w=>PW.has(w.id)||(DRG&&(DRG.has(w.a[0])||DRG.has(w.b[0])))?'':lugSvg(w)).join(''));lugOrder().forEach(w=>{if(PW.has(w.id)&&!(DRG&&(DRG.has(w.a[0])||DRG.has(w.b[0]))))pl+=lugSvg(w);});}{const gl=document.getElementById('gLug');if(gl&&LUGH!=null)setH(gl,LUGH);LUGH=null;}/* 墊高端子（95/96）的線往下壓過正下方那顆（97/98）：在那顆螺絲上面再畫一次這條線 */
  /* 疊在器具上面的附件（MC 上的輔助接點）：它的線往下經過主體（MC）的端子，是從那些螺絲前面過去，線要畫在螺絲上面（Chang 2026-12-19「圖層」） */
  const OVC=(E,id)=>{if(termHi(E,id)){const T=termsOf(E).find(t=>t.id===id),c=termPos(E,T.over);return c?[c]:[];}const H=E&&E.type==='aux'&&E.props&&E.props.host!=null&&byId[E.props.host];return H?termsOf(H).map(t=>termPos(H,t.id)).filter(Boolean):[];};
  let w4='';M.wires.forEach(w=>{if(!wHtml[w.id])return;['a','b'].forEach(e=>{const E=byId[w[e][0]];OVC(E,w[e][1]).forEach(c=>{const P=dispPts(w);if(!c||!P)return;
    const hit=[];for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];if((i===0&&Math.hypot(A.x-c.x,A.y-c.y)<9)||(i===P.length-2&&Math.hypot(B.x-c.x,B.y-c.y)<9))continue;const dx=B.x-A.x,dy=B.y-A.y,L2=dx*dx+dy*dy;let u=L2?((c.x-A.x)*dx+(c.y-A.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));/* 螺絲座是 ±8 見方，線有粗細：擦過邊也算壓過 */if(Math.hypot(A.x+u*dx-c.x,A.y+u*dy-c.y)<8+(SZW[w.sz]||2)/2+.5)hit.push(i);}
    if(hit.length){ci++;const ex=(c.dx||0)*42,ey=(c.dy||0)*42,rx=Math.min(c.x-13,c.x+ex-13),ry=Math.min(c.y-13,c.y+ey-13);
      /* 只重畫「從下層螺絲上面經過」的那幾段，這條線自己插進下層螺絲的那段不重畫（不用挖洞，挖洞會連經過的線一起挖掉） */
      const dH=hit.map(k=>`M${P[k].x} ${P[k].y}L${P[k+1].x} ${P[k+1].y}`).join(''),hs=wHtml[w.id].replace(/ d="[^"]*"/g,` d="${dH}"`).replace(/<title>[\s\S]*?<\/title>/g,'');
      const dr=DRG&&(DRG.has(w.a[0])||DRG.has(w.b[0]));(dr?(x=>w4D+=x):(x=>w4+=x))(`<clipPath id="lsc${ci}"><rect x="${rx}" y="${ry}" width="${26+Math.abs(ex)}" height="${26+Math.abs(ey)}"/></clipPath><g clip-path="url(#lsc${ci})" pointer-events="none">${hs}</g>`);}});});});
  setH(gScr2,s2+pl+w3+w4);/* 拖動中：被拖的器具畫在最上層，墊高端子的線也要跟著畫在它上面，不然會被本體蓋住 */if(DRG&&(dX||w4D))setH(gDrag,hDrag+dX+hLD+dS+w4D);}
  let ov=M.els.filter(e=>e.type==='duct'&&e.props.cover).map(ductCover).join('')+noH;
  M.els.forEach(a=>{if(a.type!=='mc'||a.props.mi==null)return;const b=byId[a.props.mi];if(!b||b.props.mi!==a.id||a.id>b.id)return;const za=sizeOf(a),zb=sizeOf(b),ya=a.y+za.h*0.55,yb=b.y+zb.h*0.55,l=a.x<b.x?a:b,r=l===a?b:a,zl=l===a?za:zb,y=(ya+yb)/2,x1=l.x+zl.w,x2=r.x,xm=(x1+x2)/2;
    const gp=x2-x1;if(gp>=MIGAP-6&&gp<=MIGAP+6&&Math.abs(l.y-r.y)<4){const hh=Math.min(za.h,zb.h),uy=l.y+hh*0.2,uh=hh*0.74,ux=x1-1,uw=gp+2,mx=ux+uw/2;let rib='';for(let k=0;k<6;k++)rib+=`M${ux+2} ${uy+14+k*6}H${ux+uw-2}`;
      ov+=`<g pointer-events="none"><rect x="${ux}" y="${uy}" width="${uw}" height="${uh}" rx="2" fill="#151719" stroke="#000" stroke-width="1"/><path d="${rib}" stroke="#2c3034" stroke-width="1.2"/><rect x="${mx-2}" y="${uy+uh*0.45}" width="4" height="${uh*0.22}" rx="1" fill="#3a3f44"/><circle cx="${mx}" cy="${uy+uh-8}" r="1.8" fill="#3a3f44"/></g>`;}
    else ov+=`<g pointer-events="none"><path d="M${x1} ${y}H${x2}" stroke="var(--steel)" stroke-width="2" stroke-dasharray="6 4"/><path d="M${xm-7} ${y-7}h14l-7 12z" fill="var(--board)" stroke="var(--steel)" stroke-width="1.6"/><text x="${xm}" y="${y-12}" text-anchor="middle" style="font:500 10px var(--font-body);fill:var(--steel)">機械互鎖</text></g>`;});
  OVBASE=ov;setH(gOver,ov+ovDyn());
}
/* 疊加層會跟著滑鼠變的部分（拉線預覽、游標停的端子、框選框…）：拉線時只重畫這層，不用整張重畫（Chang 2026-12-19：拉線會卡） */
let OVBASE='',ovDirty=false;
function ovDyn(){let ov='';
  if(pinOpen&&pinSelT&&sel&&sel.el===pinSelEl&&byId[pinSelEl]&&rt.mode==='edit'){const a=termPos(byId[pinSelEl],pinSelT);if(a)ov+=`<circle cx="${a.x}" cy="${a.y}" r="13" fill="none" stroke="var(--on)" stroke-width="3" pointer-events="none"/>`;}
  {const nk=pending?KEY(pending.el,pending.t):null;if(nk){const S2=wireNet(nk);rt.netN=S2.size;S2.forEach(k=>{const [id,t]=k.split(':');const el=byId[+id];if(!el)return;const a=termPos(el,t);if(a)ov+=`<circle cx="${a.x}" cy="${a.y}" r="12" fill="var(--steel)" fill-opacity=".15" stroke="var(--steel)" stroke-width="1.6" stroke-dasharray="3 2" pointer-events="none"/>`;});}else rt.netN=0;}
  if(hoverT&&byId[hoverT.el]){const a=termPos(byId[hoverT.el],hoverT.t);if(a)ov+=`<circle cx="${a.x}" cy="${a.y}" r="11" fill="none" stroke="var(--steel)" stroke-width="2" pointer-events="none"/>`;}
  if(rt.mode==='edit'&&sel&&sel.wire){const w=M.wires.find(x=>x.id===sel.wire);if(w)['a','b'].forEach(end=>{const q=termPos(byId[w[end][0]],w[end][1]);if(!q)return;
    if(drag&&drag.kind==='reend'&&drag.wid===w.id&&drag.end===end){const o=termPos(byId[w[end==='a'?'b':'a'][0]],w[end==='a'?'b':'a'][1]);ov+=`<path d="M${o.x} ${o.y}L${mouseW.x} ${mouseW.y}" stroke="var(--steel)" stroke-width="2" stroke-dasharray="6 4" fill="none" pointer-events="none"/><circle cx="${mouseW.x}" cy="${mouseW.y}" r="6" fill="var(--steel)" pointer-events="none"/>`;}
    else{}});}
  if(drag&&drag.kind==='box'){const x=Math.min(drag.x0,drag.x1),y=Math.min(drag.y0,drag.y1);ov+=`<rect x="${x}" y="${y}" width="${Math.abs(drag.x1-drag.x0)}" height="${Math.abs(drag.y1-drag.y0)}" fill="var(--steel)" fill-opacity=".08" stroke="var(--steel)" stroke-dasharray="5 3" pointer-events="none"/>`;}
  if(pending&&rt.mode==='edit'){const a=termPos(byId[pending.el],pending.t);if(a&&!(lastPT==='touch'&&!(drag&&drag.kind==='wire'&&drag.moved))&&Math.hypot(mouseW.x-a.x,mouseW.y-a.y)>24/view.z){const b={x:mouseW.x,y:mouseW.y,dx:0,dy:mouseW.y<a.y?1:-1};ov+=`<path d="${route(a,b,0)}" stroke="var(--steel)" stroke-width="2" stroke-dasharray="6 4" fill="none" pointer-events="none"/>`;}}
  if(drag&&drag.kind==='seg'&&drag.guide)ov+=guideSvg([drag.guide]);
  if(rt.meter)rt.probes.forEach((p,i)=>{if(!p||!byId[p[0]])return;const a=termPos(byId[p[0]],p[1]);if(!a)return;const c=i?'var(--ink)':'var(--red)';
    ov+=`<g pointer-events="none" transform="translate(${a.x} ${a.y})"><circle r="10" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M7 -7L24 -24" stroke="${c}" stroke-width="3" stroke-linecap="round"/><text x="27" y="-26" font-size="11" font-weight="700" fill="${c}" font-family="JetBrains Mono,monospace">${i?'COM':'+'}</text></g>`;});
  return ov;}
function renderOver(){if(RCACHE){setH(gOver,OVBASE+ovDyn());return;}RCACHE={t:new Map(),s:new Map()};try{setH(gOver,OVBASE+ovDyn());}finally{RCACHE=null;}}

