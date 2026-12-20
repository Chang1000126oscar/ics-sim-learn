/* ===== 規格縮放：MC 依額定電流、TH-RY 依型號 ===== */
const MCAMP={12:0.92,16:0.96,24:1,26:1,35:1.1,44:1.1,58:1.22,68:1.22},MCLEG={9:12,18:16,22:24,32:35,40:44,50:58,65:68},MCNAME={12:'S-P11／S-P12',16:'S-P16',24:'S-P21',26:'S-P25',35:'S-P35T',44:'S-P40T',58:'S-P50T',68:'S-P60T'};
function mcAmpN(a){a=+a||24;return MCAMP[a]?a:(MCLEG[a]||24);}
/* ===== 品牌資料（MC／TH-RY） ===== */
/* ───── 電驛接點定義（8P／11P／14P）─────
   預設照歐姆龍官方型錄；11P 另有「丙級試題圖面」；也可以自訂。自訂會檢查：腳位不能重複、極數不能超過實物（8P 2c、11P 3c、14P 4c）、每極要有共點＋a 或 b。
   依據：歐姆龍 MK2P、MK3P（fa.omron.co.jp 型錄端子圖，11/13 核對）、MY4。 */
const RYDEF={
 ry8:{pins:8,poles:2,pre:{omron:{n:'歐姆龍 MK2P（官方型錄）',coil:['2','7'],p:[['1','3','4'],['8','6','5']]}}},
 ry11:{pins:11,poles:3,pre:{omron:{n:'歐姆龍 MK3P（官方型錄）',coil:['2','10'],p:[['1','4','5'],['3','6','7'],['11','9','8']]},
   c3:{n:'工業配線丙級試題圖面',coil:['2','10'],p:[['1','4','5'],['3','6','7'],['11','9','8']]}}},
 ry14:{pins:14,poles:4,pre:{omron:{n:'歐姆龍 MY4（官方型錄）',coil:['13','14'],p:[['9','5','1'],['10','6','2'],['11','7','3'],['12','8','4']]}}}};
function ryCheck(t,d){const R=RYDEF[t];if(!d||!Array.isArray(d.coil)||d.coil.length!==2||!Array.isArray(d.p))return '格式不對';
  const ok=x=>x&&+x>=1&&+x<=R.pins&&String(+x)===String(x),used=new Set();
  if(!ok(d.coil[0])||!ok(d.coil[1]))return '線圈兩端都要選腳位';if(d.coil[0]===d.coil[1])return '線圈兩端不能是同一隻腳';
  const P=d.p.filter(q=>q&&(q[0]||q[1]||q[2]));if(!P.length)return '至少要有一極接點';
  if(P.length>R.poles)return `${R.pins}P 電驛實物只有 ${R.poles} 極（${R.poles} 個共點），不能定義 ${P.length} 極`;
  d.coil.forEach(x=>used.add(x));
  for(let i=0;i<P.length;i++){const [c,a,b]=P[i];if(!ok(c))return `第 ${i+1} 極沒有選共點`;if(!a&&!b)return `第 ${i+1} 極至少要有 a 或 b 接點`;
    for(const x of [c,a,b]){if(!x)continue;if(!ok(x))return `第 ${i+1} 極腳位不對`;if(used.has(x))return `腳位 ${x} 重複使用了（每隻腳只能有一個用途）`;used.add(x);}}
  return '';}
