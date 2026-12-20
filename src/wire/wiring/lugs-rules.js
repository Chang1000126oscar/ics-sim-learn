/* ===== 壓接端子 =====
   日規：裸端子 R（O 型）／Y；歐規：絕緣套管 RV（O 型）／SV（Y 型），套管顏色紅 1.25、藍 2、黃 3.5～5.5
   端子的螺絲孔要跟器具的端子螺絲一樣大才鎖得上 */
const LUGM=['3','3.5','4','5','6'];
/* 同一個線徑的端子有好幾種孔徑，但線越粗，小孔的就沒有（常見規格） */
const LUGOK={O:{'1.25':['3','3.5','4','5','6'],'2':['3','3.5','4','5','6'],'3.5':['3.5','4','5','6'],'5.5':['4','5','6'],'8':['4','5','6'],'14':['5','6'],'22':['5','6']},
  Y:{'1.25':['3','3.5','4','5'],'2':['3','3.5','4','5'],'3.5':['4','5'],'5.5':['4','5','6'],'8':['5','6'],'14':['6'],'22':['6']}};
const jpN=sz=>{const n=lugN(sz);return n==='0.5'||n==='0.75'?'1.25':n;};
const lugHas=(sh,sz,m)=>((LUGOK[sh]||LUGOK.Y)[jpN(sz)]||[]).includes(m);
const MAIN_ALL=new Set(['src1','src3','src4','nfb1','nfb2','nfb3','nfb4','elb','elb2','ks','fuse3','mtr','mtr6','mtr1','mtr2','iso','dt','mpcb','cap','heater','pe']);
const MAIN_LT=new Set(['mc','ms','thr2','cam']);
function scrKind(el,t){if(!el)return 'c';if(MAIN_ALL.has(el.type))return 'm';if(MAIN_LT.has(el.type)&&/^([0-9]\/)?[LTUVW][0-9]?$/.test(t))return 'm';return 'c';}
function scrM(el,t){if(!el)return '3.5';if(el.type==='tb')return TBS[tbK(el)].m;if(el.type==='tbr')return '3';if(el.type==='tbd')return tbdT(el)[tbdK(el)].m;const k=scrKind(el,t),p=el.props||{};return k==='m'?(p.ms||(/^src/.test(el.type)?'5':'4')):(p.cs||'3.5');}
const lugN=sz=>{const v=parseFloat(sz)||1.25;return v<=.5?'0.5':v<=.75?'0.75':v<=1.25?'1.25':v<=2?'2':v<=3.5?'3.5':v<=5.5?'5.5':v<=8?'8':v<=14?'14':'22';};
const COVC={clear:['rgba(232,238,244,.45)','rgba(110,120,130,.8)','透明'],red:['#d8433a','rgba(0,0,0,.45)','紅'],blue:['#2f6fd6','rgba(0,0,0,.45)','藍'],yellow:['#e4b52a','rgba(0,0,0,.45)','黃'],black:['#2b2f33','rgba(255,255,255,.35)','黑'],white:['#eef0f2','rgba(0,0,0,.35)','白'],green:['#2e9d57','rgba(0,0,0,.45)','綠']};
/* 線越粗，端子的壓接管越長 */
const LUGF={'1.25':1,'2':1.05,'3.5':1.15,'5.5':1.25,'8':1.4,'14':1.6,'22':1.8};
/* 管型端子塑膠套顏色（照線徑） */
/* 歐規管型端子套管色：DIN 46228-4（依管子規格 0.5 白、0.75 灰、1.5 黑、2.5 藍、4 灰、6 黃、10 紅、16 藍、25 黃） */
const FERC={'0.5':'#f2f2ee','0.75':'#8d949b','1.25':'#2b2f33','2':'#2f6fd6','3.5':'#8d949b','5.5':'#e4b52a','8':'#d8433a','14':'#2f6fd6','22':'#e4b52a'};
const FERCN={'0.5':'白','0.75':'灰','1.25':'黑','2':'藍','3.5':'灰','5.5':'黃','8':'紅','14':'藍','22':'黃'};
const FERN={'0.5':'E0508','0.75':'E7508','1.25':'E1508','2':'E2508','3.5':'E4009','5.5':'E6012','8':'E10-12','14':'E16-12','22':'E25-16'};
const LUGC={'1.25':'#d8433a','2':'#2f6fd6','3.5':'#e4b52a','5.5':'#e4b52a'};
/* 每一端各自的端子：{std:'jp'|'eu', sh:'O'|'Y', m:'3.5'}；舊存檔 {std,sh,ma,mb} 也讀得懂 */
function lugE(w,e){const L=w.lug;if(!L)return null;if('a' in L||'b' in L)return L[e]||null;return {std:L.std,sh:L.sh,m:e==='a'?L.ma:L.mb};}
function lugSet(w,e,v){const a=lugE(w,'a'),b=lugE(w,'b'),n={a:e==='a'?v:a,b:e==='b'?v:b};if(!n.a&&!n.b)delete w.lug;else w.lug=n;}
function lugName2(w,L){if(!L)return '不壓端子';const N=lugN(w.sz);return L.std==='eu'?(FERN[N]||'E1508'):`${L.sh==='O'?'R':'Y'}${jpN(w.sz)}-${L.m}`;}
function lugName(w,e){const L=lugE(w,e);return L?lugName2(w,L)+(L.std==='eu'?'（歐規）':'（日規）'):'不壓端子';}
/* 端子狀態：ok／big＝孔比螺絲大（鎖得上但不合規格）／small＝孔比螺絲小（鎖不上）／nospec＝沒有這種端子 */
/* 有端子蓋板的器具：螺絲被蓋板擋住、拿不起來（不脫落螺絲），壓接端子只能從蓋板中間的縫插進去，所以只能用 Y 型；畫面上只看得到線（Chang 2026-12-19，照片：施耐德 GV2）。
   哪些器具有蓋板：MPCB 全部、NFB 全部是推的（Chang 拿士林 NF-50CN、三菱 NF63-CV 的畫面說「這種器具」），其他（漏電、端子台…）還沒確認 */
/* NFB（士林 NF-50CN、三菱 NF63-CV 這種模殼式）沒有端子蓋板：端子在黑色凹槽裡、螺絲拿得起來，O 型也能壓（Chang 2026-12-19 照片更正）；真的看不到端子的是軌道式小型斷路器（BHA 那種） */
function termCov(E){const k=E&&BRK(E.type);return k==='mpcb';}
/* 壓板式端子（歐規 MC／積熱）：螺絲跟壓板是一體的、轉鬆也拿不出來，線或端子從壓板下面插進去；Y 型、管型可以，O 型套不進去。
   施耐德型錄：LC1D 標準款是 screw clamp，要用 O 型（ring tongue）得另外訂型號第 6 碼是 6 的款（LC1D096…），現場也沒有改裝套件。其他 IEC 品牌（ABB、西門子、富士、歐姆龍）同樣當壓板式＝推的 */
/* 軌道式（DIN 模組：小型斷路器 BHA、iC60、DS202C…）：箱型端子在殼裡面，線從孔插進去夾緊；只能裸線或管型端子，O 型、Y 型都塞不進去（推的：一般 MCB 都是這樣，士林 BHA 型錄沒寫） */
function termBox(E){if(E&&E.type==='tbd'&&tbdUK(E))return true;/* 歐規 UK 型端子台也是箱型端子 */const k=E&&BRK(E.type);if(!k||k==='mpcb')return false;const R0=brModel(E);return !!(R0&&R0.g&&R0.g.din);}
function termClamp(E){if(!E)return false;if(E.type==='mc')return mcModel(E).st==='iec';if(E.type==='thr')return thSt(E)==='iec';return false;}
function lugSt(w,e){const L=lugE(w,e),q=w[e],E=byId[q[0]],sm=scrM(E,q[1]);if(!L)return {st:'bare',sm};if(termCov(E)&&(L.std==='eu'||L.sh==='O'))return {st:'cover',sm,L};if(termBox(E)&&L.std!=='eu')return {st:'box',sm,L};if(termClamp(E)&&L.std!=='eu'&&L.sh==='O')return {st:'clamp',sm,L};if(L.std==='eu')return {st:'ok',sm,L};if(!lugHas(L.sh,w.sz,L.m))return {st:'nospec',sm,L};const d=parseFloat(L.m)-parseFloat(sm);return {st:d<0?'small':d>0?'big':'ok',sm,L};}
/* 同一顆螺絲不能歐規管型、日規 Y/O 混著壓（夾緊力不均、一邊會鬆） */
function lugMix(w,e){const L=lugE(w,e);if(!L)return false;const q=w[e];return M.wires.some(x=>x!==w&&['a','b'].some(f=>x[f][0]===q[0]&&x[f][1]===q[1]&&lugE(x,f)&&lugE(x,f).std!==L.std));}
function lugBad(w){if(!w.lug)return [];return ['a','b'].filter(e=>{const s=lugSt(w,e).st;return s==='small'||s==='nospec'||s==='big'||s==='cover'||s==='clamp'||s==='box'||lugMix(w,e);});}
function lugWarn(w){return [];}
/* 出線方向：線不能往旁邊有別顆螺絲的方向拉（會壓到隔壁螺絲），也不能往器具內側拉。
   例如 8P 底座、端子台、MC 主接點都是左右有螺絲，只能往外側拉；TH-RY 的 95～98 有隔板，只能往兩側 */
