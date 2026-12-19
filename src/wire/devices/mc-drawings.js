/* ===== IEC 款 MC 外形與端子（照原廠圖，見 docs/器具尺寸.txt）=====
   畫面單位＝mm×MMK÷k（k＝整顆放大倍率），所以畫出來的實際大小＝型錄 mm。
   ty:'fuji'＝富士 SC-E：線圈 A1/A2 在頂端凸座、主接點 3 顆一排（間距 13）、輔助接點裝兩側（每側 12.5 寬）
   ty:'se'  ＝施耐德 LC1D 類：上下最外排是主接點大螺絲，往內一排小螺絲（A1／輔助、A2／輔助）
   ABB、西門子、歐姆龍沒拿到端子圖，先用 'se' 排法（推的）。 */
const IECMM={'SC-E02':[43,80],'SC-E03':[43,80],'SC-E04':[43,80],'SC-E05':[43,80],'SC-E1':[54,90],'SC-E2':[54,90],'SC-E2S':[54,90],'SC-E3':[67,112],
 'LC1D09':[45,77],'LC1D12':[45,77],'LC1D18':[45,77],'LC1D25':[45,85],'LC1D32':[45,85],'LC1D38':[45,85],'LC1D40A':[55,122],'LC1D50A':[55,122],'LC1D65A':[55,122],
 'AF09':[45,80],'AF12':[45,80],'AF16':[45,80],'AF26':[45,86],'AF30':[45,86],'AF38':[45,86],'AF40':[55,109],'AF52':[55,109],'AF65':[55,109],
 '3RT2015':[45,58],'3RT2016':[45,58],'3RT2017':[45,58],'3RT2018':[45,58],'3RT2023':[45,85],'3RT2024':[45,85],'3RT2025':[45,85],'3RT2026':[45,85],'3RT2027':[45,85],'3RT2028':[45,85],
 'J7KNA-09':[45,77],'J7KNA-12':[45,77],'J7KNA-18':[45,77],'J7KNA-23':[45,77]};
const IECP={fuji:13,schneider:14.7,abb:13,siemens:13,omron:13};/* 主接點間距 mm（富士型錄；施耐德從型錄正面圖量的；其他推的） */
/* 富士各框：[主接點間距, 上排離頂, 上下排距]（型錄尺寸圖：E02～E05 13/20/49、E1～E2S 16.5/18.5/57、E3/E4 20.5/19.5/77） */
const FUJIF={'SC-E1':[16.5,18.5,57],'SC-E2':[16.5,18.5,57],'SC-E2S':[16.5,18.5,57],'SC-E3':[20.5,19.5,77]};
function iecPitch(b,m){return b==='fuji'?(FUJIF[m]||[13])[0]:(IECP[b]||13);}
function iecGeo(el){const M2=mcModel(el),u=MMK/M2.k,mm=IECMM[M2.m]||[45,85],ty=M2.b==='fuji'?'fuji':'se',P=Math.round(iecPitch(M2.b,M2.m)*u),n=Math.min(2,M2.n),FF=FUJIF[M2.m]||[13,20,49];
  const side=ty==='fuji'?Math.round(12.5*u):0,nl=ty==='fuji'?1:0,nr=ty==='fuji'&&n>=2?1:0;
  const core=Math.round(mm[0]*u),W=core+side*(nl+nr),H=Math.round(mm[1]*u),x0=side*nl,cx=x0+Math.round(core/2);
  let yo,yb,yi,fy0,fy1;if(ty==='fuji'){yo=Math.round(FF[1]*u);yb=Math.round((FF[1]+FF[2])*u);fy0=yo+22;fy1=yb-28;}else{yo=22;yb=H-22;yi=50;fy0=76;fy1=H-76;}
  return {ty,W,H,core,side,x0,nl,nr,cx,P,yo,yb,yi,fy0,fy1,fh:fy1-fy0,u,cs:core/(43*u)};}
