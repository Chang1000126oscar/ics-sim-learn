/* ===== 底座／插件、MC／輔助接點 結合 ===== */
const PLUG={ry8:'sk8',tmr:'sk8',tmrf:'sk8',tmrs:'sk11',fr:'sk8',twin:'sk8',ydt:'sk8',ar:'sk8',ry11:'sk11',tmr11:'sk11',tc:'sk11',cnt:'sk11',fls:'sk11'};
const DEFPIN={tc:{A1:'2',A2:'10',C:'1',NO:'3',NC:'4',A:'9',B:'8',B2:'7'},cnt:{A1:'2',A2:'10',CP:'6',RS:'7',C:'1',NO:'4',NC:'5'},
  ar:{A1:'2',A2:'7',C:'1','1':'3','2':'4'},fls:{A1:'5',A2:'6',E1:'8',E2:'7',E3:'9',C:'1',a:'3',b:'4'}};
/* 底座外形照安良型錄 ACCESSORY_JA：PF083A 40×51、PF113A 43×52（以前都畫 42.9×57.1）。端子位置照原本排法等比例縮，間距約 9.3～10 mm＝推的。
   插上去的本體：電力電驛照歐姆龍 MK2P／MK3P 型錄 34.5×34.5（MK datasheet p4）；計時器等維持 37.9×47.9（安良 AH3 型錄 40×50 左右，差不多） */
/* P2CF-08 型（歐姆龍 P2CF-08 外形，台灣也有很多同款）：寬 50 × 高 74 mm（經銷商 Zoro 資料，固定孔距 40 mm 跟 Chang 照片底部標的一樣；官方圖沒拿到＝推的） */
const SKMM={sk8:[40,51],sk11:[43,52],p2cf:[50,74]},skKey=el=>el&&el.type==='sk8'&&el.props&&el.props.m==='p2cf'?'p2cf':el.type,SKK=t=>[SKMM[t][0]*MMK/120,SKMM[t][1]*MMK/160],SKSZ=t=>({w:Math.round(SKMM[t][0]*MMK),h:Math.round(SKMM[t][1]*MMK)});
const skTerms=(t,f)=>()=>{const [kx,ky]=SKK(t);return f().map(q=>Object.assign({},q,{x:Math.round(q.x*kx),y:Math.round(q.y*ky)}));};
const PFACE={ry8:[97,97],ry11:[97,97]};
function pspec(pt,sk){const f=PFACE[pt]||[106,134],z=typeof sk==='string'?SKSZ(sk):SKSZ(skKey(sk));return {w:f[0],h:f[1],ox:Math.round((z.w-f[0])/2),oy:Math.round((z.h-f[1])/2)};}
const PKIND={ry8:'電驛',ry11:'電驛 3c',tmr:'計時器',tmrf:'斷電延時',tmrs:'訊號斷電延時',tmr11:'計時器',fr:'閃爍電驛',twin:'雙設定計時器',ydt:'Y-Δ 計時器',ar:'交替電驛',tc:'溫控器',cnt:'計數器',fls:'液面控制器'};
const ORIGT={};
Object.keys(PLUG).forEach(t=>{const o=DEF[t];ORIGT[t]=o.terms;DEF[t]=Object.assign({},o,{
  name:o.name.replace(/（.*?）/,'').replace(/ 8P| 11P/,'')+'（插 '+(PLUG[t]==='sk8'?'8P':'11P')+' 底座）',
  size:el=>{if(el&&el.props&&el.props.plug){const q=pspec(t,PLUG[t]);return {w:q.w,h:q.h};}return o.size(el);},
  terms:el=>el&&el.props&&el.props.plug?[]:o.terms(el),
  draw:(el,s)=>el.props.plug?plugDraw(el,s):o.draw(el,s)});});
DEF.sk8={name:'8P 底座',tag:'SK',size:el=>SKSZ(skKey(el||{type:'sk8'})),terms:el=>skTerms(skKey(el||{type:'sk8'}),socketTerms)(),draw(el,s){const c=mountedOn(el);return sockBody(el,false)+(c?'':sockText(el,'','插上電驛或計時器','nt'))+tlabels(el,'clt');}};
DEF.sk11={name:'11P 底座',tag:'SK',size:()=>SKSZ('sk11'),terms:skTerms('sk11',sk11Terms),draw(el,s){const c=mountedOn(el);return sockBody(el,false)+(c?'':sockText(el,'','插上電驛或計時器','nt'))+tlabels(el,'clt');}};
const MIGAP=28;
function pairOf(el){if(!el||el.type!=='mc'||el.props.mi==null)return null;const q=byId[el.props.mi];return q&&q.type==='mc'&&q.props.mi===el.id?q:null;}
function pairStart(d,el){const q=pairOf(el);if(q)d.pair=[q.id,q.x-el.x,q.y-el.y];}
function miLeft(h){const q=pairOf(h);return !!(q&&q.x<h.x)||(h&&h.type==='mc'&&mcOff(h)>0);}
function miSnap(el){const q=pairOf(el);if(!q)return;q.x=el.x+sizeOf(el).w+MIGAP;q.y=el.y;q.rot=el.rot||0;
  M.els.forEach(e=>{if(e.type==='auxs'&&e.props.host===q.id){e.props.host=null;e.x=q.x;e.y=q.y+sizeOf(q).h+24;toast(`${e.props.tag} 拆下來了：${q.props.tag} 左側裝了機械互鎖，不能側掛`,true);}});
  M.wires.forEach(w=>{if(w.a[0]===q.id||w.b[0]===q.id)delete w.pts;});syncMounts();}
