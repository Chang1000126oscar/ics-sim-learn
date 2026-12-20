/* ===== φ22 按鈕／指示燈 品牌 =====
   tend：天得 TS2 直接式（原本的樣子：接點 1 2 3 4 一排在下、燈 X1 X2 在上，跟天得 TS2 接點圖一致）。
   idec：IDEC YW（照 YW 型錄 B-273／B-294）：面框 30 寬（緊急停止蘑菇頭 φ40）、高 41.4；
         後面接點模組一顆 10 寬，最多三格並排（位置 1、2、3），每顆兩顆 M3.5 螺絲在上下兩端（離端 5 mm）。
         接點：位置 1 放 a 接點（3-4）、位置 3 放 b 接點（1-2）（照型錄 1NO-1NC 的排法）；附燈時中間位置 2 是燈座 X1-X2。
         上面放單號（1、3、X1）、下面放雙號（2、4、X2）：推的。 */
const PBBR={tend:'天得 TEND（TS2 直接式）',idec:'IDEC（YW 系列）'};
const PBT=new Set(['pb','ems','pl','bz','cs','key']);
const pbBr=el=>el&&el.props&&PBBR[el.props.br]?el.props.br:'tend';
function ywGeo(el){const t=el.type,u=MMK/(GSC0[t]||1),Wm=t==='ems'?40:30,cx=Wm/2;
  return {u,W:Wm*u,H:Math.round(41.4*u),cx:cx*u,cy:20.7*u,yT:5*u,yB:36.4*u,x1:(cx-10)*u,x2:cx*u,x3:(cx+10)*u};}
function ywTerms(el){const g=ywGeo(el),t=el.type,r=[],P=(id,x,y)=>r.push({id,x:Math.round(x),y:Math.round(y),dir:y<g.cy?-1:1,[y<g.cy?'la':'lb']:1});
  if(t==='pl'||t==='bz'){const a=t==='pl'?['X1','X2']:['1','2'];P(a[0],g.x2,g.yT);P(a[1],g.x2,g.yB);return r;}
  P('3',g.x1,g.yT);P('4',g.x1,g.yB);P('1',g.x3,g.yT);P('2',g.x3,g.yB);
  if((t==='pb'||t==='ems')&&el.props.lamp){P('X1',g.x2,g.yT);P('X2',g.x2,g.yB);}return r;}
function ywDraw(el,s){const g=ywGeo(el),t=el.type,u=g.u,cx=g.cx,cy=g.cy,p=el.props;let b='';
  /* 後面的接點模組（虛線框，從前面看不到，畫淡一點） */
  let cols=t==='pl'||t==='bz'?[g.x2]:((t==='pb'||t==='ems')&&p.lamp?[g.x1,g.x2,g.x3]:[g.x1,g.x3]);if(emsB(el))cols=cols.filter(x=>x!==g.x1);
  b+=`<rect x="1" y="1" width="${g.W-2}" height="${g.H-2}" rx="${3*u}" fill="#2a2e32" stroke="#59626a" stroke-width="1"/>`;
  cols.forEach(x=>{b+=`<rect x="${x-5*u+1}" y="2" width="${10*u-2}" height="${g.H-4}" rx="2" fill="none" stroke="#6b747c" stroke-width=".8" stroke-dasharray="3 2"/>`;});
  const ring=(r,f,e)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${e}" stroke-width="1"/>`;
  if(t==='pb'){const c=LC[p.color]||LC.G;b+=(s.lit?`<circle cx="${cx}" cy="${cy}" r="${13*u}" fill="${c}" opacity=".3"/>`:'')+ring(11.5*u,'#9aa1a7','#5c646b')+`<circle cx="${cx}" cy="${cy}" r="${(s.pressed?7.5:9)*u}" fill="${c}" stroke="#111"/>`+TX(cx,cy+3,esc(p.tag),'tg',` font-size="9" style="fill:${p.color==='Y'?'#222':'#fff'}"`);}
  else if(t==='ems')b+=ring(19*u,'#f0b429','#8a6a10')+(s.lit?ring(19*u,'rgba(255,90,74,.35)','none'):'')+`<circle cx="${cx}" cy="${cy}" r="${(s.pressed?11:13.5)*u}" fill="${s.lit?'#ff4b3a':'#d93a30'}" stroke="#7a1a14" stroke-width="1.4"/>`+TX(cx,cy+3,s.pressed?'已按下':esc(p.tag),'tg',' font-size="8" style="fill:#fff"');
  else if(t==='pl')b+=ring(11.5*u,'#9aa1a7','#5c646b')+lens(cx,cy,8.5*u,p.color,s.on)+TX(cx,g.H+30,esc(p.tag)+'・'+(LAMPN[p.color]||''),'nt');
  else if(t==='bz')b+=ring(11.5*u,'#3a3f44','#5c646b')+(s.on?`<circle class="onl" cx="${cx}" cy="${cy}" r="${13*u}"/>`:'')+`<circle cx="${cx}" cy="${cy}" r="${7*u}" class="${s.on?'onf':'bl'}"/>`+TX(cx,g.H+30,esc(p.tag),'nt');
  else{const on=t==='key'?!!s.tog:(p.p3?s.pos===2:!!s.pos),mid=t==='cs'&&p.p3&&s.pos===1,a=mid?0:on?45:-45;
    b+=ring(11.5*u,'#9aa1a7','#5c646b')+`<g transform="rotate(${a} ${cx} ${cy})">${R(cx-2.2*u,cy-9*u,4.4*u,18*u,2,on&&t==='key'?'onf':'bl')}</g>`+TX(cx,g.H+30,esc(p.tag),'nt');}
  return b+tlabels(el);}