/* ===== 照原廠外形圖畫的 MC（士林小框、東元小框、三菱全系列）=====
   尺寸 mm（見 docs/器具尺寸.txt）。st:'row'＝主接點和輔助接點同一排；st:'mst'＝三菱 S-T21 以上，輔助接點在左右兩側。
   coil:[[端子,x,y]] cb:[凸座左,凸座右,凸座高] rows:[上排y,下排y] cols:[[上端子,下端子,x]] side:[[端子,x,y]] */
const MCT=(()=>{const T={},row=(W,H,coil,cb,rows,ids,xs)=>({st:'row',W,H,coil,cb,rows,cols:ids.map((q,i)=>[q[0],q[1],xs[i]])}),
  I4=[['L1','T1'],['L2','T2'],['L3','T3'],['13','14']],I5=[['13','14'],['L1','T1'],['L2','T2'],['L3','T3'],['21','22']],I5T=[['L1','T1'],['L2','T2'],['L3','T3'],['13','14'],['21','22']];
  /* 三菱 S-T10：型錄外形圖（36×75，A2 左 A1 右，主接點間距 8.5，上排離頂 23.7、上下排距 41.6） */
  T['S-T10']=row(36,75,[['A2',8,5.5],['A1',26,5.5]],[3,33,10.5],[23.7,65.3],I4,[6,14.5,23,31.5]);
  /* 三菱 S-T12／S-T20：型錄外形圖（44×75，一排 5 顆：13、1/L1、3/L2、5/L3、21） */
  T['S-T12']=T['S-T20']=row(44,75,[['A2',19.5,5.5],['A1',37.5,5.5]],[13,43,10.5],[23.7,65.3],I5,[5,13.5,22,30.5,39]);
  /* 士林 S-P11／S-P15、S-P12：型錄只有外形尺寸，端子排法照型錄照片（同三菱小框一排式），間距 9.5、線圈 A1 左 A2 右＝推的 */
  T['S-P11']=T['S-P15']=row(43,81,[['A1',16,6],['A2',27,6]],[10,33,11],[25.5,70.5],I4,[7.25,16.75,26.25,35.75]);
  T['S-P12']=row(53,81,[['A1',21.5,6],['A2',31.5,6]],[15,38,11],[25.5,70.5],I5,[7.5,17,26.5,36,45.5]);
  /* 東元 CU-11／16（45×70＋頂端線圈凸耳 3）、CU-12／17（55×67＋3）：官網尺寸圖，間距 10.5；A1/A2 哪顆在左是推的 */
  T['CU-11']=T['CU-16']=row(45,73,[['A1',12.3,3.2],['A2',30.4,3.2]],[8,35,3],[16.2,59],I4,[6.5,17,27.5,38]);
  T['CU-12']=T['CU-17']=row(55,70,[['A1',11.8,3.2],['A2',31,3.2]],[7,36,3],[14.6,57.4],I5T,[6.1,16.6,27.2,38,49.5]);
  /* 三菱 S-T21／S-T25：型錄外形圖（63×81，A2 左 A1 右；左側 13/21/22/14、右側 43/31/32/44；主接點間距 13） */
  const mst=(W,H)=>{const fx=W/63,fy=H/81;return {st:'mst',W,H,coil:[['A2',24.4*fx,12.2*fy],['A1',37.6*fx,12.2*fy]],cb:[17*fx,46*fx,16*fy],rows:[23.2*fy,72.2*fy],
    cols:[['L1','T1',18.5*fx],['L2','T2',31.5*fx],['L3','T3',44.5*fx]],side:[['13',6.9*fx,33*fy],['21',6.9*fx,40.6*fy],['22',6.9*fx,61*fy],['14',6.9*fx,69*fy],['43',55.9*fx,33*fy],['31',55.9*fx,40.6*fy],['32',55.9*fx,61*fy],['44',55.9*fx,69*fy]]};};
  T['S-T21']=T['S-T25']=mst(63,81);/* S-T32 以上照 S-T21 等比例放大（外形寬高型錄，端子位置推的） */
  T['S-T32']=T['S-T35']=mst(75,89);T['S-T50']=mst(88,106);T['S-T65']=mst(100,124);return T;})();