function ryDef(el){const R=RYDEF[el.type];if(!R)return null;const p=el.props||{};if(p.pset==='custom'&&p.pdef&&!ryCheck(el.type,p.pdef))return p.pdef;return R.pre[p.pset]||R.pre.omron;}
function coilOf(el){const d=ryDef(el);return d?d.coil:DEF[el.type].coil;}
function ryTxt(el){const d=ryDef(el),P=d.p.filter(q=>q&&q[0]);return {coil:`線圈 ${d.coil[0]}-${d.coil[1]}`,com:'共點 '+P.map(q=>q[0]).join(' '),a:P.filter(q=>q[1]).map(q=>q[0]+'-'+q[1]).join('　'),b:P.filter(q=>q[2]).map(q=>q[0]+'-'+q[2]).join('　')};}
/* 端子台大小（照正泰 CHINT TB 系列型錄：外形長 L、寬 D；極距由各極數的 L 算出）。螺絲大小 15A 照台灣賣場標示 M3.5，其餘照常見規格推定 */
const TBS={15:{p:9,d:22.2,e:13.75,m:'3.5'},25:{p:12,d:30.5,e:15.75,m:'4'},45:{p:16.5,d:38,e:18.75,m:'5'},60:{p:18,d:38,e:19.5,m:'5'},100:{p:22,d:43.5,e:21.25,m:'6'}};
function tbK(el){const k=el&&el.props&&el.props.tbs;return TBS[k]?String(k):'25';}
function tbG(el){const k=tbK(el),T=TBS[k],n=+el.props.n||6;return {k,n,p:T.p,d:T.d,e:T.e,L:(n-1)*T.p+2*T.e,y:i=>T.e+(i-1)*T.p};}
/* 軌道式小型端子台：只能卡 TS15 小軌道，黑色本體，一極一片，上下各一顆 M3 螺絲。
   Chang 11/15：只能卡 TS15、比 TS15 小一點、黑色。推定尺寸：每片寬 6.2 mm、長 13 mm（比 15 mm 軌道窄一點），兩端端板各 2 mm */
const TBRL=13,TBRP=6.2;
function tbrG(el){const n=+el.props.n||6;return {n,L:TBRL,W:n*TBRP+4};}
/* 組合式端子台（卡 TS35）：照町洋 Dinkle DK-N 系列型錄。一片一極，上下各一顆螺絲，同一片上下互通，最右邊一片端板。
   每片厚／長（順著軌道量厚、跨過軌道量長）：DK2.5N 5.1×40.7、DK4N 6.1×40.7、DK10N 10×42.9（型錄）；DK6N 8.1×42.9（推的）。
   螺絲離兩端 0.2L（推的）、端板 1.5 mm（推的）、螺絲 2.5／4 用 M3、6／10 用 M4（推的）。 */
/* 螺絲：Chang 2026-12-19 拍照確認日規黑色組合式是 M4 → 2.5、4 也改 M4 */
const TBD={'2.5':{n:'2.5 mm²（DK2.5N 型）',p:5.1,L:40.7,m:'4'},'4':{n:'4 mm²（DK4N 型）',p:6.1,L:40.7,m:'4'},'6':{n:'6 mm²（DK6N 型）',p:8.1,L:42.9,m:'4'},'10':{n:'10 mm²（DK10N 型）',p:10,L:42.9,m:'4'}};
/* 顏色：預設黑色（Chang 2026-12-19「組合式端子台應該是黑色的」），其他顏色還是可以選 */
const TBDC={bk:{n:'黑色',f:'#2a2d30',e:'#0f1112'},bg:{n:'米色',f:'#cdbf9c',e:'#8f845f'},gy:{n:'灰色',f:'#9ea3a7',e:'#6b7176'},bu:{n:'藍色（N 中性線）',f:'#3f78c4',e:'#264d82'},yg:{n:'黃綠（PE 接地）',f:'#d8c63a',e:'#2f8a3e'}};
const TBDE=1.5;
/* 畫面放大：每片照型錄 5.1 mm 畫太窄、螺絲擠在一起（Chang 2026-12-19「太窄了」）→ 只把每片厚度放大 1.8 倍（Chang 又說再大一點點）（推的，跟 NFB、按鈕的畫面放大一樣），長度照型錄 */
const TBDX=1.8;
/* 固定座（端子台兩端的擋塊，卡在 TS35 軌道上夾住整排不讓它滑）：獨立一個器具，自己放在端子兩端（Chang 2026-12-19：要分開，不然中間不能插接地端子）。
   厚 9.5 mm（不放大；Chang：不用那麼厚）、固定螺絲在上面（Chang）、高跟端子片一樣 40.7 mm（照常見 E/UK 型，推的；Chang：原本太小顆）；黑色本體，只有中間固定螺絲是灰色（Chang） */
