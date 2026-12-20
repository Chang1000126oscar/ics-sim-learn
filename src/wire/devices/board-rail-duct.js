/* ===== 器具板、操作板、鋁軌／鐵軌 ===== */
const STRUCT=new Set(['board','opanel','rail','srail','duct']);
const PANELDEV=new Set(['pb','pb2','pbs','ems','cs','key','pl','bz','pot','vs','as','vm','am','hz','tower']);
const RAILOK=new Set(PAL.filter(g=>['斷路與保護','接觸器與電驛','底座與插件'].includes(g[0])).flatMap(g=>g[1]).concat(['tbr','tbd','tbs','pe','sps','xf','pt','ssr','tc','vfd']));/* TH-RY 安裝底座可以卡軌（Chang 2026-12-19 確定），也有 M4 固定孔（型錄 TH-P12(PP)R 34×52） */
const isRail=e=>e&&(e.type==='rail'||e.type==='srail'),isBoard=e=>e&&(e.type==='board'||e.type==='opanel'),railV=r=>((r.rot||0)%180)!==0;
/* 器具板／操作板顏色：白色太亮的話可以換（RAL 7035 淺灰是配電箱常見色；鍍鋅板是安裝板常見的銀灰） */
const BDC={white:['白色',null],r7035:['淺灰 RAL7035','#d7d9d6','#c4c7c3','#a9ada9'],zinc:['鍍鋅銀灰','#c9ced2','#aab1b7','#8b939a'],beige:['米色','#e9e2cf','#d8cfb8','#b9b098'],grey:['中灰','#9da3a8','#8a9095','#6f767c'],dark:['深灰','#5f666c','#50565c','#3f454a']};
function boardDraw(el,kind){const {w,h}=baseSize(el),op=kind==='op',gid='bdg'+el.id,C=BDC[el.props.bc],c1=C&&C[1]?C[1]:op?'#f3f5f6':'#f8f8f5',c2=C&&C[1]?C[2]:op?'#e3e7ea':'#e9e9e3',ed=C&&C[1]?C[3]:op?'#c3c9ce':'#cbcbc3';
  let g=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`
   +`<rect x="3" y="5" width="${w}" height="${h}" rx="7" fill="rgba(0,0,0,.28)"/>`
   +`<rect x="0" y="0" width="${w}" height="${h}" rx="7" fill="url(#${gid})" stroke="${ed}" stroke-width="1.2"/>`
   +`<rect x="2.5" y="2.5" width="${w-5}" height="${h-5}" rx="5" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.2"/>`
   +`<path d="M18 40.5H${w-18}" stroke="${ed}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".9"/>`
   +`<text x="20" y="27" style="font:600 16px var(--font-body);fill:#8d9296;letter-spacing:.04em">${op?'操作板':'器具板'}　${esc(el.props.tag)}</text>`
   +[0,6,12].map(d=>`<rect x="${w/2-16}" y="${13+d}" width="32" height="2.4" rx="1.2" fill="#b4b8bb"/>`).join('');
  const hole=(x,y)=>`<rect x="${x-14}" y="${y-7}" width="28" height="14" rx="7" fill="#d4d6d3" stroke="#a9adaf" stroke-width="1"/><rect x="${x-10}" y="${y-3.6}" width="20" height="7.2" rx="3.6" fill="#55595d"/>`;
  [[30,62],[w-30,62],[30,h-28],[w-30,h-28]].forEach(([x,y])=>{g+=hole(x,y);});
  if(op)(el.props.holes||[]).forEach(q=>{const hr=(q.d||22)*1.4;g+=`<circle cx="${q.x}" cy="${q.y}" r="${hr+2.5}" fill="#d9dcde" stroke="#b5babe" stroke-width="1"/><circle cx="${q.x}" cy="${q.y}" r="${hr}" fill="#111417"/><path d="M${q.x-hr*.7} ${q.y-hr*.6}A${hr} ${hr} 0 0 1 ${q.x+hr*.7} ${q.y-hr*.6}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3"/>`;});
  if(op&&holeMode===el.id)g+=`<rect x="6" y="46" width="${w-12}" height="${h-52}" rx="5" fill="none" stroke="var(--on)" stroke-width="2" stroke-dasharray="8 5"/>`;
  return g;}