function slotOf(el){return el.type==='auxs'?'side':el.type==='thr'?'bottom':'front';}
function hostOf(el){const h=el&&el.props&&el.props.host!=null?byId[el.props.host]:null;if(!h)return null;if(el.type==='thr')return h.type==='mc'||h.type==='thb'?h:null;if(el.type==='aux'||el.type==='auxs')return h.type==='mc'?h:null;return el.props.plug&&PLUG[el.type]===h.type?h:null;}
function mountedOn(h,slot){return M.els.find(e=>e!==h&&e.props&&e.props.host===h.id&&canMount(e)&&hostOf(e)===h&&(!slot||slotOf(e)===slot));}
function canMount(el){return el.type==='aux'||el.type==='auxs'||el.type==='thr'||!!(el.props&&el.props.plug&&PLUG[el.type]);}
function hostTypeOf(el){return el.type==='aux'||el.type==='auxs'||el.type==='thr'?'mc':PLUG[el.type];}
function mountOff(el,h){if(el.type==='thr'&&h.type==='thb'){const z=baseSize(el),b=baseSize(h);return {ox:Math.round((b.w-z.w)/2),oy:b.h-z.h-2};}if(el.type==='thr'){const kt=scOf(el),hT=DEF.mc.terms(h).find(q=>q.id==='T1'),tL=DEF.thr.terms(el).find(q=>q.id==='L1');return {ox:Math.round(hT.x-tL.x),oy:Math.round(hT.y-tL.y)};}if(el.type==='aux'&&mcTab(h)){const k=scOf(h),G=mcTab(h);return {ox:Math.round(G.cx*k-baseSize(el).w/2),oy:Math.round((G.fy0-4)*k)};}if(el.type==='aux'){const k=scOf(h);if(mcModel(h).st==='iec'){const g=iecGeo(h);return {ox:Math.round(g.cx*k-baseSize(el).w/2),oy:Math.round((g.fy0-4)*k)};}if(mcModel(h).st==='teco')return {ox:Math.round(56*k-baseSize(el).w/2),oy:Math.round(82*k)};const [kx,ky]=scXY(h);if(h.props&&h.props.brand==='shihlin')return {ox:3,oy:Math.round(84*ky)-23};/* 士林：跟 MC 一樣寬（左右各留 3） */return {ox:Math.round((62+mcOff(h))*kx-baseSize(el).w/2),oy:Math.round(84*ky)};}if(el.type==='auxs')return {ox:-baseSize(el).w+2,oy:Math.round(34*scXY(h)[1])};const sp=pspec(el.type,h);return {ox:sp.ox,oy:sp.oy};}
function placeOn(el,h){const o=mountOff(el,h),z=baseSize(el),c=[[o.ox,o.oy],[o.ox+z.w,o.oy],[o.ox,o.oy+z.h],[o.ox+z.w,o.oy+z.h]].map(([x,y])=>rotLocal(h,x,y));
  el.x=h.x+Math.min(...c.map(q=>q.x));el.y=h.y+Math.min(...c.map(q=>q.y));el.rot=h.rot||0;}
function syncMounts(except){M.els.forEach(e=>{if(e.id===except||!canMount(e))return;const h=hostOf(e);if(h)placeOn(e,h);else if(e.props.host!=null&&!byId[e.props.host])e.props.host=null;});}
function tryMountHost(h){const z=sizeOf(h);let n=0;M.els.forEach(e=>{if(!canMount(e)||hostOf(e)||(hostTypeOf(e)!==h.type&&!(e.type==='thr'&&h.type==='thb')))return;const s=sizeOf(e),cx=e.x+s.w/2,cy=e.y+s.h/2;
  const ok=e.type==='thr'?(()=>{const o=mountOff(e,h);if(Math.abs(e.x-(h.x+o.ox))<24&&Math.abs(e.y-(h.y+o.oy))<24&&!thFits(e,h)){toast(thNoFit(e,h),true);return false;}return Math.abs(e.x-(h.x+o.ox))<24&&Math.abs(e.y-(h.y+o.oy))<24;})():e.type==='auxs'?(()=>{if(miLeft(h))return false;const gap=h.x-(e.x+s.w);return gap>-12&&gap<16&&cy>h.y+z.h*0.2&&cy<h.y+z.h*0.85;})():(cx>h.x&&cx<h.x+z.w&&cy>h.y&&cy<h.y+z.h);
  if(ok&&!mountedOn(h,slotOf(e))){e.props.host=h.id;placeOn(e,h);n++;toast(/^aux|thr/.test(e.type)?`${e.props.tag} 裝到 ${h.props.tag}`:`${e.props.tag} 插上 ${h.props.tag}`);}});return n;}
