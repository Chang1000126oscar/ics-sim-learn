/* ───── 通用品牌框架（MC／TH-RY 以外）─────
   BRT[器具類型][品牌] = {d:預設型號, m:[[型號, {mm:[寬,高], p:極距mm, ty:螺絲中心離上下緣mm, ...}]], src:依據}
   沒選品牌（brand 空白）＝維持原本的通用外觀；選了品牌就照型錄的實際尺寸（MMK＝2.8 單位/mm，跟軌道、線槽、MC 同一個比例）。 */
const MMK=2.8;
const NFBGEO=(w2,w3,w4,h,pt,ty)=>({1:null,2:{mm:[w2,h],p:pt,ty},3:{mm:[w3,h],p:pt,ty},4:{mm:[w4,h],p:pt,ty}});
/* G(高, 極距, 螺絲離上下緣, {極數:寬}) */
const G=(h,pt,ty,ws)=>{const o={};for(const k in ws)if(ws[k])o[k]={mm:[ws[k],h],p:pt,ty};return o;};
const ATS=[15,20,30,40,50],ATM=[3,4,5,6,10,16,20,25,32,40,50,63];
const RGG=[[1,1.6],[1.6,2.5],[2.5,4],[4,6.3],[6,10],[9,14],[13,18],[17,23],[20,25],[24,32]];
const BRT={
 nfb:{
  shihlin:{d:'NF-50CN',look:'shihlin',src:'士林 NF 系列型錄（慶豐自動控制、士林牌價表）：NF-50CN 2P/3P/4P 寬 50/75/100、高 130 mm；BH 型 1P/2P/3P 寬 25/50/75、高 95 mm（政順電機）',
   m:[['NF-50CN',{af:50,at:[10,15,20,30,40,50],g:G(130,25,14,{2:50,3:75,4:100})}],
      ['NF-100CN',{af:100,at:[15,20,30,40,50,60,75,100],g:G(130,25,14,{2:50,3:75,4:100})}],
      ['BH',{af:100,bh:1,at:[10,15,20,30,40,50,60,75,100],g:G(95,25,11,{1:25,2:50,3:75})}],
      /* BHA 軌道式小型斷路器：每極 18 mm（DIN 模組）、高 85 mm＝推的（只查到規格：1～63A、絞線 16 mm²／單芯 25 mm²）；端子在殼裡（箱型端子），從上下的孔插線 */
      ['BHA',{af:63,inf:1,at:[6,10,16,20,25,32,40,50,63],g:{1:{mm:[18,85],din:1,ty:8,xt:[9],xb:[9],hx:9},2:{mm:[36,85],din:1,ty:8,xt:[9,27],xb:[9,27],hx:18},3:{mm:[54,85],din:1,ty:8,xt:[9,27,45],xb:[9,27,45],hx:27},4:{mm:[72,85],din:1,ty:8,xt:[9,27,45,63],xb:[9,27,45,63],hx:36}}}]]},
  teco:{d:'TO-50EC',look:'teco',src:'東元 TO 系列型錄：TO-50E 2P 寬 50、TO-50EC 3P 寬 75，高 130 mm、安裝孔距 25 mm（克萊斯）',
   m:[['TO-50EC',{af:50,at:ATS,g:G(130,25,14,{3:75})}],['TO-50E',{af:50,at:ATS,g:G(130,25,14,{2:50})}]]},
  mitsubishi:{d:'NF63-CV',look:'mitsu',src:'三菱 WS-V 型錄：NF63-CV 2P/3P/4P 寬 50/75/100、高 130 mm，極距 25 mm；NF125 3P 寬 90 mm（螺絲離上下緣的距離是推的）',
   m:[['NF63-CV',{af:63,at:ATM,g:G(130,25,14,{2:50,3:75,4:100})}],
      ['NF63-SV',{af:63,at:ATM,g:G(130,25,14,{2:50,3:75,4:100})}],
      ['NF125-CV',{af:125,at:[50,63,80,100,125],g:G(130,30,15,{3:90})}]]},
  fuji:{d:'BW50EAG',look:'fuji',src:'富士 G-TWIN BW 系列（MISUMI 規格表）：BW50EAG／BW100EAG 2P 寬 50、3P 寬 75、高 100、深 84 mm（極距 25、螺絲位置是推的）',
   m:[['BW50EAG',{af:50,at:[5,10,15,20,30,40,50],g:G(100,25,12,{2:50,3:75})}],['BW100EAG',{af:100,at:[50,60,75,100],g:G(100,25,12,{3:75})}]]},
  schneider:{d:'EZC100N',look:'schneider',src:'施耐德 EasyPact EZC100 型錄：3P 寬 75、高 130、深 60 mm，接線極距 25 mm',
   m:[['EZC100N',{af:100,at:[15,20,25,30,40,50,60,75,100],g:G(130,25,14,{3:75})}],['EZC100H',{af:100,at:[15,20,25,30,40,50,60,75,100],g:G(130,25,14,{3:75})}]]},
  abb:{d:'XT1B 160',look:'abb',src:'ABB Tmax XT 型錄：XT1 3P 寬 76.2、4P 寬 101.6、高 130 mm，極距 25 mm',
   m:[['XT1B 160',{af:160,at:[16,20,25,32,40,50,63,80,100,125,160],g:G(130,25,14,{3:76.2,4:101.6})}]]},
  siemens:{d:'3VA1 100',look:'siemens',src:'西門子 3VA1 型錄（LV10）：1P/2P/3P/4P 寬 25.4/50.8/76.2/101.6、高 130 mm',
   m:[['3VA1 100',{af:100,at:[16,20,25,32,40,50,63,80,100],g:G(130,25.4,14,{1:25.4,2:50.8,3:76.2,4:101.6})}]]}
 },
 /* 漏電斷路器：台灣、日本是塑殼型（跟 NFB 同框架）；歐規常見的是軌道型 RCBO（Vigi 外掛或一體式）。
    din:1 的是 DIN 軌道模組：xt／xb＝上下端子離左緣 mm，hx＝把手中心，vx＝Vigi 分隔線。inf:1＝尺寸是推的 */
 elb:{
  shihlin:{d:'NV50-SN',look:'shihlin',src:'士林 NV 漏電斷路器型錄（2021.08）：NV50-SN 3P 寬 75、高 130、孔距 25；NV100-CN 3P 寬 90、高 155、孔距 30。NVB-50L 2P（分電盤用）尺寸是照 BH 框架推的',
   m:[['NV50-SN',{af:50,at:[15,20,30,40,50],ma:30,g:G(130,25,14,{3:75})}],
      ['NV100-CN',{af:100,at:[60,75,100],ma:30,g:G(155,30,16,{3:90})}],
      ['NVB-50L',{af:50,at:[15,20,30,40,50],ma:30,inf:1,g:G(95,25,11,{2:50})}]]},
  teco:{d:'TLB-63L1',look:'teco',src:'東元 TLB-63L1 2P/3P 63AF、30mA（東元 RoHS 規格表）；找不到外型尺寸，照同級 50/63AF 塑殼推 2P 寬 50、3P 寬 75、高 130',
   m:[['TLB-63L1',{af:63,at:[15,20,30,40,50,60,63],ma:30,inf:1,g:G(130,25,14,{2:50,3:75})}]]},
  mitsubishi:{d:'NV63-CV',look:'mitsu',src:'三菱 WS-V 型錄：NV63-CV 跟 NF63-CV 同外形，3P 寬 75、高 130、深 68；2P 是用 3P 框架、中間極空著（極距 50 是推的）；NV125-CV 3P 寬 90',
   m:[['NV63-CV',{af:63,at:[10,15,20,30,40,50,60],ma:30,g:Object.assign(G(130,25,14,{3:75}),G(130,50,14,{2:75}))}],
      ['NV125-CV',{af:125,at:[50,60,75,100,125],ma:30,g:G(130,30,15,{3:90})}]]},
  fuji:{d:'EW50EAG',look:'fuji',src:'富士 G-TWIN EW 系列（MISUMI 規格表）：EW50EAG／EW100EAG 3P 寬 75、高 100、深 84，ELB 跟 MCCB 同尺寸；EW50AAG 2P 寬 50（照取付台尺寸推）',
   m:[['EW50EAG',{af:50,at:[5,10,15,20,30,40,50],ma:30,g:G(100,25,12,{3:75})}],
      ['EW100EAG',{af:100,at:[75,100],ma:30,g:G(100,25,12,{3:75})}],
      ['EW50AAG',{af:50,at:[10,15,20,30,40,50],ma:30,inf:1,g:G(100,25,12,{2:50})}]]},
  schneider:{d:'iC60N+Vigi',look:'din',src:'施耐德 Acti9：iC60N 3P 寬 54（每極 18）＋Vigi iC60 3P 63A 寬 63（7 模組）＝合計 117、高 91；2P＝iC60N 2P 36＋Vigi 2P 63A 36。Vigi 下方出線的端子間距是推的',
   m:[['iC60N+Vigi',{af:63,at:[6,10,16,20,25,32,40,50,63],ma:30,g:{
      3:{mm:[117,91],din:1,ty:8,xt:[9,27,45],xb:[64.5,85.5,106.5],hx:27,vx:54},
      2:{mm:[72,91],din:1,ty:8,xt:[9,27],xb:[45,63],hx:18,vx:36}}}]]},
  abb:{d:'DS202C',look:'din',src:'ABB System pro M compact DS202C：2P RCBO、2 模組、寬 35、高 85、深 69 mm（ABB 型錄）。ABB 三相的是 DS203NC 3P+N，要接 N，這裡的 3P ELB 沒有 N 所以不列',
   m:[['DS202C',{af:40,at:[6,10,13,16,20,25,32,40],ma:30,g:{2:{mm:[35,85],din:1,ty:8,xt:[8.75,26.25],xb:[8.75,26.25],hx:17.5}}}]]}
 },
 /* 馬達保護斷路器（手動馬達啟動器）：全部 45 mm 寬、三極；rg＝設定電流的檔位（Ir 下限～上限 A），act＝操作方式 */
 mpcb:{
  teco:{d:'TMS-32S',look:'teco',src:'東元 TMS 型錄：TMS-32S 寬 45 mm、最大 32A，旋鈕式；高度、檔位照同級 45 mm 機種推',
   m:[['TMS-32S',{af:32,at:[],act:'rot',inf:1,rg:RGG,g:G(90,14,7,{3:45})}]]},
  mitsubishi:{d:'MMP-T32',look:'mitsu',src:'三菱 MMP-T32 旋鈕式；網路上找不到外形尺寸，照同級 45×90 推',
   m:[['MMP-T32',{af:32,at:[],act:'rot',inf:1,rg:RGG,g:G(90,14,7,{3:45})}]]},
  fuji:{d:'BM3RSB',look:'fuji',src:'富士 DUO BM3 型錄：BM3RSB 32AF 寬 45 mm、翹板把手（rocker）；BM3RHB 是旋鈕。高度照同級推',
   m:[['BM3RSB',{af:32,at:[],act:'rock',inf:1,rg:RGG,g:G(90,14,7,{3:45})}],['BM3RHB',{af:32,at:[],act:'rot',inf:1,rg:RGG,g:G(90,14,7,{3:45})}]]},
  schneider:{d:'GV2ME',look:'schneider',src:'施耐德 TeSys GV2ME：寬 44.5、高 89、深 78.2 mm，綠 I／紅 O 按鈕操作',
   m:[['GV2ME',{af:32,at:[],act:'btn',rg:RGG,g:G(89,14,7,{3:44.5})}]]},
  abb:{d:'MS116',look:'abb',src:'ABB MS116：寬 45、高 90、深 85.6 mm，旋鈕；尺寸圖端子間距 14 mm',
   m:[['MS116',{af:32,at:[],act:'rot',rg:[[1,1.6],[1.6,2.5],[2.5,4],[4,6.3],[6.3,10],[8,12],[10,16],[16,20],[20,25]],g:G(90,14,7,{3:45})}]]},
  siemens:{d:'3RV2011',look:'siemens',src:'西門子 SIRIUS 3RV2011（S00）：寬 45、高 97、深 97 mm，旋鈕',
   m:[['3RV2011',{af:16,at:[],act:'rot',rg:[[1.1,1.6],[1.4,2],[1.8,2.5],[2.2,3.2],[2.8,4],[3.5,5],[4.5,6.3],[5.5,8],[7,10],[9,12.5],[11,16]],g:G(97,14,7,{3:45})}]]}
 }};