/* 螺絲只鎖在完整的孔：第一個和最後一個完整的孔（被切到的缺口不算） */
const railSl=el=>railT(el).mm<20?{L:10,H:4,P:20,o:4}:{L:15,H:5.8,P:25,o:6};
function railScrewX(w,el){const q=railSl(el),F=[];for(let x=q.o;x+q.L<=w;x+=q.P)F.push(x);return F.length>1?[F[0],F[F.length-1]]:F;}
function railDraw(el,steel){const W=baseSize(el).w,k=2.8,w=W/k,T=railT(el),H=T.mm,q=railSl(el),f=H<20?2.2:5,deep=el.props.rw==='ts35d',b=steel?'#9aa0a6':'#cfd4d8',d=steel?'#6d737a':'#939aa1',sl=steel?'#3c4147':'#5b6168',cy=H/2;
  let g=`<rect x="0" y="0" width="${w}" height="${H}" rx="1" fill="${b}" stroke="${d}" stroke-width=".5"/><rect x="0" y="0" width="${w}" height="${f}" fill="${d}"/><rect x="0" y="${H-f}" width="${w}" height="${f}" fill="${d}"/><path d="M0 ${f+.6}H${w}M0 ${H-f-.6}H${w}" stroke="rgba(255,255,255,.55)" stroke-width=".5"/>${deep?`<path d="M0 ${f+2.2}H${w}M0 ${H-f-2.2}H${w}" stroke="rgba(0,0,0,.18)" stroke-width="1.4"/>`:''}`;
  /* 軌道是照長度從整支切下來的：孔距固定，切到孔的地方就留下半個缺口 */
  let sg='';for(let x=q.o;x<w;x+=q.P)sg+=`<rect x="${x}" y="${cy-q.H/2}" width="${q.L}" height="${q.H}" rx="${q.H/2}" fill="${sl}"/>`;g+=`<svg x="0" y="0" width="${w}" height="${H}" overflow="hidden">${sg}</svg>`;
  const sr=H<20?2.6:5;
  if(el.props.locked)railScrewX(w,el).forEach(x=>{const c=x+q.L/2;g+=`<circle cx="${c}" cy="${cy}" r="${sr}" fill="#e3e6e8" stroke="#6d737a" stroke-width=".5"/><circle cx="${c}" cy="${cy}" r="${sr*.72}" fill="#c7ccd0"/><path d="M${c-sr/2} ${cy}H${c+sr/2}M${c} ${cy-sr/2}V${cy+sr/2}" stroke="#50565c" stroke-width="${H<20?.6:1}" stroke-linecap="round"/>`;});
  const fs=H<20?2.4:3.4;
  return `<g transform="scale(${k})">${g}<text x="${el.props.locked?q.o+q.L+4:4}" y="${H-f-1.2}" style="font:600 ${fs}px var(--font-body);fill:#30363b">${steel?'鐵軌':'鋁軌'} ${H<20?'TS15':deep?'TS35×15':'TS35'}</text></g>`;}