function ywOPR(el){const g=ywGeo(el),r=(el.type==='ems'?14:10)*g.u;return [[g.cx-r,g.cy-r,2*r,2*r]];}
/* 依實際尺寸修正比例（1mm ≈ 2.8 單位，以 MC 為基準） */
const GSC={nfb1:1.2,nfb2:1.2,nfb3:1.2,nfb4:1.2,elb:1.2,elb2:1.2,mpcb:1.15,xf:1.4,pt:1.4,fuse3:1.25,pb:1.4,ems:1.4,cs:1.45,key:1.45,pl:1.4,bz:1.4};let SCOFF=0;
const GSC0=Object.assign({},GSC);
PBT.forEach(t=>{const o=DEF[t];DEF[t]=Object.assign({},o,{size:el=>pbBr(el)==='idec'?{w:Math.round(ywGeo(el).W),h:ywGeo(el).H}:o.size(el),terms:el=>pbBr(el)==='idec'?ywTerms(el):o.terms(el),draw:(el,s)=>pbBr(el)==='idec'?ywDraw(el,s||{}):o.draw(el,s)});});
/* 兩腳的緊急停止開關（只有 b 接點 1-2，Chang 2026-12-19 要加）：ems 加 props.ct='1b'；清單上的 ems2 放下去會變 ems＋ct='1b' */
function emsB(el){return !!el&&(el.type==='ems2'||(el.type==='ems'&&el.props&&el.props.ct==='1b'));}
(()=>{const o=DEF.ems;DEF.ems=Object.assign({},o,{terms:el=>{const r=o.terms(el);return emsB(el)?r.filter(q=>q.id!=='3'&&q.id!=='4'):r;},sw:(el,s)=>{const r=o.sw(el,s);return emsB(el)?r.filter(q=>q[0]!=='3'):r;}});
  DEF.ems2=Object.assign({},DEF.ems,{name:'緊急停止開關（兩腳，只有 b 接點）'});})();
Object.keys(GSC).forEach(t=>{const o=DEF[t];if(!o)return;DEF[t]=Object.assign({},o,{
  size:el=>{const z=o.size(el),k=SCOFF?1:GSC[t];return {w:Math.round(z.w*k),h:Math.round(z.h*k)};},
  terms:el=>{const k=SCOFF?1:GSC[t];return o.terms(el).map(q=>Object.assign({},q,{x:Math.round(q.x*k),y:Math.round(q.y*k)}));},
  draw:(el,s)=>{if(SCOFF)return o.draw(el,s);SCOFF++;let g;try{g=o.draw(el,s);}finally{SCOFF--;}return `<g transform="scale(${GSC[t]})">${g}</g>`;}});});