function exitDirs(E,tid){const T=termsOf(E).find(t=>t.id===tid),tp=termPos(E,tid);if(!T||!tp||T.pin)return null;const nat={x:Math.round(tp.dx||0),y:Math.round(tp.dy||0)};if(T.only||!(nat.x||nat.y))return T.only?[nat]:null;
  const k=GSC[E.type]||1,O=termsOf(E).filter(t=>t.id!==tid&&!t.pin).map(t=>termPos(E,t.id)).filter(Boolean),
    nb=d=>O.some(q=>{const a=(q.x-tp.x)*d.x+(q.y-tp.y)*d.y,pp=Math.abs((q.x-tp.x)*d.y-(q.y-tp.y)*d.x);return a>2&&a<70*k&&pp<12*k;});
  /* 自己的出線方向一定可以；跟它垂直的那一軸，只要那一排／那一列有別顆螺絲（中間有隔板）就兩邊都不行 */
  const A=[nat],px={x:nat.y,y:nat.x},nx={x:-px.x,y:-px.y};if(!nb(px)&&!nb(nx))A.push(px,nx);return A;}
function exitBad(w){const P=wirePts(w);if(!P||P.length<2)return [];const o=[];[['a',P],['b',P.slice().reverse()]].forEach(([e,Q])=>{const q=w[e],E=byId[q[0]];if(!E)return;const A=exitDirs(E,q[1]);if(!A)return;
  let d=null;for(let i=0;i<Q.length-1;i++){const dx=Q[i+1].x-Q[i].x,dy=Q[i+1].y-Q[i].y;if(Math.abs(dx)+Math.abs(dy)>3){d=Math.abs(dx)>Math.abs(dy)?{x:Math.sign(dx),y:0}:{x:0,y:Math.sign(dy)};break;}}
  if(d&&!A.some(a=>a.x*d.x+a.y*d.y>.5))o.push(e);});return o;}
/* 壓接端子本身是直的：線要等端子（含套管）結束才能轉彎 */
function lugLen(w,e){const L=lugE(w,e),E=byId[w[e][0]];if(!L||!E)return 0;return (9.5+((L.std==='eu'?24.1:(L.cov?26.6:19))-9.5)*(LUGF[lugN(w.sz)]||1)+(L.std!=='eu'&&L.sh==='Y'?4:0)+5);}
function bendBad(w){const P=wirePts(w);if(!P||P.length<2)return [];const o=[];[['a',P],['b',P.slice().reverse()]].forEach(([e,Q])=>{const need=lugLen(w,e);if(!need)return;
  let run=0,d=null;for(let i=0;i<Q.length-1;i++){const dx=Q[i+1].x-Q[i].x,dy=Q[i+1].y-Q[i].y,l=Math.abs(dx)+Math.abs(dy);if(l<.5)continue;const u={x:Math.sign(Math.round(dx)),y:Math.sign(Math.round(dy))};if(d&&(u.x!==d.x||u.y!==d.y))break;d=u;run+=l;if(run>=need)break;}
  if(run<need-.5&&Q.length>2)o.push(e);});return o;}
/* 不給提早轉：手拉的線第一段比端子短，就把轉角推到端子後面；推不動（只剩一個轉角）就改回自動走線 */
function clampBend(w){if(!w.pts||!w.pts.length)return false;const a=termPos(byId[w.a[0]],w.a[1]),b=termPos(byId[w.b[0]],w.b[1]);if(!a||!b)return false;
  const P0=wirePts(w);if(!P0)return false;let P=P0.map(q=>({x:q.x,y:q.y})),ch=false;
  {const Q=[P[0]];for(let i=1;i<P.length;i++){const q=P[i],l=Q[Q.length-1];if(Math.abs(q.x-l.x)<.5&&Math.abs(q.y-l.y)<.5&&i<P.length-1)continue;if(Q.length>=2&&i<P.length){const m=Q[Q.length-2];/* 對折（往下再往上）不合併 */if((l.x-m.x)*(q.x-l.x)+(l.y-m.y)*(q.y-l.y)>=-.25&&((Math.abs(m.x-l.x)<.5&&Math.abs(l.x-q.x)<.5)||(Math.abs(m.y-l.y)<.5&&Math.abs(l.y-q.y)<.5))){Q[Q.length-1]=q;continue;}}Q.push(q);}if(Q.length!==P.length){P=Q;ch=true;}}
  const fix=(P,t,need)=>{if(!need||P.length<3)return 0;const d={x:Math.round(t.dx||0),y:Math.round(t.dy||0)};if(!d.x&&!d.y)return 0;const v={x:P[1].x-P[0].x,y:P[1].y-P[0].y},along=v.x*d.x+v.y*d.y,perp=Math.abs(v.x*d.y-v.y*d.x);
    if(perp>.5||along<-.5)return 0;if(along>=need-.5)return 0;if(P.length<=3)return -1;const sh=need-along;P[1].x+=d.x*sh;P[1].y+=d.y*sh;P[2].x+=d.x*sh;P[2].y+=d.y*sh;return 1;};
  const ra=fix(P,a,lugLen(w,'a'));if(ra<0){delete w.pts;return true;}if(ra)ch=true;
  const R=P.slice().reverse(),rb=fix(R,b,lugLen(w,'b'));if(rb<0){delete w.pts;return true;}if(rb){ch=true;P=R.reverse();}
  if(ch){const n=P.length;if(n>=4){const L1=Math.abs(P[1].x-P[0].x)+Math.abs(P[1].y-P[0].y),L2=Math.abs(P[n-1].x-P[n-2].x)+Math.abs(P[n-1].y-P[n-2].y);if(L1<lugLen(w,'a')-1||L2<lugLen(w,'b')-1){delete w.pts;return true;}}w.pts=P.slice(1,-1);}
  return ch;}
/* 線壓過別顆螺絲（自己兩端的螺絲不算） */
function scrCross(w){const P=wirePts(w);if(!P)return 0;let n=0;M.els.forEach(E=>{if(STRUCT.has(E.type))return;const k=GSC[E.type]||1;termsOf(E).forEach(t=>{if(t.pin)return;if((E.id===w.a[0]&&t.id===w.a[1])||(E.id===w.b[0]&&t.id===w.b[1]))return;if(['a','b'].some(e=>{if(w[e][0]!==E.id)return false;const T=termsOf(E).find(x=>x.id===w[e][1]);return T&&T.over===t.id;}))return;if(termLowAux(E,t.id))return;const q=termPos(E,t.id);if(!q)return;
  for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],dx=B.x-A.x,dy=B.y-A.y,L2=dx*dx+dy*dy;let u=L2?((q.x-A.x)*dx+(q.y-A.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));if(Math.hypot(A.x+u*dx-q.x,A.y+u*dy-q.y)<7*k){n++;break;}}});});return n;}