const TBDS=9.5,TBSX=1.3;/* 固定座畫面放大 1.3 倍（Chang：9.5 不放大太薄、1.8 太厚，再寬一點點） */
/* 歐規固定座（E/UK 型，Chang 2026-12-19 要另外一個）：灰色、厚 9.5 mm 照實際不放大（UK 端子片也不放大）、高跟 UK 端子片一樣 42.5 mm（推的） */
function tbsUK(el){return !!el&&(el.type==='tbsu'||(el.props&&el.props.kind==='uk'));}
function tbsSz(el){return tbsUK(el)?{w:Math.round(TBDS*MMK),h:Math.round(42.5*MMK)}:{w:Math.round(TBDS*TBSX*MMK),h:Math.round(40.7*MMK)};}
function tbdStop(x,h,K,lk,W0,uk){const W=W0||TBDS*TBSX*K,H=h,cx=x+W/2,cy=H*.22,f=uk?['#9ea3a7','#5f666c','#868c91']:['#2a2d30','#0f1112','#1c1e20'];
  return `<path d="M${x+1} ${H-1}V${W*.3}L${x+W*.3} 1H${x+W*.7}L${x+W-1} ${W*.3}V${H-1}Z" fill="${f[0]}" stroke="${f[1]}" stroke-width=".9"/>`
   +`<rect x="${x+W*.2}" y="${H*.42}" width="${W*.6}" height="${H*.48}" rx="1" fill="${f[2]}" stroke="${f[1]}" stroke-width=".5"/>`
   +`<circle cx="${cx}" cy="${cy}" r="${W*.28}" fill="#b9bec2" stroke="#3b4045" stroke-width=".8"/>${lk?`<path d="M${cx} ${cy-W*.17}V${cy+W*.17}"`:`<path d="M${cx-W*.17} ${cy}H${cx+W*.17}"`} stroke="#3b4045" stroke-width="1.2"/>`;}/* 一字螺絲：鬆開時橫的、鎖緊時直的 */
DEF.tbs={name:'端子台固定座（卡 TS35）',tag:'',size:el=>tbsSz(el),terms:()=>[],sw:()=>[],
  draw(el,s){const z=tbsSz(el);return tbdStop(0,z.h,MMK,!!el.props.locked,z.w,tbsUK(el));}};
DEF.tbsu=Object.assign({},DEF.tbs,{name:'歐規端子台固定座（E/UK 型）'});
/* 歐規端子台（UK 型，箱型端子，卡 TS35）：Chang 2026-12-19 要加。跟組合式端子片同一套（可以貼在一起、共用固定座、同一組），
   差別：箱型端子（線從側面插進壓板下，只能插管型端子或裸線）、預設灰色。尺寸照 Phoenix UK 系列：每片厚 5.2／6.2／8.2／10.2、長 42.5 mm（記得的型錄數字，推的）；螺絲 M3／M3／M4／M4（推的） */