const BRK=t=>/^nfb[1234]$/.test(t)?'nfb':/^elb2?$/.test(t)?'elb':t==='mpcb'?'mpcb':null,BRDEF={nfb:'mitsubishi',elb:'mitsubishi',mpcb:'schneider'};
const nfbPoles=t=>t==='elb'||t==='mpcb'?3:t==='elb2'?2:+t.slice(-1);
/* MPCB 設定電流：rg＝檔位 index，ir＝設定值 */
function mpRg(el){const R0=brModel(el);if(!R0)return [6,10];const L=R0.d.rg;let i=el.props.rg;if(i==null||!L[i])i=L.findIndex(r=>r[1]>=10);return L[i<0?L.length-1:i];}
function mpIr(el){const r=mpRg(el),v=+el.props.ir;return v>=r[0]&&v<=r[1]?v:r[1];}
function brOf(el){const k=BRK(el&&el.type),b=el&&el.props&&el.props.brand;if(!k)return '';const P=nfbPoles(el.type),has=x=>BRT[k][x]&&BRT[k][x].m.some(r=>r[1].g&&r[1].g[P]);if(has(b))return b;if(has(BRDEF[k]))return BRDEF[k];return Object.keys(BRT[k]).find(has)||BRDEF[k];}
function brModel(el){const k=BRK(el.type),b=brOf(el);if(!b)return null;const B=BRT[k][b];let r=B.m.find(x=>x[0]===el.props.mdl);
  const ok=r=>r&&r[1].g&&r[1].g[nfbPoles(el.type)];if(!ok(r))r=B.m.find(x=>x[0]===B.d&&ok(x))||B.m.find(ok);if(!r)return null;return {b,B,m:r[0],d:r[1],g:r[1].g[nfbPoles(el.type)]};}