/* 拖線段時用：違規越多分數越高，拖到會變更糟的位置就停住不給推 */
function wireFault(w,pts){const keep=w.pts;if(arguments.length>1){if(pts)w.pts=pts;else delete w.pts;}const f=exitBad(w).length*10+bendBad(w).length*10+scrCross(w)*10+bodyCross(w)*10;if(arguments.length>1){if(keep)w.pts=keep;else delete w.pts;}return f;}
/* 線從器具本體上面經過（實際上線不能壓在器具上面走）：頭尾兩段在自己器具範圍內的部分不算 */
/* 器具本體不是方的（例如分離式 TH-RY 是 L 形，主接點下面是空的）：列出實際的本體範圍 */
const BODYR={mc:E=>{const M2=mcModel(E),k=scOf(E),G=mcTab(E);if(G)return [[0,G.cbH,G.W,G.H-G.cbH],[G.cb0,0,G.cb1-G.cb0,G.cbH]].map(r=>r.map(v=>v*k));if(M2.st!=='jp'){const z=mcSize(E);return [[0,0,z.w,z.h].map(v=>v*k)];}const o=mcOff(E),[kx,ky]=scXY(E);/* 三菱型：A1/A2 那塊凸起，兩側（L 排、輔助接點排）比較低 */return [[0,34,160+o,178],[45+o,0,72,34]].map(r=>r.map((v,i)=>v*(i%2?ky:kx)));},thr2:E=>{const k=scOf(E);return [[0,0,111,84],[112,0,66,72]].map(r=>r.map(v=>v*k));}};
/* 積熱電驛：上面那段是插進 MC 的銅插腳（在 MC 跟積熱電驛中間的空隙），線可以從上面經過；本體只算插腳下面的外殼（Chang 2026-12-19） */
BODYR.thr=E=>{const b=baseSize(E),top=Math.round(b.h*0.15);return [[0,top,b.w,b.h-top]];};
function bodyRects(E){const z=sizeOf(E);const f=BODYR[E.type];if(!f)return [[E.x+3,E.y+3,E.x+z.w-3,E.y+z.h-3]];const b=baseSize(E),r=E.rot||0;
  const T=(x,y)=>r===90?[b.h-y,x]:r===180?[b.w-x,b.h-y]:r===270?[y,b.w-x]:[x,y];
  return f(E).map(([x,y,w,h])=>{const p1=T(x,y),p2=T(x+w,y+h);return [E.x+Math.min(p1[0],p2[0])+3,E.y+Math.min(p1[1],p2[1])+3,E.x+Math.max(p1[0],p2[0])-3,E.y+Math.max(p1[1],p2[1])-3];});}
/* 繞器具外圍走線：端子先拉直出器具外框，再沿著各器具的外形（留一點間隙）用最少轉彎、最短路線繞到另一頭 */
const ROUTE_C=new Map();
/* 自動走線不能自己交叉、也不能壓過兩端自己的壓接端子 */
function pathUgly(w,P,a,b){if(!P||P.length<4)return false;const X=(A,B,C,D)=>{const h1=A.y===B.y,h2=C.y===D.y;if(h1===h2)return false;const [H1,H2,V1,V2]=h1?[A,B,C,D]:[C,D,A,B];const y=H1.y,x=V1.x;return x>Math.min(H1.x,H2.x)+.5&&x<Math.max(H1.x,H2.x)-.5&&y>Math.min(V1.y,V2.y)+.5&&y<Math.max(V1.y,V2.y)-.5;};
  const la=lugLen(w,'a'),lb=lugLen(w,'b'),LA=[a,{x:a.x+(a.dx||0)*la,y:a.y+(a.dy||0)*la}],LB=[b,{x:b.x+(b.dx||0)*lb,y:b.y+(b.dy||0)*lb}];
  for(let i=0;i<P.length-1;i++){if(i>0&&X(P[i],P[i+1],LA[0],LA[1]))return true;if(i<P.length-2&&X(P[i],P[i+1],LB[0],LB[1]))return true;for(let j=i+2;j<P.length-1;j++)if(X(P[i],P[i+1],P[j],P[j+1]))return true;}return false;}
/* 墊高的端子（分離式 TH-RY 的 95/96）：線在上層，壓接端子結束就能轉彎，不用拉到本體外面 */
/* 墊高端子轉出來的那一段，在本體上只能往旁邊沒有別顆螺絲的那側走（不能橫過別的端子那一欄） */
function hiSideOK(E,tid,A,B){const horiz=Math.abs(A.y-B.y)<1,lo=horiz?Math.min(A.x,B.x):Math.min(A.y,B.y),hi=horiz?Math.max(A.x,B.x):Math.max(A.y,B.y),c=horiz?A.y:A.x;
  return !bodyRects(E).some(r=>{if(horiz?(c<=r[1]||c>=r[3]):(c<=r[0]||c>=r[2]))return false;return termsOf(E).some(t=>{if(t.id===tid||t.pin)return false;const q=termPos(E,t.id);if(!q||q.x<r[0]-4||q.x>r[2]+4||q.y<r[1]-4||q.y>r[3]+4)return false;const v=horiz?q.x:q.y;return v>lo+3&&v<hi-3;});});}
/* 輔助接點 95~98（分離式 TH-RY）：螺絲＋壓接端子那一段是禁區，別的線不能橫過去
   （上排往下壓過正下方那顆時，沿著同一欄直直過去可以；要轉彎就得在那顆端子的範圍外） */
function auxZones(w){return [];/* 已取消 97/98 禁區（使用者要求線可以壓上去） */const Z=[],L=Math.max(lugLen(w,'a'),lugLen(w,'b'));M.els.forEach(E=>{const T=termsOf(E);if(!T.some(t=>t.over))return;T.forEach(t=>{if(!t.low)return;if((w.a[0]===E.id&&w.a[1]===t.id)||(w.b[0]===E.id&&w.b[1]===t.id))return;const q=termPos(E,t.id);if(!q||!(q.dx||q.dy))return;
  const via=['a','b'].some(e=>w[e][0]===E.id&&(T.find(x=>x.id===w[e][1])||{}).over===t.id);const dx=q.dx||0,dy=q.dy||0,x1=q.x-dx*15,y1=q.y-dy*15,x2=q.x+dx*(L+3),y2=q.y+dy*(L+3),h=10;
  Z.push({r:[Math.min(x1,x2)-(dy?h:0),Math.min(y1,y2)-(dx?h:0),Math.max(x1,x2)+(dy?h:0),Math.max(y1,y2)+(dx?h:0)],q,via,dx,dy});});});return Z;}
function auxHit(w,P){let n=0;const Z=auxZones(w);for(const z of Z){for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];if(z.via&&(z.dy?Math.abs(A.x-z.q.x)<4&&Math.abs(B.x-z.q.x)<4:Math.abs(A.y-z.q.y)<4&&Math.abs(B.y-z.q.y)<4))continue;
  if(Math.min(A.x,B.x)<z.r[2]&&Math.max(A.x,B.x)>z.r[0]&&Math.min(A.y,B.y)<z.r[3]&&Math.max(A.y,B.y)>z.r[1]){n++;break;}}}return n;}
/* 97/98 這種下排輔助接點：線可以直接壓過去 */
/* MC 的 21/22（墊高）壓過 13/14：要先直直拉過 13/14 的壓接端子才能轉 */
function hiLen(w,e){const E=byId[w[e][0]];if(!E||!['mc','sk11'].includes(E.type))return 0;const T=termsOf(E).find(x=>x.id===w[e][1]);if(!T||!T.over)return 0;const p=termPos(E,T.id),q=termPos(E,T.over);if(!p||!q)return 0;return Math.hypot(q.x-p.x,q.y-p.y)+lugLen(w,e)+14;}
function termLowAux(E,tid){const T=termsOf(E);if(!T.some(t=>t.over))return false;const t=T.find(x=>x.id===tid);return !!(t&&t.low);}
function termHi(E,tid){const T=E&&termsOf(E).find(x=>x.id===tid);return !!(T&&T.over);}
/* 墊高端子（21/22）正下方那顆（13/14）已經接的線：回傳路徑（從那顆端子往外），走線要繞在它外面才不會交叉 */
const LOWW=new Set();
/* 線的先後＝M.wires 的順序；走線只讓比自己早接的線，新接的線不會改到舊線的路線 */
function wireBefore(x,w){return M.wires.indexOf(x)<M.wires.indexOf(w);}
function lowWirePaths(w){const out=[];['a','b'].forEach(e=>{const E=byId[w[e][0]];if(!E)return;const T=termsOf(E).find(t=>t.id===w[e][1]);if(!T||!T.over)return;
  M.wires.forEach(x=>{if(x===w||LOWW.has(x.id)||!wireBefore(x,w))return;const f=x.a[0]===E.id&&x.a[1]===T.over?'a':x.b[0]===E.id&&x.b[1]===T.over?'b':null;if(!f)return;
    LOWW.add(x.id);let P;try{P=wirePts(x);}finally{LOWW.delete(x.id);}if(P&&P.length>2)out.push({e,P:f==='a'?P:P.slice().reverse()});});});return out;}