function mcTab(el){const M2=mcModel(el);if(M2.st==='iec')return null;const t=MCT[M2.m];if(!t)return null;const u=MMK/M2.k,r=v=>Math.round(v*u);
  const W=r(t.W),H=r(t.H),cbH=r(t.cb[2]),y0=r(t.rows[0]),y1=r(t.rows[1]);const fy0=t.st==='mst'?y0+26:y0+26,fy1=y1-26;
  return {t,u,r,W,H,cbH,cb0:r(t.cb[0]),cb1:r(t.cb[1]),y0,y1,cx:Math.round(W/2),fy0,fy1,fh:fy1-fy0};}
function mcTabTerms(el,g){const t=g.t,r=g.r,c=mcCC(el),L=id=>mcL(el,id),n=c.length,sets=MCSET.slice(0,n),has=id=>sets.some(q=>q.includes(id))||/^[LTA]/.test(id);
  const ML={L1:'1/L1',L2:'3/L2',L3:'5/L3',T1:'2/T1',T2:'4/T2',T3:'6/T3'},out=[];
  t.coil.forEach(([id,x,y],i)=>out.push({id,x:r(x),y:r(y),dir:-1,lx:i?1:-1}));
  t.cols.forEach(([a,b,x])=>{if(!has(a))return;out.push({id:a,x:r(x),y:g.y0,dir:-1,lbl:ML[a]||L(a)},{id:b,x:r(x),y:g.y1,dir:1,lbl:ML[b]||L(b)});});
  (t.side||[]).forEach(([id,x,y])=>{if(!has(id))return;const left=x<t.W/2,top=y<t.H/2,st=id==='21'||id==='22'||id==='31'||id==='32';
    out.push({id,x:r(x),y:r(y),dir:top?-1:1,lx:left?1:-1,lbl:L(id),...(st?{over:{'21':'13','22':'14','31':'43','32':'44'}[id]}:{low:1})});});
  return out;}
function mcDrawTab(el,s,g){const a=!!s.act,dy=a?5:0,c=mcCC(el),M2=mcModel(el),W=g.W,H=g.H,cx=g.cx,fh=g.fh,wh=Math.max(18,Math.min(48,fh-10)),wy=g.fy0+Math.round((fh-wh)/2);
  let o=`<rect class="cs" x="${g.cb0}" y="1" width="${g.cb1-g.cb0}" height="${g.cbH+6}" rx="3"/>`
   +`<rect class="cs" x="2" y="${g.cbH}" width="${W-4}" height="${H-g.cbH-2}" rx="5"/>`
   +`<rect x="8" y="${g.fy0}" width="${W-16}" height="${fh}" rx="3" class="fc"/>`
   +`<rect x="${cx-14}" y="${wy}" width="28" height="${wh}" rx="2" fill="var(--pocket)"/><rect x="${cx-11}" y="${wy+3+dy}" width="22" height="${wh-12}" rx="2" class="${a?'onf':'cs'}"/>`;
  const lx=Math.round((8+cx-14)/2),rx=Math.round((cx+14+W-8)/2),ly=g.fy0+Math.round(fh/2),wide=W>=150;
  o+=TX(lx,ly-(wide?6:2),esc(el.props.tag),'ftx',` font-size="${wide?8.5:7}" font-weight="700"`)+TX(lx,ly+(wide?5:8),M2.a+'A','ftx',' font-size="6"');
  if(wide)o+=TX(lx,ly+14,(el.props.vr||'AC220'),'ftx',' font-size="5.5"');
  if(wide)MCSET.slice(0,Math.min(c.length,4)).forEach((q,i)=>{o+=TX(rx,ly-10+i*9,mcL(el,q[0])+' '+(c[i]==='a'?'NO':'NC'),'ftx',' font-size="5.5"');});
  o+=TX(cx,g.fy0+fh-3,s.forced?'手壓中':a?'吸合':'',a||s.forced?'nt ont':'ftx',' font-size="6.5"');return o;}