/* 螺絲：Chang 2026-12-19「一字的、3.5 的」→ 2.5、4 改 M3.5 一字 */
const TBU={'2.5':{n:'2.5 mm²（UK 2.5 B 型）',p:5.2,L:42.5,m:'3.5'},'4':{n:'4 mm²（UK 5 N 型）',p:6.2,L:42.5,m:'3.5'},'6':{n:'6 mm²（UK 6 N 型）',p:8.2,L:42.5,m:'4'},'10':{n:'10 mm²（UK 10 N 型）',p:10.2,L:42.5,m:'4'}};
function tbdUK(el){return !!el&&(el.type==='tbu'||(el.props&&el.props.kind==='uk'));}
function tbdT(el){return tbdUK(el)?TBU:TBD;}
function tbdK(el){const k=el&&el.props&&el.props.sz;return tbdT(el)[k]?k:'2.5';}
function tbdC(el){const k=el&&el.props&&el.props.col;return TBDC[k]?k:tbdUK(el)?'gy':'bk';}
function tbdG(el){const T=tbdT(el)[tbdK(el)],n=+el.props.n||6,X=tbdUK(el)?1.15:TBDX;/* UK 型：照片上比旁邊 M4 的日規組合式窄很多，照型錄畫又太小 → 放大 1.1 倍（Chang：再寬一點點 → 縮小一點點 → 定 1.15） */return {n,p:T.p*X,L:T.L,W:n*T.p*X+TBDE};}
DEF.tbd={name:'組合式端子台（卡 TS35）',g:4,tag:'TB',size:el=>{const g=tbdG(el);return {w:Math.round(g.W*MMK),h:Math.round(g.L*MMK)};},
  terms:el=>{const g=tbdG(el),r=[],h=g.L*MMK,dy=g.L*0.2*MMK;for(let i=1;i<=g.n;i++){const x=Math.round((i-.5)*g.p*MMK),uk=tbdUK(el),ss=uk?Math.min(.7,(g.p*MMK-4)/16):Math.min(1,(g.p*MMK-1.5)/16),o=uk?{ss,slot:1}:{ss};/* UK 型：螺絲畫小、一字（Chang） */r.push(Object.assign({id:i+'a',x,y:Math.round(dy),dir:-1,lbl:''},o),Object.assign({id:i+'b',x,y:Math.round(h-dy),dir:1,lbl:''},o));}return r;},
  sw:el=>{const n=+el.props.n||6,r=[];for(let i=1;i<=n;i++)r.push([i+'a',i+'b',1]);return r;},
  draw(el,s){const g=tbdG(el),K=MMK,P=g.p*K,w=g.W*K,h=g.L*K,C=TBDC[tbdC(el)],O=0;let m='';
   for(let i=1;i<=g.n;i++){const x0=O+(i-1)*P;
     m+=`<rect x="${x0+.3}" y="0" width="${P-.6}" height="${h}" rx="1.5" fill="${C.f}" stroke="${C.e}" stroke-width=".9"/>`
      +`<rect x="${x0+P*.18}" y="${h*.36}" width="${P*.64}" height="${h*.28}" rx="1" fill="#f2f2ee" stroke="${C.e}" stroke-width=".5"/>`
      +`<text x="${x0+P/2}" y="${h/2+3}" text-anchor="middle" style="font:700 ${Math.min(8,P*.55)}px var(--font-body);fill:#1d1f21">${esc(tbLbl(el,i))}</text>`
      +(tbdUK(el)?[h*.2,h*.8].map(cy=>{const q=Math.min(.7,(P-4)/16)*8+1.5;/* 螺絲凹槽：剛好包住小螺絲（Chang：黑框太大） */return `<rect x="${x0+P/2-q}" y="${cy-q}" width="${2*q}" height="${2*q}" rx="1" fill="#1b1d1f" opacity=".45"/>`;}).join('')+`<rect x="${x0+P*.2}" y="1.5" width="${P*.6}" height="${h*.06}" rx=".8" fill="#111"/><rect x="${x0+P*.2}" y="${h-1.5-h*.06}" width="${P*.6}" height="${h*.06}" rx=".8" fill="#111"/>`:'')/* UK：螺絲在凹槽裡、兩端是箱型端子的插線口 */
      +(tbdC(el)==='yg'?`<path d="M${x0+1} ${h*.12}h${P-2}M${x0+1} ${h*.88}h${P-2}" stroke="#2f8a3e" stroke-width="${h*.05}"/>`:'');}
   m+=`<rect x="${O+g.n*P}" y="1" width="${TBDE*K}" height="${h-2}" rx="1" fill="${C.f}" stroke="${C.e}" stroke-width=".6" opacity=".85"/>`;
   const ch=tbdChain(el);if(ch[0]!==el)return m;/* 同一組只在最前面那片標名稱，整組置中 */const cw=ch.reduce((t,e)=>t+tbdG(e).W*K,0);
   return m+TX(cw/2,-6,esc(el.props.tag)+' <tspan font-size="8">TS35 '+tbdT(el)[tbdK(el)].n.replace(/（.*/,'')+'</tspan>','tg olbl',' font-size="11"');}};