function routeAround(w,a,b,noHi,HO){
  /* 95→97、96→98：上排壓接端子一結束就往外側轉，沿著本體外面下來，從下面繞回進下排 */
  if(!noHi&&w.a[0]===w.b[0]){const E=byId[w.a[0]],ha=termHi(E,w.a[1]),hb=termHi(E,w.b[1]);if(E&&(ha||hb)&&!(ha&&hb)&&Math.round(a.dy||0)===Math.round(b.dy||0)&&a.dy&&!a.dx&&Math.abs(a.x-b.x)<12){
    const U=ha?a:b,D=ha?b:a,eu=ha?'a':'b',ed=ha?'b':'a',sg=Math.sign(U.dy),k=scOf(E),his=termsOf(E).filter(t=>t.over).map(t=>termPos(E,t.id)).filter(Boolean),xs=his.map(q=>q.x);
    const isLeft=U.x<=Math.min(...xs)+1,sx=isLeft?Math.min(...xs)-18*k-10:Math.max(...xs)+16*k+10,yU=U.y+sg*(lugLen(w,eu)+2),yD=D.y+sg*(lugLen(w,ed)+8);
    /* 同一行上下（95→97、96→98）：上層那顆直直往下，從下層螺絲正上方壓過去，到下層端子底下再 U 型繞回來插進去（Chang 2026-12-19） */
    if(Math.abs(U.x-D.x)<3){const P=[{x:U.x,y:U.y},{x:D.x,y:yD},{x:D.x,y:D.y}];return ha?P:P.reverse();}
    const P=[{x:U.x,y:U.y},{x:U.x,y:yU},{x:sx,y:yU},{x:sx,y:yD},{x:D.x,y:yD},{x:D.x,y:D.y}];return ha?P:P.reverse();}}if(!noHi&&(termHi(byId[w.a[0]],w.a[1])||termHi(byId[w.b[0]],w.b[1]))){const R1=routeAround(w,a,b,2,HO),R2=routeAround(w,a,b,1,HO);if(!R1||!R2)return R1||R2;if(w.a[0]===w.b[0]&&Math.round(a.dx||0)===Math.round(b.dx||0)&&Math.round(a.dy||0)===Math.round(b.dy||0)&&Math.abs((b.x-a.x)*(a.dy||0)-(b.y-a.y)*(a.dx||0))<14)return R1;const cost=P=>{let c=0;for(let i=0;i<P.length-1;i++)c+=Math.abs(P[i+1].x-P[i].x)+Math.abs(P[i+1].y-P[i].y);return c+40*(P.length-2);};return cost(R1)<=cost(R2)?R1:R2;}
  const HI=(E,t)=>noHi===2&&termHi(E,t);const MG=12,BEND=40;/* MG＝繞開器具的最小空隙；轉彎點用 LANE_MG */const Ea=byId[w.a[0]],Eb=byId[w.b[0]];if(!Ea||!Eb)return null;
  const stubL=(E,t,e)=>{const R=bodyRects(E).find(r=>t.x>=r[0]-4&&t.x<=r[2]+4&&t.y>=r[1]-4&&t.y<=r[3]+4);const dx=t.dx||0,dy=t.dy||0;let d=0;if(R)d=dx>0?R[2]-t.x:dx<0?t.x-R[0]:dy>0?R[3]-t.y:dy<0?t.y-R[1]:0;return Math.max(lugLen(w,e),Math.min(d+LANE_MG,(d+nextBody(E,t))/2));};
  let la=Math.max(HI(Ea,w.a[1])?lugLen(w,'a'):stubL(Ea,a,'a'),hiLen(w,'a'));const lb=Math.max(HI(Eb,w.b[1])?lugLen(w,'b'):stubL(Eb,b,'b'),hiLen(w,'b')),SB={x:b.x+(b.dx||0)*lb,y:b.y+(b.dy||0)*lb};let lbb=lb;{const adx=Math.round(a.dx||0),ady=Math.round(a.dy||0);if(!(HI(Ea,w.a[1])||HI(Eb,w.b[1]))&&adx===Math.round(b.dx||0)&&ady===Math.round(b.dy||0)&&(adx||ady)){const perp=Math.abs((b.x-a.x)*ady-(b.y-a.y)*adx);if(perp<14){const ab=(b.x-a.x)*adx+(b.y-a.y)*ady;
      if(ab>=0){la=stubL(Ea,a,'a');lbb=stubL(Eb,b,'b');if(ab+lbb+14>la)la=ab+lbb+14;}else{la=stubL(Ea,a,'a');lbb=stubL(Eb,b,'b');if(-ab+la+14>lbb)lbb=-ab+la+14;}}}}
  /* 往下壓過正下方 97/98 的線，要拉過那顆的端子範圍才能轉 */
  {const VZ=auxZones(w).filter(z=>z.via);const far=(t,l)=>{let m=l;VZ.forEach(z=>{const dx=Math.round(t.dx||0),dy=Math.round(t.dy||0);if(!(dx||dy))return;if(dy?Math.abs(z.q.x-t.x)>4:Math.abs(z.q.y-t.y)>4)return;const f=dy>0?z.r[3]-t.y:dy<0?t.y-z.r[1]:dx>0?z.r[2]-t.x:t.x-z.r[0];if(f>0&&l<f+4&&l>((dy?Math.abs(z.q.y-t.y):Math.abs(z.q.x-t.x))-15))m=Math.max(m,f+4);});return m;};
   la=far(a,la);if(lbb===lb){const n=far(b,lb);if(n!==lb)lbb=n;}}
  /* 正下方那顆的線先轉彎的話，這條要拉得比它更遠才轉，繞在它外面 */
  {const LN=laneMap().get(w.id);if(LN){if(!termHi(Ea,w.a[1]))la=Math.max(la,LN.a.st);if(!termHi(Eb,w.b[1]))lbb=Math.max(lbb,LN.b.st);}}
  const LWP=lowWirePaths(w);LWP.forEach(({e,P})=>{const t=e==='a'?a:b,dx=Math.round(t.dx||0),dy=Math.round(t.dy||0);if(!(dx||dy))return;const A=P[0],B=P[1];
    if(Math.sign(Math.round(B.x-A.x))!==dx||Math.sign(Math.round(B.y-A.y))!==dy)return;const need=(B.x-t.x)*dx+(B.y-t.y)*dy+14;if(e==='a')la=Math.max(la,need);else lbb=Math.max(lbb,need);});
  let SA={x:a.x+(a.dx||0)*la,y:a.y+(a.dy||0)*la};if(lbb!==lb){SB.x=b.x+(b.dx||0)*lbb;SB.y=b.y+(b.dy||0)*lbb;}
  let bx1=Math.min(SA.x,SB.x)-260,bx2=Math.max(SA.x,SB.x)+260,by1=Math.min(SA.y,SB.y)-260,by2=Math.max(SA.y,SB.y)+260;
  /* 兩頭在軌道的兩側（例如底座下排接到上面的保險絲）：一定要從軌道的端頭繞過去，搜尋範圍放大到軌道兩端外面 */M.els.forEach(r=>{if(!isRail(r))return;const z=sizeOf(r),x1=r.x,y1=r.y,x2=r.x+z.w,y2=r.y+z.h;if(railV(r)){if(Math.max(SA.x,SB.x)>x2&&Math.min(SA.x,SB.x)<x1&&y2>by1&&y1<by2){by1=Math.min(by1,y1-60);by2=Math.max(by2,y2+60);}}else if(Math.max(SA.y,SB.y)>y2&&Math.min(SA.y,SB.y)<y1&&x2>bx1&&x1<bx2){bx1=Math.min(bx1,x1-60);bx2=Math.max(bx2,x2+60);}});
  /* HO（後備用）：線頭器具裝在別的器具上（輔助接點裝在 MC 前面）時，底下那顆主體不算障礙，跟 bodyCross 不算主體一致 */const HX=new Set(HO?[Ea.props&&Ea.props.host,Eb.props&&Eb.props.host].filter(v=>v!=null):[]);
  const RS=[],RR=[];M.els.forEach(E=>{if(STRUCT.has(E.type)||E.type==='duct'||HX.has(E.id))return;bodyRects(E).forEach(r=>{if(r[2]<bx1||r[0]>bx2||r[3]<by1||r[1]>by2)return;RR.push(r);RS.push([r[0]-MG,r[1]-MG,r[2]+MG,r[3]+MG]);});});
  /* 別條線的壓接端子也是障礙：線不能從別人的端子上壓過去 */
  const LZ=[];M.wires.forEach(x=>{if(x===w||!wireBefore(x,w))return;['a','b'].forEach(e=>{const q=x[e];if((q[0]===w.a[0]&&q[1]===w.a[1])||(q[0]===w.b[0]&&q[1]===w.b[1]))return;const E=byId[q[0]];if(!E||termLowAux(E,q[1]))return;if(['a','b'].some(f=>w[f][0]===q[0]&&(termsOf(E).find(t=>t.id===q[1])||{}).over===w[f][1]))return;const t=termPos(E,q[1]);if(!t||!(t.dx||t.dy))return;if(t.x<bx1||t.x>bx2||t.y<by1||t.y>by2)return;const L=lugLen(x,e)+3,h=7,ex=t.x+(t.dx||0)*L,ey=t.y+(t.dy||0)*L;LZ.push([Math.min(t.x,ex)-((t.dy||0)?h:0),Math.min(t.y,ey)-((t.dx||0)?h:0),Math.max(t.x,ex)+((t.dy||0)?h:0),Math.max(t.y,ey)+((t.dx||0)?h:0)]);});});
  auxZones(w).forEach(z=>LZ.push(z.r));
  const TZA=termZones(w,7).filter(r=>!(r[2]<bx1||r[0]>bx2||r[3]<by1||r[1]>by2));
  /* 只管器具旁邊那一段（貼著器具邊緣繞的）；離開器具以後各走各的 */
  LWP.forEach(({e,P})=>{const X=elBox(byId[w[e][0]]),R=60,h=7,c0=X[0]-R,c1=X[1]-R,c2=X[2]+R,c3=X[3]+R;for(let i=1;i<P.length-2;i++){const A=P[i],B=P[i+1],r=[Math.max(c0,Math.min(A.x,B.x)-h),Math.max(c1,Math.min(A.y,B.y)-h),Math.min(c2,Math.max(A.x,B.x)+h),Math.min(c3,Math.max(A.y,B.y)+h)];if(r[0]<r[2]&&r[1]<r[3])LZ.push(r);}});
  const ES=earlierSegs(w);
  const key=[noHi||0,a.x,a.y,b.x,b.y,SA.x,SA.y,SB.x,SB.y].map(v=>Math.round(v)).join(',')+'|'+RS.concat(LZ).map(r=>r.map(Math.round).join(',')).join(';')+'|'+ES.map(([C,D])=>[C.x,C.y,D.x,D.y].map(Math.round).join(',')).join(';')+'|'+TZA.map(r=>r.map(Math.round).join(',')).join(';')+'|'+M.els.filter(isRail).map(r=>{const z=sizeOf(r);return [r.x,r.y,z.w,z.h].map(Math.round).join(',');}).join(';');const ck=w.id+':'+(noHi||0)+(HO?'h':''),c=ROUTE_C.get(ck);if(c&&c.k===key)return c.P&&c.P.map(q=>({...q}));
  const inside=(q)=>RR.some(r=>q.x>r[0]&&q.x<r[2]&&q.y>r[1]&&q.y<r[3]);
  /* 軌道：線不能從軌道一邊穿到另一邊（railCross 會擋送電）；橫的軌道不能有直線段經過、直的軌道不能有橫線段經過。起點／終點本來就在軌道上的那條不管（跟以前一樣） */let RLB=[];
  const segFree=(A,B)=>{const lx=Math.min(A.x,B.x),hx=Math.max(A.x,B.x),ly=Math.min(A.y,B.y),hy=Math.max(A.y,B.y);return !RR.some(r=>lx<r[2]&&hx>r[0]&&ly<r[3]&&hy>r[1])&&!LZ.some(r=>lx<r[2]&&hx>r[0]&&ly<r[3]&&hy>r[1])&&!RLB.some(b=>b.v?(ly===hy&&ly>b.y1&&ly<b.y2&&lx<b.x2&&hx>b.x1):(lx===hx&&lx>b.x1&&lx<b.x2&&ly<b.y2&&hy>b.y1));};
  const AXC=[],HS=[];M.els.forEach(E=>{if(STRUCT.has(E.type))return;termsOf(E).forEach(t=>{/* 被蓋住的螺絲（MC 的 T 端子插了 TH-RY）、插腳不是會擋線的螺絲 */if(t.pin||coveredT(E,t.id))return;if((w.a[0]===E.id&&w.a[1]===t.id)||(w.b[0]===E.id&&w.b[1]===t.id))return;if(['a','b'].some(f=>w[f][0]===E.id&&(termsOf(E).find(x=>x.id===w[f][1])||{}).over===t.id))return;const q=termPos(E,t.id);if(!q||q.x<bx1||q.x>bx2||q.y<by1||q.y>by2)return;(termLowAux(E,t.id)?AXC:HS).push(q);});});
  /* 不能在螺絲頭上轉彎（bodyCross 會判紅）：轉角離螺絲 11 以內就不轉；被蓋住的、墊高下層那顆不算，跟檢查一致 */const CTS=[];M.els.forEach(E=>{if(STRUCT.has(E.type))return;termsOf(E).forEach(t=>{if(termLowAux(E,t.id)||t.pin||coveredT(E,t.id))return;const q=termPos(E,t.id);if(q&&q.x>=bx1-12&&q.x<=bx2+12&&q.y>=by1-12&&q.y<=by2+12)CTS.push(q);});});const CBC=new Map(),cornerBad=(x,y)=>{const k=x+','+y;let v=CBC.get(k);if(v===undefined){v=CTS.some(q=>Math.abs(q.x-x)<11&&Math.abs(q.y-y)<11);CBC.set(k,v);}return v;};
  const hsF=(A,B)=>!HS.some(q=>q.x>Math.min(A.x,B.x)-8&&q.x<Math.max(A.x,B.x)+8&&q.y>Math.min(A.y,B.y)-8&&q.y<Math.max(A.y,B.y)+8);
  const soft=(A,B)=>{let c=0;AXC.forEach(q=>{const lx=Math.min(A.x,B.x),hx=Math.max(A.x,B.x),ly=Math.min(A.y,B.y),hy=Math.max(A.y,B.y);if(q.x>lx-12&&q.x<hx+12&&q.y>ly-12&&q.y<hy+12)c+=80;});const lx=Math.min(A.x,B.x),hx=Math.max(A.x,B.x),ly=Math.min(A.y,B.y),hy=Math.max(A.y,B.y);RS.forEach(r=>{if(lx===hx){if(lx>r[0]+.5&&lx<r[2]-.5)c+=Math.max(0,Math.min(hy,r[3])-Math.max(ly,r[1]));}else if(ly>r[1]+.5&&ly<r[3]-.5)c+=Math.max(0,Math.min(hx,r[2])-Math.max(lx,r[0]));});TZA.forEach(r=>{if(lx<r[2]&&hx>r[0]&&ly<r[3]&&hy>r[1])c+=70;});return c*3+segOverlap(A,B,ES)*4;};
  let preA=[],postB=[],dA={x:Math.round(a.dx||0),y:Math.round(a.dy||0)},dB={x:-Math.round(b.dx||0),y:-Math.round(b.dy||0)};
  const esc=(S,T,dd)=>{const R=RR.find(r=>S.x>r[0]&&S.x<r[2]&&S.y>r[1]&&S.y<r[3]);if(!R)return null;if(dd.x===0){const sx=Math.abs(T.x-S.x)<14?(S.x-R[0]<=R[2]-S.x?-1:1):Math.sign(T.x-S.x);return {p:{x:sx>0?R[2]+MG:R[0]-MG,y:S.y},d:{x:sx,y:0}};}const sy=Math.abs(T.y-S.y)<14?(S.y-R[1]<=R[3]-S.y?-1:1):Math.sign(T.y-S.y);return {p:{x:S.x,y:sy>0?R[3]+MG:R[1]-MG},d:{x:0,y:sy}};};
  const lzF=(A,B)=>!LZ.some(r=>Math.min(A.x,B.x)<r[2]&&Math.max(A.x,B.x)>r[0]&&Math.min(A.y,B.y)<r[3]&&Math.max(A.y,B.y)>r[1]);
  if(HI(Ea,w.a[1])&&inside(SA)){const e=esc(SA,SB,dA);if(e&&!lzF(SA,e.p))return null;if(e){preA=[{...SA}];SA=e.p;dA=e.d;}}
  if(HI(Eb,w.b[1])&&inside(SB)){const e=esc(SB,SA,{x:-dB.x,y:-dB.y});if(e&&!lzF(SB,e.p))return null;if(e){postB=[{...SB}];SB.x=e.p.x;SB.y=e.p.y;dB={x:9,y:9};}}
  RLB=M.els.filter(isRail).map(r=>{const z=sizeOf(r);return {v:railV(r),x1:r.x,y1:r.y,x2:r.x+z.w,y2:r.y+z.h};}).filter(b=>![SA,SB].some(q=>q.x>b.x1&&q.x<b.x2&&q.y>b.y1&&q.y<b.y2));
  let P=null;
  if(!inside(SA)&&!inside(SB)&&segFree(a,SA)||true){
    const sn=(v,A,B)=>Math.abs(v-A)<8?A:Math.abs(v-B)<8?B:v;const xs=[...new Set([SA.x,SB.x,SA.x-14,SA.x+14,SB.x-14,SB.x+14,...RS.flatMap(r=>[r[0],r[2]]),...LZ.flatMap(r=>[r[0]-6,r[2]+6]),...AXC.concat(HS).flatMap(q=>[q.x-16,q.x+16]),...ES.filter(([C,D])=>Math.abs(C.x-D.x)<.5).flatMap(([C])=>[C.x-LANE_GAP,C.x+LANE_GAP])].map(v=>Math.round(sn(v,SA.x,SB.x)*2)/2))].filter(v=>v>=bx1&&v<=bx2).sort((p,q)=>p-q),ys=[...new Set([SA.y,SB.y,SA.y-14,SA.y+14,SB.y-14,SB.y+14,...RS.flatMap(r=>[r[1],r[3]]),...LZ.flatMap(r=>[r[1]-6,r[3]+6]),...AXC.concat(HS).flatMap(q=>[q.y-16,q.y+16,q.y+36]),...ES.filter(([C,D])=>Math.abs(C.y-D.y)<.5).flatMap(([C])=>[C.y-LANE_GAP,C.y+LANE_GAP])].map(v=>Math.round(sn(v,SA.y,SB.y)*2)/2))].filter(v=>v>=by1&&v<=by2).sort((p,q)=>p-q);
    const ix=v=>xs.indexOf(Math.round(v*2)/2),iy=v=>ys.indexOf(Math.round(v*2)/2),si=[ix(SA.x),iy(SA.y)],ti=[ix(SB.x),iy(SB.y)];
    if(si[0]>=0&&si[1]>=0&&ti[0]>=0&&ti[1]>=0&&!inside(SA)&&!inside(SB)){
      const D=[[1,0],[-1,0],[0,1],[0,-1]],d0=D.findIndex(d=>d[0]===dA.x&&d[1]===dA.y),dEnd=D.findIndex(d=>d[0]===dB.x&&d[1]===dB.y);
      /* 待走清單用二元堆積（以前每一步都線性找最小再 splice，線一多要跑幾十秒）；同分時先放進去的先走，所以走出來的路線跟以前完全一樣 */
      const W=xs.length,best=new Map(),open=[];let oseq=0;const oLess=(p,q)=>p[0]<q[0]||(p[0]===q[0]&&p[6]<q[6]);
      const oPush=e=>{e[6]=oseq++;open.push(e);let k=open.length-1;while(k>0){const u=(k-1)>>1;if(!oLess(open[k],open[u]))break;const t=open[k];open[k]=open[u];open[u]=t;k=u;}};
      const oPop=()=>{const top=open[0],lst=open.pop();if(open.length){open[0]=lst;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<open.length&&oLess(open[l],open[m]))m=l;if(r<open.length&&oLess(open[r],open[m]))m=r;if(m===k)break;const t=open[k];open[k]=open[m];open[m]=t;k=m;}}return top;};
      oPush([0,0,si[0],si[1],d0,null]);
      /* 每一段格線的代價（能不能走、靠近螺絲／舊線加多少分）只跟那一段有關：同一段從不同方向走過來不用重算 */const EC=new Map(),eCost=(i,j,nd,A,B)=>{const k=(j*W+i)*4+nd;let v=EC.get(k);if(v===undefined){v=(!segFree(A,B)||!hsF(A,B))?-1:soft(A,B);EC.set(k,v);}return v;};const H=(i,j)=>Math.abs(xs[i]-SB.x)+Math.abs(ys[j]-SB.y);let found=null,it=0;
      /* 上限從 40000 提高：以前線性找最小，放寬會卡住；改成堆積後很快，大盤面（學校盤面）才找得到繞開器具的路 */while(open.length&&it++<1000000){const cur=oPop();const [f,g,i,j,d,par]=cur;
        const kk=(j*W+i)*4+d;if(best.has(kk)&&best.get(kk)<=g)continue;best.set(kk,g);
        if(found&&f>=found[1])break;if(i===ti[0]&&j===ti[1]&&!(dEnd>=0&&d>=0&&D[d][0]===-D[dEnd][0]&&D[d][1]===-D[dEnd][1])){const gg=g+(dEnd>=0&&d!==dEnd?BEND:0);if(!found||gg<found[1])found=[0,gg,i,j,d,par];continue;}
        for(let nd=0;nd<4;nd++){const ni=i+D[nd][0],nj=j+D[nd][1];if(ni<0||nj<0||ni>=W||nj>=ys.length)continue;if(d>=0&&D[nd][0]===-D[d][0]&&D[nd][1]===-D[d][1])continue;if(d>=0&&nd!==d&&cornerBad(xs[i],ys[j]))continue;
          const A={x:xs[i],y:ys[j]},B={x:xs[ni],y:ys[nj]};const ev=eCost(i,j,nd,A,B);if(ev<0)continue;let ng=g+Math.abs(A.x-B.x)+Math.abs(A.y-B.y)+ev+(d>=0&&nd!==d?BEND:0)+(D[nd][0]*dA.x+D[nd][1]*dA.y===0?.05*Math.abs((A.x-SA.x)*dA.x+(A.y-SA.y)*dA.y):0);
          oPush([ng+H(ni,nj),ng,ni,nj,nd,cur]);}}
      if(found){const pts=[];for(let n=found;n;n=n[5])pts.push({x:xs[n[2]],y:ys[n[3]]});pts.reverse();const Q=[{x:a.x,y:a.y},...preA,...pts,...postB,{x:b.x,y:b.y}];for(let i=1;i<Q.length;i++){if(Math.abs(Q[i].x-Q[i-1].x)<2.5){if(i===Q.length-1)Q[i-1].x=Q[i].x;else Q[i].x=Q[i-1].x;}if(Math.abs(Q[i].y-Q[i-1].y)<2.5){if(i===Q.length-1)Q[i-1].y=Q[i].y;else Q[i].y=Q[i-1].y;}}P=simplify(Q);}}}
  ROUTE_C.set(ck,{k:key,P});return P&&P.map(q=>({...q}));}