function brModels(el){const k=BRK(el.type),b=brOf(el);if(!b)return [];return BRT[k][b].m.filter(r=>r[1].g&&r[1].g[nfbPoles(el.type)]);}
function brBrands(t){const k=BRK(t);if(!k)return [];return Object.keys(BRT[k]).filter(b=>BRT[k][b].m.some(r=>r[1].g&&r[1].g[nfbPoles(t)]));}
const BU=t=>MMK/(GSC[t]||1);
function dinBrDraw(el,s,R0){const K=BU(el.type),g=R0.g,w=g.mm[0]*K,h=g.mm[1]*K,ty=g.ty*K,cx=g.hx*K,ink='#2b2f33',edge='#8c9196';
  const on=s.on&&!s.tripped,y0=h*0.37,sh=h*0.33,hw=Math.min(30,(g.vx||g.mm[0])*K*0.26),hy=s.tripped?y0+sh/2:on?y0+14:y0+sh-14;
  let o=`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="3" fill="#eceeec" stroke="${edge}" stroke-width="1.2"/>`;
  /* 模組分隔線＋上下螺絲窗 */
  if(g.vx)o+=`<rect x="${g.vx*K}" y="1" width="${w-g.vx*K-1}" height="${h-2}" rx="3" fill="#e2e5e3" stroke="${edge}"/>`;
  o+=`<path d="M2 ${ty*2}H${w-2}M2 ${h-ty*2}H${w-2}" stroke="${edge}" stroke-width="0.8"/>`;
  /* 把手：軌道型是上下撥的扁把手 */
  o+=`<rect x="${cx-hw/2-3}" y="${y0}" width="${hw+6}" height="${sh}" rx="2" fill="#c9ccca" stroke="${edge}"/>`
   +`<rect x="${cx-hw/2}" y="${hy-11}" width="${hw}" height="22" rx="2" fill="${on?'#2c3034':'#3a3f44'}" stroke="#111"/>`
   +`<text x="${cx}" y="${y0-3}" text-anchor="middle" font-size="6" fill="${ink}">ON</text>${g.vx?`<text x="${cx}" y="${y0+sh+8}" text-anchor="middle" font-size="6" fill="${ink}">OFF</text>`:''}`;
  if(s.tripped)o+=`<text x="${cx}" y="${hy+3}" text-anchor="middle" font-size="6.5" fill="#ff8a7d">TRIP</text>`;
  /* 漏電測試鈕 T（Vigi 在右半，一體式在把手旁） */
  const isE=BRK(el.type)==='elb',tx=g.vx?(g.vx+(g.mm[0]-g.vx)/2)*K:cx,bx=g.vx?tx:w-12,by=g.vx?y0+sh*0.3:ty*2+5;if(isE)o+=`<rect x="${bx-6}" y="${by}" width="12" height="9" rx="2" fill="#e8c23a" stroke="#7a6a20"/><text x="${bx}" y="${by+7}" text-anchor="middle" font-size="6" fill="#222">T</text>`;
  const lx=g.vx?g.vx*K/2:cx;
  o+=`<text x="${lx}" y="${y0-12}" text-anchor="middle" font-size="7.5" font-weight="700" fill="${ink}">${esc(el.props.tag)}</text>`
   +`<text x="${g.vx?tx:cx}" y="${h-ty*2-14}" text-anchor="middle" font-size="5.5" fill="${ink}">${R0.m.replace('+',' + ')}</text>`
   +`<text x="${g.vx?tx:cx}" y="${h-ty*2-5}" text-anchor="middle" font-size="5.5" fill="${ink}">${el.props.at||30}A${isE?' '+R0.d.ma+'mA':''}</text>`;
  if(g.vx)o+=`<text x="${tx}" y="${y0-12}" text-anchor="middle" font-size="6.5" fill="${ink}">Vigi iC60</text>`;
  return o+tlabels(el,'nlt');}