/* 加器具清單用：放下去會變成 tbd（props.kind='uk'），這樣才能跟組合式端子片貼在一起、同一組 */
DEF.tbu=Object.assign({},DEF.tbd,{name:'歐規端子台（UK 型，卡 TS35）'});
DEF.tbr={name:'軌道式小型端子台（卡 TS15）',g:4,tag:'TB',size:el=>{const g=tbrG(el);return {w:Math.round(g.W*MMK),h:Math.round(g.L*MMK)};},
  terms:el=>{const g=tbrG(el),r=[],h=g.L*MMK,dy=g.L*0.2*MMK;for(let i=1;i<=g.n;i++){const x=Math.round((2+(i-.5)*TBRP)*MMK);r.push({id:i+'a',x,y:Math.round(dy),dir:-1,lbl:''},{id:i+'b',x,y:Math.round(h-dy),dir:1,lbl:''});}return r;},
  sw:el=>{const n=+el.props.n||6,r=[];for(let i=1;i<=n;i++)r.push([i+'a',i+'b',1]);return r;},
  draw(el,s){const g=tbrG(el),K=MMK,w=g.W*K,h=g.L*K;let m=`<rect x="0" y="1" width="${2*K}" height="${h-2}" rx="1" fill="#2a2d30"/><rect x="${w-2*K}" y="1" width="${2*K}" height="${h-2}" rx="1" fill="#2a2d30"/>`;
   for(let i=1;i<=g.n;i++){const x0=(2+(i-1)*TBRP)*K;m+=`<rect x="${x0+.3}" y="0" width="${TBRP*K-.6}" height="${h}" rx="1.2" fill="#16181a" stroke="#3a3e42" stroke-width=".8"/>`;}
   let lb='';for(let i=1;i<=g.n;i++){const x0=(2+(i-1)*TBRP)*K;lb+=TX(x0+TBRP*K/2,-3,tbLbl(el,i),'clt',' font-size="8"');}
   return m+lb+TX(w/2,-14,esc(el.props.tag)+' <tspan font-size="8">TS15 軌道式</tspan>','tg olbl',' font-size="11"');}};
const BRN={shihlin:'士林',teco:'東元',mitsubishi:'三菱',fuji:'富士',schneider:'施耐德',abb:'ABB',siemens:'西門子',omron:'歐姆龍'};
const BPAL={
 teco:'--case:#efefeb;--case2:#dedfd9;--caseEdge:#9b9c95;--caseInk:#26292c;--face:#1e2124;--faceInk:#e8e8e2;--pocket:#2a2c2e;--thBody:#ecece7;--thLine:#c9cac3;--thRib:#d9dad3;--thInk:#4d5257',
 mitsubishi:'--case:#e7e1d0;--case2:#d6cfba;--caseEdge:#9d9681;--caseInk:#2b2a26;--face:#1c1d1f;--faceInk:#efeadb;--pocket:#2c2b28;--thBody:#e4ddca;--thLine:#c7bfa8;--thRib:#d3cbb5;--thInk:#4f4b40',
 fuji:'--case:#ececea;--case2:#d8d9d6;--caseEdge:#9a9b97;--caseInk:#24272a;--face:#1d2023;--faceInk:#e9ece8;--pocket:#2a2c2e;--acc:#3aa655;--thBody:#e9e9e6;--thLine:#c8c9c5;--thInk:#4d5257',
 schneider:'--case:#2b2f33;--case2:#202427;--caseEdge:#0e1012;--caseInk:#e8ecef;--face:#1b1e21;--faceInk:#e8ecef;--pocket:#111315;--acc:#3dcd58;--thBody:#2b2f33;--thLine:#3a3f44;--thInk:#c9d0d5',
 abb:'--case:#d9dbdc;--case2:#cfd2d3;--caseEdge:#8c9194;--caseInk:#1e2124;--face:#2d3034;--faceInk:#eef0f1;--pocket:#151719;--acc:#ff000f;--thBody:#3a3e42;--thLine:#4a4f54;--thInk:#d5dadd',
 siemens:'--case:#3d4349;--case2:#30353a;--caseEdge:#14171a;--caseInk:#e9edf0;--face:#2c3136;--faceInk:#e9edf0;--pocket:#15181b;--acc:#00a0a0;--thBody:#3d4349;--thLine:#4c535a;--thInk:#d3d9dd',
 omron:'--case:#e9e9e5;--case2:#d6d7d2;--caseEdge:#9a9b96;--caseInk:#25282b;--face:#cfd2ce;--faceInk:#25282b;--pocket:#2a2c2e;--acc:#3a6fb8;--thBody:#e6e6e2;--thLine:#c6c7c2;--thInk:#4d5257'};
