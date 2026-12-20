/* modes */
function setMode(m){if(m==='test'){m='edit';setMeter(true);}if(rt.mode===m)return;rt.scr=null;scrDirty=true;if(m==='run'){const n=railCross().size;if(n){toast(`有 ${n} 條線跨過鋁軌／鐵軌（紅色的線），不能送電`,true);return;}const nl=lugBadCount();if(nl){toast(`有 ${nl} 條線的壓接端子跟螺絲不合，或同一顆螺絲歐規日規混壓（紅色的端子），不能送電`,true);return;}const nb2=bendBadCount();if(nb2){toast(`有 ${nb2} 條線在壓接端子還沒結束就轉彎（紅色），不能送電`,true);return;}const ne=exitBadCount();if(ne){toast(`有 ${ne} 條線出線方向不對（紅色），不能送電`,true);return;}const nbc=bodyCrossCount();if(nbc){toast(`有 ${nbc} 條線從器具或別條線的端子上面壓過去（紅色），不能送電`,true);return;}}if(holeMode!=null){holeMode=null;}rt.mode=m;rt.wburn=new Set();rt.whot=new Set();rt.wt={};rt.wi={};rt.wsig=null;rt.paused=false;rt.stepItems=[];rt.story=[];pending=null;drag=null;multi=new Set();
  svg.classList.toggle('run',m==='run');updStepBtns();
  Object.values(rt.d).forEach(st=>{st.en=false;st.el=0;st.run=0;st.cp=false;st.low=false;});rt.killed=false;rt.shorts=0;rt.chatter=false;rt.log=[];rt.t0=performance.now();
  if(m!=='edit'&&sel&&sel.wire)sel=null;
  solve(0);dirty=true;refreshPanels();}
function setView(v){wireView=v;document.getElementById('vSkin').setAttribute('aria-pressed',String(v==='skin'));document.getElementById('vPhase').setAttribute('aria-pressed',String(v==='phase'));try{localStorage.setItem('pwsim-view',v);}catch(e){}dirty=true;renderInsp();}
document.getElementById('vSkin').onclick=()=>setView('skin');document.getElementById('vPhase').onclick=()=>setView('phase');
document.getElementById('mEdit').onclick=()=>setMode('edit');document.getElementById('mRun').onclick=()=>setMode('run');
function setMeter(v){rt.meter=v;const b=document.getElementById('meterBtn');if(b)b.setAttribute('aria-pressed',String(v));if(v)pending=null;svg.classList.toggle('test',v);dirty=true;refreshPanels();}
function updStepBtns(){const cur=rt.mode==='edit'?'mEdit':'mRun';['mEdit','mRun'].forEach(id=>{const b=document.getElementById(id);if(b)b.setAttribute('aria-pressed',String(id===cur));});const t=document.getElementById('stepTg'),g=document.getElementById('goBtn');if(t)t.setAttribute('aria-pressed',String(rt.step));if(g){const ps=rt.mode==='run'&&rt.paused;g.hidden=!rt.step;g.disabled=!ps;g.classList.toggle('pz',ps);g.title=ps?`暫停：${rt.stepItems.join('、')||'—'}（按這裡或空白鍵繼續）`:'繼續下一步（空白鍵）';}}
function goOn(){if(!rt.paused)return;rt.paused=false;rt.stepItems=[];updStepBtns();renderHud();}
document.getElementById('meterBtn').onclick=()=>{setMeter(!rt.meter);toast(rt.meter?(rt.mode==='run'?'三用電表：點兩個螺絲量電壓':'三用電表：點兩個螺絲量電阻（斷電）'):'已收起三用電表');};
document.getElementById('rtools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='goBtn')goOn();if(b.id==='stepTg'){rt.step=!rt.step;if(!rt.step){rt.paused=false;rt.stepItems=[];}updStepBtns();}});

/* palette */
(function(){const pal=document.getElementById('pal');let h='';PAL.forEach(([g,types])=>{h+=`<div class="pg" data-g="${g}">${g}</div><div class="pgrid">`;types.map(t=>[t,DEF[t]]).forEach(([type,d])=>{
  const el={id:0,type,props:Object.assign(defaultProps(type),{tag:d.tag})};const {w,h:hh}=sizeOf(el);const st=freshS();
  const sk=!SKIN_EX.has(type);const terms=termsOf(el).map(t=>screw(t,SILVER.has(type))).join('');h+=`<button class="pitem" data-add="${type}"><svg viewBox="-4 -14 ${w+8} ${hh+18}" aria-hidden="true"><g class="${sk?'skin':''}">${plate(el)}${d.draw(el,st)}</g>${terms}</svg><span>${d.name}</span></button>`;});h+='</div>';});
  document.getElementById('palList').innerHTML=h;{const hd=document.createElement('div');hd.className='palhead';const sx=pal.querySelector('.sheetx');if(sx)hd.appendChild(sx);const ps=document.createElement('div');ps.className='psearch';ps.innerHTML='<input type="search" id="palQ" placeholder="搜尋器具（例如 計時、MC、按鈕）" aria-label="搜尋器具">';hd.appendChild(ps);pal.insertBefore(hd,pal.firstChild);}
  pal.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;if(rt.mode!=='edit')setMode('edit');addEl(b.dataset.add);});
  const q=document.getElementById('palQ');q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();document.querySelectorAll('#palList .pitem').forEach(it=>{const t=it.dataset.add,d=DEF[t];it.hidden=!!v&&!((d.name+' '+d.tag+' '+t+' '+(PKW[t]||'')).toLowerCase().includes(v));});
    document.querySelectorAll('#palList .pg').forEach(g=>{const grid=g.nextElementSibling;const any=[...grid.children].some(c=>!c.hidden);g.hidden=!any;grid.hidden=!any;});});})();