DEF.board={name:'器具板',g:9,tag:'BD',size:el=>({w:+(el&&el.props&&el.props.w)||1680,h:+(el&&el.props&&el.props.h)||1260}),terms:()=>[],draw:el=>boardDraw(el,'bd')};
DEF.opanel={name:'操作板（可開洞裝按鈕、指示燈）',g:9,tag:'OP',size:el=>({w:+(el&&el.props&&el.props.w)||700,h:+(el&&el.props&&el.props.h)||1260}),terms:()=>[],draw:el=>boardDraw(el,'op')};
/* 軌道規格：TS35×7.5（標準）、TS35×15（深型）、TS15（小型，只能裝端子台） */
const RAILT={ts35:{mm:35,n:'TS35×7.5 標準'},ts35d:{mm:35,n:'TS35×15 深型'},ts15:{mm:15,n:'TS15 小型'}};
const railT=el=>RAILT[el&&el.props&&el.props.rw]||RAILT.ts35;
DEF.rail={name:'鋁軌',g:9,tag:'RL',size:el=>({w:+(el&&el.props&&el.props.len)||1400,h:Math.round(railT(el).mm*2.8)}),terms:()=>[],draw:el=>railDraw(el,false)};
DEF.srail={name:'鐵軌',g:9,tag:'SR',size:el=>({w:+(el&&el.props&&el.props.len)||1400,h:Math.round(railT(el).mm*2.8)}),terms:()=>[],draw:el=>railDraw(el,true)};
/* 線槽：俯視圖，兩側是梳齒狀的槽壁，可以蓋上蓋子把線收起來 */
/* 線槽側邊梳齒：窄槽 槽距 10、槽寬 4；寬槽 槽距 20、槽寬 8（HellermannTyton／Betaduct 型錄，RS 商品頁）；無槽＝側邊不開口 */
const DUCTSL={n:{n:'窄槽（槽距 10）',p:10,s:4},w:{n:'寬槽（槽距 20）',p:20,s:8},c:{n:'無槽（側邊不開口）',p:0,s:0}};
const ductSl=el=>DUCTSL[el&&el.props&&el.props.sl]||DUCTSL.n;
function ductDraw(el){const W=baseSize(el).w,H=baseSize(el).h,k=2.8,w=W/k,h=H/k,t=Math.min(6,h*.22),SL=ductSl(el),p=SL.p,s=SL.s;
  let g=`<rect x="0" y="0" width="${w}" height="${h}" rx=".6" fill="#c9cdd1" stroke="#8e959b" stroke-width=".4"/><rect x="0" y="${t}" width="${w}" height="${h-2*t}" fill="#b7bcc1"/><path d="M0 ${h/2}H${w}" stroke="rgba(0,0,0,.06)" stroke-width="${h*.3}"/>`;
  if(p)for(let x=p/2;x<w-s/2;x+=p)g+=`<rect x="${x-s/2}" y="0" width="${s}" height="${t}" fill="#a3a9ae"/><rect x="${x-s/2}" y="${h-t}" width="${s}" height="${t}" fill="#a3a9ae"/>`;
  g+=`<path d="M0 ${t}H${w}M0 ${h-t}H${w}" stroke="#8e959b" stroke-width=".35"/>`;
  return `<g transform="scale(${k})">${g}<text x="2" y="${t+4.2}" style="font:600 3.4px var(--font-body);fill:#5d646a">線槽 ${Math.round(h)}×${+el.props.dh||ductH(Math.round(h))}</text></g>`;}
function ductCover(el){const z=sizeOf(el);return `<g pointer-events="none"><rect x="${el.x-1}" y="${el.y-1}" width="${z.w+2}" height="${z.h+2}" rx="3" fill="#d3d7da" stroke="#8e959b" stroke-width="1.2"/><rect x="${el.x+5}" y="${el.y+5}" width="${z.w-10}" height="${z.h-10}" rx="2" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.2"/></g>`;}
const DUCTS=[[25,25],[25,40],[33,33],[40,40],[40,60],[45,45],[45,60],[60,60],[60,80],[80,80],[80,100],[100,100]],ductH=w=>(DUCTS.find(d=>d[0]===w)||[0,w])[1];
DEF.duct={name:'線槽',g:9,tag:'WD',size:el=>({w:+(el&&el.props&&el.props.len)||800,h:Math.round((+(el&&el.props&&el.props.wd)||40)*2.8)}),terms:()=>[],draw:el=>ductDraw(el)};
PAL.unshift(['器具板、軌道與線槽',['board','opanel','rail','srail','duct']]);
let holeMode=null;
/* 器具板鎖定時，板子上的東西（含軌道、底座上的器具）全部一起鎖住 */
function lockSet(){const S=new Set();M.els.forEach(b=>{if(isBoard(b)&&b.props.locked){S.add(b.id);structKids(b).forEach(id=>S.add(id));}
  /* 固定座鎖緊：它和夾住的那組端子台都不能動（Chang 2026-12-19） */if(b.type==='tbs'&&b.props.locked)tbAsm(b).forEach(x=>S.add(x.id));if(b.type==='tb'&&b.props.locked)S.add(b.id);});return S;}