function bodyCross(w,P0,early){const P=P0||wirePts(w);if(!P||P.length<2)return 0;let n=0;const ea=w.a[0],eb=w.b[0],ha=byId[ea]&&byId[ea].props.host,hb=byId[eb]&&byId[eb].props.host;
  M.els.forEach(E=>{if(STRUCT.has(E.type)||E.type==='duct')return;if(E.id===ha||E.id===hb||(E.props&&E.props.host!=null&&(E.props.host===ea||E.props.host===eb)))return;const RS=bodyRects(E);
    /* 積熱電驛 95～98 整排都在上面那階（98 下面雖然沒有端子，線一樣是從上階往下經過下階的面板；Chang 2026-12-20） */const thHi=(E,t)=>E.type==='thr'&&/^9[5-8]$/.test(t);const hiA=E.id===ea&&(termHi(E,w.a[1])||thHi(E,w.a[1])),hiB=E.id===eb&&(termHi(E,w.b[1])||thHi(E,w.b[1]));
    hit:for(let i=0;i<P.length-1;i++){if((i===0&&E.id===ea)||(i===P.length-2&&E.id===eb))continue;if((hiA&&i===1)||(hiB&&i===P.length-3))continue;const A=P[i],B=P[i+1];for(const [x1,y1,x2,y2] of RS){
      const lx=Math.max(Math.min(A.x,B.x),x1),hx=Math.min(Math.max(A.x,B.x),x2),ly=Math.max(Math.min(A.y,B.y),y1),hy=Math.min(Math.max(A.y,B.y),y2);
      if(lx<=hx&&ly<=hy){n++;break hit;}}}});
  n+=auxHit(w,P);
  /* 不能在螺絲頭上轉彎（線壓過去可以，但轉角落在螺絲上是假的） */
  if(P.length>2){const C=P.slice(1,-1);M.els.forEach(E=>{if(STRUCT.has(E.type))return;termsOf(E).forEach(t=>{if(termLowAux(E,t.id)||t.pin||coveredT(E,t.id))return;const q=termPos(E,t.id);if(!q)return;if(C.some(c=>Math.abs(c.x-q.x)<11&&Math.abs(c.y-q.y)<11))n++;});});}
  /* 壓過別條線的壓接端子也算（墊高端子往下壓過它正下方那顆除外） */
  M.wires.forEach(x=>{if(x===w||(early&&!wireBefore(x,w)))return;['a','b'].forEach(e=>{const q=x[e];if((q[0]===w.a[0]&&q[1]===w.a[1])||(q[0]===w.b[0]&&q[1]===w.b[1]))return;const E=byId[q[0]];if(!E)return;
    if(['a','b'].some(f=>w[f][0]===q[0]&&(termsOf(E).find(t=>t.id===w[f][1])||{}).over===q[1]))return;if(termLowAux(E,q[1]))return;/* 輔助接點疊在 MC 前面：它的線經過底下那顆 MC 的端子（A2 之類）是從前面過去，不算壓到（Chang 2026-12-20） */if(E.id===ha||E.id===hb)return;if(['a','b'].some(f=>w[f][0]===q[0]&&(termsOf(E).find(t=>t.id===q[1])||{}).over===w[f][1]))return;const t=termPos(E,q[1]);if(!t||!(t.dx||t.dy))return;const L=lugLen(x,e),h=4,ex=t.x+(t.dx||0)*L,ey=t.y+(t.dy||0)*L;
    const r=[Math.min(t.x,ex)-((t.dy||0)?h:0),Math.min(t.y,ey)-((t.dx||0)?h:0),Math.max(t.x,ex)+((t.dy||0)?h:0),Math.max(t.y,ey)+((t.dx||0)?h:0)];
    for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];if(Math.min(A.x,B.x)<r[2]&&Math.max(A.x,B.x)>r[0]&&Math.min(A.y,B.y)<r[3]&&Math.max(A.y,B.y)>r[1]){n++;break;}}});});
  return n;}