function tryMount(el){if(!canMount(el))return false;const z=sizeOf(el),cx=el.x+z.w/2,cy=el.y+z.h/2,ht=hostTypeOf(el);
  const near=e=>{const s=sizeOf(e);if(el.type==='thr'){const o=mountOff(el,e);return Math.abs(el.x-(e.x+o.ox))<24&&Math.abs(el.y-(e.y+o.oy))<24;}if(el.type==='auxs'){const gap=e.x-(el.x+z.w);return gap>-12&&gap<16&&cy>e.y+s.h*0.2&&cy<e.y+s.h*0.85;}return cx>e.x&&cx<e.x+s.w&&cy>e.y&&cy<e.y+s.h;};
  const h=M.els.find(e=>(e.type===ht||(el.type==='thr'&&e.type==='thb'))&&e!==el&&near(e));
  if(h&&el.type==='thr'&&!thFits(el,h)){toast(thNoFit(el,h),true);if(el.props.host!=null)el.props.host=null;return false;}
  if(h&&el.type==='auxs'&&miLeft(h)){toast(`${h.props.tag} 左側裝了機械互鎖，不能側掛`,true);if(el.props.host!=null)el.props.host=null;return false;}
  if(h&&el.type==='aux'&&h.props&&h.props.brand==='shihlin'&&M.wires.some(w=>(w.a[0]===h.id&&/^2[12]$/.test(w.a[1]))||(w.b[0]===h.id&&/^2[12]$/.test(w.b[1])))){toast(`${h.props.tag} 的 21、22 有接線，士林的上掛輔助接點會蓋住 21、22，要先拆掉那幾條線`,true);if(el.props.host!=null)el.props.host=null;return false;}
  if(h){const o=mountedOn(h,slotOf(el));if(o&&o!==el){toast(`${h.props.tag} 上面已經有 ${o.props.tag}`,true);el.props.host=null;return false;}el.props.host=h.id;placeOn(el,h);toast(el.type==='thr'&&thCross(el,h)?`${el.props.tag}（${BRN[thBrand(el)]}）裝到 ${h.props.tag}（${BRN[mcModel(h).b]}）：不同品牌混用，實際上不一定插得剛好`:/^aux|thr/.test(el.type)?`${el.props.tag} 裝到 ${h.props.tag}`:`${el.props.tag} 插上 ${h.props.tag}`);return true;}
  if(el.props.host!=null){const old=byId[el.props.host];el.props.host=null;if(old)toast(/^aux|thr/.test(el.type)?`${el.props.tag} 從 ${old.props.tag} 拆下`:`${el.props.tag} 從 ${old.props.tag} 拔出`);}return false;}
/* IEC 款積熱電驛：跟 MC 一樣寬（45 mm）；插腳間距＝同品牌 MC 主接點間距，才插得上去。95～98 一排在中間（推的） */
function thIecGeo(el){const b=thBrand(el),k=scOf(el)||1,u=MMK/k,t=THB[b].m[thModel(el)],m0=t&&t.fit?t.fit[0]:'',P=Math.round(iecPitch(b,m0)*u),W=Math.round(Math.max(45,(2*P/u)+17)*u),cx=Math.round(W/2);return {W,cx,P};}
function thTermsIEC(el){const g=thIecGeo(el),cx=g.cx,P=g.P,W=g.W,ax=[0.16,0.38,0.62,0.84].map(f=>Math.round(W*f));
  return [{id:'L1',x:cx-P,y:-4,dir:-1,lbl:'',pin:1},{id:'L2',x:cx,y:-4,dir:-1,lbl:'',pin:1},{id:'L3',x:cx+P,y:-4,dir:-1,lbl:'',pin:1},
  {id:'97',x:ax[0],y:84,dir:-1,la:1,only:1},{id:'98',x:ax[1],y:84,dir:-1,la:1,only:1},{id:'95',x:ax[2],y:84,dir:-1,la:1,only:1},{id:'96',x:ax[3],y:84,dir:-1,la:1,only:1},
  {id:'T1',x:cx-P,y:118,dir:1,lbl:'2/T1'},{id:'T2',x:cx,y:118,dir:1,lbl:'4/T2'},{id:'T3',x:cx+P,y:118,dir:1,lbl:'6/T3'}];}
/* 積熱電驛插腳：插在 MC 上時，第 2、3 隻插腳跟著那顆 MC 的 2/T1～6/T3 間距（真的 TH-RY 就是照該系列 MC 做的） */
function thPins(el,def){const h=hostOf(el);if(!h||h.type!=='mc')return def;const ts=DEF.mc.terms(h),f=id=>ts.find(q=>q.id===id),t1=f('T1'),t2=f('T2'),t3=f('T3');if(!t1||!t2||!t3)return def;const k=scOf(el)||1;return [def[0],def[0]+(t2.x-t1.x)/k,def[0]+(t3.x-t1.x)/k].map(Math.round);}
/* 直插式 TH-RY：95～98 在上層、T1～T3 在下層（Chang 確認）。95～98 正下方剛好是 T 端子的話，線往下可以從它上面經過（同 MC 21 壓 13） */
function thOver(r){const T=r.filter(t=>/^T[123]$/.test(t.id));r.forEach(q=>{if(!/^9[5-8]$/.test(q.id)||q.dir!==1)return;const u=T.find(t=>Math.abs(t.x-q.x)<10&&t.y>q.y);if(u){q.over=u.id;u.low=1;}});return r;}
function thTermsTECO(el){const P=thPins(el,[20,56,92]);return [{id:'L1',x:P[0],y:-4,dir:-1,lbl:'',pin:1},{id:'L2',x:P[1],y:-4,dir:-1,lbl:'',pin:1},{id:'L3',x:P[2],y:-4,dir:-1,lbl:'',pin:1},
  {id:'95',x:20,y:88,dir:1},{id:'96',x:48,y:88,dir:1},{id:'97',x:96,y:88,dir:1},{id:'98',x:124,y:88,dir:1},
  {id:'T1',x:20,y:120,dir:1,lbl:'2/T1'},{id:'T2',x:56,y:120,dir:1,lbl:'4/T2'},{id:'T3',x:92,y:120,dir:1,lbl:'6/T3'}];}