const THFIT={'TH-P12':[12],'TH-P20':[16,24,26],'TH-P20TA':[35,44],'TH-P60':[58,68],'TH-P60TA':[68]};
const HL=[[0.13,0.1,0.16],[0.25,0.19,0.31],[0.4,0.3,0.5],[0.6,0.45,0.75],[0.9,0.7,1.1],[1.2,0.9,1.5],[1.7,1.3,2.1],[2.1,1.6,2.6],[3.3,2.5,4.1],[4.4,3.4,5.4],[6.5,5,8],[9,7,11],[11,9,13],[15,12,18],[21,17,24]];
const HEAT={'TH-P12':HL.slice(1,13),'TH-P18':HL.slice(1),'TH-P20':HL.slice(1),'TH-P20TA':[[28,22,34],[33,28,38],[40,32,48]],'TH-P60':[[11,9,13],[15,12,18],[21,17,24],[28,22,34],[33,28,38],[40,32,48],[54,43,65]],'TH-P60TA':[[67,54,80],[80,60,100]]};
function thNoFit(e,h){return h.type==='thb'?`${e.props.model||'TH-P20'} 裝不上 ${h.props.tag}：安裝底座只配士林 TH-P12`:`${e.props.model||'TH-P20'} 跟 ${h.props.tag}（${mcModel(h).m}）尺寸對不上，裝不上去（要用 ${thForMc(h)}）`;}
const THDESC={'TH-P12':'配 S-P11／S-P12','TH-P18':'配 S-P11～S-P25（可裝單體安裝座）','TH-P20':'配 S-P16／S-P21／S-P25','TH-P20TA':'配 S-P35T／S-P40T','TH-P60':'配 S-P50T／S-P60T','TH-P60TA':'配 S-P60T（67、80A 加熱子）'};
/* 士林直插式只有 TH-P12，其他（P20、P20TA、P60、P60TA）都是分離式（Chang 2026-12-20） */THB.shihlin.m={'TH-P12':{k:THK['TH-P12'],fit:['S-P11','S-P12'],h:HEAT['TH-P12']}};const THSL_OLD={'TH-P20':{k:1,fit:['S-P16','S-P21','S-P25'],h:HEAT['TH-P20']},'TH-P20TA':{k:1.1,fit:['S-P35T','S-P40T'],h:HEAT['TH-P20TA']},'TH-P60':{k:1.22,fit:['S-P50T','S-P60T'],h:HEAT['TH-P60']},'TH-P60TA':{k:1.22,fit:['S-P60T'],h:HEAT['TH-P60TA']}};
function thBrand(el){const b=el&&el.props&&el.props.brand;return THB[b]?b:'shihlin';}
function th2Std(el){return el.type==='thr2'&&thBrand(el)==='shihlin';}
function thModel(el){const B=THB[thBrand(el)].m,m=el.props.model;return B[m]?m:Object.keys(B)[B['TH-P20']?Object.keys(B).indexOf('TH-P20'):0];}
function thSt(el){return el.type==='thr'?THB[thBrand(el)].st:'jp';}
function thForMc(mc){const M2=mcModel(mc),B=THB[M2.b];return B?Object.keys(B.m).filter(k=>B.m[k].fit.includes(M2.m)).join(' 或 ')||'（沒有對應型號）':'—';}
function thFor(amp){amp=mcAmpN(amp);return Object.keys(THFIT).filter(m=>THFIT[m].includes(amp)).join(' 或 ')||'TH-P20';}
function thHeat(el){const L=(el.type==='thr'||(el.type==='thr2'&&!th2Std(el)))?THB[thBrand(el)].m[thModel(el)].h:(HEAT[(el.props&&el.props.model)||'TH-P20']||HEAT['TH-P20']);const h=+el.props.ht;return L.find(x=>x[0]===h)||L.reduce((b,x)=>Math.abs(x[0]-(+el.props.set||3.6))<Math.abs(b[0]-(+el.props.set||3.6))?x:b,L[0]);}
function thRng(el){const h=thHeat(el);return [h[1],h[2]];}
function thPitch(st){return st==='iec'?30:36;}
function thCross(th,mc){return mc.type==='mc'&&thBrand(th)!==mcModel(mc).b;}
function thFits(th,mc){if(mc.type==='thb')return thBrand(th)==='shihlin'&&thModel(th)==='TH-P12';const M2=mcModel(mc);if(thBrand(th)!==M2.b)return false;const t=THB[M2.b].m[thModel(th)];return !!t&&t.fit.includes(M2.m);}
function thMotorAmp(el){if(rt.mode!=='run'||!rt.N)return null;const N=rt.N,ks=['T1','T2','T3'].map(x=>N.f(KE(el.id,x)));let r=null;M.els.forEach(m=>{const ts=AMPT[m.type];if(!ts||!/^mtr/.test(m.type))return;if(ts.some(t=>ks.includes(N.f(KE(m.id,t)))))r=(r||0)+(m.type==='mtr6'?(HPA[m.props.hp||1]||3.6):ratedAmp(m));});return r;}
const MCSET=[['13','14'],['21','22'],['31','32'],['43','44']];
function mcCC(el){const n=mcModel(el).n,c=el&&el.props&&el.props.cc;return (typeof c==='string'&&c.length===n&&/^[ab]+$/.test(c))?c:mcModel(el).aux;}
function mcL(el,id){const c=mcCC(el),i=MCSET.findIndex(q=>q.includes(id));if(i<0||i>=c.length)return id;const top=MCSET[i][0]===id;return String(i+1)+(c[i]==='a'?(top?'3':'4'):(top?'1':'2'));}
function mcOff(el){const M2=mcModel(el);return M2.st==='jp'&&M2.n===4&&!MCT[M2.m]?28:0;}