function structKids(el){const z=sizeOf(el),ids=new Set();
  if(isRail(el))M.els.forEach(e=>{if(e.props&&e.props.rail===el.id)ids.add(e.id);});
  else M.els.forEach(e=>{if(e===el||isBoard(e))return;const q=sizeOf(e);if((e.props&&e.props.panel===el.id)||(e.x>=el.x-1&&e.y>=el.y-1&&e.x+q.w<=el.x+z.w+1&&e.y+q.h<=el.y+z.h+1))ids.add(e.id);});
  [...ids].forEach(id=>{const e=byId[id];if(isRail(e))M.els.forEach(k=>{if(k.props&&k.props.rail===e.id)ids.add(k.id);});});
  M.els.forEach(k=>{if(k.props&&k.props.host!=null&&ids.has(k.props.host))ids.add(k.id);});return [...ids];}
function railPos(el,r,x,y){const z=sizeOf(el),rz=sizeOf(r);
  if(!railV(r))return {x:Math.max(r.x,Math.min(r.x+rz.w-z.w,x)),y:Math.round(r.y+rz.h/2-z.h/2)};
  return {x:Math.round(r.x+rz.w/2-z.w/2),y:Math.max(r.y,Math.min(r.y+rz.h-z.h,y))};}
/* 固定式端子台（TB 系列）是鎖螺絲的，不能卡軌；軌道式小型端子台只能卡 TS15；TS15 只能裝它和接地排 */
const railFits=(el,r)=>(el.type==='tbd'||el.type==='tbs')?railT(r).mm>=35:el.type==='tbr'?railT(r).mm<20:(el.type==='pe'||railT(r).mm>=35);
/* 組合式端子台整組（Chang 2026-12-19）：端子片拖到別的端子片或固定座旁邊（同一條軌道、空隙 45 以內）就整組一起貼過去；
   固定座自己不會去吸端子台（拖固定座就只動固定座）。 */
function tbAsm(el){if(!el)return [];const S=new Set();const add=ch=>ch.forEach(x=>S.add(x));
  if(el.type==='tbd')add(tbdChain(el));else if(el.type==='tbs'){S.add(el);M.els.forEach(o=>{if(o.type==='tbd'&&tbTouch(el,o))add(tbdChain(o));});}else return [el];
  const ch=[...S].filter(x=>x.type==='tbd');M.els.forEach(o=>{if(o.type==='tbs'&&!S.has(o)&&ch.some(x=>tbTouch(o,x)))S.add(o);});return [...S];}
/* 固定座拖到端子旁邊也會自己貼齊（只動固定座，不會拉動端子台；Chang：縫隙太大要貼齊） */
function tbSnap(el){if(!el||!/^(tbd|tbs)$/.test(el.type))return false;const A=el.type==='tbs'?[el]:tbAsm(el),AS=new Set(A),rl=el.props.rail,R=rl!=null?byId[rl]:null,V=R?railV(R):false;
  let a0=1e9,a1=-1e9;A.forEach(x=>{const q=sizeOf(x),b=V?x.y:x.x;a0=Math.min(a0,b);a1=Math.max(a1,b+(V?q.h:q.w));});
  const z=sizeOf(el),c=V?el.x+z.w/2:el.y+z.h/2;let best=null,bd=46,cc=null;
  M.els.forEach(o=>{if(AS.has(o)||!/^(tbd|tbs)$/.test(o.type)||(o.props.rail??null)!==(rl??null))return;const q=sizeOf(o),b0=V?o.y:o.x,b1=b0+(V?q.h:q.w),oc=V?o.x+q.w/2:o.y+q.h/2;
    if(Math.abs(oc-c)>40)return;const g1=b0-a1,g2=a0-b1;
    if(g1>-8&&Math.abs(g1)<bd){bd=Math.abs(g1);best=g1;cc=oc;}if(g2>-8&&Math.abs(g2)<bd){bd=Math.abs(g2);best=-g2;cc=oc;}});
  if(best==null)return false;/* 整組平移：順著軌道貼緊、跨軌道方向中心對齊 */const dc=Math.round(cc-c);A.forEach(x=>{if(V){x.y+=best;x.x+=dc;}else{x.x+=best;x.y+=dc;}});return true;}