function thDrawTECO(el,s){const tr=!!s.tripped,h=hostOf(el),hh=thHeat(el);let pins='';
  thPins(el,[20,56,92]).forEach(x=>{pins+=`<rect x="${x-6}" y="-10" width="12" height="36" rx="1.5" fill="#c9ced2" stroke="#7d868e" stroke-width=".8"/><circle cx="${x}" cy="-4" r="2.6" fill="#8a9196"/>`;});
  return pins+`<rect x="2" y="20" width="142" height="112" rx="5" fill="var(--thBody,#ecece7)" stroke="var(--caseEdge,#000)"/><path d="M2 70H144M2 102H144" stroke="var(--thLine,#c9cac3)" stroke-width="1.1"/>`
   +[2,38,74,110].map(x=>`<rect x="${x}" y="104" width="4" height="28" fill="var(--thLine,#c9cac3)"/>`).join('')
   +`<rect x="10" y="${tr?28:32}" width="24" height="22" rx="3" fill="#2f63d6" stroke="#1d3f8f"/><text x="22" y="64" text-anchor="middle" style="font:600 6px var(--font-body);fill:var(--thInk,#556)">RESET</text>`
   +`<rect x="42" y="34" width="24" height="16" rx="2" fill="#0d0f11" stroke="#3a3f44"/><rect x="${tr?44:52}" y="36" width="12" height="12" rx="1" fill="#f1f2ef"/><text x="54" y="64" text-anchor="middle" style="font:600 6px var(--font-body);fill:${tr?'#ff6b5e':'var(--thInk,#556)'}">TRIP</text>`
   +knurl(110,44,16.3,15.2,44)+`<circle cx="110" cy="44" r="14.4" fill="#f1f2ee" stroke="#c4c8c3" stroke-width=".7"/><path d="M105 44H115M110 39V49" stroke="#9aa1a5" stroke-width="2.6" stroke-linecap="round"/>`
   +[[-0.95,hh[1]],[0,hh[0]],[0.95,hh[2]]].map(([a,v])=>`<text x="${(110+9.6*Math.sin(a)).toFixed(1)}" y="${(44-9.6*Math.cos(a)+2).toFixed(1)}" text-anchor="middle" style="font:700 5px var(--font-body);fill:#30363b">${v}</text>`).join('');}
function thDrawIEC(el,s){const tr=!!s.tripped,h=hostOf(el),hh=thHeat(el);const G=thIecGeo(el),W=G.W;let pins='';
  [G.cx-G.P,G.cx,G.cx+G.P].forEach(x=>{pins+=`<rect x="${x-5}" y="-10" width="10" height="34" rx="1.5" fill="#c9ced2" stroke="#7d868e" stroke-width=".8"/><circle cx="${x}" cy="-4" r="2.6" fill="#8a9196"/>`;});
  return pins+`<rect x="2" y="18" width="${W-4}" height="114" rx="4" fill="var(--thBody,#2b2f33)" stroke="var(--caseEdge,#000)"/>`
   +`<rect x="4" y="100" width="${W-8}" height="30" rx="2" fill="var(--case2,#202427)"/><rect x="2" y="18" width="${W-4}" height="3" fill="var(--acc,#888)"/>`
   +`<rect x="16" y="${tr?28:32}" width="26" height="22" rx="3" fill="#2f63d6" stroke="#1d3f8f"/>`+`<text x="29" y="62" text-anchor="middle" style="font:600 6px var(--font-body);fill:var(--thInk,#aab)">RESET</text>`
   +`<rect x="50" y="34" width="16" height="16" rx="8" fill="${tr?'#ff6b5e':'#d93a30'}" stroke="#8c1f18"/><text x="58" y="62" text-anchor="middle" style="font:600 6px var(--font-body);fill:${tr?'#ff6b5e':'var(--thInk,#aab)'}">TEST</text>`
   +knurl(96,42,13.4,12.4,36)+`<circle cx="96" cy="42" r="11.8" fill="#f1f2ee" stroke="#c4c8c3" stroke-width=".7"/>`
   +[[-0.95,hh[1]],[0,hh[0]],[0.95,hh[2]]].map(([a,v])=>`<text x="${(96+7.6*Math.sin(a)).toFixed(1)}" y="${(42-7.6*Math.cos(a)+1.8).toFixed(1)}" text-anchor="middle" style="font:700 4.4px var(--font-body);fill:#30363b">${v}</text>`).join('')
   +`<path d="M96 43V50" stroke="#30363b" stroke-width="1.6" stroke-linecap="round"/>`
   +TX(W-14,62,tr?'TRIP':'',tr?'nt redt':'nt',' font-size="7"');}