function mpcbBrDraw(el,s,R0){const K=BU(el.type),g=R0.g,w=g.mm[0]*K,h=g.mm[1]*K,cx=w/2,ty=g.ty*K,act=R0.d.act;
  const LK={schneider:['#d4d7d6','#3a3f44'],abb:['#d9dbdc','#2b2f33'],siemens:['#c4c9cc','#2b2f33'],fuji:['#d6d8d4','#2b2f33'],mitsu:['#d9dad6','#2b2f33'],teco:['#d4d6d3','#2b2f33']}[R0.B.look]||['#d6d8d4','#2b2f33'];
  const body=LK[0],ink='#2b2f33',edge='#8c9196',on=s.on&&!s.tripped,r=mpRg(el),ir=mpIr(el);
  let o=`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="4" fill="${body}" stroke="${edge}" stroke-width="1.2"/>`
   +`<path d="M2 ${ty*2}H${w-2}M2 ${h-ty*2}H${w-2}" stroke="${edge}" stroke-width="0.9"/>`
   +`<rect x="6" y="${ty*2+4}" width="${w-12}" height="${h-ty*4-8}" rx="3" fill="${LK[1]}" opacity=".9"/>`;
  /* 設定電流旋鈕（藍色刻度盤） */
  const dy=ty*2+30,dr=13,fr=(ir-r[0])/((r[1]-r[0])||1),da=-120+240*fr;
  o+=`<circle cx="${cx}" cy="${dy}" r="${dr}" fill="#2f6fb3" stroke="#1b3f66"/><path d="M${cx} ${dy}L${cx+Math.sin(da*Math.PI/180)*(dr-2)} ${dy-Math.cos(da*Math.PI/180)*(dr-2)}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`
   +`<text x="${cx-dr-3}" y="${dy+dr}" text-anchor="end" font-size="5.5" fill="#e9ecef">${r[0]}</text><text x="${cx+dr+3}" y="${dy+dr}" font-size="5.5" fill="#e9ecef">${r[1]}</text>`
   +`<text x="${cx}" y="${dy+dr+10}" text-anchor="middle" font-size="7" fill="#e9ecef">Ir ${ir}A</text>`;
  /* 操作部 */
  const ay=h*0.6;
  if(act==='btn'){o+=`<rect x="${cx-14}" y="${ay-24}" width="28" height="20" rx="3" fill="${on?'#2fae5a':'#1f7a3d'}" stroke="#0e3a1e"/><text x="${cx}" y="${ay-10}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">I</text>`
     +`<rect x="${cx-14}" y="${ay+2}" width="28" height="20" rx="3" fill="${on?'#9a2a22':'#d2453a'}" stroke="#5a1510"/><text x="${cx}" y="${ay+16}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">O</text>`;}
  else if(act==='rock'){o+=`<rect x="${cx-12}" y="${ay-24}" width="24" height="46" rx="3" fill="#1d2023" stroke="#000"/><rect x="${cx-10}" y="${on?ay-22:ay}" width="20" height="20" rx="2" fill="${on?'#3a3f44':'#555b61'}"/><text x="${cx}" y="${ay-28}" text-anchor="middle" font-size="6" fill="#e9ecef">ON</text><text x="${cx}" y="${ay+30}" text-anchor="middle" font-size="6" fill="#e9ecef">OFF</text>`;}
  else{const a=s.tripped?-45:on?0:-90;o+=`<circle cx="${cx}" cy="${ay}" r="20" fill="#202326" stroke="#000"/><g transform="rotate(${a} ${cx} ${ay})"><rect x="${cx-5}" y="${ay-22}" width="10" height="44" rx="3" fill="${on?'#3d4146':'#4a4f55'}" stroke="#000"/><path d="M${cx} ${ay-19}V${ay-11}" stroke="#fff" stroke-width="2"/></g>`
     +`<text x="${cx+24}" y="${ay-12}" font-size="6" fill="#e9ecef">I</text><text x="${cx-30}" y="${ay+3}" font-size="6" fill="#e9ecef">O</text>`;}
  if(s.tripped)o+=`<text x="${cx}" y="${ay+38}" text-anchor="middle" font-size="7" fill="#ff8a7d">TRIP</text>`;
  o+=`<text x="${cx}" y="${h-ty*2-14}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#e9ecef">${esc(el.props.tag)}</text>`
   +`<text x="${cx}" y="${h-ty*2-6}" text-anchor="middle" font-size="5.5" fill="#cfd3d6">${R0.m} ${r[0]}–${r[1]}A</text>`;
  return o+tlabels(el,'nlt');}