/* templates */
function build(fn){const m={els:[],wires:[]};let id=1;const T=(type,tag,x,y,props)=>{const el={id:id++,type,x,y,props:Object.assign(defaultProps(type),props||{},{tag})};m.els.push(el);return el;};
  const W=(a,ta,b,tb,c)=>m.wires.push({id:id++,a:[a.id,ta],b:[b.id,tb],c:c||'k'});fn(T,W);return m;}
/* 範本排版：照器具實際大小一排一排放，不會疊在一起（掛在 MC 上的輔助接點跟著主體走） */
function tplPack(m,rows){const by={};m.els.forEach(e=>by[e.props.tag]=e);let y=0;
  rows.forEach(r=>{let x=0,hm=0;r.forEach(tg=>{const e=by[tg];if(!e)return;const z=sizeOf(e),ox=e.x,oy=e.y;e.x=x;e.y=y;
    m.els.forEach(a=>{if(a.props.host===e.id){a.x+=x-ox;a.y+=y-oy;}});const kids=m.els.filter(a=>a.props.host===e.id);
    const w=Math.max(z.w,...kids.map(a=>a.x-e.x+sizeOf(a).w));x+=w+40;hm=Math.max(hm,z.h);});y+=hm+60;});return m;}
const TPL={
 hold:()=>build((T,W)=>{const R='k';
  const src=T('src3','電源',260,-200),n1=T('nfb3','NFB1',200,0),n2=T('nfb2','NFB2',440,0),mc=T('mc','MC',210,420),th=T('thr','TH-RY',210,740),m=T('mtr','M1',205,1000);
  const off=T('pb','OFF',700,300,{color:'R'}),on=T('pb','ON',860,300,{color:'G'}),rl=T('pl','RL',1020,300,{color:'R'}),gl=T('pl','GL',1170,300,{color:'G'}),bz=T('bz','BZ',1320,300);
  W(src,'R',n1,'L1');W(src,'S',n1,'L2');W(src,'T',n1,'L3');
  W(n1,'T1',mc,'L1');W(n1,'T2',mc,'L2');W(n1,'T3',mc,'L3');
  W(mc,'T1',th,'L1');W(mc,'T2',th,'L2');W(mc,'T3',th,'L3');
  W(th,'T1',m,'U');W(th,'T2',m,'V');W(th,'T3',m,'W');
  W(n1,'T1',n2,'L1');W(n1,'T2',n2,'L2');
  W(n2,'T1',th,'95',R);W(th,'96',off,'1',R);W(off,'2',on,'3',R);W(on,'3',mc,'13',R);W(on,'4',mc,'14',R);W(mc,'14',mc,'A1',R);W(mc,'A2',n2,'T2',R);
  W(mc,'A1',rl,'X1',R);W(rl,'X2',mc,'A2',R);
  W(n2,'T1',th,'97',R);W(th,'97',mc,'21',R);W(mc,'22',gl,'X1',R);W(gl,'X2',rl,'X2',R);
  W(th,'98',bz,'1',R);W(bz,'2',gl,'X2',R);}),
 j19:()=>tplPack(build((T,W)=>{
  T('src3','電源',200,-130);T('nfb3','NFB1',230,10);T('nfb2','NFB2',360,10);T('thr','THRY',220,220);
  const k1=T('mc','K1',20,400),k2=T('mc','K2',330,400);T('aux','AU1',195,400,{host:k1.id});T('aux','AU2',505,400,{host:k2.id});T('mtr','M1',30,600);T('mtr','M2',340,600);
  T('ry8','R1',660,10);T('ry8','R2',800,10);T('ry8','R3',940,10);
  T('tmr','T1',660,210,{inst:true,sec:5});T('tmr','T2',800,210,{inst:true,sec:5});
  T('cs','CS',940,230);
  T('pb','ON-1',660,420,{color:'G'});T('pb','OFF-1',790,420,{color:'R'});T('pb','ON-2',920,420,{color:'G'});
  T('pb','OFF-2',660,560,{color:'R'});T('pb','ON-3',790,560,{color:'G'});T('pb','OFF-3',920,560,{color:'R'});
  T('pl','PL1',660,700,{color:'R'});T('pl','PL2',760,700,{color:'R'});T('pl','PL3',860,700,{color:'G'});T('bz','BZ',960,700);}),[['電源'],['NFB1','NFB2','THRY'],['K1','K2','R1','R2','R3','T1','T2'],['M1','M2','CS'],['ON-1','OFF-1','ON-2','OFF-2','ON-3','OFF-3'],['PL1','PL2','PL3','BZ']]),
 blank:()=>({els:[],wires:[]}),
};
scrInit();
XP.init({svg:()=>document.getElementById('svg'),worldId:'world',content:()=>['gDev','gWire','gTop','gOver'].map(i=>document.getElementById(i)),strip:["#gHit", ".selbox", ".opr"],msg:(t,b)=>toast(t,b)});
FM.init({toast:(t,b)=>toast(t,b),check:d=>Array.isArray(d.els)&&Array.isArray(d.wires)&&!d.els.some(e=>!DEF[e.type]),key:'pwsim-files',ind:'savedAt',templates:[],snap:()=>snap(),
  load:m=>{if(rt.mode!=='edit')setMode('edit');loadModel(m);},loadTpl:v=>{if(rt.mode!=='edit')setMode('edit');loadModel(TPL[v]());}});

