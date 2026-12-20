/* 線段有沒有碰到框（Liang–Barsky） */
function segInBox(a,b,X0,Y0,X1,Y1){let t0=0,t1=1;const dx=b.x-a.x,dy=b.y-a.y;for(const [p,q] of [[-dx,a.x-X0],[dx,X1-a.x],[-dy,a.y-Y0],[dy,Y1-a.y]]){if(p===0){if(q<0)return false;}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}}}return true;}
/* Shift＋點一下：把這條線／這個器具加進選取，或取消 */
function selTog(T){const st=new Set(selIds());if(sel&&sel.wire)multiW.add(sel.wire);if(T.wire!=null){if(multiW.has(T.wire))multiW.delete(T.wire);else multiW.add(T.wire);}else if(byId[T.el]){if(st.has(T.el))st.delete(T.el);else st.add(T.el);}
  if(st.size+multiW.size>1){multi=st;sel=null;}else if(multiW.size===1){sel={wire:[...multiW][0]};multiW=new Set();multi=new Set();}else{multi=new Set();sel=st.size?{el:[...st][0]}:null;}}
/* ---------- interaction ---------- */
function toWorld(cx,cy){const r=svg.getBoundingClientRect();return {x:(cx-r.left-view.x)/view.z,y:(cy-r.top-view.y)/view.z};}
let drag=null,pressing=null;
function opDesc(el,down,sub){const s=S(el.id),t=el.type,g=el.props.tag;if(!down)return (t==='pb'||t==='mcs'||t==='fts'||t==='pb2'||t==='pbs'||t==='pend')?`放開 ${g}`:'';
  if(/^(pb|mcs|fts)$/.test(t))return `按下 ${g}`;if(t==='pb2')return `按下 ${g} ${sub==='off'?'OFF':'ON'}`;if(t==='pbs'||t==='pend')return `按下 ${g} ${({f:'正轉',s:'停止',r:'反轉',u:'上',d:'下',l:'左'})[sub]||(sub==='r'?'右':sub)}`;
  if(/^(nfb|elb|mpcb|ks|iso)/.test(t))return `${g} 切到 ${s.on&&!s.tripped?'ON':'OFF'}`;if(s.forced!=null&&/^(mc|ms|ry|tmr|fr|twin|ydt|ar|cnt|fls|tc|ssr|aux)/.test(t))return s.forced?`手壓 ${g}`:`放開 ${g} 手壓`;
  if(t==='thr'||t==='thr2')return sub==='trip'?`${g} 跳脫（TRIP）`:sub==='ha'?`${g} 旋 H／A`:`${g} 按 RESET`;if(/^(eocr|e3|elr)$/.test(t))return s.tripped?`${g} 模擬過載`:`${g} 復歸`;return `操作 ${g}`;}