function mcSize(el){const M2=mcModel(el),G=mcTab(el);if(G)return {w:G.W,h:G.H};if(M2.st==='teco')return {w:146,h:222};if(M2.st==='iec'){const g=iecGeo(el);return {w:g.W,h:g.H};}return {w:160+mcOff(el),h:212};}
function mcTerms(el){const M2=mcModel(el),n=M2.n,L=id=>mcL(el,id),G=mcTab(el);if(G)return mcTabTerms(el,G);
  if(M2.st==='teco'){const c=mcCC(el),K=x=>x==='a'?' NO':' NC',r=[{id:'A1',x:20,y:12,dir:-1,lbl:''},{id:'L1',x:20,y:40,dir:-1,lbl:'1/L1'},{id:'L2',x:56,y:40,dir:-1,lbl:'3/L2'},{id:'L3',x:92,y:40,dir:-1,lbl:'5/L3'},{id:'A2',x:128,y:12,dir:-1,lbl:'',low:1},
    {id:'T1',x:20,y:208,dir:1,lbl:'2/T1'},{id:'T2',x:56,y:208,dir:1,lbl:'4/T2'},{id:'T3',x:92,y:208,dir:1,lbl:'6/T3'},{id:'13',x:128,y:40,dir:-1,low:1,over:'A2',lbl:L('13')+K(c[0])},{id:'14',x:128,y:208,dir:1,low:1,lbl:L('14')+K(c[0])}];
    if(n>=2)r.push({id:'21',x:128,y:78,dir:-1,over:'13',lbl:L('21')+K(c[1])},{id:'22',x:128,y:170,dir:1,over:'14',lbl:L('22')+K(c[1])});return r;}
  if(M2.st==='iec'){const g=iecGeo(el),H=g.H,cx=g.cx,P=g.P,u=g.u,sets=MCSET.slice(0,Math.min(2,n));
    const se=g.ty==='se',r=[{id:'L1',x:cx-P,y:g.yo,dir:-1,la:se?1:0,lbl:'1/L1'},{id:'L2',x:cx,y:g.yo,dir:-1,la:se?1:0,lbl:'3/L2'},{id:'L3',x:cx+P,y:g.yo,dir:-1,la:se?1:0,lbl:'5/L3'},
      {id:'T1',x:cx-P,y:g.yb,dir:1,lb:se?1:0,lbl:'2/T1'},{id:'T2',x:cx,y:g.yb,dir:1,lb:se?1:0,lbl:'4/T2'},{id:'T3',x:cx+P,y:g.yb,dir:1,lb:se?1:0,lbl:'6/T3'}];
    if(g.ty==='fuji'){/* 線圈端子在頂端凸座（型錄：離左緣 20、28.7 mm，離頂 4.8 mm）；輔助接點左側 13/14、右側 21/22（推的） */
      r.push({id:'A1',x:g.x0+Math.round(20*u*g.cs),y:Math.round(4.8*u),dir:-1,lb:1},{id:'A2',x:g.x0+Math.round(28.7*u*g.cs),y:Math.round(4.8*u),dir:-1,lb:1});
      const xs=[Math.round(g.side/2),g.x0+g.core+Math.round(g.side/2)];
      sets.forEach((q,i)=>{r.push({id:q[0],x:xs[i],y:g.yo,dir:-1,lbl:L(q[0])},{id:q[1],x:xs[i],y:g.yb,dir:1,lbl:L(q[1])});});return r;}
    /* 施耐德型錄正面圖：內排小螺絲離左緣 16.4、27.3、39.5 mm（45 寬時），大框照寬度比例放；哪顆是 A1／13／21 是推的 */
    const f=g.core/(45*u),sx=[16.4,27.3,39.5].map(v=>Math.round(v*u*f));
    r.push({id:'A1',x:sx[0],y:g.yi,dir:-1,lb:1},{id:'A2',x:sx[0],y:H-g.yi,dir:1,la:1});
    sets.forEach((q,i)=>{r.push({id:q[0],x:sx[i+1],y:g.yi,dir:-1,lb:1,lbl:L(q[0])},{id:q[1],x:sx[i+1],y:H-g.yi,dir:1,la:1,lbl:L(q[1])});});return r;}
  const o=mcOff(el),r=[{id:'A1',x:63+o,y:14,dir:-1},{id:'A2',x:99+o,y:14,dir:-1},
    {id:'L1',x:32+o,y:50,dir:-1,lbl:'1/L1'},{id:'L2',x:68+o,y:50,dir:-1,lbl:'3/L2'},{id:'L3',x:104+o,y:50,dir:-1,lbl:'5/L3'},
    {id:'T1',x:32+o,y:198,dir:1,lbl:'2/T1'},{id:'T2',x:68+o,y:198,dir:1,lbl:'4/T2'},{id:'T3',x:104+o,y:198,dir:1,lbl:'6/T3'},
    {id:'13',x:144+o,y:50,dir:-1,low:1,lx:-1,lbl:L('13')},{id:'14',x:144+o,y:198,dir:1,low:1,lx:-1,lbl:L('14')}];
  if(n>=2)r.push({id:'21',x:144+o,y:76,dir:-1,over:'13',lx:-1,lbl:L('21')},{id:'22',x:144+o,y:172,dir:1,over:'14',lx:-1,lbl:L('22')});
  if(n>=4)r.push({id:'43',x:16,y:50,dir:-1,low:1,lx:1,lbl:L('43')},{id:'31',x:16,y:76,dir:-1,over:'43',lx:1,lbl:L('31')},{id:'32',x:16,y:172,dir:1,over:'44',lx:1,lbl:L('32')},{id:'44',x:16,y:198,dir:1,low:1,lx:1,lbl:L('44')});
  return r;}