/* 同一組端子台：同一條軌道（或都沒卡軌）上、組合式端子片一片貼一片、中間沒有固定座隔開＝同一組（Chang 2026-12-19）。
   同一組共用一個名稱（最前面那片的），端子編號接著排下去，名稱整組只標一次（標在最前面那片上、整組置中） */
function tbAx(el){const rl=el.props.rail,R=rl!=null?byId[rl]:null;return R&&railV(R)?'y':'x';}
function tbTouch(a,b){if((a.props.rail??null)!==(b.props.rail??null))return false;const V=tbAx(a)==='y',p=sizeOf(a),q=sizeOf(b);
  const ac=V?a.x+p.w/2:a.y+p.h/2,bc=V?b.x+q.w/2:b.y+q.h/2;if(Math.abs(ac-bc)>20)return false;
  const a0=V?a.y:a.x,a1=a0+(V?p.h:p.w),b0=V?b.y:b.x,b1=b0+(V?q.h:q.w);return Math.abs(a1-b0)<=3||Math.abs(b1-a0)<=3;}
function tbdChain(el){const all=M.els.filter(e=>e.type==='tbd'),seen=new Set([el]),st=[el];
  while(st.length){const a=st.pop();all.forEach(b=>{if(!seen.has(b)&&tbTouch(a,b)){seen.add(b);st.push(b);}});}
  const V=tbAx(el)==='y';return [...seen].sort((a,b)=>V?a.y-b.y:a.x-b.x);}
function tbGroupSync(){const done=new Set(),lead=new Set();
  M.els.filter(e=>e.type==='tbd').sort((a,b)=>tbAx(a)==='y'?a.y-b.y:a.x-b.x).forEach(e=>{if(done.has(e))return;const ch=tbdChain(e);ch.forEach(x=>done.add(x));
    const L=ch[0];if(lead.has(L.props.tag))L.props.tag=nextTag('tbd');lead.add(L.props.tag);
    let nx=(+L.props.start||1)+(+L.props.n||6);for(let i=1;i<ch.length;i++){const m=ch[i];m.props.tag=L.props.tag;m.props.lab=L.props.lab;m.props.start=nx;nx+=+m.props.n||6;}});}
function railSnap(el){/* 直插式 TH-RY 沒有卡軌底座，只能插在 MC 下面 */if(!RAILOK.has(el.type)||el.type==='thr'||canMount(el))return false;const z=sizeOf(el),cx=el.x+z.w/2,cy=el.y+z.h/2;let best=null,bd=1e9;
  M.els.forEach(r=>{if(!isRail(r)||!railFits(el,r))return;const rz=sizeOf(r);
    if(!railV(r)){const d=Math.abs(cy-(r.y+rz.h/2)),ov=Math.min(el.x+z.w,r.x+rz.w)-Math.max(el.x,r.x);if(d<90&&ov>z.w*.5&&d<bd){bd=d;best=r;}}
    else{const d=Math.abs(cx-(r.x+rz.w/2)),ov=Math.min(el.y+z.h,r.y+rz.h)-Math.max(el.y,r.y);if(d<90&&ov>z.h*.5&&d<bd){bd=d;best=r;}}});
  if(best){const was=el.props.rail;el.props.rail=best.id;const c=railPos(el,best,el.x,el.y);el.x=c.x;el.y=c.y;if(was!==best.id)toast(`${el.props.tag} 卡上${DEF[best.type].name}`);return true;}
  if(el.props.rail!=null){delete el.props.rail;toast(`${el.props.tag} 從軌道拔下`);}return false;}