function operate(el,down,sub){const s=S(el.id),t=el.type;
  if(down){if(t==='pb')s.pressed=true;else if(t==='ems')s.pressed=!s.pressed;else if(t==='cs'){if(el.props.p3){if(s.pos===1){s.pos=s.lastSide===0?2:0;}else{s.lastSide=s.pos;s.pos=1;}}else s.pos=s.pos?0:1;}else if(t==='ls')s.tog=!s.tog;
    else if(t==='pbs'||t==='pend'){if(sub)s.pk=sub;}
    else if(t==='pull'){s.pressed=!s.pressed;}
    else if(t==='door'||t==='px2'||t==='reed'||t==='flow'||t==='pir'||t==='cds'||t==='tsw24')s.tog=!s.tog;
    else if(t==='iso'){s.on=!s.on;if(rt.mode==='run')log(`${el.props.tag} ${s.on?'ON':'OFF'}`);}/* 閘刀開關走下面自己的分支（記錄「投入／拉開」），以前被這行先接走了 */
    else if(t==='dt'){const p=s.pos||0;if(p===0){s.pos=s.last===1?2:1;}else{s.last=p;s.pos=0;}}
    else if(t==='pb2'){if(sub==='on')s.pOn=true;else if(sub==='off')s.pOff=true;}
    else if(t==='key'||t==='px3')s.tog=!s.tog;
    else if(t==='cam'){const p=s.pos||0;if(p===0){s.pos=s.last===1?2:1;}else{s.last=p;s.pos=0;}}
    else if(t==='elr'){s.tripped=!s.tripped;if(rt.mode==='run')log(s.tripped?`${el.props.tag} 漏電動作（TEST）`:`${el.props.tag} 復歸`,s.tripped);}
    else if((t==='kp'))s.act=!s.act;
    else if(t==='ssr')s.forced=!s.forced;
    else if(t==='nfb3'||t==='nfb2'||t==='elb'||t==='mpcb'||t==='nfb1'||t==='nfb4'||t==='elb2'){if(s.tripped){s.tripped=false;s.on=false;}else s.on=!s.on;}
    else if(t==='eocr'||t==='e3'){s.tripped=!s.tripped;if(!s.tripped)s.why='';else if(t==='e3')s.why='過載';if(rt.mode==='run')log(s.tripped?`${el.props.tag} 過載動作`:`${el.props.tag} 復歸`,s.tripped);}
    else if(t==='fs'||t==='ps'||t==='psw'||t==='tsw')s.tog=!s.tog;
    else if(t==='mcs'||t==='fts')s.pressed=true;
    else if(t==='aux'){const h=auxHost(el);if(h){S(h.id).forced=!S(h.id).forced;}}
    else if(t==='ks'){s.on=!s.on;if(rt.mode==='run')log(`${el.props.tag} ${s.on?'投入':'拉開'}`);}
    else if(t==='fuse3'){if(s.blown){s.blown=false;log(`${el.props.tag} 換新保險絲`);}}
    else if(t==='ms'){if(sub==='coil')s.forced=!s.forced;else{s.tripped=!s.tripped;if(rt.mode==='run')log(s.tripped?`${el.props.tag} 過載動作`:`${el.props.tag} 復歸`,s.tripped);}}
    else if(t==='vfd'){s.fault=!s.fault;if(rt.mode==='run')log(s.fault?`${el.props.tag} 異常跳脫（模擬）`:`${el.props.tag} 異常復歸`,s.fault);}
    else if(t==='ratchet')s.act=!s.act;
    else if(t==='fr'||t==='twin'||t==='tc')s.forced=!s.forced;
    else if(t==='tank')s.lv=((s.lv||0)+1)%3;
    else if(t==='vs'||t==='as')s.pos=((s.pos||0)+1)%4;
    else if((t==='ydt'||t==='ar'))s.forced=((+s.forced||0)+1)%3;
    else if((t==='cnt'||t==='fls'))s.forced=!s.forced;
    else if(t==='fuse'){if(s.blown){s.blown=false;log(`${el.props.tag} 換新保險絲`);}}
    else if((t==='thr'||t==='thr2')&&sub==='ha'){el.props.ha=el.props.ha==='A'?'H':'A';if(rt.mode==='run')log(`${el.props.tag} 切到${el.props.ha==='A'?'自動復歸 A':'手動復歸 H'}`);}
    else if(t==='thr'||t==='thr2'){const nt=sub==='trip'?true:sub==='reset'?false:!s.tripped;if(nt!==!!s.tripped){s.tripped=nt;if(rt.mode==='run')log(nt?`${el.props.tag} 手動跳脫（撥 TRIP）`:`${el.props.tag} 復歸（按 RESET）`,nt);}}
    else if((t==='mc'||t==='ry8'||t==='ry11'||t==='ry14'||/^tmr/.test(t)))s.forced=!s.forced;
    else if(t==='src3'&&rt.killed){rt.killed=false;log('電源恢復');}
  }else{if(t==='pb'||t==='mcs'||t==='fts')s.pressed=false;if(t==='pb2'){s.pOn=false;s.pOff=false;}if(t==='pbs'||t==='pend')s.pk=null;}
  {const d=opDesc(el,down,sub);if(d){storyAct(d);rt.stepItems=[];}}
  if(rt.mode!=='run')solve(0);else if(rt.paused){rt.paused=false;updStepBtns();}dirty=true;statDirty=true;}