/* import / export */
const ov=document.getElementById('ov');
(document.getElementById('io')||{}).onclick=()=>{document.getElementById('ioText').value=snap();document.getElementById('ioMsg').textContent='';ov.hidden=false;};
document.getElementById('ioClose').onclick=()=>{ov.hidden=true;};
document.getElementById('ioCopy').onclick=()=>{const t=document.getElementById('ioText');const m=document.getElementById('ioMsg');
  navigator.clipboard.writeText(t.value).then(()=>m.textContent='已複製',()=>{t.select();m.textContent='已選取，請按 Ctrl+C 複製';}).catch(()=>{t.select();m.textContent='已選取，請按 Ctrl+C 複製';});};
document.getElementById('ioLoad').onclick=()=>{const m=document.getElementById('ioMsg');try{const d=JSON.parse(document.getElementById('ioText').value);if(!Array.isArray(d.els)||!Array.isArray(d.wires))throw 0;
  if(d.els.some(e=>!DEF[e.type]))throw 0;if(rt.mode!=='edit')setMode('edit');loadModel(d);ov.hidden=true;}catch(err){m.textContent='這段文字不是有效的存檔，請確認有完整貼上。';}};

/* loop */
let last=performance.now(),frameN=0;
/* 送電時每一格都整張重畫很吃 CPU（大盤面一次 15～25 ms）：器具狀態沒變就不重畫；蜂鳴器、電鈴響的時候外觀會跟著時間動，照樣每格畫 */
let RUNSIG='';
function runSig(){let anim=false;for(const e of M.els){if((e.type==='bz'||e.type==='bell')&&S(e.id).on){anim=true;break;}}
  return (anim?performance.now():'')+'|'+rt.killed+'|'+rt.shorts+'|'+(rt.wburn?rt.wburn.size:0)+'|'+(rt.whot?rt.whot.size:0)+'|'+wireView+'|'+JSON.stringify(rt.d);}
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;frameN++;
  if(rt.mode==='run'){if(!rt.paused)solve(dt);{const sg=runSig();if(sg!==RUNSIG){RUNSIG=sg;dirty=true;}}if(frameN%6===0){renderStat();renderHud();const l=document.getElementById('lcd');if(l){const r=meterReading();l.innerHTML=r?`${r[0]}<small>${r[1]}</small>`:'－－－';}}}
  else if(rt.meter&&dirty){const l=document.getElementById('lcd');if(l){const r=meterReading();l.innerHTML=r?`${r[0]}<small>${r[1]}</small>`:'－－－';}}
  if(statDirty&&rt.mode!=='run'){renderStat();statDirty=false;}
  if(dirty){render();dirty=false;ovDirty=false;}else if(ovDirty){renderOver();ovDirty=false;}
  requestAnimationFrame(frame);}

/* boot */
(function(){let saved=null;try{saved=localStorage.getItem('pwsim-v2');}catch(e){}
  let m=null;if(saved){try{m=JSON.parse(saved);if(!m.els||!m.els.length)m=null;}catch(e){m=null;}}
  M=m||{els:[],wires:[]};reindex();nextId=1+Math.max(0,...M.els.map(e=>e.id),...M.wires.map(w=>w.id));
  hist=[snap()];hi=0;updBtns();setView(wireView);FM.onCommit(snap(),true);applyView();refreshPanels();requestAnimationFrame(()=>{fit();dirty=true;requestAnimationFrame(frame);});})();