function panelSync(skip){M.els.forEach(e=>{if(!e.props||e.props.panel==null||e.id===skip)return;const pn=byId[e.props.panel],q=pn&&pn.props.holes&&pn.props.holes[e.props.hole];if(!q){delete e.props.panel;delete e.props.hole;return;}const a=actC(e);e.x=Math.round(pn.x+q.x-a.x);e.y=Math.round(pn.y+q.y-a.y);});}
function railSync(skip){M.els.forEach(e=>{if(!e.props||e.props.rail==null||e.id===skip)return;const r=byId[e.props.rail];if(!isRail(r)||e.type==='thr'||canMount(e)||!railFits(e,r)){delete e.props.rail;return;}const c=railPos(e,r,e.x,e.y);e.x=c.x;e.y=c.y;});}
const HCEN={pl:[40,28],bz:[40,30]};
function actC(el){const o=OPR(el,'edit'),z=baseSize(el),hc=PBT.has(el.type)&&pbBr(el)==='idec'?[ywGeo(el).cx,ywGeo(el).cy]:HCEN[el.type],k=GSC[el.type]||1;let c;if(o&&o.length){const r=o[0];c={x:r[0]+r[2]/2,y:r[1]+r[3]/2};}else if(hc)c={x:hc[0]*k,y:hc[1]*k};else c={x:z.w/2,y:Math.min(30,z.h/2)};return (el.rot||0)?rotLocal(el,c.x,c.y):c;}
function panelSnap(el,quiet){if(!PANELDEV.has(el.type))return false;const a=actC(el),wx=el.x+a.x,wy=el.y+a.y;let best=null,bd=36;
  M.els.forEach(pn=>{if(pn.type!=='opanel')return;(pn.props.holes||[]).forEach((q,i)=>{const d=Math.hypot(pn.x+q.x-wx,pn.y+q.y-wy);if(d<Math.max(bd,(q.d||22)*1.4+14)&&+(q.d||pn.props.hd||22)===+(el.props.hd||22)&&d<(best?bd:1e9)&&!M.els.some(o=>o!==el&&o.props&&o.props.panel===pn.id&&o.props.hole===i)){bd=d;best=[pn,i,q];}});});
  if(best){const [pn,i,q]=best,nw=el.props.panel!==pn.id||el.props.hole!==i;el.x=Math.round(pn.x+q.x-a.x);el.y=Math.round(pn.y+q.y-a.y);el.props.panel=pn.id;el.props.hole=i;if(nw&&!quiet)toast(`${el.props.tag} 裝進 ${pn.props.tag} 的洞`);return true;}
  if(el.props.panel!=null){delete el.props.panel;delete el.props.hole;}return false;}
function holeClick(pn,lx,ly){const H=pn.props.holes=pn.props.holes||[];const i=H.findIndex(q=>Math.hypot(q.x-lx,q.y-ly)<(q.d||22)*1.4+2);
  if(i>=0){if(M.els.some(o=>o.props&&o.props.panel===pn.id&&o.props.hole===i)){toast('這個洞已經裝了東西，先把它移走',true);return;}H.splice(i,1);M.els.forEach(o=>{if(o.props&&o.props.panel===pn.id&&o.props.hole>i)o.props.hole--;});commit();toast('已補掉這個洞');return;}
  let x=Math.round(lx/5)*5,y=Math.round(ly/5)*5;const z=baseSize(pn);{let bx=28,by=28;H.forEach(q=>{if(Math.abs(q.x-lx)<bx){bx=Math.abs(q.x-lx);x=q.x;}if(Math.abs(q.y-ly)<by){by=Math.abs(q.y-ly);y=q.y;}});if(bx>=28&&Math.abs(lx-z.w/2)<28)x=Math.round(z.w/2);}const D=+(pn.props.hd||22),hr=D*1.4;if(y<44+hr||y>z.h-hr-12||x<hr+12||x>z.w-hr-12){toast('太靠邊了，洞開不下',true);return;}
  if(H.some(q=>Math.hypot(q.x-x,q.y-y)<hr+(q.d||22)*1.4+40)){toast('跟旁邊的洞太近了',true);return;}H.push({x,y,d:D});commit();toast(`開了一個洞（共 ${H.length} 個）`);}
/* 洞整組移動 dx、dy（mm）：裝在洞上的器具跟著走；超出板子就不動 */
function holeShift(pn,dx,dy){const p=pn.props,H=p.holes||[];if(!H.length){p.gox=(+p.gox||0)+dx;p.goy=(+p.goy||0)+dy;commit();refreshPanels();return;}
  const z=baseSize(pn),ox=dx*2.8,oy=dy*2.8;if(H.some(q=>{const hr=(q.d||22)*1.4,x=q.x+ox,y=q.y+oy;return x-hr<12||x+hr>z.w-12||y-hr<44||y+hr>z.h-12;})){toast('再移洞就會超出操作板',true);return;}
  H.forEach(q=>{q.x=Math.round(q.x+ox);q.y=Math.round(q.y+oy);});p.gox=(+p.gox||0)+dx;p.goy=(+p.goy||0)+dy;panelSync();commit();dirty=true;refreshPanels();}