function bodyCrossCount(){return M.wires.filter(w=>bodyCross(w)).length;}
function bendBadCount(){return M.wires.filter(w=>bendBad(w).length).length;}
function exitBadCount(){return M.wires.filter(w=>exitBad(w).length).length;}
/* 這裡用的都是絞線，絞線一定要壓端子：沒設定的線端自動配端子（日規 Y 型，孔徑配螺絲；Y 型沒這規格就用 O 型） */
function lugAuto(w,std){['a','b'].forEach(e=>{if(lugE(w,e))return;const q=w[e],E=byId[q[0]];if(!E)return;const sm=scrM(E,q[1]),sh=lugHas('Y',w.sz,sm)?'Y':'O';lugSet(w,e,{std:std||'jp',sh,m:sm});});}
/* 管型端子不能壓在螺絲正中間（中間是螺絲桿），要放在螺絲旁邊：
   照鎖緊方向（順時針）會把端子往裡帶的那一側先放，例如線從上面進來就放右邊；同一顆螺絲第二支放另一側 */
let FER_RAW=false;
function ferOff(w,e){if(FER_RAW)return 0;const L=lugE(w,e);if(!L||L.std!=='eu')return 0;const q=w[e],E=byId[q[0]],D=4.4;/* 箱型端子：管型端子從正中間插進殼裡（Chang 2026-12-19） */if(termBox(E))return 0;
  const same=[];M.wires.forEach(x=>['a','b'].forEach(f=>{if(x[f][0]===q[0]&&x[f][1]===q[1]&&(lugE(x,f)||{}).std==='eu')same.push([x,f]);}));same.sort((x,y)=>x[0].id-y[0].id);
  if(same.length<2)return D;
  /* 兩支：看各自的線往哪邊走（離開螺絲後往左還往右轉），往哪邊就放哪邊；同一邊的話，先轉彎的（裡面）放那一邊、晚轉的（外面）放另一邊 */
  const t=termPos(E,q[1]),n={x:-(t.dy||0),y:t.dx||0};FER_RAW=true;
  const info=same.slice(0,2).map(([x,f])=>{const P=wirePts(x);const Q=P?(f==='a'?P:P.slice().reverse()):null;let s=0,l1=1e9;if(Q&&Q.length>2){l1=Math.hypot(Q[1].x-Q[0].x,Q[1].y-Q[0].y);const v=(Q[2].x-Q[1].x)*n.x+(Q[2].y-Q[1].y)*n.y;s=Math.abs(v)>.5?Math.sign(v):0;}return {x,s,l1};});FER_RAW=false;
  let [A,B]=info,sa,sb;if(A.s&&B.s&&A.s!==B.s){sa=A.s;sb=B.s;}else if(A.s&&!B.s){sa=A.s;sb=-A.s;}else if(!A.s&&B.s){sb=B.s;sa=-B.s;}else if(!A.s&&!B.s){sa=1;sb=-1;}else{if(A.l1<=B.l1){sa=A.s;sb=-A.s;}else{sb=B.s;sa=-B.s;}}
  const me=info.find(o=>o.x===w);return me?(me===A?sa:sb)*D:-D;}