function nfbBrDraw(el,s,R0){if(BRK(el.type)==='mpcb')return mpcbBrDraw(el,s,R0);if(R0.g.din)return dinBrDraw(el,s,R0);const K=BU(el.type),g=R0.g,w=g.mm[0]*K,h=g.mm[1]*K,n=nfbPoles(el.type),cx=w/2,ty=g.ty*K,isE=BRK(el.type)==='elb';
  /* 外觀色（照產品照片）：施耐德 EZC 黑灰、其餘淺灰系 */
  const LK={mitsu:['#d9dad6','#2b2f33'],fuji:['#cfd2cf','#2b2f33'],shihlin:['#d6d8d4','#2b2f33'],teco:['#d4d6d3','#2b2f33'],schneider:['#3b3f43','#eceeef'],abb:['#cfd1d2','#2b2f33'],siemens:['#c9cdd0','#2b2f33']}[R0.B.look]||['#d9dad6','#2b2f33'];const BH=!!R0.d.bh,body=BH?'#2a2d30':LK[0],edge=BH?'#0f1112':'#8c9196',ink=BH?'#e9ebec':LK[1];/* BH 型：黑色外殼（Chang 2026-12-19 照片：士林 BH2P） */
  const on=s.on&&!s.tripped,y0=h*0.37,sh=h*0.33,hw=Math.min(30,w*0.26),hy=s.tripped?y0+sh/2:on?y0+18:y0+sh-18;
  let o=`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="5" fill="${body}" stroke="${edge}" stroke-width="1.2"/>`;
  /* 上下端子蓋的隔板 */
  {const nn=Math.max(n,Math.round(g.mm[0]/g.p));for(let i=0;i<=nn;i++){const x=cx+(i-nn/2)*g.p*K;if(x>3&&x<w-3)o+=`<path d="M${x} 2V${ty*2}M${x} ${h-ty*2}V${h-2}" stroke="${edge}" stroke-width="1"/>`;}}
  o+=`<path d="M2 ${ty*2}H${w-2}M2 ${h-ty*2}H${w-2}" stroke="${edge}" stroke-width="1"/>`;
  /* 模殼式的端子在黑色凹槽裡（照士林 NF-50CN 照片）：每極一格深色凹槽，螺絲在裡面 */
  if(BRK(el.type)==='nfb'){const pw=Math.min(30,g.p*K*.62),pc=BH?'#141618':'#2b2f33';try{DEF[el.type].terms(el).forEach(t=>{const top=t.dir<0,y1=top?2:t.y-10,y2=top?t.y+10:h-2;o+=`<rect x="${t.x-pw/2}" y="${y1}" width="${pw}" height="${y2-y1}" rx="2" fill="${pc}" stroke="${edge}" stroke-width=".8"/>`;});}catch(e){}}
  /* 把手槽＋把手（上＝ON、下＝OFF，跳脫停在中間） */
  o+=`<rect x="${cx-hw/2-4}" y="${y0}" width="${hw+8}" height="${sh}" rx="3" fill="#b9bcba" stroke="${edge}"/>`
   +`<rect x="${cx-hw/2}" y="${hy-16}" width="${hw}" height="32" rx="3" fill="${on?'#2c3034':'#3a3f44'}" stroke="#111"/>`
   +(w>110?`<text x="${cx-hw/2-8}" y="${y0+10}" text-anchor="end" font-size="7.5" fill="${ink}">ON</text><text x="${cx-hw/2-8}" y="${y0+sh-3}" text-anchor="end" font-size="7.5" fill="${ink}">OFF</text>`:`<text x="${cx}" y="${y0-3}" text-anchor="middle" font-size="6.5" fill="${ink}">ON</text><text x="${cx}" y="${y0+sh+8}" text-anchor="middle" font-size="6.5" fill="${ink}">OFF</text>`);
  if(s.tripped)o+=`<text x="${cx}" y="${hy+3}" text-anchor="middle" font-size="7" fill="#ff8a7d">TRIP</text>`;
  const at=el.props.at||30;
  o+=`<text x="${cx}" y="${ty*2+15}" text-anchor="middle" font-size="9" font-weight="700" fill="${ink}">${esc(el.props.tag)}</text>`
   +`<text x="${cx}" y="${ty*2+27}" text-anchor="middle" font-size="7" fill="${ink}">${R0.m} ${n}P</text>`
   +`<text x="${cx}" y="${h-ty*2-8}" text-anchor="middle" font-size="7.5" fill="${ink}">${R0.d.af}AF / ${at}AT${isE?' '+R0.d.ma+'mA':''}</text>`
   +(isE?(w>110?`<rect x="${cx+hw/2+8}" y="${y0+4}" width="18" height="11" rx="2" fill="#e8c23a" stroke="#7a6a20"/><text x="${cx+hw/2+17}" y="${y0+12}" text-anchor="middle" font-size="6" fill="#222">TEST</text>`
     :`<rect x="${cx-9}" y="${h-ty*2-34}" width="18" height="10" rx="2" fill="#e8c23a" stroke="#7a6a20"/><text x="${cx}" y="${h-ty*2-26.5}" text-anchor="middle" font-size="5.5" fill="#222">TEST</text>`):'')
   +(w>110?`<rect x="${cx+hw/2+10}" y="${y0+sh*0.45}" width="12" height="8" rx="1.5" fill="#d2453a"/><text x="${cx+hw/2+16}" y="${y0+sh*0.45+17}" text-anchor="middle" font-size="5.5" fill="${ink}">TRIP</text>`:'');
  return o+tlabels(el,R0.B.look==='schneider'||BH?'clt':'nlt');}