function holeGrid(pn){const p=pn.props,H=p.holes=p.holes||[],z=baseSize(pn),D=+(p.hd||22),hr=D*1.4,r=p.gr||4,c=p.gc||2,gx=(p.gsx||p.gs||70)*2.8,gy=(p.gsy||p.gs||70)*2.8;/* 間距分左右 gsx、上下 gsy（Chang 2026-12-19）；舊檔只有 gs 就兩個一樣 */
  if(M.els.some(o=>o.props&&o.props.panel===pn.id)){toast('洞上還裝著器具，先把它們移走再重新排列',true);return;}
  const W=(c-1)*gx,Hh=(r-1)*gy,top=44+hr,bot=z.h-hr-12,lft=hr+12,rgt=z.w-hr-12;
  if(W>rgt-lft||Hh>bot-top){toast(`操作板放不下 ${r}×${c}，把間距或列／行數調小`,true);return;}
  /* 偏移（mm）：洞整組往旁邊移，旁邊才放得下端子台（Chang 2026-12-19） */let x0=Math.round((lft+rgt-W)/2+(+p.gox||0)*2.8),y0=Math.round((top+bot-Hh)/2+(+p.goy||0)*2.8);
  if(x0<lft||x0+W>rgt||y0<top||y0+Hh>bot){toast('偏移太多，洞會開到板子邊緣外，已經移回置中',true);p.gox=0;p.goy=0;x0=Math.round((lft+rgt-W)/2);y0=Math.round((top+bot-Hh)/2);}H.length=0;
  for(let i=0;i<r;i++)for(let j=0;j<c;j++)H.push({x:Math.round(x0+j*gx),y:Math.round(y0+i*gy),d:D});commit();refreshPanels();toast(`已開 ${r}×${c} 共 ${r*c} 個洞`);}
/* 線跨越軌道：線從軌道一側進到軌道範圍、再從另一側出去才算。
   從軌道上器具的端子出發（起點就在軌道範圍內）、或沿著軌道走再從同一側出去都不算 */
function railXing(P,x1,x2,y1,y2){const inR=q=>q.x>x1&&q.x<x2&&q.y>y1&&q.y<y2;let st=inR(P[0])?'I':null;
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];
    if(Math.abs(a.x-b.x)<.5){if(!(a.x>x1&&a.x<x2))continue;
      if(b.y>a.y){if(a.y<=y1&&b.y>y1)st='T';if(a.y<y2&&b.y>=y2){if(st==='T')return true;st=null;}}
      else if(b.y<a.y){if(a.y>=y2&&b.y<y2)st='B';if(a.y>y1&&b.y<=y1){if(st==='B')return true;st=null;}}}
    else if(Math.abs(a.y-b.y)<.5){if(!(a.y>y1&&a.y<y2))continue;if(b.x<=x1||b.x>=x2)st=null;else if(a.x<=x1||a.x>=x2)st='E';}}
  return false;}
/* 一條路線會不會跨過任何軌道（跟 railCross 同一套判斷） */
function pathRailX(P){if(!P||P.length<2)return false;return M.els.some(r=>{if(!isRail(r))return false;const z=sizeOf(r);return railV(r)?railXing(P.map(q=>({x:q.y,y:q.x})),r.y,r.y+z.h,r.x,r.x+z.w):railXing(P,r.x,r.x+z.w,r.y,r.y+z.h);});}
function railCross(){const out=new Set(),rails=M.els.filter(isRail);if(!rails.length)return out;
  for(const w of M.wires){const P=wirePts(w);if(!P||P.length<2)continue;
    if(rails.some(r=>{const z=sizeOf(r);return railV(r)?railXing(P.map(q=>({x:q.y,y:q.x})),r.y,r.y+z.h,r.x,r.x+z.w):railXing(P,r.x,r.x+z.w,r.y,r.y+z.h);}))out.add(w.id);}
  return out;}