function mcDrawJP(el,s){const a=s.act,dy=a?6:0,o=mcOff(el),c=mcCC(el),k=x=>x==='a'?'NO':'NC',pt=(y,t)=>TX(137,y,t,'ftx',' font-size="6.5" style="fill:var(--caseInk)"');
  let g=`<path class="cs" d="M51 2H111Q117 2 117 8V30Q117 34 121 34H152Q158 34 158 40V204Q158 210 152 210H8Q2 210 2 204V40Q2 34 8 34H41Q45 34 45 30V8Q45 2 51 2Z"/>`+`<path d="M117 8V209" fill="none" stroke="var(--caseEdge)" stroke-width="1.4"/>`
   +R(10,84,104,84,3,'fc')+TX(62,96,esc(el.props.tag),'ftx',' font-size="10" font-weight="700"')+TX(62,157,mcModel(el).a+'A・'+(el.props.vr||'AC220'),'ftx',' font-size="6.5"')
   +`<path class="${a?'onf':'cs'}" d="M44 ${104+dy}h12v8h12v-8h12v40h-12v-8h-12v8h-12z"/>`
   +TX(62,165,s.forced?'手壓中':a?'吸合':'',a||s.forced?'nt ont':'ftx')
   +pt(104,mcL(el,'13')+' '+k(c[0]))+(c.length>1?pt(114,mcL(el,'21')+' '+k(c[1]))+pt(136,mcL(el,'22')+' '+k(c[1])):'')+pt(146,mcL(el,'14')+' '+k(c[0]));
  if(!o)return g;
  return `<rect class="cs" x="2" y="34" width="34" height="176" rx="6"/><path d="M33 40V204" stroke="var(--caseEdge)" stroke-width="1.4"/>`+TX(18,118,c[3]==='a'?'NO':'NC','ftx',' font-size="6" style="fill:var(--caseInk)"')+TX(18,128,c[2]==='a'?'NO':'NC','ftx',' font-size="6" style="fill:var(--caseInk)"')+`<g transform="translate(${o} 0)">${g}</g>`;}