let hoverT=null,toastT=null;
function toast(s,bad){rt.toast={s,bad};renderHud();clearTimeout(toastT);toastT=setTimeout(()=>{rt.toast=null;renderHud();},bad?4000:2200);}
function covered(el){return (el.type==='sk8'||el.type==='sk11')&&!!mountedOn(el);}
function coveredT(el,t){if(el.type==='thr'&&/^L[123]$/.test(t))return true;if(el.type==='mc'&&/^T[123]$/.test(t)&&mountedOn(el,'bottom'))return true;if(el.type==='mc'&&/^2[12]$/.test(t)&&auxShlOn(el))return true;/* 士林上掛輔助接點蓋住 21、22：要接得先拆掉輔助接點（Chang 2026-12-20） */return false;}
function nearTerm(p,R){let best=null,bd=R||Math.max(13,11/view.z);for(const el of M.els)if(!covered(el))for(const q of termsOf(el)){if(coveredT(el,q.id))continue;const tp=termPos(el,q.id);const d=Math.hypot(tp.x-p.x,tp.y-p.y);if(d<bd){bd=d;best={el:el.id,t:q.id};}}return best;}
function tname(q){const el=byId[q.el];if(!el)return '';if(/^tb[rd]?$/.test(el.type)){const i=parseInt(q.t);return `${el.props.tag} ${tbLbl(el,i)} ${q.t.endsWith('a')?(el.type!=='tb'?'上':'左'):(el.type!=='tb'?'下':'右')}`;}const tt=termsOf(el).find(x=>x.id===q.t);return `${el.props.tag} ${tt?tLbl(el,tt):q.t}`;}
function nearTermD(p,R){let best=null,bd=R;for(const el of M.els)if(!covered(el))for(const q of termsOf(el)){if(coveredT(el,q.id))continue;const tp=termPos(el,q.id);const d=Math.hypot(tp.x-p.x,tp.y-p.y);if(d<bd){bd=d;best={el:el.id,t:q.id};}}return best?{q:best,d:bd}:null;}
function nearWire(p,R){let best=null,bd=R;for(const w of M.wires){const P=wirePts(w);if(!P)continue;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;let u=L2?((p.x-a.x)*dx+(p.y-a.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));const d=Math.hypot(a.x+u*dx-p.x,a.y+u*dy-p.y);if(d<bd){bd=d;best=w;}}}return best?{w:best,d:bd}:null;}
function termFromEvent(e,p){const te=e.target.closest&&e.target.closest('[data-t]');if(te)return {el:+te.dataset.el,t:te.dataset.t};if(e.target.closest&&e.target.closest('.wend'))return null;return nearTerm(p);}
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();});
function rightClick(tg){
  /* 電表模式：右鍵拿起錶筆。點在有錶筆的螺絲上只拿起那支，點其他地方兩支都拿起來 */
  if(rt.meter){const td=tg&&tg.closest&&tg.closest('[data-t]'),i=td?rt.probes.findIndex(q=>q&&q[0]===+td.dataset.el&&q[1]===td.dataset.t):-1;
    if(i>=0){rt.probes[i]=null;rt.pn=i;}else{rt.probes=[null,null];rt.pn=0;}dirty=true;renderMeter();return;}
  if(rt.mode!=='edit')return;const w=tg&&tg.closest&&tg.closest('[data-wire]');
  if(w){const id=+w.dataset.wire;const ww=M.wires.find(x=>x.id===id);M.wires=M.wires.filter(x=>x.id!==id);if(sel&&sel.wire===id)sel=null;commit();refreshPanels();if(ww)toast(`已刪除：${tname({el:ww.a[0],t:ww.a[1]})} — ${tname({el:ww.b[0],t:ww.b[1]})}`);}
  else if(pending){pending=null;dirty=true;renderHud();}}