function lugBadCount(){return M.wires.filter(w=>lugBad(w).length).length;}
function lugWarnCount(){return M.wires.filter(w=>lugWarn(w).length).length;}
let newLug={std:'jp',sh:'Y',m:'auto'};
try{const z=JSON.parse(localStorage.getItem('pwsim-lug')||'null');if(z&&z.std)newLug=z;}catch(e){}
/* 端子圖（俯視）：舌片壓在螺絲墊片上、螺絲頭再壓在舌片上；後面接壓接套管 */
/* 同一顆螺絲壓兩個日規端子：主電路壓下面、控制電路疊上面 → 畫的時候主電路先畫 */
const MAINT=/^(\d\/)?(L|T|R|S|U|V|W)\d?$/;
function wireMain(w){const ok=q=>{const E=byId[q[0]];return !!E&&MAINT.test(String(q[1]));};return ok(w.a)&&ok(w.b);}
function lugOrder(){return M.wires.map((w,i)=>[w,i]).sort((A,B)=>(wireMain(B[0])-wireMain(A[0]))||(SZL.findIndex(v=>+v===+B[0].sz)-SZL.findIndex(v=>+v===+A[0].sz))||(A[1]-B[1])).map(x=>x[0]);}
/* 壓接端子：圓環／叉口整個壓在螺絲壓片底下，只露出根部；O 型根部是圓弧收進去，Y 型是直的斜肩 */
/* 重畫中同一條線的壓接端子只畫一次 */function lugSvg(w){if(RCACHE){RCACHE.l=RCACHE.l||new Map();let c=RCACHE.l.get(w);if(c==null){c=lugSvg0(w);RCACHE.l.set(w,c);}return c;}return lugSvg0(w);}
function lugSvg0(w){if(!w.lug)return '';const P=wirePts(w);if(!P||P.length<2)return '';const sw=SZW[w.sz]||2,N=lugN(w.sz);let h='';
  [['a',P],['b',P.slice().reverse()]].forEach(([e,Q])=>{const L=lugE(w,e);if(!L)return;const q0=w[e],E=byId[q0[0]];if(!E)return;/* 有蓋板、而且是 Y 型（合規）：端子整個在蓋板裡，只看得到線 */if(termCov(E)&&lugSt(w,e).st!=='cover'&&!lugMix(w,e))return;/* 箱型端子插管型端子（合規）：插在殼裡面，看不太到，只看得到線從插線口進去 */if(termBox(E)&&lugSt(w,e).st==='ok')return;const k=1,o=Q[0];let q=null;for(let i=1;i<Q.length;i++){if(Math.hypot(Q[i].x-o.x,Q[i].y-o.y)>3){q=Q[i];break;}}if(!q)return;
    const ang=Math.atan2(q.y-o.y,q.x-o.x)*180/Math.PI,st=lugSt(w,e).st,bad=st==='small'||st==='nospec'||st==='big'||st==='cover'||st==='clamp'||st==='box'||lugMix(w,e),warn=false,mf=bad?'#f1c4bf':warn?'#f6dfae':'#dfe3e6',ms=bad?'#d63b30':warn?'#d08a12':'#7c858c',sw2=bad||warn?1.1:.6,bw=(sw+2.4)/k;
    let g=L.std==='eu'?'':L.sh==='O'?`<path d="M12.6 -2.8C10.6 -2.8 9.4 -3.9 5.55 -4.9A7.4 7.4 0 1 0 5.55 4.9C9.4 3.9 10.6 2.8 12.6 2.8Z" fill="${mf}" stroke="${ms}" stroke-width="${sw2}"/>`
      :`<path d="M15.4 -2.8L11 -2.8L4.5 -6.8L-4.8 -6.8A1.85 1.85 0 0 0 -4.8 -3.1L.8 -3.1A3.1 3.1 0 0 1 .8 3.1L-4.8 3.1A1.85 1.85 0 0 0 -4.8 6.8L4.5 6.8L11 2.8L15.4 2.8Z" fill="${mf}" stroke="${ms}" stroke-width="${sw2}"/>`;const sh0=L.std==='eu'||L.sh==='O'?0:4;
    const lf=LUGF[N]||1;g+=`<g transform="translate(${sh0} 0) translate(9.5 0) scale(${lf} 1) translate(-9.5 0)">`;if(L.std==='eu'){const c=FERC[N]||'#9aa3aa',pw=(sw*.7+1.8)/2/k,cw=(sw+4.6)/2/k,cf=(sw+2.6)/2/k;
      /* 歐規＝管型端子：金屬管插進螺絲墊片下，後面是有顏色的塑膠套 */
      const xs=9.5-13.5/lf;g+=`<rect x="${xs}" y="${-pw}" width="${10.5-xs}" height="${pw*2}" rx="${pw*.5}" fill="${mf}" stroke="${ms}" stroke-width=".6"/><path d="M${xs+1} ${-pw+.5}H9.5" stroke="rgba(255,255,255,.75)" stroke-width=".5"/><path d="M9.5 ${-cf}L12.5 ${-cw}L23.1 ${-cw}Q24.1 ${-cw} 24.1 ${-cw+1}L24.1 ${cw-1}Q24.1 ${cw} 23.1 ${cw}L12.5 ${cw}L9.5 ${cf}Z" fill="${c}" stroke="rgba(0,0,0,.45)" stroke-width=".6"/><path d="M13 ${-cw*.55}H23.1" stroke="rgba(255,255,255,.5)" stroke-width="1" stroke-linecap="round"/>`;}
    else{const B=bw/2,n=2.8;g+=`<path d="M10 ${-n}C11.4 ${-n} 11.6 ${-B} 13 ${-B}L18.2 ${-B}Q19 ${-B} 19 ${-B+.8}L19 ${B-.8}Q19 ${B} 18.2 ${B}L13 ${B}C11.6 ${B} 11.4 ${n} 10 ${n}Z" fill="${mf}" stroke="${ms}" stroke-width=".6"/><path d="M14.4 ${-B}V${B}M16.6 ${-B}V${B}" stroke="#8a9298" stroke-width=".7"/><path d="M12.8 ${-B+.7}H18.4" stroke="rgba(255,255,255,.7)" stroke-width=".6"/>`;};
    if(L.std!=='eu'&&L.cov&&COVC[L.cov]){const c=COVC[L.cov],W=(sw+6)/2/k,N=(sw+3)/2/k;
      /* 絕緣護套：兩段圓筒，靠端子那段粗（包住壓接管），後面一段細（束在線上），中間是圓角台階 */
      g+=`<path d="M7 ${-W+1}Q7 ${-W} 8 ${-W}L16.5 ${-W}Q18.5 ${-W} 19 ${-N-.6}Q19.3 ${-N} 20.3 ${-N}L26 ${-N}Q26.6 ${-N} 26.6 ${-N+.6}L26.6 ${N-.6}Q26.6 ${N} 26 ${N}L20.3 ${N}Q19.3 ${N} 19 ${N+.6}Q18.5 ${W} 16.5 ${W}L8 ${W}Q7 ${W} 7 ${W-1}Z" fill="${c[0]}" stroke="${c[1]}" stroke-width=".6"/><path d="M8.5 ${-W*.55}H16.5M20.5 ${-N*.5}H25.6" stroke="rgba(255,255,255,.5)" stroke-width="1" stroke-linecap="round"/>`;}
    g+='</g>';
    const isSel=wSel(w.id),halo=isSel?g.replace(/<path d="M[0-9.]+ [-0-9.]+H[^"]*" stroke="rgba\(255,255,255[^"]*"[^>]*>/g,'').replace(/<path d="M1[0-9.]+ [-0-9.]+V[^>]*>/g,'').replace(/fill="[^"]*"/g,'fill="var(--steel)"').replace(/stroke="[^"]*"/g,'stroke="var(--steel)"').replace(/stroke-width="[^"]*"/g,`stroke-width="${(2.8/k).toFixed(2)}"`):'';
    const sc=termPos(E,q0[1])||o;h+=`<g transform="translate(${o.x} ${o.y}) rotate(${ang.toFixed(1)}) scale(${k})">${halo}${g}</g><g transform="translate(${sc.x} ${sc.y}) scale(${k})">${(T0=>screw({x:0,y:0,ss:T0&&T0.ss,slot:T0&&T0.slot}))(termsOf(E).find(z=>z.id===q0[1]))}</g>`;});/* 螺絲大小、一字十字照那顆端子 */
  return h;}
const WAMP={'0.5':4,'0.75':7,'1.25':11,'2.0':15,'3.5':19,'5.5':28,'8':35,'14':51,'22':65};
const WC={k:['黑','#25292d'],r:['紅','#d0362e'],y:['黃','#e2b31b'],b:['藍','#2f62c9'],g:['綠','#2e8b4f'],w:['白','#eeeeea']};
try{const z=localStorage.getItem('pwsim-size');if(SZW[z])newSize=z;const v=localStorage.getItem('pwsim-view');if(v==='phase')wireView='phase';const c=localStorage.getItem('pwsim-color');if(WC[c])newColor=c;}catch(e){}
function swatches(cur,attr){return `<div class="sw">${Object.entries(WC).map(([k,[n,c]])=>`<button ${attr}="${k}" title="${n}" aria-label="${n}" aria-pressed="${cur===k}" style="background:${c}"></button>`).join('')}</div>`;}
function freshS(){return {on:false,tripped:false,act:false,forced:false,en:false,out:false,inst:false,el:0,pressed:false,tog:false,pos:0,blown:false,ang:0,run:0,dir:0,lit:false,pw:false,i:0,v:0,cnt:0,cp:false,st:0,o1:false,o2:false,y:false,d:false,lv:0,why:'',pOn:false,pOff:false,zok:false,temp:25,kwh:0,hrs:0,pv:null,fault:false,tl:null,ps:null,seq:'',inok:false,p:0};}
function S(id){return rt.d[id]||(rt.d[id]=freshS());}
function reindex(){byId={};M.els.forEach(e=>byId[e.id]=e);}
function nextTag(type){const pre=DEF[type].tag;if(!pre)return '';if(type==='src3'||type==='src1'||type==='src4')return pre;let n=0;M.els.forEach(e=>{const m=(e.props.tag||'').match(new RegExp('^'+pre.replace(/[-]/g,'\\-')+'(\\d+)$'));if(m)n=Math.max(n,+m[1]);});
  if((type==='thr'||type==='thr2')&&!M.els.some(e=>e.props.tag==='TH-RY'))return 'TH-RY';return pre+(n+1);}