function mkH(L){return L.map(([a,b])=>[+((a+b)/2).toFixed(a<1?3:a<10?2:1),a,b]);}
const MCM={
 shihlin:{st:'jp',d:'S-P21',m:[['S-P11',12,.92,'a'],['S-P12',12,.92,'ab'],['S-P16',16,.96,'ab'],['S-P21',24,1,'ab'],['S-P25',26,1,'ab'],['S-P35T',35,1.1,'ab'],['S-P40T',44,1.1,'ab'],['S-P50T',58,1.22,'ab'],['S-P60T',68,1.22,'ab']]},
 teco:{st:'teco',d:'CU-22',m:[['CU-11',12,.92,'a'],['CU-12',12,.92,'ab'],['CU-16',16,.96,'a'],['CU-17',16,.96,'ab'],['CU-18',18,.96,'ab'],['CU-22',22,1,'ab'],['CU-32R',32,1.1,'ab'],['CU-38',38,1.1,'ab'],['CU-50R',50,1.22,'ab'],['CU-65R',65,1.22,'ab']]},
 mitsubishi:{st:'jp',d:'S-T21',m:[['S-T10',11,.92,'a'],['S-T12',13,.92,'ab'],['S-T20',18,.96,'ab'],['S-T21',25,1,'abba'],['S-T25',30,1,'abba'],['S-T32',32,1.1,'abba'],['S-T35',40,1.1,'abba'],['S-T50',55,1.22,'abba'],['S-T65',65,1.22,'abba']]},
 fuji:{st:'iec',d:'SC-E05',m:[['SC-E02',9,.92,'a'],['SC-E03',12,.92,'a'],['SC-E04',18,.96,'ab'],['SC-E05',25,1,'ab'],['SC-E1',32,1.1,'ab'],['SC-E2',40,1.1,'ab'],['SC-E2S',50,1.22,'ab'],['SC-E3',65,1.22,'ab']]},
 schneider:{st:'iec',d:'LC1D25',m:[['LC1D09',9,.92,'ab'],['LC1D12',12,.92,'ab'],['LC1D18',18,.96,'ab'],['LC1D25',25,1,'ab'],['LC1D32',32,1.05,'ab'],['LC1D38',38,1.05,'ab'],['LC1D40A',40,1.22,'ab'],['LC1D50A',50,1.22,'ab'],['LC1D65A',65,1.22,'ab']]},
 abb:{st:'iec',d:'AF26',m:[['AF09',9,.92,'a'],['AF12',12,.92,'a'],['AF16',18,.92,'a'],['AF26',26,1,'a'],['AF30',32,1,'a'],['AF38',38,1,'a'],['AF40',40,1.22,'ab'],['AF52',53,1.22,'ab'],['AF65',65,1.22,'ab']]},
 siemens:{st:'iec',d:'3RT2026',m:[['3RT2015',7,.92,'a'],['3RT2016',9,.92,'a'],['3RT2017',12,.92,'a'],['3RT2018',16,.92,'a'],['3RT2023',9,1,'ab'],['3RT2024',12,1,'ab'],['3RT2025',17,1,'ab'],['3RT2026',25,1,'ab'],['3RT2027',32,1,'ab'],['3RT2028',38,1,'ab']]},
 omron:{st:'iec',d:'J7KNA-23',m:[['J7KNA-09',9,.92,'a'],['J7KNA-12',12,.92,'a'],['J7KNA-18',18,.92,'a'],['J7KNA-23',23,.92,'a']]}};