function mcDrawTECO(el,s){const a=!!s.act,dy=a?5:0,c=mcCC(el),two=c.length>1;
  return `<rect x="3" y="0" width="140" height="26" rx="5" fill="#1d2023" stroke="#000"/><rect class="cs" x="2" y="22" width="142" height="198" rx="6"/><path d="M110 26V218" stroke="var(--caseEdge)" stroke-width="1.2"/>`
   +(two?`<rect x="113" y="26" width="30" height="78" rx="4" fill="var(--case2)" stroke="var(--caseEdge)" stroke-width=".8"/><rect x="113" y="148" width="30" height="74" rx="4" fill="var(--case2)" stroke="var(--caseEdge)" stroke-width=".8"/>`:'')
   +`<text x="38" y="15" text-anchor="middle" style="font:700 7.5px var(--font-mono,monospace);fill:#e8e8e2">A1</text><text x="110" y="15" text-anchor="middle" style="font:700 7.5px var(--font-mono,monospace);fill:#e8e8e2">A2</text>`
   +R(6,64,100,120,3,'fc')+TX(56,80,esc(el.props.tag),'ftx',' font-size="9" font-weight="700"')
   +`<path class="${a?'onf':'cs'}" d="M38 ${100+dy}h12v8h12v-8h12v44h-12v-8h-12v8h-12z"/>`
   +TX(56,176,s.forced?'手壓中':a?'吸合':mcModel(el).a+'A・'+(el.props.vr||'AC220'),a||s.forced?'nt ont':'ftx',' font-size="6.5"');}
function mcDrawIEC(el,s){const a=!!s.act,g0=iecGeo(el),W=g0.W,H=g0.H,cx=g0.cx,c=mcCC(el),M2=mcModel(el),dy=a?5:0,fy0=g0.fy0,fh=g0.fh,x0=g0.x0,cw=g0.core;
  const wh=Math.max(18,Math.min(48,fh-10)),wy=fy0+Math.round((fh-wh)/2),lx=Math.round((x0+8+cx-14)/2),rx=Math.round((cx+14+x0+cw-8)/2),ly=fy0+Math.round(fh/2);
  let g='';
  if(g0.ty==='fuji'){const u=g0.u,top=Math.round(12*u);
    if(g0.nl)g+=`<rect x="2" y="${top+6}" width="${g0.side}" height="${H-top-14}" rx="3" class="cs"/>`+TX(Math.round(g0.side/2),ly,c[0]==='a'?'NO':'NC','ftx',' font-size="5.5"');
    if(g0.nr)g+=`<rect x="${x0+cw-2}" y="${top+6}" width="${g0.side}" height="${H-top-14}" rx="3" class="cs"/>`+TX(x0+cw+Math.round(g0.side/2),ly,c[1]==='a'?'NO':'NC','ftx',' font-size="5.5"');
    g+=`<rect class="cs" x="${x0+Math.round(14*u*g0.cs)}" y="1" width="${Math.round(19*u*g0.cs)}" height="${top+4}" rx="3"/>`
     +`<rect class="cs" x="${x0+2}" y="${top}" width="${cw-4}" height="${H-top-2}" rx="5"/>`
     +`<rect x="${x0+4}" y="${top+2}" width="${cw-8}" height="${fy0-top-6}" rx="3" fill="var(--case2)"/><rect x="${x0+4}" y="${g0.fy1+4}" width="${cw-8}" height="${H-g0.fy1-8}" rx="3" fill="var(--case2)"/>`;}
  else g+=`<rect class="cs" x="2" y="2" width="${W-4}" height="${H-4}" rx="5"/>`
     +`<rect x="4" y="4" width="${W-8}" height="${fy0-8}" rx="3" fill="var(--case2)"/><rect x="4" y="${H-fy0+4}" width="${W-8}" height="${fy0-8}" rx="3" fill="var(--case2)"/>`;
  g+=`<rect x="${x0+8}" y="${fy0}" width="${cw-16}" height="${fh}" rx="3" class="fc"/>`
   +`<rect x="${x0+8}" y="${fy0}" width="${cw-16}" height="3" fill="var(--acc,#888)"/>`
   +`<rect x="${cx-14}" y="${wy}" width="28" height="${wh}" rx="2" fill="var(--pocket)"/><rect x="${cx-11}" y="${wy+3+dy}" width="22" height="${wh-12}" rx="2" class="${a?'onf':'cs'}"/>`
   +TX(lx,ly-6,esc(el.props.tag),'ftx',' font-size="8.5" font-weight="700"')+TX(lx,ly+5,M2.a+'A','ftx',' font-size="6.5"')+TX(lx,ly+14,(el.props.vr||'AC220'),'ftx',' font-size="5.5"')
   +TX(cx,fy0+fh-3,s.forced?'手壓中':a?'吸合':'',a||s.forced?'nt ont':'ftx',' font-size="6.5"');
  if(g0.ty!=='fuji')MCSET.slice(0,Math.min(2,c.length)).forEach((q,i)=>{g+=TX(rx,ly-4+i*10,q[0]+' '+(c[i]==='a'?'NO':'NC'),'ftx',' font-size="5.5"');});
  return g;}