let lpT=0;let lastPT='mouse';const ptrs=new Map();let pinch=null;
svg.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){if(pressing){operate(pressing,false);pressing=null;}if(drag&&drag.kind==='wire'&&!drag.moved)pending=null;drag=null;dirty=true;const [a,b]=[...ptrs.values()];const r=svg.getBoundingClientRect();pinch={d0:Math.hypot(a.x-b.x,a.y-b.y),z0:view.z,vx:view.x,vy:view.y,mx:(a.x+b.x)/2-r.left,my:(a.y+b.y)/2-r.top};svg.setPointerCapture(e.pointerId);return;}
  if(ptrs.size>2)return;
  if(e.button===1||e.button===2){e.preventDefault();drag={kind:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false,rb:e.button===2,rx:e.clientX,ry:e.clientY,rt:e.target};svg.setPointerCapture(e.pointerId);return;}
  const p=toWorld(e.clientX,e.clientY);mouseW=p;
  const we=e.target.closest('.wend');
  if(we&&rt.mode==='edit'){drag={kind:'reend',wid:+we.dataset.wid,end:we.dataset.end};svg.setPointerCapture(e.pointerId);return;}
  const td=e.target.closest('[data-t]'),wire=e.target.closest('[data-wire]');let dev=e.target.closest('.dev');const opr=e.target.closest('[data-op]');if(opr&&!dev&&rt.mode==='edit'&&!rt.meter)dev=document.querySelector(`.dev[data-el="${opr.dataset.op}"]`);let tq=td?{el:+td.dataset.el,t:td.dataset.t}:null;
  let wObj=wire&&rt.mode==='edit'?M.wires.find(x=>x.id===+wire.dataset.wire):null;const touch=e.pointerType==='touch';lastPT=e.pointerType;
  /* 手機縮小看的時候螺絲太小，手指一律當成拖器具／移動畫面，放大到螺絲夠大才能接線 */
  const small=touch&&16*view.z<13;if(small){if(td&&!dev)dev=document.querySelector(`#gDev .dev[data-el="${td.dataset.el}"]`)||document.querySelector(`.dev[data-el="${td.dataset.el}"]`);tq=null;wObj=null;}
  if(rt.mode==='edit'&&sel&&sel.wire&&!pending&&!rt.meter){const sw=M.wires.find(x=>x.id===sel.wire);if(sw){const P=wirePts(sw);if(P){let bd=1e9;for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],dx=B.x-A.x,dy=B.y-A.y,L2=dx*dx+dy*dy;let u=L2?((p.x-A.x)*dx+(p.y-A.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));bd=Math.min(bd,Math.hypot(A.x+u*dx-p.x,A.y+u*dy-p.y));}const ends=[P[0],P[P.length-1]].map(q=>Math.hypot(q.x-p.x,q.y-p.y));let onScr=false;if(tq){const tp=termPos(byId[tq.el],tq.t);onScr=tp&&Math.hypot(tp.x-p.x,tp.y-p.y)<=9;}if(!onScr&&bd<(touch?12:7)/view.z&&Math.min(...ends)>(touch?8:5)/view.z){tq=null;wObj=sw;}}}}
  let boardTap=null;
  if(!tq&&!wObj&&!opr){const de=dev?byId[+dev.dataset.el]:null;if(isRail(de)&&de.props.locked&&rt.mode==='edit'){dev=null;boardTap=de.id;}if(isBoard(de)&&de.props.locked&&rt.mode==='edit'&&!(holeMode===de.id)){dev=null;boardTap=de.id;}if(isBoard(de)&&dev){const lx=p.x-de.x,ly=p.y-de.y;if(rt.mode==='edit'&&holeMode===de.id&&ly>40){drag={kind:'hole',pn:de.id,lx,ly,sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false};svg.setPointerCapture(e.pointerId);return;}if(ly>40&&!(sel&&sel.el===de.id)){dev=null;boardTap=de.id;}}}
  if(!small&&!tq&&!wObj&&!opr){const nt=nearTermD(p,Math.max(6,(touch?18:11)/view.z)),nw=rt.mode==='edit'?nearWire(p,(touch?14:8)/view.z):null;if(nt&&(!nw||nt.d<=nw.d))tq=nt.q;else if(nw)wObj=nw.w;}
  /* Shift＋按在螺絲上：一樣是框選（端子台整排都是螺絲，不然拉不出框），沒拖就是加選那個器具 */if(tq&&e.shiftKey&&rt.mode==='edit'&&!rt.meter&&!pending&&e.pointerType!=='touch'){drag={kind:'box',x0:p.x,y0:p.y,x1:p.x,y1:p.y,add:true,tog:{el:tq.el}};svg.setPointerCapture(e.pointerId);return;}
  if(tq){const id=tq.el,t=tq.t;
    if(rt.meter){rt.probes[rt.pn]=[id,t];rt.pn=1-rt.pn;}
    else if(rt.mode==='edit'){
      if(pending&&pending.el===id&&pending.t===t){pending=null;}
      else if(pending){const ok=addWire(pending,{el:id,t});pending=null;}
      else{pending={el:id,t};drag={kind:'wire',sx:e.clientX,sy:e.clientY,moved:false};}}
    dirty=true;refreshPanels();svg.setPointerCapture(e.pointerId);return;}
  /* 配線模式：點按鈕、MC 等器具是選取／拖曳，不會按下去（要操作請切到送電，或開三用電表量測時才可以按） */
  if(opr&&rt.mode==='edit'&&!pending&&rt.meter){const el=byId[+opr.dataset.op];if(el){operate(el,true,opr.dataset.sub||null);pressing=el;dirty=true;if(sel&&sel.el===el.id)renderInsp();}svg.setPointerCapture(e.pointerId);return;}
  if(opr&&rt.mode!=='edit'){const el=byId[+opr.dataset.op];if(el){operate(el,true,opr.dataset.sub||null);pressing=el;}svg.setPointerCapture(e.pointerId);return;}
  /* 手機：已經點了第一顆螺絲，這時碰到器具或線就只移動畫面，不取消，放大後再點第二顆螺絲就接上 */
  if(touch&&pending&&rt.mode==='edit'&&!rt.meter&&(wObj||dev)){drag={kind:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false,keepP:true};svg.setPointerCapture(e.pointerId);return;}
  /* Shift＋按在線或器具上：拖開就是框選，沒拖就是加選／取消那一個（Chang 2026-12-20：從器具上也要能拉框） */
  if((wObj||dev&&byId[+dev.dataset.el])&&e.shiftKey&&rt.mode==='edit'&&e.pointerType!=='touch'){pending=null;drag={kind:'box',x0:p.x,y0:p.y,x1:p.x,y1:p.y,add:true,tog:wObj?{wire:wObj.id}:{el:+dev.dataset.el}};svg.setPointerCapture(e.pointerId);return;}
  if(wObj){const w=wObj;sel={wire:w.id};multi=new Set();multiW=new Set();pending=null;drag=startSegDrag(w,p);dirty=true;refreshPanels();svg.setPointerCapture(e.pointerId);return;}
  if(dev&&rt.mode==='edit'&&!e.shiftKey){const el=byId[+dev.dataset.el];if(el&&!isBoard(el)&&lockSet().has(el.id)){pending=null;drag={kind:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false,board:el.id};svg.setPointerCapture(e.pointerId);return;}}
  if(dev&&rt.mode==='edit'){const el=byId[+dev.dataset.el];
    {pending=null;
      /* Shift＋點：器具跟線可以一起選（Chang 2026-12-20） */if(e.shiftKey){const st=new Set(selIds());if(sel&&sel.wire)multiW.add(sel.wire);if(st.has(el.id))st.delete(el.id);else st.add(el.id);if(st.size+multiW.size>1){multi=st;sel=null;}else{multi=new Set();sel=st.size?{el:[...st][0]}:null;}}
      else if(multi.has(el.id)){const gs=new Set(multi);[...gs].forEach(id=>{const q=pairOf(byId[id]);if(q)gs.add(q.id);});drag={kind:'gmove',ox:p.x,oy:p.y,orig:(L=>[...gs].filter(id=>!byId[id].props.locked&&!L.has(id)))(lockSet()).map(id=>[id,byId[id].x,byId[id].y]),moved:false};drag.wo=wireOrig(drag.orig.map(q=>q[0]));}
      else{const was=sel&&sel.el===el.id;if(!was)multi=new Set();multiW=new Set();/* 裝在 MC 上的接點、插在底座上的電驛：拖它就是整組一起搬（要拆下用屬性面板的按鈕） */if(typeof LRN_ONLY!=='undefined'&&LRN_ONLY&&canMount(el)&&hostOf(el)&&el.props.plug){el.props.host=null;}/* 教學版：插在底座上的電驛／計時器，拖它就是直接拔起來（像實物一樣拔掉），放到別的底座再插上（Chang 2026-12-20） */const mv=canMount(el)&&hostOf(el)?hostOf(el):el;drag={kind:'move',id:mv.id,ox:p.x-mv.x,oy:p.y-mv.y,moved:false,selUp:!was,selId:el.id};pairStart(drag,mv);if(mv.type==='tbd'){const A=tbAsm(mv).filter(x=>x!==mv);if(A.length)drag.grp=A.map(x=>[x.id,x.x-mv.x,x.y-mv.y]);}
        /* 推固定座：往端子台那邊推就把那一整組一起推走，往外拉就只動固定座（Chang 2026-12-19） */else if(mv.type==='tbs'){const V=tbAx(mv)==='y',z=sizeOf(mv),c=V?mv.y+z.h/2:mv.x+z.w/2,A=tbAsm(mv).filter(x=>x!==mv);if(A.length)drag.push={V,p0:V?mv.y:mv.x,L:A.map(x=>{const q=sizeOf(x),xc=V?x.y+q.h/2:x.x+q.w/2;return [x.id,x.x,x.y,xc>c?1:-1];})};}
        if(STRUCT.has(el.type)){const ks=structKids(el);drag={kind:'gmove',ox:p.x,oy:p.y,orig:[el.id,...ks].map(id=>[id,byId[id].x,byId[id].y]),moved:false,sid:el.id,selUp:drag.selUp};drag.wo=wireOrig(drag.orig.map(q=>q[0]));}
        else if(el.props.rail!=null){drag.unlock=!!e.altKey;drag.sx0=e.clientX;drag.sy0=e.clientY;if(touch&&!drag.unlock){const d0=drag;setTimeout(()=>{if(drag===d0&&!d0.lpx&&!d0.unlock){d0.unlock=true;try{navigator.vibrate&&navigator.vibrate(20);}catch(_){}toast('已解鎖：現在可以從軌道拔下來');}},500);}}}dirty=true;refreshPanels();}
    svg.setPointerCapture(e.pointerId);return;}
  if(rt.mode==='edit'&&e.pointerType!=='touch'&&e.shiftKey){drag={kind:'box',x0:p.x,y0:p.y,x1:p.x,y1:p.y,board:boardTap,add:true};svg.setPointerCapture(e.pointerId);return;}
  drag={kind:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false,board:boardTap};svg.setPointerCapture(e.pointerId);
  if(rt.mode==='edit'&&e.pointerType==='touch'){const d0=drag;clearTimeout(lpT);lpT=setTimeout(()=>{if(drag!==d0||d0.moved||pinch)return;view.x=d0.vx;view.y=d0.vy;applyView();drag={kind:'box',x0:p.x,y0:p.y,x1:p.x,y1:p.y};try{navigator.vibrate&&navigator.vibrate(15);}catch(_){}toast('框選：拖出一個框');dirty=true;},450);}
});
svg.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size>=2){const [a,b]=[...ptrs.values()];const r=svg.getBoundingClientRect();const d=Math.hypot(a.x-b.x,a.y-b.y);const nz=Math.min(3,Math.max(.06,pinch.z0*d/pinch.d0));const mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top;
    view.z=nz;view.x=mx-(pinch.mx-pinch.vx)*nz/pinch.z0;view.y=my-(pinch.my-pinch.vy)*nz/pinch.z0;applyView();return;}
  const p=toWorld(e.clientX,e.clientY);mouseW=p;
  if(pending&&rt.mode==='edit')ovDirty=true;
  if(!drag||drag.kind==='wire'||drag.kind==='reend'){const nh=nearTermD(p,Math.max(6,11/view.z)),h=nh?nh.q:null;const k=h?h.el+':'+h.t:null;if(k!==(hoverT?hoverT.el+':'+hoverT.t:null)){hoverT=h;ovDirty=true;renderHud();}}
  if(!drag)return;
  if(drag.kind==='reend'){ovDirty=true;return;}
  if(drag.kind==='oprtap'){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8)drag.moved=true;return;}
  if(drag.kind==='hole'){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>8)drag.moved=true;if(drag.moved){view.x=drag.vx+dx;view.y=drag.vy+dy;applyView();}return;}
  if(drag.kind==='box'){drag.x1=p.x;drag.y1=p.y;ovDirty=true;return;}
  if(drag.kind==='gmove'){const dx=Math.round((p.x-drag.ox)/5)*5,dy=Math.round((p.y-drag.oy)/5)*5;if(dx||dy||drag.moved){drag.moved=true;drag.orig.forEach(([id,x,y])=>{const e=byId[id];if(e){e.x=x+dx;e.y=y+dy;}});wireShift(drag.wo,dx,dy);dirty=true;}if(drag.moved)trashHover(e);return;}
  if(drag.kind==='seg'){const w=M.wires.find(x=>x.id===drag.wid);if(!w)return;const raw=drag.horiz?drag.a0.y+(p.y-drag.oy):drag.a0.x+(p.x-drag.ox),mg=magnet(raw,drag.horiz,drag.wid),d=mg.v-(drag.horiz?drag.a0.y:drag.a0.x);drag.guide=mg.hit?{h:drag.horiz,v:mg.v}:null;
    if(d!==0||drag.moved){drag.moved=true;const P=drag.P.map(q=>({...q}));const A=P[drag.k],B=P[drag.k+1];
      if(drag.horiz){A.y=drag.a0.y+d;B.y=drag.b0.y+d;}else{A.x=drag.a0.x+d;B.x=drag.b0.x+d;}
      const prev=w.pts;w.pts=P.slice(1,-1);/* 拖的時候可以經過器具（不然調不過去）；只擋端子還沒結束就彎、往錯的方向出線 */const fl=()=>exitBad(w).length+bendBad(w).length;if(drag.bad0==null){const k=w.pts;if(prev)w.pts=prev;else delete w.pts;drag.bad0=fl();w.pts=k;}if(fl()>drag.bad0){w.pts=prev;drag.guide=null;}dirty=true;}return;}
  if(drag.kind==='move'){const el=byId[drag.id];let nx=Math.round((p.x-drag.ox)/5)*5,ny=Math.round((p.y-drag.oy)/5)*5;
    if(drag.sx0!=null&&Math.hypot(e.clientX-drag.sx0,e.clientY-drag.sy0)>8)drag.lpx=true;if(e.altKey&&el.props.rail!=null&&!drag.unlock){drag.unlock=true;toast('已解鎖：放開就從軌道拔下');}
    if(el.props.rail!=null&&!drag.unlock&&isRail(byId[el.props.rail])){const r=byId[el.props.rail],z=sizeOf(el),rz=sizeOf(r);
      if(!railV(r)?(nx<r.x-z.w*.5||nx>r.x+rz.w-z.w*.5):(ny<r.y-z.h*.5||ny>r.y+rz.h-z.h*.5)){drag.unlock=true;toast(`${el.props.tag} 從軌道一端滑出來了`);}
      else{const c=railPos(el,r,nx,ny);nx=c.x;ny=c.y;}}if(drag.moved)trashHover(e);if(nx!==el.x||ny!==el.y){el.x=nx;el.y=ny;drag.moved=true;dirty=true;if(drag.pair){const q=byId[drag.pair[0]];if(q){q.x=nx+drag.pair[1];q.y=ny+drag.pair[2];}}if(drag.grp)drag.grp.forEach(([id,ox,oy])=>{const q=byId[id];if(q){q.x=nx+ox;q.y=ny+oy;}});if(drag.push){const P=drag.push,d=(P.V?ny:nx)-P.p0;P.L.forEach(([id,x0,y0,sd])=>{const q=byId[id];if(!q)return;const s=sd>0?Math.max(0,d):Math.min(0,d);if(P.V){q.x=x0;q.y=y0+s;}else{q.x=x0+s;q.y=y0;}});}}}
  else if(drag.kind==='pan'){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>(lastPT==='touch'?10:3))drag.moved=true;if(drag.moved){view.x=drag.vx+dx;view.y=drag.vy+dy;applyView();}}
  else if(drag.kind==='wire'){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;}
});
function endPtr(e){ptrs.delete(e.pointerId);clearTimeout(lpT);if(pinch){if(ptrs.size<2)pinch=null;drag=null;return;}
  if(pressing){operate(pressing,false);pressing=null;}
  if(drag&&drag.kind==='hole'&&!drag.moved&&byId[drag.pn]){holeClick(byId[drag.pn],drag.lx,drag.ly);dirty=true;refreshPanels();}
  if(drag&&drag.kind==='oprtap'&&!drag.moved){const el=byId[drag.id];if(el){operate(el,true,drag.sub);operate(el,false,drag.sub);dirty=true;if(sel&&sel.el===el.id)renderInsp();if(typeof renderMeter==='function')renderMeter();}}
  if(drag&&drag.kind==='move'&&!drag.moved&&drag.tap){const el=byId[drag.id];if(el){operate(el,true,drag.tap.sub);operate(el,false,drag.tap.sub);dirty=true;renderInsp();if(typeof renderMeter==='function')renderMeter();}}
  if(drag&&drag.kind==='move'&&!drag.moved&&drag.selUp&&byId[drag.id]){multi=new Set();multiW=new Set();sel={el:drag.selId!=null&&byId[drag.selId]?drag.selId:drag.id};dirty=true;refreshPanels();}
  if(drag&&drag.kind==='gmove'&&!drag.moved&&drag.sid&&drag.selUp&&byId[drag.sid]){multi=new Set();multiW=new Set();sel={el:drag.sid};dirty=true;refreshPanels();}
  if(drag&&(drag.kind==='move'||drag.kind==='gmove')&&drag.moved&&overTrash(e)){trashDrop(drag);drag=null;trashHover(null);return;}
  trashHover(null);
  if(drag){if(drag.kind==='move'&&drag.moved){const el=byId[drag.id];if(el&&canMount(el))tryMount(el);else if(el&&/^(mc|sk8|sk11|thb)$/.test(el.type))tryMountHost(el);syncMounts();if(el&&!STRUCT.has(el.type)&&!(canMount(el)&&el.props.host!=null)){if(!panelSnap(el))railSnap(el);tbSnap(el);tbGroupSync();}}
    if(drag.kind==='gmove'&&drag.moved)syncMounts();
    if((drag.kind==='move'||drag.kind==='gmove')&&drag.moved){const ids=new Set(drag.kind==='move'?[drag.id]:drag.orig.map(q=>q[0]));if(drag.pair)ids.add(drag.pair[0]);
      M.els.forEach(e=>{if(e.props&&e.props.host!=null&&ids.has(e.props.host))ids.add(e.id);});
      M.els=M.els.filter(e=>!ids.has(e.id)).concat(M.els.filter(e=>ids.has(e.id)));dirty=true;}
    if((drag.kind==='move'||drag.kind==='gmove')&&drag.moved)commit();
    if(drag.kind==='box'){const X0=Math.min(drag.x0,drag.x1),X1=Math.max(drag.x0,drag.x1),Y0=Math.min(drag.y0,drag.y1),Y1=Math.max(drag.y0,drag.y1);
      const ids=M.els.filter(el=>{const z=sizeOf(el);if(STRUCT.has(el.type))return el.x>=X0&&el.x+z.w<=X1&&el.y>=Y0&&el.y+z.h<=Y1;return el.x<X1&&el.x+z.w>X0&&el.y<Y1&&el.y+z.h>Y0;}).map(el=>el.id);
      if(Math.abs(X1-X0)*view.z<4&&Math.abs(Y1-Y0)*view.z<4&&drag.tog)selTog(drag.tog);else if(Math.abs(X1-X0)*view.z<4&&Math.abs(Y1-Y0)*view.z<4){sel=drag.board&&byId[drag.board]?{el:drag.board}:null;pending=null;multi=new Set();multiW=new Set();}else{/* 框選：線只要有一段框到就算選到（Chang 2026-12-20） */const wids=M.wires.filter(w=>{const P=wirePts(w);if(!P)return false;for(let i=0;i<P.length-1;i++)if(segInBox(P[i],P[i+1],X0,Y0,X1,Y1))return true;return P.length===1&&segInBox(P[0],P[0],X0,Y0,X1,Y1);}).map(w=>w.id);if(ids.length===1&&!wids.length){sel={el:ids[0]};multi=new Set();multiW=new Set();}else if(!ids.length&&wids.length===1){sel={wire:wids[0]};multi=new Set();multiW=new Set();}else{multi=new Set(ids);multiW=new Set(wids);sel=null;}}dirty=true;refreshPanels();}
    if(drag.kind==='seg'&&drag.moved){const w=M.wires.find(x=>x.id===drag.wid);if(w&&w.pts){const P=simplify(wirePts(w));w.pts=P.slice(1,-1);/* 只剩一個轉折點通常就是自動走線的樣子；但對折（往下再往上）要留著 */const fold=P.some((b,i)=>i>0&&i<P.length-1&&(b.x-P[i-1].x)*(P[i+1].x-b.x)+(b.y-P[i-1].y)*(P[i+1].y-b.y)<-.25);if(!w.pts.length||(w.pts.length<2&&!fold))delete w.pts;}commit();renderInsp();}
    if(drag.kind==='pan'&&drag.rb&&!drag.moved){rightClick(drag.rt);}
    else if(drag.kind==='pan'&&!drag.moved&&rt.mode==='edit'&&!drag.keepP){sel=drag.board&&byId[drag.board]?{el:drag.board}:null;pending=null;multi=new Set();multiW=new Set();dirty=true;refreshPanels();}
    if(drag.kind==='wire'&&drag.moved&&pending){const q=nearTerm(toWorld(e.clientX,e.clientY));
      let nxt=null;if(q&&!(q.el===pending.el&&q.t===pending.t)){const ok=addWire(pending,{el:q.el,t:q.t});}else toast('沒有放在螺絲上，這條線取消了',true);
      pending=nxt;dirty=true;refreshPanels();}
    if(drag.kind==='reend'){const w=M.wires.find(x=>x.id===drag.wid);const q=nearTerm(toWorld(e.clientX,e.clientY));
      if(w&&q){const other=drag.end==='a'?w.b:w.a;
        if(q.el===other[0]&&q.t===other[1])toast('兩端不能接在同一個螺絲',true);
        else if(M.wires.some(x=>x.id!==w.id&&((x.a[0]===q.el&&x.a[1]===q.t&&x.b[0]===other[0]&&x.b[1]===other[1])||(x.b[0]===q.el&&x.b[1]===q.t&&x.a[0]===other[0]&&x.a[1]===other[1]))))toast('這兩個螺絲已經接過了',true);
        else{w[drag.end]=[q.el,q.t];delete w.pts;{const L=lugE(w,drag.end),sm=scrM(byId[q.el],q.t);if(L)lugSet(w,drag.end,Object.assign({},L,{m:lugHas(L.sh,w.sz,sm)?sm:L.m}));}commit();toast(`改接到 ${tname(q)}`);}}
      dirty=true;refreshPanels();}}
  /* 拖動中不報紅，放開後重畫一次才把違規的線標紅 */const wasDrag=drag&&/^(seg|reend|move|gmove)$/.test(drag.kind);drag=null;if(wasDrag)render();}
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top);},{passive:false});
function zoomAt(f,cx,cy){const nz=Math.min(3,Math.max(.06,view.z*f));view.x=cx-(cx-view.x)*nz/view.z;view.y=cy-(cy-view.y)*nz/view.z;view.z=nz;applyView();}
function fit(){if(!M.els.length){view={x:20,y:20,z:.8};applyView();return;}let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;M.els.forEach(e=>{const s=sizeOf(e);x0=Math.min(x0,e.x);y0=Math.min(y0,e.y-12);x1=Math.max(x1,e.x+s.w);y1=Math.max(y1,e.y+s.h);});
  const r=svg.getBoundingClientRect();const z=Math.min(1.4,Math.max(.06,Math.min((r.width-40)/(x1-x0),(r.height-70)/(y1-y0))));view.z=z;view.x=(r.width-(x1-x0)*z)/2-x0*z;view.y=50+(r.height-60-(y1-y0)*z)/2-y0*z;applyView();}