['nfb1','nfb2','nfb3','nfb4','elb','elb2','mpcb'].forEach(t=>{const o=DEF[t];DEF[t]=Object.assign({},o,{
  size:el=>{const R0=el&&el.props?brModel(el):null,K=BU(t);return R0?{w:Math.round(R0.g.mm[0]*K),h:Math.round(R0.g.mm[1]*K)}:o.size(el);},
  terms:el=>{const R0=el&&el.props?brModel(el):null;if(!R0)return o.terms(el);const K=BU(t),n=nfbPoles(t),w=R0.g.mm[0]*K,h=R0.g.mm[1]*K,p=R0.g.p*K,x0=w/2-(n-1)*p/2,ty=R0.g.ty*K;
    const g=R0.g,p2=n===2&&g.mm[0]/g.p>2.5?p*2:p,x02=w/2-(n-1)*p2/2;
    return o.terms(el).map(q=>{const i=+(q.id.match(/\d/)||[0])[0]-1,ix=q.id==='N'||q.id==='NT'?3:i,X=g.din?(q.dir<0?g.xt:g.xb)[ix]*K:x02+ix*p2;return Object.assign({},q,{x:Math.round(X),y:Math.round(q.dir<0?ty:h-ty)});});},
  draw:(el,s)=>{const R0=brModel(el);return R0?nfbBrDraw(el,s,R0):o.draw(el,s);}});});