/* 按鈕／指示燈／選擇開關的方框、電源的外框，實物沒有這東西（為了好看才畫的）：顏色跟著底下的操作板／器具板走（Chang 2026-12-20） */
const BGT=new Set(['pb','ems','pl','bz','cs','key','src3','src4','src1']);
function bgUnder(el){let B=el.props&&el.props.panel!=null?byId[el.props.panel]:null;if(!B){const z=sizeOf(el),cx=el.x+z.w/2,cy=el.y+z.h/2;B=M.els.find(b=>isBoard(b)&&(()=>{const q=sizeOf(b);return cx>=b.x&&cx<=b.x+q.w&&cy>=b.y&&cy<=b.y+q.h;})());}
  if(!B){/* 不在板子上：跟畫布底色（淺色／深色模式） */const cs=getComputedStyle(document.documentElement),bg=(cs.getPropertyValue('--board')||'').trim(),ln=(cs.getPropertyValue('--line')||'').trim();return /^#[0-9a-f]{6}$/i.test(bg)?[bg,/^#[0-9a-f]{6}$/i.test(ln)?ln:'#c3cbd0']:null;}const C=BDC[B.props.bc],op=B.type==='opanel';return C&&C[1]?[C[1],C[3]]:op?['#eceff1','#c3c9ce']:['#f1f1ec','#cbcbc3'];}
function bgStyle(el){if(!BGT.has(el.type))return '';const c=bgUnder(el);if(!c)return '';const h=c[0].replace('#',''),L=(parseInt(h.slice(0,2),16)*299+parseInt(h.slice(2,4),16)*587+parseInt(h.slice(4,6),16)*114)/1000,lt=L>140;
  return `--case:${c[0]};--case2:${c[0]};--caseEdge:${c[1]};--caseInk:${lt?'#2c3136':'#ece7d8'};--muted:${lt?'#5d6972':'#a3abb2'};`;}
/* 栓型保險絲座是白色的（Chang 2026-12-20） */const FUSEW='--case:#f2f2ee;--case2:#e3e4df;--caseEdge:#9a9c96;--caseInk:#2a2d30;';
function devStyle(el){const b=el.type==='mc'?mcModel(el).b:(el.type==='thr'||el.type==='thr2')?thBrand(el):null,g=bgStyle(el),fw=(el.type==='fuse'&&(!el.props.fk||el.props.fk==='plug'))||(el.type==='fuse3'&&el.props.fk==='plug')?FUSEW:'',st=(b&&BPAL[b]?BPAL[b]+';':'')+g+fw;return st?` style="${st}"`:'';}
function knurl(cx,cy,Ro,Ri,N){const st=2*Math.PI/N,P=(r,t)=>(cx+r*Math.cos(t)).toFixed(2)+' '+(cy+r*Math.sin(t)).toFixed(2);let d='';for(let i=0;i<N;i++){const t=i*st;d+=(i?'L':'M')+P(Ri,t)+'L'+P(Ro,t+st*0.2)+'L'+P(Ro,t+st*0.5)+'L'+P(Ri,t+st*0.7);}return `<path d="${d}Z" fill="#e4e6e1" stroke="#a9aea9" stroke-width=".5" stroke-linejoin="round"/>`;}
function h3Dial(x,y,r,el,v,mx,prog){const rg=rngOf(el),u=rg.slice(-1),top=+rg.slice(0,-1),a0=135,sw=270;let tk='',nums='';
  for(let i=0;i<=10;i++){const a=(a0+sw*i/10)*Math.PI/180,l=i%5===0?6:3.5;tk+=`M${x+(r-2)*Math.cos(a)} ${y+(r-2)*Math.sin(a)}L${x+(r-2-l)*Math.cos(a)} ${y+(r-2-l)*Math.sin(a)}`;}
  [0,0.5,1].forEach(f=>{const a=(a0+sw*f)*Math.PI/180;nums+=`<text x="${x+(r-13)*Math.cos(a)}" y="${y+(r-13)*Math.sin(a)+2.5}" text-anchor="middle" style="font:700 6.5px var(--font-body);fill:#20262b">${+(top*f).toFixed(1)}</text>`;});
  const ang=(a0+sw*Math.min(1,Math.max(0,v/mx)))*Math.PI/180;let arc='';if(prog>0&&prog<1){const a1=-Math.PI/2,a2=a1+prog*2*Math.PI-1e-4;arc=`<path class="onl" style="stroke-width:2.6" d="M${x+(r+3)*Math.cos(a1)} ${y+(r+3)*Math.sin(a1)}A${r+3} ${r+3} 0 ${prog>.5?1:0} 1 ${x+(r+3)*Math.cos(a2)} ${y+(r+3)*Math.sin(a2)}"/>`;}
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef0ec" stroke="#8a9196" stroke-width="1"/><path d="${tk}" stroke="#20262b" stroke-width="1"/>`+nums
   +`<circle cx="${x}" cy="${y}" r="${r*0.36}" fill="#1c2024" stroke="#000"/><path d="M${x} ${y}L${x+(r*0.36+4)*Math.cos(ang)} ${y+(r*0.36+4)*Math.sin(ang)}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
   +`<text x="${x}" y="${y+r-5}" text-anchor="middle" style="font:700 6px var(--font-body);fill:#20262b">${u==='S'?'sec':u==='M'?'min':'hr'}</text>`+arc;}
function plugDraw(el,s){const z=baseSize(el);return plugFace(el,s,z.w,z.h);}
function plugFace(el,s,W,HF){const cx=W/2,t=el.type,p=el.props,h=hostOf(el),nar=W<80;let H=nar?106:92;const H0=H;
  const led=(x,y,o,c,lb)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="${o?c:'var(--case)'}" stroke="#59626a"/>`+(o?`<circle cx="${x}" cy="${y}" r="7" fill="${c}" opacity=".25"/>`:'')+(lb?TX(x,y+12,lb,'clt',' font-size="6"'):'');
  const dial=(x,y,r,sec,prog,lb)=>{let tk='';for(let i=0;i<=10;i++){const a=(-220+26*i)*Math.PI/180;tk+=`M${x+(r-1)*Math.cos(a)} ${y+(r-1)*Math.sin(a)}L${x+(r-4)*Math.cos(a)} ${y+(r-4)*Math.sin(a)}`;}
    const ang=(-220+Math.min(60,sec)/60*260)*Math.PI/180;let arc='';if(prog>0&&prog<1){const a1=-Math.PI/2,a2=a1+prog*2*Math.PI-1e-4;arc=`<path class="onl" style="stroke-width:2.6" d="M${x+(r+3)*Math.cos(a1)} ${y+(r+3)*Math.sin(a1)}A${r+3} ${r+3} 0 ${prog>.5?1:0} 1 ${x+(r+3)*Math.cos(a2)} ${y+(r+3)*Math.sin(a2)}"/>`;}
    return `<circle class="dial" cx="${x}" cy="${y}" r="${r}"/><path d="${tk}" stroke="var(--faceInk)" stroke-width="1"/><circle cx="${x}" cy="${y}" r="${r*.42}" fill="#cfd3d6" stroke="#8a9196"/><path d="M${x} ${y}L${x+(r-5)*Math.cos(ang)} ${y+(r-5)*Math.sin(ang)}" stroke="#d93a30" stroke-width="2" stroke-linecap="round"/>`+arc+(lb?TX(x,y+r+9,lb,'clt',' font-size="6"'):'');};
  const lcd=(x,y,w,hh)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="#0d1416" stroke="#59626a"/>`;
  const key=(x,y,w,c)=>`<rect x="${x}" y="${y}" width="${w}" height="8" rx="2" fill="${c||'#9aa1a7'}" stroke="#4a5157"/>`;
  let mid='',st='',on=false;const run=rt.mode==='run';
  if(t==='ry8'||t==='ry11'){on=!!s.act;const cw=nar?24:34,ch=nar?30:34,y0=H/2-ch/2-2;let wd='';for(let i=1;i<6;i++)wd+=`M${cx-cw/2} ${y0+i*ch/6}H${cx+cw/2}`;
    mid=`<rect x="${cx-cw/2-3}" y="${y0-4}" width="${cw+6}" height="${ch+8}" rx="3" fill="var(--case)" stroke="#59626a"/><rect x="${cx-cw/2}" y="${y0}" width="${cw}" height="${ch}" rx="2" fill="#b8763a"/><path d="${wd}" stroke="#7a4a1e" stroke-width=".9"/>`
     +`<rect x="${cx-cw/2-2}" y="${on?y0-6:y0-12}" width="${cw+4}" height="4" rx="1" fill="${on?'var(--on)':'#c3c9ce'}"/>`+led(W-10,12,on,'#e0453a');st=s.forced?'手壓中':on?'吸合':'';}
  else if(t==='tmr'||t==='tmr11'||t==='tmrf'||t==='tmrs'){const sec=+p.sec||0,mx=rngMax(el),cnt=t==='tmrs'?(s.en&&!s.sig&&s.out):(p.mode==='on'&&s.en&&!s.out)||(p.mode==='off'&&!s.en&&s.out);on=!!s.out;
    mid=h3Dial(cx,40,27,el,sec,mx,cnt&&sec>0?Math.min(1,s.el/sec):0)+(t==='tmrf'?led(cx,84,on,'#e0453a','UP'):t==='tmrs'?led(cx-22,84,!!s.en,'#2fa35a','PW')+led(cx,84,on,'#e0453a','OUT')+led(cx+22,84,!!s.sig,'#f0b429','SIG'):led(cx-16,84,!!s.en,'#2fa35a','ON')+led(cx+16,84,on,'#e0453a','UP'));
    st=s.forced?'時間到':(t==='tmrf'||t==='tmrs'||p.mode==='off'?'OFF ':p.mode==='flk'?'閃爍 ':'ON ')+fmtSec(sec).replace(' ','');}
  else if(t==='fr'){on=!!s.out;const sec=+p.ton||1;mid=h3Dial(cx,40,27,el,sec,rngMax(el),0)+led(cx-16,84,!!s.en,'#2fa35a','ON')+led(cx+16,84,on,'#e0453a','OUT');st='閃爍 '+fmtSec(sec).replace(' ','');}
  else if(t==='twin'){on=!!s.out;mid=dial(cx-26,H/2-6,15,+p.ton||1,0,'ON')+dial(cx+26,H/2-6,15,+p.toff||1,0,'OFF')+led(cx,H/2-6,on,'#f0b429');st=(+p.ton||1)+'s／'+(+p.toff||1)+'s';}
  else if(t==='ydt'){const sec=+p.sec||0;on=!!(s.y||s.d);mid=dial(cx-18,H/2-6,18,sec,s.en&&sec>0&&s.el<sec?s.el/sec:0)+led(cx+26,H/2-14,s.y,'#2fa35a','Y')+led(cx+26,H/2+8,s.d,'#e0453a','Δ');st='Y-Δ '+sec+'s';}
  else if(t==='ar'){on=!!(s.o1||s.o2);mid=led(cx-18,H/2-6,s.o1,'#2fa35a','1')+led(cx+18,H/2-6,s.o2,'#2fa35a','2')+led(W-10,12,!!s.en,'#f0b429');st='下次 '+((s.st||0)===0?'1':'2');}
  else if(t==='tc'){on=!!s.act;const pv=!run||!s.en?'----':s.pv==null?'oPEn':s.pv==='rev'?'-Er-':Math.round(s.pv);
    mid=lcd(5,22,W-10,34)+TX(cx,40,pv,'clt',` font-size="12" style="fill:${s.pv==null&&run&&s.en?'#ff6b5e':'#ff7a2e'}"`)+TX(cx,51,'SV '+(+p.sv||0),'clt',' font-size="7" style="fill:#7fd36a"')
     +key(6,64,12)+key(22,64,12)+key(38,64,12)+led(cx,84,on,'#f0b429','OUT');st='';}
  else if(t==='cnt'){on=!!s.out;mid=lcd(5,22,W-10,30)+TX(cx,42,String(s.cnt||0),'clt',' font-size="13" style="fill:#ff7a2e"')+TX(cx,62,'設定 '+(+p.n||1),'clt',' font-size="7"')+key(cx-14,70,28,'#d93a30')+TX(cx,77,'RST','clt',' font-size="6"')+led(cx,92,on,'#f0b429','');st='';}
  else if(t==='fls'){on=!!s.act;mid=led(cx,40,!!s.en,'#2fa35a','電源')+led(cx,68,on,'#e0453a','輸出');st=p.mode==='drain'?'排水':'給水';}
  H=HF;return R(1,1,W-2,H-2,6)+TX(nar?cx:10,13,esc(p.tag),'clt',` font-size="8.5"${nar?'':' text-anchor="start"'}`)+(nar?'':`<text x="${W-(t==='ry8'||t==='ry11'?20:9)}" y="14" style="text-anchor:end;font:600 7px var(--font-body);fill:var(--muted)">${({tmr:'Timer',tmr11:'Timer',tmrf:'OFF Timer',tmrs:'OFF Timer',fr:'閃爍電驛',twin:'閃爍電驛',ydt:'Y-Δ Timer',ry8:'電力電驛',ry11:'電力電驛'})[t]||PKIND[t]||''}</text>`)+`<g transform="translate(0 ${Math.round((HF-H0)/2)})">${mid}</g>`
   +(h?(st?TX(cx,H-6,st,on?'nt ont':'nt',' font-size="7"'):''):TX(cx,H-6,'未插底座','nt redt',' font-size="7"'));}

const AUXT={'2a2b':[['53','54','a'],['61','62','b'],['71','72','b'],['83','84','a']],'1a1b':[['53','54','a'],['61','62','b']],'2a':[['53','54','a'],['83','84','a']],'2b':[['61','62','b'],['71','72','b']],'4a':[['53','54','a'],['63','64','a'],['73','74','a'],['83','84','a']],'3a1b':[['53','54','a'],['61','62','b'],['73','74','a'],['83','84','a']]};
const AUXNM={'2a':'AP-20','1a1b':'AP-11','2b':'AP-02','4a':'AP-40','3a1b':'AP-31','2a2b':'AP-22'};
const AUXS={'1a1b':[['53','54','a'],['61','62','b']],'2a':[['53','54','a'],['63','64','a']],'2b':[['51','52','b'],['61','62','b']]};
/* 士林 MC 上的上掛輔助接點（白色、比較大，會蓋住 MC 的 21、22） */
function auxShl(el){const h=el&&el.type==='aux'&&el.props&&el.props.host!=null?byId[el.props.host]:null;return !!(h&&h.type==='mc'&&h.props&&h.props.brand==='shihlin');}
function auxShlOn(mc){return !!(mc&&mc.type==='mc'&&mc.props&&mc.props.brand==='shihlin'&&M.els.some(e=>e.type==='aux'&&e.props&&e.props.host===mc.id));}
function auxPairs(el){if(el.type==='auxs')return AUXS[el.props.type]||AUXS['1a1b'];return AUXT[el.props.type]||AUXT['2a2b'];}
function auxHost(el){const h=el.props.host!=null&&typeof byId!=='undefined'?byId[el.props.host]:null;return h&&h.type==='mc'?h:null;}
function defaultProps(type){const p={tag:''};if(typeof PLUG!=='undefined'&&PLUG[type])p.plug=true;
  if(type==='mc')p.aux=false;if(type==='tmr'){p.mode='on';p.sec=5;p.inst=false;p.rng='30S';}if(type==='tmrf'){p.mode='off';p.sec=3;p.inst=false;p.rng='10S';}if(type==='tmrs'){p.sec=60;p.rng='3M';}
  if(type==='pb')p.color='G';if(type==='pl')p.color='R';if(type==='cs'){p.l='';p.r='';p.m='停';p.p3=false;}if(type==='aux'){p.type='2a2b';p.host=null;}if(type==='auxs'){p.type='1a1b';p.host=null;}if(type==='tb'||type==='tbr'||type==='tbd'){p.n=6;p.start=1;p.lab='abc';}if(type==='tbd'){p.sz='2.5';p.col='bk';}
  if(type==='pb'||type==='ems')p.lamp=false;if(type==='src1')p.v=220;if(type==='xf')p.vs=110;if(type==='ydt')p.sec=5;if(type==='cnt')p.n=3;if(type==='fls')p.mode='fill';if(type==='am')p.fs=10;if(type==='ct')p.ratio='50/5A';if(type==='src4')p.v='380/220';if(type==='fr'){p.ton=1;p.toff=1;p.rng='3S';}if(type==='tc'){p.sv=100;p.mode='heat';p.hyst=2;}if(type==='vfd')p.hz=60;if(type==='px3')p.out='pnp';if(type==='tmr11'){p.mode='on';p.sec=5;p.inst=false;}if(type==='twin'){p.ton=2;p.toff=1;}if(type==='pt')p.vs=110;if(type==='pe')p.n=6;if(COILV.includes(type))p.vr='AC220';if(type==='mc'){p.brand='shihlin';p.mdl='S-P21';p.amp=24;p.mi=null;p.cc=null;}if(type==='thr')p.host=null;if(/^mtr[612]?$/.test(type))p.load=100;if(type==='mtr'||type==='mtr6')p.hp=1;if(/^(nfb|elb)/.test(type))p.at=30;if(type==='fuse')p.amp=2;if(type==='fuse3')p.amp=15;if(type==='fuse'||type==='fuse3')p.fk='tube';if(type==='thr'){p.brand='shihlin';p.model='TH-P20';}if(type==='thr2'){p.brand='shihlin';p.model='TH-P18';}if(type==='thr'||type==='thr2')p.ht=3.3;if(type==='ms'||type==='eocr')p.set=5;if(type==='thr'||type==='thr2')p.set=3.6;
  return p;}
/* 重畫的時候同一個器具的端子、大小只算一次（以前一次重畫要算好幾千次，拉線、放大會卡；Chang 2026-12-19）。
   RCACHE 只在 render() 裡面開著，畫完就關掉，所以改東西不會拿到舊的。
   畫按鈕、指示燈等放大過的器具時 SCOFF>0（暫時用未放大的尺寸），那時候不能用、也不能存快取，不然尺寸會錯、器具被擺歪（2026-12-19 修） */
let RCACHE=null;
function termsOf(el){if(RCACHE&&!SCOFF){let c=RCACHE.t.get(el);if(!c){c=DEF[el.type].terms(el);RCACHE.t.set(el,c);}return c;}return DEF[el.type].terms(el);}
function baseSize(el){if(RCACHE&&!SCOFF){let c=RCACHE.s.get(el);if(!c){c=DEF[el.type].size(el);RCACHE.s.set(el,c);}return c;}return DEF[el.type].size(el);}
function sizeOf(el){const s=baseSize(el);const r=el.rot||0;return (r===90||r===270)?{w:s.h,h:s.w}:s;}
function rotLocal(el,x,y){const r=el.rot||0;if(!r)return {x,y};const {w,h}=baseSize(el);return r===90?{x:h-y,y:x}:r===180?{x:w-x,y:h-y}:{x:y,y:w-x};}
function rotVec(r,dx,dy){return r===90?{x:-dy,y:dx}:r===180?{x:-dx,y:-dy}:r===270?{x:dy,y:-dx}:{x:dx,y:dy};}
function termLow(k){const [id,t]=String(k).split(':');const el=byId[+id];if(!el)return null;const q=termsOf(el).find(x=>x.id===t);return q?!!q.low:null;}
function csL(el,k){const v=el.props[k]||'';return v==='手動'||v==='自動'?'':v;}
function rotT(el){const r=el.rot||0;if(!r)return '';const {w,h}=baseSize(el);return r===90?`translate(${h} 0) rotate(90)`:r===180?`translate(${w} ${h}) rotate(180)`:`translate(0 ${w}) rotate(270)`;}
function termPos(el,t){const q=termsOf(el).find(x=>x.id===t);if(!q)return null;const p=rotLocal(el,q.x,q.y),v=q.vx!=null?rotVec(el.rot||0,q.vx,0):rotVec(el.rot||0,0,q.dir);return {x:el.x+p.x,y:el.y+p.y,dx:v.x,dy:v.y};}

/* P2CF-08 外觀照 Chang 的照片：黑色本體、上下兩排端子各 4 顆、端子之間有隔板，中間圓形插座（8 孔＋中心鍵槽），
   兩側固定孔，黃色卡軌扣片從中間上下伸出來（下面那片比較大、伸出本體外） */
function p2cfBody(el,on,prog){const z=baseSize(el),W=z.w,H=z.h,cx=W/2,cy=H*.5,r=34,T=termsOf(el);let g='';
  /* 下方黃色扣片（伸出本體外） */
  g+=R(1,1,W-2,H-2,4,'cs');
  /* 上、下端子座：凸起的長條＋每顆螺絲一個凹槽，中間隔板 */
  [[4,40],[H-44,40]].forEach(([y,h])=>{g+=`<rect x="4" y="${y}" width="${W-8}" height="${h}" rx="2" fill="var(--case2)" stroke="#0b0d0f" stroke-width=".8"/>`;});
  T.forEach(t=>{const top=t.dir<0,y0=top?4:H-44;g+=`<rect x="${t.x-13}" y="${y0+3}" width="26" height="34" rx="1.5" fill="#15181b" stroke="#3a4046" stroke-width=".6"/>`;});
  const xs=[...new Set(T.map(t=>t.x))].sort((a,b)=>a-b);for(let i=0;i<xs.length-1;i++){const x=(xs[i]+xs[i+1])/2;[4,H-44].forEach(y=>{g+=`<rect x="${x-1.6}" y="${y}" width="3.2" height="40" fill="#30353a"/>`;});}
  /* 下方黃色扣片：從插座下面蓋過端子座中間，伸出本體外（照片） */
  g+=`<path d="M${cx-5} ${cy+r+4}H${cx+5}V${H-6}H${cx+15}V${H+10}H${cx-15}V${H-6}H${cx-5}Z" fill="#f2c318" stroke="#9c7a05" stroke-width=".8"/><path d="M${cx-9} ${H+4}H${cx+9}" stroke="#9c7a05" stroke-width=".8"/>`;
  /* 上方黃色扣片（中間細長條） */
  g+=`<rect x="${cx-3}" y="-6" width="6" height="${cy-r-2+6}" rx="1.5" fill="#f2c318" stroke="#9c7a05" stroke-width=".7"/>`;
  /* 中間圓形插座 */
  g+=`<circle cx="${cx}" cy="${cy}" r="${r+3}" fill="var(--case2)" stroke="${on?'var(--on)':'#59626a'}" stroke-width="${on?2.6:1.2}"/>`;
  for(let i=0;i<8;i++){const a=-Math.PI/2+(i+.5)/8*2*Math.PI;g+=`<circle cx="${(cx+r*.68*Math.cos(a)).toFixed(1)}" cy="${(cy+r*.68*Math.sin(a)).toFixed(1)}" r="3.4" class="pk"/>`;}
  g+=`<circle cx="${cx}" cy="${cy}" r="${r*.3}" class="pk"/><rect x="${cx-3}" y="${cy+r*.22}" width="6" height="6" class="pk"/>`;
  /* 兩側固定孔（孔距 40 mm） */
  const hx=20*MMK;g+=`<circle cx="${cx-hx}" cy="${cy}" r="5" class="pk"/><circle cx="${cx+hx}" cy="${cy}" r="5" class="pk"/>`;
  if(prog>0&&prog<1){const a1=-Math.PI/2,a2=a1+prog*2*Math.PI-1e-4,R2=r+7;g+=`<path class="onl" style="stroke-width:3" d="M${cx+R2*Math.cos(a1)} ${cy+R2*Math.sin(a1)}A${R2} ${R2} 0 ${prog>.5?1:0} 1 ${cx+R2*Math.cos(a2)} ${cy+R2*Math.sin(a2)}"/>`;}
  return g;}
{const d0=DEF.sk8.draw;DEF.sk8.draw=function(el,s){if(skKey(el)!=='p2cf')return d0.call(this,el,s);const c=mountedOn(el);return p2cfBody(el,false)+(c?'':`<text x="8" y="56" style="font:600 7px var(--font-body);fill:#8d959c">P2CF-08</text>`+TX(baseSize(el).w-8,56,esc(el.props.tag),'clt',' font-size="9.5" text-anchor="end"'))+tlabels(el,'clt');};}
DEF.sk8p=Object.assign({},DEF.sk8,{name:'8P 底座（P2CF-08 型）',size:()=>SKSZ('p2cf'),terms:()=>skTerms('p2cf',socketTerms)(),draw(el,s){return p2cfBody(el,false)+tlabels(el,'clt');}});