document.getElementById('trash').onclick=()=>{if(rt.mode!=='edit')return;if(!selIds().length&&!(sel&&sel.wire)&&!multiW.size){toast('把器具拖到垃圾桶就能刪除');return;}delSel();};
document.getElementById('zIn').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(1.2,r.width/2,r.height/2);};
document.getElementById('zOut').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(1/1.2,r.width/2,r.height/2);};
document.getElementById('zFit').onclick=fit;
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;
  if(rt.mode==='edit'&&!(typeof LRN_ONLY!=='undefined'&&LRN_ONLY)/* 教學版線色固定黃色 */&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-6]$/.test(e.key)){const k=Object.keys(WC)[+e.key-1];newColor=k;try{localStorage.setItem('pwsim-color',k);}catch(x){}if(sel&&sel.wire){const w=M.wires.find(x=>x.id===sel.wire);if(w){w.c=k;commit();}}renderInsp();toast(`新線顏色：${WC[k][0]}${sel&&sel.wire?'（選取的線也改了）':''}`);return;}
  if(e.key===' '&&rt.mode==='run'&&rt.paused){e.preventDefault();goOn();return;}
  if(e.key==='Escape'){if(holeMode!=null){holeMode=null;refreshPanels();}pending=null;if(multi.size){multi=new Set();multiW=new Set();refreshPanels();}dirty=true;renderHud();}
  if(rt.mode==='edit'&&e.key.startsWith('Arrow')&&selIds().length){e.preventDefault();const k=e.shiftKey?20:5;nudge(e.key==='ArrowLeft'?-k:e.key==='ArrowRight'?k:0,e.key==='ArrowUp'?-k:e.key==='ArrowDown'?k:0);return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'&&rt.mode==='edit'){e.preventDefault();dupEls(selIds());return;}
  if((e.key==='Delete'||e.key==='Backspace')&&rt.mode==='edit'){e.preventDefault();if(pending){if(pending.wp&&pending.wp.length){pending.wp.pop();dirty=true;}return;}delSel();}
  if((e.key==='r'||e.key==='R')&&!e.ctrlKey&&!e.metaKey&&rt.mode==='edit'&&sel&&sel.el){e.preventDefault();rotateSel();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}});
function undo(){if(hi>0){hi--;restore(hist[hi]);updBtns();}}
function redo(){if(hi<hist.length-1){hi++;restore(hist[hi]);updBtns();}}

document.getElementById('undo').onclick=undo;document.getElementById('redo').onclick=redo;