/* 士林 S-P16 以上沒有逐顆端子圖，用通用日規畫法（160×212 單位）；外形寬高照型錄（docs/器具尺寸.txt：S-P16～S-P25 53.5×81、S-P30T～40T 73×95、S-P50T/60T 87.9×115），
   左右、上下分開縮放，文字反向補回去不變形（Chang 2026-12-19「比例都對嗎」）。以前是整體乘倍率：S-P21 畫成 57×76，太寬太矮 */
const MCJPMM={'S-P16':[53.5,81],'S-P21':[53.5,81],'S-P25':[53.5,81],'S-P35T':[73,95],'S-P40T':[73,95],'S-P50T':[87.9,115],'S-P60T':[87.9,115]};
function scXY(el){const k=scOf(el);if(el.type!=='mc')return [k,k];const M2=mcModel(el);if(M2.st!=='jp'||mcTab(el)||mcOff(el))return [k,k];const mm=MCJPMM[M2.m];if(!mm)return [k,k];return [mm[0]*MMK/160,mm[1]*MMK/212];}
['mc','thr','thr2'].forEach(t=>{const o=DEF[t];DEF[t]=Object.assign({},o,{
  size:el=>{const z=o.size(el),[kx,ky]=scXY(el);return {w:Math.round(z.w*kx),h:Math.round(z.h*ky)};},
  terms:el=>{const [kx,ky]=scXY(el);return o.terms(el).map(q=>Object.assign({},q,{x:Math.round(q.x*kx),y:Math.round(q.y*ky)}));},
  draw:(el,s)=>{const [kx,ky]=scXY(el);let d=o.draw(el,s);if(Math.abs(kx-ky)>1e-3){const r=(kx/ky).toFixed(4);d=d.replace(/<text([^>]*?) x="([-\d.]+)" y="([-\d.]+)"/g,(m,a,x,y)=>`<text${a} x="0" y="0" transform="translate(${x} ${y}) scale(1 ${r})"`);}
    return `<g transform="scale(${kx.toFixed(4)} ${ky.toFixed(4)})">${d}</g>`+pockets(el)+tlabels(el,'clt');}});});