/* ===== 陽明 H3 系列計時器 ===== */
const RNG={'1S':1,'3S':3,'6S':6,'10S':10,'30S':30,'60S':60,'3M':180,'6M':360,'10M':600,'30M':1800,'60M':3600,'3H':10800,'6H':21600,'10H':36000};
const RNGS={tmr:['1S','3S','6S','10S','30S','60S','3M','6M','10M','30M','60M','3H','6H','10H'],tmrf:['3S','6S','10S','30S','60S','3M'],fr:['3S','30S','3M','30M'],tmrs:['3S','30S','3M','30M','3H'],tmr11:['3S','6S','10S','30S','60S','3M','10M','30M','60M']};
const RNGD={tmr:'30S',tmrf:'10S',fr:'3S',tmrs:'3M',tmr11:'30S'};
function rngOf(el){const r=el.props.rng;return RNG[r]?r:RNGD[el.type]||'30S';}
function rngMax(el){return RNG[rngOf(el)]||60;}
function modelOf(el){const t=el.type,r=rngOf(el);return t==='tmr'?'H3-'+r:t==='tmrf'?'H3-TF-'+r:t==='fr'?'H3-FK-M3':t==='tmrs'?'OFF-DELAY':t==='tmr11'?'TIMER 11P':'';}
function fmtSec(v){v=+v||0;return v>=3600?+(v/3600).toFixed(2)+' 小時':v>=60?+(v/60).toFixed(2)+' 分':+v.toFixed(1)+' 秒';}
DEF.tmr.name='限時電驛 8P';DEF.fr.name='閃爍電驛 8P';
DEF.tmrf=Object.assign({},DEF.tmr,{name:'斷電延時電驛 8P'});
DEF.tmrs={name:'斷電延時電驛 訊號型 11P',tag:'T',coil:['2','10'],size:()=>({w:136,h:180}),terms:()=>DEF.ry11.terms(),
  sw:(el,s)=>{const c=!!s.out;return [['1','4',c],['1','5',!c],['11','8',c],['11','9',!c]];},
  loads:()=>[['2','10',8000,'coil']],
  draw(el,s){const sec=+el.props.sec||0,cnt=s.en&&!s.sig&&s.out;return sockBody(el,s.out,cnt&&sec>0?Math.min(1,s.el/sec):0)+sockText(el,'電源 2-10・訊號 6-7','OFF '+fmtSec(sec))+tlabels(el,'clt');}};