const MCLEGM={12:'S-P12',16:'S-P16',24:'S-P21',26:'S-P25',35:'S-P35T',44:'S-P40T',58:'S-P50T',68:'S-P60T'};
function mcModel(el){const p=(el&&el.props)||{},b=MCM[p.brand]?p.brand:'shihlin',B=MCM[b];let r=B.m.find(x=>x[0]===p.mdl);
  if(!r&&b==='shihlin'&&p.amp)r=B.m.find(x=>x[0]===MCLEGM[mcAmpN(p.amp)]);if(!r)r=B.m.find(x=>x[0]===B.d)||B.m[0];
  return {b,st:B.st,m:r[0],a:r[1],k:r[2],aux:r[3],n:r[3].length};}
const T18=[[0.1,0.16],[0.14,0.22],[0.2,0.32],[0.28,0.42],[0.4,0.6],[0.55,0.85],[0.7,1.1],[1,1.6],[1.4,2.2],[1.7,2.6],[2,3],[2.8,4.4],[4,6],[5.2,8],[7,11],[9,13],[12,18]];
const THB={
 shihlin:{st:'jp',m:{}},
 mitsubishi:{st:'jp',m:{'TH-T18':{k:.92,fit:['S-T10','S-T12','S-T20'],h:mkH(T18)},'TH-T25':{k:1,fit:['S-T21','S-T25'],h:mkH(T18.concat([[18,26]]))},'TH-T50':{k:1.1,fit:['S-T32','S-T35','S-T50'],h:mkH([[12,18],[18,26],[24,36],[28,40],[34,50]])},'TH-T65':{k:1.22,fit:['S-T65'],h:mkH([[28,40],[34,50],[45,65]])}}},
 teco:{st:'teco',m:{'RHU-10/1':{k:1,fit:['CU-11','CU-12','CU-16','CU-17','CU-18','CU-22','CU-32R'],h:mkH([[0.1,0.16],[0.16,0.25],[0.25,0.4],[0.4,0.63],[0.63,1],[1,1.6],[1.6,2.5],[2.5,4],[4,6],[5.5,8],[7,10],[9,12.5],[12,16],[16,20],[20,25],[24,30]])},'RHU-80/1':{k:1.1,fit:['CU-18','CU-22','CU-32R'],h:mkH([[25,36]])},'RHU-80/4':{k:1.1,fit:['CU-38'],h:mkH([[25,36],[34,47]])},'RHU-10/2':{k:1.1,fit:['CU-38'],h:mkH([[12.5,16],[16,20],[20,25],[24,32],[30,38]])},'RHU-80/3':{k:1.22,fit:['CU-50R','CU-65R'],h:mkH([[36,50],[45,65],[60,80],[75,90]])}}},
 fuji:{st:'iec',m:{'TK-E02':{k:1,fit:['SC-E02','SC-E03','SC-E04','SC-E05'],h:mkH([[0.1,0.15],[0.15,0.24],[0.24,0.36],[0.34,0.52],[0.48,0.72],[0.64,0.96],[0.8,1.2],[0.95,1.45],[1.4,2.2],[1.7,2.6],[2.2,3.4],[2.8,4.2],[4,6],[5,8],[6,9],[7,11],[9,13],[12,18],[16,22],[20,25]])},'TK-E2':{k:1.1,fit:['SC-E1','SC-E2','SC-E2S'],h:mkH([[12,18],[16,22],[20,25],[24,36],[28,40],[34,50]])},'TK-E3':{k:1.22,fit:['SC-E3'],h:mkH([[24,36],[34,50],[45,65]])}}},
 schneider:{st:'iec',m:{'LRD':{k:1,fit:['LC1D09','LC1D12','LC1D18','LC1D25','LC1D32','LC1D38'],h:mkH([[0.1,0.16],[0.16,0.25],[0.25,0.4],[0.4,0.63],[0.63,1],[1,1.6],[1.6,2.5],[2.5,4],[4,6],[5.5,8],[7,10],[9,13],[12,18],[16,24],[23,32],[30,38]])},'LRD3':{k:1.22,fit:['LC1D40A','LC1D50A','LC1D65A'],h:mkH([[17,25],[23,32],[30,40],[37,50],[48,65]])}}},
 abb:{st:'iec',m:{'TF42':{k:1,fit:['AF09','AF12','AF16','AF26','AF30','AF38'],h:mkH([[0.1,0.13],[0.13,0.17],[0.17,0.23],[0.23,0.31],[0.31,0.41],[0.41,0.55],[0.55,0.74],[0.74,1],[1,1.3],[1.3,1.7],[1.7,2.3],[2.3,3.1],[3.1,4.2],[4.2,5.7],[5.7,7.6],[7.6,10],[10,13],[13,16],[16,20],[20,24],[24,29],[29,35],[35,38]])},'TF65':{k:1.22,fit:['AF40','AF52','AF65'],h:mkH([[22,28],[28,33],[33,40],[40,47],[47,57],[57,67]])}}},
 siemens:{st:'iec',m:{'3RU2116':{k:.92,fit:['3RT2015','3RT2016','3RT2017','3RT2018'],h:mkH([[0.11,0.16],[0.14,0.2],[0.18,0.25],[0.22,0.32],[0.28,0.4],[0.35,0.5],[0.45,0.63],[0.55,0.8],[0.7,1],[0.9,1.25],[1.1,1.6],[1.4,2],[1.8,2.5],[2.2,3.2],[2.8,4],[3.5,5],[4.5,6.3],[5.5,8],[7,10],[9,12.5],[11,16]])},'3RU2126':{k:1,fit:['3RT2023','3RT2024','3RT2025','3RT2026','3RT2027','3RT2028'],h:mkH([[1.8,2.5],[2.2,3.2],[2.8,4],[3.5,5],[4.5,6.3],[5.5,8],[7,10],[9,12.5],[11,16],[14,20],[17,22],[20,25],[23,28],[27,32],[30,36],[34,40]])}}},
 omron:{st:'iec',m:{'J7TKN-A':{k:.92,fit:['J7KNA-09','J7KNA-12','J7KNA-18','J7KNA-23'],h:mkH([[0.12,0.18],[0.18,0.27],[0.27,0.4],[0.4,0.6],[0.6,0.9],[0.8,1.2],[1.2,1.8],[1.8,2.7],[2.7,4],[4,6],[5,8],[6,9],[8,11],[10,14],[13,18],[17,23]])}}}};

const THK={'TH-P12':0.92,'TH-P20':1.0,'TH-P20TA':1.1,'TH-P60':1.22,'TH-P60TA':1.22},THK2={'TH-P12':0.86,'TH-P18':0.9,'TH-P20':1.0,'TH-P20TA':1.1,'TH-P60':1.22,'TH-P60TA':1.22};/* P20 以後的分離式尺寸比例借直插式的（推的） */
function scOf(el){if(!el||!el.props)return 1;if(el.type==='mc')return mcModel(el).k;if(el.type==='thr')return (THB[thBrand(el)].m[thModel(el)]||{}).k||1;if(el.type==='thr2')return th2Std(el)?(THK2[el.props.model||'TH-P18']||0.9):0.9;return 1;}
