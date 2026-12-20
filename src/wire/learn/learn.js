/* ---------- 配線教學：小窗、翻頁、練習、動畫、自己接 ----------
   只讀電路資料 M、端子位置，不改引擎。需要器具板的步驟（練習、動畫、自己接）會暫時換成教學用的器具板：
   不存檔、不動到使用者的復原紀錄；離開就換回原本的電路。 */
/* LRN_ONLY：這個倉庫（ics-sim-learn）只做教學：一進去就是教學，盤面是空的，不讀也不寫使用者的存檔 */
const LRN_ONLY=true;
const LRN_POSK=LRN_ONLY?'lrn-pos-learn':'lrn-pos';
const LRN={open:false,sec:0,step:0,prac:true,sbx:null,bkey:null,qi:0,picks:[],hint:0,res:[],done:false,msg:null,keep:{},an:null,bres:null,pass:{}};
(function(){try{LRN.prac=LRN_ONLY||localStorage.getItem('lrn-prac')!=='0';}catch(e){}})();

/* 教學器具板上：commit 只進教學板自己的復原紀錄，不寫存檔 */
const lrnCommit0=commit;
commit=function(){if(!LRN.sbx)return lrnCommit0();try{numSync();}catch(e){}const j=snap();if(hist[hi]===j){dirty=true;return;}hist=hist.slice(0,hi+1);hist.push(j);if(hist.length>80)hist.shift();hi=hist.length-1;updBtns();dirty=true;};

function lrnSecs(){const r=[];LCOURSE.forEach(c=>c.secs.forEach(s=>r.push({c,s})));return r;}
function lrnSteps(s){const r=s.pages.map((p,i)=>({k:'page',i}));if(LRN.prac&&s.prac)r.push({k:'prac'});return r;}
const lrnEsc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---- 教學器具板 ---- */
function lrnEnterBoard(fn,kind){if(!LRN.sbx){LRN.sbx={j:snap(),hist,hi};if(rt.mode!=='edit')setMode('edit');setMeter(false);}
  const m=fn();LRN.bids=null;loadModel(JSON.parse(JSON.stringify(m)));hist=[snap()];hi=0;updBtns();LRN.bids=new Set(M.els.map(e=>e.id));
  document.body.classList.toggle('lrn-lock',kind!=='build');document.body.classList.toggle('lrn-build',kind==='build');}
function lrnLeaveBoard(){if(!LRN.sbx)return;
  if(LRN_ONLY){lrnAnimStop();if(rt.mode!=='edit')setMode('edit');setMeter(false);loadModel({els:[],wires:[]});hist=[snap()];hi=0;updBtns();LRN.bkey=null;
    document.body.classList.add('lrn-lock');document.body.classList.remove('lrn-build');lrnMark();dirty=true;refreshPanels();return;}lrnAnimStop();const b=LRN.sbx;if(rt.mode!=='edit')setMode('edit');setMeter(false);loadModel(JSON.parse(b.j));
  hist=b.hist;hi=b.hi;LRN.sbx=null;LRN.bkey=null;updBtns();document.body.classList.remove('lrn-lock','lrn-build');lrnMark();dirty=true;refreshPanels();}

/* ---- 教學版：不是教學用的功能一律點不到（程式不刪，只擋掉） ---- */
if(LRN_ONLY){
  /* 不寫模擬器的存檔（同一台電腦開原本的模擬器不受影響） */
  {const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/^(pwsim|icsim|fm)/.test(String(k)))return;return si.call(this,k,v);};}
  window.addEventListener('keydown',e=>{if(lrnHotkey(e)){e.preventDefault();e.stopImmediatePropagation();return;}if(e.target.closest&&e.target.closest('#lrn,#lrnZoom'))return;
    const build=document.body.classList.contains('lrn-build'),k=e.key,mod=e.ctrlKey||e.metaKey;
    const ok=build&&(k==='Escape'||k==='Delete'||k==='Backspace'||/^[1-6]$/.test(k)&&!mod||mod&&/^[zy]$/i.test(k));
    if(!ok){e.stopImmediatePropagation();if(mod||k===' '||k.startsWith('Arrow'))e.preventDefault();}},true);
  /* 教學板上的器具不能刪、不能多加：commit 後少了或多了器具就退回上一步 */
  const c0=commit;commit=function(){if(LRN.sbx&&LRN.bids){const now=new Set(M.els.map(e=>e.id));const F=LRN.fids||new Set(),bad=M.els.some(e=>!LRN.bids.has(e.id))||[...LRN.bids].some(id=>!F.has(id)&&!now.has(id));/* 3-5 自由練習用按鈕加的那幾顆（fids）可以加、可以刪 */
      if(bad&&hist[hi]){restore(hist[hi]);try{toast('教學板上的器具不能刪除或新增，只能接線');}catch(e){}dirty=true;return;}}return c0();};
}

/* ---- 器具板上的標記 ---- */
function lrnLayer(){let g=document.getElementById('lrnG');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='lrnG';g.setAttribute('pointer-events','none');document.getElementById('world').appendChild(g);}return g;}
function lrnMark(){const g=lrnLayer();let h='';const q=lrnQ();
  if(LRN.sbx&&q&&q.type==='pick'){
    if(LRN.hint>=2){lrnAnsEls(q).forEach(([el,an])=>{const z=sizeOf(el);h+=`<rect class="lrnbox" x="${el.x-8}" y="${el.y-8}" width="${z.w+16}" height="${z.h+16}" rx="8"/>`;
      if(LRN.hint>=3)an.t.forEach(t=>{const p=termPos(el,t);h+=`<circle class="lrnhint" cx="${p.x}" cy="${p.y}" r="13"/>`;});});}
    LRN.picks.forEach(pk=>{const el=byId[pk.el];if(!el)return;const p=termPos(el,pk.t);h+=`<circle class="lrnpick ${LRN.msg?LRN.msg.ok?'ok':'bad':''}" cx="${p.x}" cy="${p.y}" r="12"/>`;});}
  const A=LRN.an;if(LRN.sbx&&A&&A.i>0){const w=M.wires[(A.pre||[]).length+A.i-1];if(w)[w.a,w.b].forEach(([id,t])=>{const el=byId[id];if(!el)return;const p=termPos(el,t);h+=`<circle class="lrnnew" cx="${p.x}" cy="${p.y}" r="13"/>`;});}
  g.innerHTML=h;}
/* 插在底座上的器具：端子在底座上；教學板的空底座用 lrnAs 標示要插什麼 */
function lrnDev(el){if(!el)return el;if(el.props&&el.props.lrnAs)return {id:el.id,type:el.props.lrnAs,props:{tag:el.props.tag}};const k=M.els.find(e=>e.props&&e.props.host===el.id&&e.props.plug&&PLUG[e.type]===el.type);return k||el;}
const lrnIs=(el,an)=>{const d=lrnDev(el);return d.type===an.type&&(!an.tag||d.props.tag===an.tag);};
function lrnAnsEls(q){const r=[];M.els.forEach(el=>{if(el.props&&el.props.plug&&PLUG[el.type])return;q.ans.forEach(an=>{if(lrnIs(el,an)&&termsOf(el).length)r.push([el,an]);});});return r;}

/* 兩個端子之間是什麼 */
function lrnWhat(p1,p2){const A=byId[p1.el],B=byId[p2.el];if(!A||!B)return '';
  if(p1.el!==p2.el)return `你點的兩個端子在不同器具上（${tname(p1)}、${tname(p2)}）。`;
  if(p1.t===p2.t)return '兩次點到同一個端子了。';
  const D=lrnDev(A),d=DEF[D.type],tg=A.props.tag,pr=new Set([p1.t,p2.t]),has=(a,b)=>pr.has(a)&&pr.has(b);
  const lb=t=>{const tt=termsOf(A).find(x=>x.id===t);return tt?tLbl(A,tt):t;},nm=`${tg} 的 ${lb(p1.t)}-${lb(p2.t)}`;
  if(d.coil&&has(d.coil[0],d.coil[1]))return `${nm} 是線圈。`;
  if(D.type==='pl')return `${nm} 是指示燈的兩端。`;
  if(D.type==='bz')return `${nm} 是蜂鳴器的兩端。`;
  let sw=[];try{sw=d.sw?d.sw(D,{},{}):[];}catch(e){}
  const c=sw.find(([a,b])=>has(a,b));
  if(c){if(/^L\d$/.test(c[0])&&/^T\d$/.test(c[1]))return D.type==='mc'?`${nm} 是主接點（給馬達用的，接在主電路）。`:`${nm} 是主電路的熱元件。`;
    return `${nm} 是 ${c[2]?'b 接點（平常接通）':'a 接點（平常斷開）'}。`;}
  return `${nm} 之間不是同一個接點。`;}

/* ---- 點端子（練習、動畫時攔截；自己接的時候照常接線） ---- */
function lrnNear(p){let best=null,bd=Math.max(14,12/view.z);M.els.forEach(el=>{if(el.props&&el.props.plug&&PLUG[el.type])return;termsOf(el).forEach(q=>{const tp=termPos(el,q.id);const d=Math.hypot(tp.x-p.x,tp.y-p.y);if(d<bd){bd=d;best={el:el.id,t:q.id};}});});return best;}
function lrnPtr(e){const q=lrnQ();const onDev=e.target.closest&&e.target.closest('[data-el],[data-t]');
  if(!q||q.type!=='pick'||LRN.done){if(onDev){e.stopImmediatePropagation();e.preventDefault();}return;}
  const t=lrnNear(toWorld(e.clientX,e.clientY));
  if(!t){if(onDev){e.stopImmediatePropagation();e.preventDefault();}return;}
  e.stopImmediatePropagation();e.preventDefault();
  if(LRN.msg&&LRN.msg.ok)return;
  if(LRN.msg){LRN.msg=null;LRN.picks=[];}
  {const j=LRN.picks.findIndex(x=>x.el===t.el&&x.t===t.t);if(j>=0){LRN.picks.splice(j,1);lrnMark();lrnRender();return;}}
  LRN.picks.push(t);if(LRN.picks.length>=lrnNeedN(q))lrnJudge();lrnMark();lrnRender();}
/* q.all：ans 裡每一組都要點出來（例如 8P 的兩組接點都要點，Chang 2026-12-20） */
function lrnNeedN(q){return q&&q.all?q.ans.length*2:2;}
function lrnJudge(){const q=lrnQ();
  if(q.all){const P=LRN.picks,el=byId[P[0].el],ts=P.map(x=>x.t),same=P.every(x=>x.el===P[0].el),uniq=new Set(ts).size===ts.length;
    const ok=same&&uniq&&q.ans.every(an=>lrnIs(el,an)&&an.t.every(t=>ts.includes(t)));
    LRN.msg={ok,t:ok?q.why:!same?'要點在同一個器具上。':`要 ${q.ans.length} 組都點對，點的是 ${P.map(tname).join('、')}。`};lrnScore(ok);return;}
  const [a,b]=LRN.picks;const el=byId[a.el];
  const ok=a.el===b.el&&q.ans.some(an=>lrnIs(el,an)&&new Set([a.t,b.t]).size===2&&an.t.includes(a.t)&&an.t.includes(b.t));
  let why=ok?q.why:lrnWhat(a,b);
  if(!ok&&a.el===b.el){const an=q.ans.find(an=>an.tag&&lrnDev(el).type===an.type&&an.t.includes(a.t)&&an.t.includes(b.t)&&a.t!==b.t);if(an)why=`這是 ${el.props.tag} 的接點，題目要的是 ${an.tag} 的。`;}
  LRN.msg={ok,t:why};lrnScore(ok);}
function lrnScore(ok){const i=LRN.qi;if(LRN.res[i]==null)LRN.res[i]=ok&&LRN.hint===0?1:0;}
['pointerdown','pointerup','click','dblclick'].forEach(ev=>document.getElementById('stage').addEventListener(ev,e=>{
  if(!LRN.sbx||document.body.classList.contains('lrn-build'))return;if(ev==='pointerdown')return lrnPtr(e);
  if(e.target.closest&&e.target.closest('[data-el],[data-t]'))e.stopImmediatePropagation();},true));

/* ---- 目前在哪一步 ---- */
/* 置中後再縮一點，下面留位置給「－ 全部 ＋」按鈕，不會蓋到器具 */
function lrnFit(){fit();const r=svg.getBoundingClientRect();if(!r.height)return;const k=Math.max(.6,Math.min(1,(r.height-130)/(r.height-70)));view.x=r.width/2-(r.width/2-view.x)*k;view.y=50-(50-view.y)*k;view.z*=k;applyView();}
function lrnCur(){const L=lrnSecs(),x=L[LRN.sec];if(!x)return null;const st=lrnSteps(x.s);const cur=st[Math.min(LRN.step,st.length-1)];return {x,st,cur,page:cur.k==='page'?x.s.pages[cur.i]:null};}
/* 題目順序、選項順序每次進練習都打亂（Chang 2026-12-20） */
function lrnShuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* 選擇題先、點端子的題目後（各自打亂），盤面只會在中間出現一次，不會一題出現一題消失（Chang 2026-12-20） */
function lrnMkQs(P){const sh=lrnShuf(P.qs);return sh.filter(q=>q.type!=='pick').concat(sh.filter(q=>q.type==='pick')).map(q=>{if(q.type!=='choice'||q.fix)return q;const o=lrnShuf(q.opts.map((t,i)=>({t,i})));return Object.assign({},q,{opts:o.map(x=>x.t),ans:o.findIndex(x=>x.i===q.ans)});});}
function lrnQs(c){c=c||lrnCur();if(!c||!c.x.s.prac)return [];if(!LRN.qs||LRN.qsKey!==LRN.sec){LRN.qs=lrnMkQs(c.x.s.prac);LRN.qsKey=LRN.sec;}return LRN.qs;}
function lrnQ(){const c=lrnCur();if(!c||c.cur.k!=='prac')return null;return lrnQs(c)[LRN.qi]||null;}
function lrnBoardOf(c){if(c.cur.k==='prac')return c.x.s.prac.board?{key:'p'+LRN.sec,fn:c.x.s.prac.board,kind:'prac'}:null;const p=c.page;
  if(p&&p.anim)return {key:'a'+LRN.sec+'.'+c.cur.i,fn:()=>{const m=p.anim.model();return Object.assign(m,{els:m.els.filter(e=>!(e.props&&e.props.plug)),wires:m.wires.slice(0,m.base||0)});},kind:'anim'};/* 插件（X、T、FR）先不插，底座標名稱，線全部接完才插上去（Chang 2026-12-20） *//* base：盤面原本就接好的線（門上、電源），一開始就在 */
  if(p&&p.build)return {key:'b'+LRN.sec+'.'+c.cur.i,fn:p.build.board,kind:'build'};
  if(p&&p.free)return {key:'f'+LRN.sec+'.'+c.cur.i,fn:p.free.board,kind:'build'};/* 3-5 自由練習：跟實作一樣可以接線，另外可以送電 */return null;}
function lrnGo(sec,step){const L=lrnSecs();sec=Math.max(0,Math.min(L.length-1,sec));const st=lrnSteps(L[sec].s);
  if(step<0&&sec>0){sec--;step=lrnSteps(L[sec].s).length-1;}else if(step>=st.length){if(sec<L.length-1){sec++;step=0;}else step=st.length-1;}
  step=Math.max(0,step);
  if(LRN.sbx&&LRN.bkey&&LRN.bkey[0]==='b')LRN.keep[LRN.bkey]=snap();
  LRN.sec=sec;LRN.step=step;const c=lrnCur(),bd=lrnBoardOf(c);
  lrnAnimStop();LRN.an=null;LRN.bres=null;
  if(c.cur.k==='prac'&&LRN.bkey!=='p'+sec){LRN.qs=null;LRN.qi=0;LRN.picks=[];LRN.hint=0;LRN.res=[];LRN.done=false;LRN.msg=null;}
  if(bd&&bd.key!==LRN.bkey){const kept=LRN.keep[bd.key];lrnEnterBoard(kept?()=>JSON.parse(kept):bd.fn,bd.kind);LRN.bkey=bd.key;}
  if(!bd)lrnLeaveBoard();
  if(bd&&bd.kind==='anim'){const p=c.page;{const m=p.anim.model(),b=m.base||0;LRN.an={plugs:JSON.parse(JSON.stringify(m.els.filter(e=>e.props&&e.props.plug))),pre:JSON.parse(JSON.stringify(m.wires.slice(0,b))),all:JSON.parse(JSON.stringify(m.wires.slice(b))),i:0,play:false,t:null,cap:p.anim.cap||m.cap||{},spd:0.5/* 原本的「慢」變「一般」（Chang 2026-12-20：太快） */,desc:m.desc||[],why:m.why||[],follow:true};
    if(m.key&&p.dia){try{LD.hl=null;LD.hlN=null;LDIA(p.dia);lrnAnimNets(LRN.an,m,LD.G,lrnSchNodeTerms(m.key,m,LD.nodes.slice()));}catch(e){console.warn(e);}}}}
  /* 記住看到哪裡（重新整理或下次打開會回到這一頁）；只記位置，不碰電路存檔 */try{localStorage.setItem(LRN_POSK,JSON.stringify([sec,c.cur.k==='prac'?0:step]));}catch(e){}
  lrnMark();lrnRender();if(LRN.bkey){try{lrnFit();}catch(e){}dirty=true;}}
/* 這一步做完了沒（教學版：做完才能往下） */
function lrnKey(c){return LRN.sec+':'+(c.cur.k==='prac'?'p':c.cur.i);}
function lrnStepDone(c){const k=lrnKey(c);if(LRN.pass[k])return true;const p=c.page;
  if(c.cur.k==='prac')return LRN.done;
  if(p&&p.anim)return !!(LRN.an&&LRN.an.i>=LRN.an.all.length);
  if(p&&p.build)return !!(LRN.bres&&LRN.bres.ok);if(p&&p.free)return true;
  return true;}
function lrnNeed(c){if(c.cur.k==='prac')return '練習全部答對才能往下';const p=c.page;if(p&&p.anim)return '動畫看完才能往下';if(p&&p.build)return '按「檢查」全部通過才能往下';return '';}
/* 鍵盤：← → 上一步／下一步，選擇題按 1～4 作答，答對後 Enter 下一題，Esc 關掉放大的電路圖（自己接線的頁面不搶方向鍵、數字鍵） */
function lrnHotkey(e){if(!LRN.open)return false;const k=e.key,t=e.target;if(e.ctrlKey||e.metaKey||e.altKey)return false;if(t&&t.matches&&t.matches('input,select,textarea'))return false;
  const zo=document.getElementById('lrnZoom');if(zo&&!zo.hidden){if(k==='Escape'){zo.hidden=true;return true;}return false;}
  if(document.body.classList.contains('lrn-build'))return false;
  const click=id=>{const b=document.getElementById(id);if(b&&!b.disabled){b.click();return true;}return false;};
  if(k==='ArrowRight'||k==='PageDown')return click('lrnNext')||true;if(k==='ArrowLeft'||k==='PageUp')return click('lrnPrev')||true;
  const q=lrnQ();if(q&&q.type==='choice'&&/^[1-9]$/.test(k)&&!(LRN.msg&&LRN.msg.ok)){const b=document.querySelector(`#lrnBody [data-opt="${+k-1}"]`);if(b){b.click();return true;}}
  if(k==='Enter'&&!(t&&t.closest&&t.closest('button'))){const b=document.querySelector('#lrnBody [data-l="nq"]');if(b){b.click();return true;}}
  return false;}
function lrnNextQ(){const c=lrnCur(),n=lrnQs(c).length;LRN.picks=[];LRN.hint=0;LRN.msg=null;if(LRN.qi<n-1)LRN.qi++;else LRN.done=true;lrnMark();lrnRender();}

/* ---- 接線動畫：照存檔裡線的順序，一條一條接上去 ---- */
function lrnAnimSet(i){const A=LRN.an;if(!A)return;A.i=Math.max(0,Math.min(A.all.length,i));
  M.wires=(A.pre||[]).concat(A.all.slice(0,A.i)).map(w=>JSON.parse(JSON.stringify(w)));if(A.plugs&&A.plugs.length){const end=A.i>=A.all.length,ids=new Set(A.plugs.map(e=>e.id));M.els=M.els.filter(e=>!ids.has(e.id));if(end)M.els=M.els.concat(JSON.parse(JSON.stringify(A.plugs)));try{reindex();syncMounts&&syncMounts();}catch(e){}}M.wires.forEach(w=>{try{lugAuto(w);}catch(e){}});dirty=true;lrnMark();lrnRender();lrnAnimFocus();}
/* 動畫跟著放大到正在接的那條線的兩頭（Chang 2026-12-20：接線的點要放大） */
/* 電路圖上色（Chang 2026-12-20：燈那邊接好了要變綠）：照「線號（電位）」算——
   圖上每一段線對到盤上的一個電位；這個電位該接的端子都接在一起了＝綠色；正在接的電位＝橘色。符號兩邊的電位都接好＝綠色。 */
function lrnAnimNets(A,m,G,nt){const by={};m.els.forEach(e=>by[e.id]=e);
  const ck=([id,t])=>{const e=by[id];return id+':'+(e&&(e.type==='tb'||e.type==='tbd')?String(t).replace(/[ab]$/,''):t);};
  const mkUF=()=>{const P={},f=x=>{while(P[x]!=null&&P[x]!==x)x=P[x]=P[P[x]]??P[x];return x;};return {f:x=>{if(P[x]==null)P[x]=x;return f(x);},u:(a,b)=>{const x=f(a),y=f(b);if(P[x]==null)P[x]=x;if(P[y]==null)P[y]=y;if(x!==y)P[x]=y;}};};
  const full=mkUF();A.pre.concat(A.all).forEach(w=>full.u(ck(w.a),ck(w.b)));
  const NT={};A.all.forEach(w=>[w.a,w.b].forEach(t=>{const k=ck(t),r=full.f(k);(NT[r]=NT[r]||new Set()).add(k);}));
  const dn=mkUF();G.W.forEach(([a,b])=>dn.u(a,b));
  const symN=G.E.map((e,i)=>(nt[i]||[]).map(s=>{const [id,t]=[+s.split(':')[0],s.slice(s.indexOf(':')+1)];return full.f(ck([id,t]));}));
  const cand={};G.E.forEach((e,i)=>{const T=symN[i];if(T.length!==2)return;[e.a,e.b].forEach(d=>{const r=dn.f(d),c=new Set(T);cand[r]=cand[r]?new Set([...cand[r]].filter(x=>c.has(x))):c;});});
  const net={};for(let it=0;it<6;it++){Object.keys(cand).forEach(r=>{if(net[r]!=null)return;const c=[...cand[r]];if(c.length===1)net[r]=c[0];});
    G.E.forEach((e,i)=>{const T=symN[i];if(T.length!==2)return;const ra=dn.f(e.a),rb=dn.f(e.b);if(net[ra]!=null&&net[rb]==null)net[rb]=T.find(x=>x!==net[ra]);if(net[rb]!=null&&net[ra]==null)net[ra]=T.find(x=>x!==net[rb]);});}
  A.nt=nt;A.net={full,ck,NT,dn,net,symN,E:G.E.map(e=>[e.a,e.b])};}
function lrnAnimHl(A){const N=A.net;if(!N)return;const sh=(()=>{const P={},f=x=>{while(P[x]!=null&&P[x]!==x)x=P[x];return x;};return {f:x=>{if(P[x]==null)P[x]=x;return f(x);},u:(a,b)=>{const x=sh.f(a),y=sh.f(b);if(x!==y)P[x]=y;}};})();
  A.pre.concat(A.all.slice(0,A.i)).forEach(w=>sh.u(N.ck(w.a),N.ck(w.b)));
  const done=r=>{const S=N.NT[r];if(!S||!S.size)return false;const k=[...S],f=sh.f(k[0]);return k.every(x=>sh.f(x)===f);};
  const lw=A.i&&A.i<A.all.length?A.all[A.i-1]:null,curN=lw?N.full.f(N.ck(lw.a)):null,curT=lw?new Set([N.ck(lw.a),N.ck(lw.b)]):new Set();
  LD.hlN=d=>{const r=N.net[N.dn.f(d)];if(r==null)return '';if(r===curN)return 'cur';return done(r)?'done':'';};
  const W=new Set();A.all.slice(0,A.i).forEach(w=>{W.add(N.ck(w.a));W.add(N.ck(w.b));});/* 動畫裡接過的端子（不算原本就接好的門上那段） */
  LD.hl=i=>{const T=N.symN[i]||[],raw=(A.nt[i]||[]).map(s=>{const id=+s.split(':')[0];return N.ck([id,s.slice(s.indexOf(':')+1)]);});if(!T.length||raw.length!==2)return '';
    /* 哪一個端子在上面：電路圖上面那個點對到的電位 */const e=N.E[i];let top=0;if(e){const rt=N.net[N.dn.f(e[0])];if(rt!=null&&N.full.f(raw[1])===rt&&N.full.f(raw[0])!==rt)top=1;}
    const st=k=>curT.has(raw[k])?'c':(W.has(raw[k])||done(N.full.f(raw[k])))?'d':'n',a=st(top),b=st(1-top);
    if(a==='d'&&b==='d')return 'done';if(a==='n'&&b==='n')return '';return `h-${a}-${b}`;};/* 分上下兩半（Chang 2026-12-20） */}
function lrnAnimFocus(){const A=LRN.an;if(!A)return;if(!A.follow||A.i===0||A.i>=A.all.length){if(A.i===0||A.i>=A.all.length)lrnViewTo(null);return;}
  const w=A.all[A.i-1],P=[w.a,w.b].map(([id,t])=>{const e=byId[id];return e?termPos(e,t):null;}).filter(Boolean);if(!P.length)return;
  const xs=P.map(q=>q.x),ys=P.map(q=>q.y),mg=140;lrnViewTo([Math.min(...xs)-mg,Math.min(...ys)-mg,Math.max(...xs)+mg,Math.max(...ys)+mg]);}
function lrnViewTo(bb){const r=svg.getBoundingClientRect();if(!r.width)return;const v0={x:view.x,y:view.y,z:view.z};let v1;
  if(!bb){const k={x:view.x,y:view.y,z:view.z};lrnFit();v1={x:view.x,y:view.y,z:view.z};Object.assign(view,k);}
  else{const [x0,y0,x1,y1]=bb,z=Math.min(1.6,Math.max(.15,Math.min((r.width-40)/(x1-x0),(r.height-120)/(y1-y0))));v1={z,x:(r.width-(x1+x0)*z)/2,y:50+(r.height-110-(y1+y0)*z)/2};}
  if(LRN.vt)cancelAnimationFrame(LRN.vt);const t0=performance.now(),D=350;
  const step=now=>{const k=Math.min(1,(now-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;view.x=v0.x+(v1.x-v0.x)*e;view.y=v0.y+(v1.y-v0.y)*e;view.z=v0.z+(v1.z-v0.z)*e;applyView();dirty=true;if(k<1)LRN.vt=requestAnimationFrame(step);};LRN.vt=requestAnimationFrame(step);}
function lrnAnimStop(){const A=LRN.an;if(A&&A.t){clearInterval(A.t);A.t=null;}if(A)A.play=false;}
function lrnAnimPlay(){const A=LRN.an;if(!A)return;if(A.play){lrnAnimStop();lrnRender();return;}if(A.i>=A.all.length)lrnAnimSet(0);
  A.play=true;A.t=setInterval(()=>{if(A.i>=A.all.length){lrnAnimStop();lrnRender();return;}lrnAnimSet(A.i+1);},1400/A.spd);lrnRender();}
function lrnAnimCap(){const A=LRN.an;if(!A)return '';let c='';Object.keys(A.cap).map(Number).sort((a,b)=>a-b).forEach(k=>{if(k<=A.i)c=A.cap[k];});return c;}

/* ---- 自己接：按「檢查」跑動作測試 ---- */
function lrnBuildCheck(){const p=lrnCur().page;if(rt.mode!=='edit')setMode('edit');LRN.bres=lrnTest(p.build.steps);lrnRender();}

/* ---- 畫小窗 ---- */
/* 歐規先隱藏（Chang 2026-12-20：先只教日規，歐規留著之後再拿出來改）；改成 true 就會出現歐規那一排和電路圖的切換按鈕 */
const LRN_IEC=true;/* 歐規已照 IEC 60617 修正，打開（Chang 2026-12-20） */
/* ---- 歐規器具代號（IEC 81346-2；Chang 2026-12-20：切到歐規名稱也跟著換） ----
   MC→Q（主電路接觸器）、PB→S（按鈕）、PL→P（指示燈）、BZ→P（號碼接在燈後面）、
   TH-RY→F（F1、F2 已經是保險絲，所以從 F3 開始）、X／T／FR（電驛、計時器、閃爍電驛）→K，照電路圖出現的順序編 K1、K2…
   端子號碼（95-96、8-6…）不變。第 3 章接線動畫、實作頁不換（盤面上的器具還是學校的名稱）。 */
function lrnIecMap(spec){const m={},tags=[];if(!spec)return m;
  const walk=n=>{if(!n)return;if(Array.isArray(n))return n.forEach(walk);if(n.par)return n.par.forEach(walk);if(n.t&&!tags.includes(n.t))tags.push(n.t);};
  (spec.rungs||[]).forEach(walk);(spec.via||[]).forEach(v=>walk(v.c));
  let k=0,f=2,p=Math.max(0,...tags.filter(t=>/^PL\d+$/.test(t)).map(t=>+t.slice(2)));
  tags.forEach(t=>{let r;
    if((r=/^MC(\d*)$/.exec(t)))m[t]='Q'+(r[1]||1);else if((r=/^PB(\d*)$/.exec(t)))m[t]='S'+(r[1]||1);else if((r=/^PL(\d+)$/.exec(t)))m[t]='P'+r[1];
    else if(/^BZ\d*$/.test(t))m[t]='P'+(++p);else if(/^(TH-RY|O\.L)\d*$/.test(t))m[t]='F'+(++f);/* 積熱電驛（有的電路寫 O.L） */else if(/^(X|T|FR)\d*$/.test(t))m[t]='K'+(++k);});
  return m;}
/* 第 1 章單一符號用：不用排號碼 */
function lrnIecTag(t){if(!t)return t;let r;if((r=/^MC(\d*)$/.exec(t)))return 'Q'+r[1];if((r=/^PB(\d*)$/.exec(t)))return 'S'+r[1];if((r=/^PL(\d*)$/.exec(t)))return 'P'+r[1];
  if(/^BZ/.test(t))return 'P';if(/^(TH-RY|O\.L)/.test(t))return 'F';if((r=/^(?:X|T|FR)(\d*)$/.exec(t)))return 'K'+r[1];return t;}
function lrnMapSpec(sp,m){if(!sp||!m)return sp;const o=JSON.parse(JSON.stringify(sp),(k,v)=>k==='t'&&typeof v==='string'&&m[v]?m[v]:v);
  if(sp.sim){o.sim={};Object.keys(sp.sim).forEach(k=>o.sim[m[k]||k]=sp.sim[k]);}return o;}
function lrnMapTxt(s,m){if(!s||!m)return s;const ks=Object.keys(m).sort((a,b)=>b.length-a.length);if(!ks.length)return s;
  return s.replace(new RegExp('(?<![A-Za-z0-9-])('+ks.map(k=>k.replace(/[.*+?^${}()|[\]\\-]/g,'\\$&')).join('|')+')(?![A-Za-z0-9])','g'),x=>m[x]);}
/* 這一頁（或這一題）要用哪個電路圖的代號對照；日規、沒有電路圖、第 3 章動畫／實作頁＝不換 */
function lrnCtxMap(c){if(!LRN_IEC||LD.std!=='iec'||!c)return null;const P=c.x.s.pages||[];
  if(c.page){if(c.page.anim||c.page.build)return null;const d=c.page.dia||(P.find(q=>q.dia&&!q.anim&&!q.build)||{}).dia;return d?lrnIecMap(d):null;}
  const q=c.x.s.prac&&lrnQs(c)[LRN.qi];const d=(q&&(q.dia||lrnQDia(c,q)))||(P.find(q=>q.dia&&!q.anim&&!q.build)||{}).dia;return d?lrnIecMap(d):null;}
/* 練習題沒附電路圖、但題目講到這一節電路上的器具（PL1、MC1…）→ 自動帶出這一節的電路圖（Chang 2026-12-20：沒圖沒辦法作答） */
function lrnQDia(c,q){if(!q||q.dia||(q.sym&&q.sym[0])||q.type!=='choice')return null;const P=(c&&c.x.s.pages)||[];const ds=[...new Set(P.filter(p=>p.dia&&!p.anim&&!p.build).map(p=>p.dia))];if(ds.length!==1)return null;const d=ds[0];/* 只有一個電路的節才帶（2-1 每頁是不同的小電路，帶錯圖會誤導） */
  const tags=Object.keys(lrnIecMap(d));const txt=[q.q].concat(q.opts||[]).join(' ');
  return tags.some(t=>new RegExp('(?<![A-Za-z0-9-])'+t.replace(/[.*+?^${}()|[\]\\-]/g,'\\$&')+'(?![A-Za-z0-9])').test(txt))?d:null;}
/* 盤面上所有門上器具的名稱（3-5 自由練習列出全部）；這裡的 M 是盤面資料 */
function lrnDoorTags(){const O=['PB','PL','BZ','CS','EMS'],k=t=>{const m=/^([A-Z]+)(\d*)/.exec(t)||[];const i=O.indexOf(m[1]);return (i<0?9:i)*1000+(+m[2]||0);};return M.els.filter(e=>e.props&&e.props.panel!=null).map(e=>e.props.tag).sort((a,b)=>k(a)-k(b));}
/* 3-5 自由練習：右邊說明可以收起來，盤面變全寬；左下角留一顆「展開說明」（Chang 2026-12-20） */
/* 3-5 自由練習：說明欄左邊有一顆收起鈕，收起後盤面全寬，右邊留一條「‹ 說明」叫回（Chang 2026-12-20） */
function lrnFoldTab(){const w=document.getElementById('lrn');if(!w)return;let t=document.getElementById('lrnFoldTab');
  if(!t){t=document.createElement('button');t.id='lrnFoldTab';t.type='button';t.title='收起說明';t.textContent='›';t.onclick=()=>lrnFold(true);w.appendChild(t);}
  let b=document.getElementById('lrnUnfold');
  if(!b){b=document.createElement('button');b.id='lrnUnfold';b.type='button';b.title='展開說明';b.innerHTML='‹<br>說<br>明';b.onclick=()=>lrnFold(false);document.body.appendChild(b);}
  b.hidden=!document.body.classList.contains('lrn-fold');}
function lrnFold(on){document.body.classList.toggle('lrn-fold',!!on);lrnFoldTab();requestAnimationFrame(()=>{try{lrnFit();}catch(e){}dirty=true;});}
function lrnSyms(list,one){list=(list||[]).filter(x=>x&&x[0]);if(!list.length)return '';
  const sd=LRN_IEC?['iec','jis']:['jis'],nm={iec:'歐規',jis:'日規'};
  if(one)return `<div class="lsyms">${list.map(([k,t,d])=>`<figure>${LSYM(k,t,d||'jis')/* 練習題、單一符號維持日規（說明文字是照日規寫的） */}</figure>`).join('')}</div>`;
  /* 有寫名稱（第三格）的頁面：符號下面寫名稱，日規線圈圓圈裡還是寫器具名稱 */
  const cap=list.some(x=>x[2])?`<div class="lsrow lscap">${LRN_IEC?'<span class="lstd"></span>':''}${list.map(x=>`<figure>${lrnEsc(x[2]||'')}</figure>`).join('')}</div>`:'';
  return `<div class="lsyms two">${sd.map(d=>`<div class="lsrow${d==='jis'?' lsj':''}">${LRN_IEC?`<span class="lstd">${nm[d]}</span>`:''}${list.map(([k,t,c])=>`<figure>${LSYM(k,c&&!(d==='jis'&&LJIN(k))?'':(d==='iec'?lrnIecTag(t):t),d)}</figure>`).join('')}</div>${cap}`).join('')}</div>`;}
/* ---- 第 2 章動作模擬：按按鈕看電路圖怎麼動（ldsim.js） ---- */
/* 手機：電路圖放大成可以左右滑，自動捲到正在接（橘色）的地方 */
function lrnDiaScroll(){if(innerWidth>820&&!document.body.classList.contains('lrn-anim'))return;/* 動畫頁電腦版也放大，一樣自動捲到正在接的地方 */const w=document.querySelector('#lrnBody .lanim~.ldwrap,#lrnBody .ldwrap');if(!w)return;const t=w.querySelector('g.ldcur')||w.querySelector('.ldlcur');/* 先捲到正在接的符號，沒有才用線 */if(!t)return;
  const r=t.getBoundingClientRect(),R=w.getBoundingClientRect();w.scrollLeft+=r.left+r.width/2-(R.left+R.width/2);w.scrollTop+=r.top+r.height/2-(R.top+R.height/2);}
function lrnSimKey(){return LRN.sec+'.'+(lrnCur()&&lrnCur().cur.i)+'.'+LD.std;/* 切歐規／日規＝名稱不同，模擬重來 */}
function lrnSimBox(p){if(!LRN.sm||LRN.sm.key!==lrnSimKey()){if(LRN.sm&&LRN.sm.iv)clearInterval(LRN.sm.iv);const S=ldsNew(p.dia);ldsStep(S,0,'送電');LRN.sm={key:lrnSimKey(),S,spec:p.dia};}
  const S=LRN.sm.S,ns=S.E.filter(e=>e.n).map(e=>e.n),pbs=[...new Map(ns.filter(n=>ldsDeco(n.k)==='pb').map(n=>[n.t,n])).values()].sort((a,b)=>a.t.localeCompare(b.t,'zh',{numeric:true})),th=ns.some(n=>ldsDeco(n.k)==='th'),thn=(ns.find(n=>ldsDeco(n.k)==='th')||{}).t||'TH-RY';/* 歐規時名稱是 F3 */
  return `<div class="lsim"><div class="lsimc">${pbs.map(n=>`<button class="btn lsb ${ldsBase(n.k)==='b'?'r':'g'}" data-pb="${lrnEsc(n.t)}">${lrnEsc(n.t)}<small>${ldsBase(n.k)==='b'?'b':'a'}</small></button>`).join('')}${th?`<button class="btn lsb o" data-trip="1">${S.trip?thn+' 復歸':thn+' 過載'}</button>`:''}<button class="btn" data-l="simr">重來</button></div>
<p class="ln">按住按鈕＝按下去；放開＝手放開。圖上：<i style="color:#e03131;font-style:normal;font-weight:700">紅色</i>＝有電（進線）、線圈通電／燈亮，<i style="color:#1c7ed6;font-style:normal;font-weight:700">藍色</i>＝回線；接點接通就跟著線一起變色。</p>
${LRN_IEC?`<div class="ldstd" role="group" aria-label="符號"><button class="btn${LD.std==='iec'?' pri':''}" data-std="iec">歐規</button><button class="btn${LD.std==='jis'?' pri':''}" data-std="jis">日規</button></div>`:''}<div class="ldwrap lsimd" title="點一下放大"></div><div class="lsimt"></div><div class="lsiml" hidden></div></div>`;}/* 動作過程拿掉（Chang 2026-12-20），程式留著 */
function lrnSimDraw(){const sm=LRN.sm;if(!sm)return;const b=document.querySelector('#lrnBody .lsim');if(!b)return;const S=sm.S;
  /* 圖只畫一次，之後只換 class：接點用 CSS 動起來、有電的線變紅（F1 那邊）、回線變藍 */const D=b.querySelector('.lsimd');if(!D.firstChild){LD.hl=null;LD.hlN=null;D.innerHTML=LDIA(sm.spec);}
  const T=ldsReach(S,0),B=ldsReach(S,1),any=Object.values(S.on).some(Boolean),ne=S.E.filter(e=>e.n);
  D.querySelectorAll('g.ldn').forEach(g=>{const e=ne[+g.dataset.i];if(!e)return;const n=e.n,ld=ldLoad(n);g.classList.toggle('ldon',!!(ld&&S.on[n.t]));const cl=!ld&&ldsClosed(S,n),hot=cl&&(T.has(e.a)||T.has(e.b));g.classList.toggle('ldcl',!!cl);g.classList.toggle('lhot',!!hot);g.classList.toggle('lret',!!(cl&&!hot&&(B.has(e.a)||B.has(e.b))));/* 接點不另外上綠色：接通了就跟線同色（進線紅、回線藍），Chang 2026-12-20 */g.classList.toggle('ldact',!!(!ld&&ldsAct(S,n)));});
  /* 燈亮的顏色（Chang 2026-12-20：紅綠就好）：名稱 GL＝綠、RL＝紅；其他看是經過什麼接點亮的——經過 MC／電驛的 b 接點＝停止燈（綠），其他＝運轉燈（紅） */
  D.querySelectorAll('g.ldn.k-lamp').forEach(g=>{const e=ne[+g.dataset.i];if(!e)return;const t=e.n.t||'',on=!!S.on[t];let c='';
    if(on){if(/^G/.test(t))c='g';else if(/^R/.test(t))c='r';else{const p=(S.why[t]&&S.why[t].p)||[];c=p.some(n=>ldsBase(n.k)==='b'&&!ldsDeco(n.k))?'g':'r';}}
    g.classList.toggle('lmg',c==='g');g.classList.toggle('lmr',c==='r');});
  /* 計時器、閃爍電驛的線圈外面畫一圈進度（Chang 2026-12-20）：
     通電延時＝通電後一圈慢慢畫滿，滿了接點動作；斷電延時＝通電時整圈，斷電後慢慢退掉，退完接點復歸；閃爍＝每換一次就重畫一圈 */
  D.querySelectorAll('g.ldn').forEach(g=>{const e=ne[+g.dataset.i];if(!e||!/^(oncoil|offcoil|frcoil)$/.test(e.n.k))return;const n=e.n,t=n.t,d=n.k==='oncoil'?'tm':n.k==='offcoil'?'to':'fr',sec=ldsSec(S,t,d==='fr');
    let p=null,done=false;
    if(d==='tm'&&S.on[t]){p=Math.min((S.ton[t]||0)/sec,1);done=p>=1;}
    else if(d==='to'){if(S.on[t]){p=1;done=true;}else if(S.ever[t]&&S.toff[t]<sec)p=1-S.toff[t]/sec;}
    else if(d==='fr'&&S.on[t]){p=((S.ton[t]||0)%sec)/sec;}
    let r=g.querySelector('circle.lring');
    if(p==null){if(r)r.style.opacity='0';return;}
    if(!r){const NS='http://www.w3.org/2000/svg',host=g.querySelector('g[transform]')||g,c=host===g?g.querySelector('circle'):null;
      r=document.createElementNS(NS,'circle');r.setAttribute('class','lring');
      if(c){r.setAttribute('cx',c.getAttribute('cx'));r.setAttribute('cy',c.getAttribute('cy'));r.setAttribute('r',+c.getAttribute('r')+4.5);}else{r.setAttribute('cx',0);r.setAttribute('cy',0);r.setAttribute('r',18);}
      r.setAttribute('pathLength','100');r.setAttribute('transform',`rotate(-90 ${r.getAttribute('cx')} ${r.getAttribute('cy')})`);host.appendChild(r);}
    r.style.opacity='1';r.setAttribute('stroke-dasharray',`${(p*100).toFixed(2)} 100`);r.classList.toggle('full',done);});
  D.querySelectorAll('line[data-n]').forEach(l=>{const n=+l.dataset.n;l.classList.toggle('hot',T.has(n));l.classList.toggle('ret',!T.has(n)&&B.has(n));/* 回線一律藍色（Chang 2026-12-20） */});
  const tb=b.querySelector('[data-trip]');if(tb){const thn=((S.E.find(e=>e.n&&ldsDeco(e.n.k)==='th')||{}).n||{}).t||'TH-RY';tb.textContent=S.trip?thn+' 復歸':thn+' 過載';}
  b.querySelectorAll('[data-pb]').forEach(x=>x.classList.toggle('dn',S.pr.has(x.dataset.pb)));
  /* 計時和動作過程：內容有變才換（以前每 0.1 秒整塊重寫，動作過程捲不動、選不起來） */
  const tm=ldsTimers(S),th=tm.length?`<p class="ln">⏱ ${tm.map(lrnEsc).join('　')}</p>`:'',te=b.querySelector('.lsimt');if(te._h!==th){te.innerHTML=th;te._h=th;}
  const le=b.querySelector('.lsiml');if(le._n!==S.log.length||le._g!==S.log[0]){le._n=S.log.length;le._g=S.log[0];
    le.innerHTML=`<div class="lsimh">動作過程（新的在上面）</div>`+S.log.map(g=>`<div class="lsg"><b>${g.t.toFixed(1)} 秒${g.h?'　'+lrnEsc(g.h):''}</b>${g.items.length?`<ul>${g.items.map(x=>`<li>${lrnEsc(x)}</li>`).join('')}</ul>`:''}</div>`).join('');}const zo=document.getElementById('lrnZoom');if(zo&&!zo.hidden&&zo.dataset.sim)zo.querySelector('.lzin').innerHTML=D.innerHTML;/* 放大的圖跟著動 */}
function lrnSimMount(){const sm=LRN.sm,b=document.querySelector('#lrnBody .lsim');if(sm&&sm.iv){clearInterval(sm.iv);sm.iv=null;}if(!sm||!b)return;
  lrnSimDraw();sm.iv=setInterval(()=>{if(!document.querySelector('#lrnBody .lsim')){clearInterval(sm.iv);sm.iv=null;return;}/* 沒變化、也沒有計時器在跑就不重畫（省電，手機比較不會燙） */if(ldsStep(sm.S,.1)||ldsTimers(sm.S).length)lrnSimDraw();},100);
  const up=x=>{if(!x||!sm.S.pr.has(x.dataset.pb))return;const t0=x._t0||0,go=()=>{sm.S.pr.delete(x.dataset.pb);ldsStep(sm.S,0,`放開 ${x.dataset.pb}`);lrnSimDraw();};const w=250-(performance.now()-t0);w>0?setTimeout(go,w):go();};
  b.querySelectorAll('[data-pb]').forEach(x=>{x.addEventListener('pointerdown',e=>{e.preventDefault();x._t0=performance.now();try{x.setPointerCapture(e.pointerId);}catch(_){}sm.S.pr.add(x.dataset.pb);ldsStep(sm.S,0,`按下 ${x.dataset.pb}`);lrnSimDraw();});
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>x.addEventListener(ev,()=>up(x)));});
  const tb=b.querySelector('[data-trip]');if(tb)tb.addEventListener('click',()=>{sm.S.trip=!sm.S.trip;ldsStep(sm.S,0,(((sm.S.E.find(e=>e.n&&ldsDeco(e.n.k)==='th')||{}).n||{}).t||'TH-RY')+(sm.S.trip?' 過載跳脫':' 復歸'));lrnSimDraw();});}
function lrnDia(sp){return sp?`${LRN_IEC?`<div class="ldstd" role="group" aria-label="符號"><button class="btn${LD.std==='iec'?' pri':''}" data-std="iec">歐規</button><button class="btn${LD.std==='jis'?' pri':''}" data-std="jis">日規</button></div>`:''}<div class="ldwrap" title="點一下放大">${LDIA(sp)}</div>`:'';}
function lrnStepList(steps){return `<ol class="lsteps">${steps.map(s=>`<li>${lrnEsc(s.say)}${s.note?`：${lrnEsc(s.note)}`:''}</li>`).join('')}</ol>`;}
function lrnRender(){const w=document.getElementById('lrn');if(!w||w.hidden)return;const c=lrnCur();if(!c)return;const {x,st,cur,page:p}=c;const M=lrnCtxMap(c);
  document.getElementById('lrnSec').value=String(LRN.sec);
  {const L=lrnSecs(),t=document.getElementById('lrnTit');if(t)t.innerHTML=`第 ${x.c.id} 章 ${lrnEsc(x.c.title)}<span>${lrnEsc(x.s.title)}　（${LRN.sec+1} / ${L.length}）</span><i class="ltoc" aria-hidden="true">目錄 ▾</i>`;}
  let h='';
  if(p){let ah='';
    if(p.anim&&LRN.an){const A=LRN.an;ah=`<div class="lanim"><div class="lcap">${lrnEsc(lrnAnimCap()||(A.i?'':'按「播放」開始'))}</div>
<div class="lrow"><button class="btn" data-l="a0" title="從頭">⏮</button><button class="btn" data-l="ap" title="上一條">◀</button><button class="btn pri" data-l="aplay">${A.play?'暫停':'播放'}</button><button class="btn" data-l="an" title="下一條">▶</button><button class="btn" data-l="aend" title="全部">⏭</button>
<select data-l="aspd" aria-label="速度"><option value="0.25"${A.spd===0.25?' selected':''}>慢</option><option value="0.5"${A.spd===0.5?' selected':''}>一般</option><option value="1"${A.spd===1?' selected':''}>快</option></select></div>
<div class="ln">第 ${A.i} / ${A.all.length} 條線　<label style="white-space:nowrap"><input type="checkbox" data-l="afol"${A.follow?' checked':''}> 跟著放大</label></div>${A.i&&A.desc[A.i-1]?`<div class="ldesc">這條：<b>${lrnEsc(A.desc[A.i-1])}</b></div>${A.why&&A.why[A.i-1]?`<div class="lwhy">${lrnEsc(A.why[A.i-1])}</div>`:''}`:''}${A.nt?`<div class="lleg">電路圖：<i style="color:#e8590c">橘色</i>＝正在接　<i style="color:#2e9d57">綠色</i>＝接好了（接好一頭＝只亮那一半）</div>`:''}</div>`;
    if(A.nt)lrnAnimHl(A);}
    /* 動畫的播放鍵放最上面（手機不用捲就按得到） */h=`<h3>${lrnEsc(p.title)}</h3>${ah}${lrnSyms(p.syms)}${(p.pins||[]).map(LPIN).join('')}${p.sim?lrnSimBox(M?Object.assign({},p,{dia:lrnMapSpec(p.dia,M)}):p):lrnDia(lrnMapSpec(p.dia,M))}<div class="ltx">${lrnMapTxt(p.html||'',M)}</div>`;LD.hl=null;LD.hlN=null;
    if(p.free){h+=`<div class="lfree"><div class="ln">多拿一顆（放在盤面下方，拖到底座插好；計時器 3 秒）：</div>${[['ry8','電力電驛 X'],['tmr-on','通電延時 T'],['tmr-off','斷電延時 T'],['fr','閃爍電驛 FR']].map(([k,n])=>`<button class="btn" data-l="fadd" data-t="${k}">＋ ${n}</button>`).join('')}</div>`;}
    if(p.build){h+=`<p class="ln lphn">學校盤面很大，手機接線建議橫放、兩指放大；用電腦或平板會比較好接。</p>${lrnDoorMap(p.build.door)}${lrnStepList(p.build.steps)}<div class="lrow"><button class="btn pri" data-l="chk">檢查</button><button class="btn" data-l="reb">重新開始</button></div>`;
      if(LRN.bres)h+=`<div class="lmsg ${LRN.bres.ok?'ok':'bad'}">${LRN.bres.ok?'全部動作都對！可以按「送電」自己按按看。':lrnEsc(LRN.bres.msg)}</div>`;}}
  else{const QS=lrnQs(c),n=QS.length;
    if(LRN.done){const sc=LRN.res.filter(v=>v===1).length;h=`<h3>練習完成</h3><p class="lbig">${sc} / ${n}</p><p class="ln">沒有看提示、第一次就答對的題數。</p><div class="lrow"><button class="btn" data-l="redo">再做一次</button></div>`;}
    else{const q=QS[LRN.qi];h=`<div class="lqn">練習 ${LRN.qi+1} / ${n}</div><div class="lqj" role="group" aria-label="選題">${QS.map((_,i)=>`<button class="${i===LRN.qi?'cur':''}${LRN.res[i]===1||LRN.res[i]===2?' ok':''}" data-qj="${i}">${i+1}</button>`).join('')}</div>${q.sym&&q.sym[0]?`<div class="lqc">${lrnSyms([q.sym],1)}<p class="lq">${lrnEsc(lrnMapTxt(q.q,M))}</p></div>`:`<p class="lq">${lrnEsc(lrnMapTxt(q.q,M))}</p>`}${lrnDia(lrnMapSpec(q.dia||lrnQDia(c,q),M))}`;
      if(q.type==='choice'){h+=`<div class="lopts">${q.opts.map((o,i)=>{let cl='';if(LRN.msg&&LRN.msg.pick===i)cl=LRN.msg.ok?'ok':'bad';if(LRN.msg&&LRN.msg.ok&&i===q.ans)cl='ok';return `<button class="btn ${cl}" data-opt="${i}"${LRN.msg&&LRN.msg.ok?' disabled':''}><span class="lok" aria-hidden="true">${i+1}</span>${lrnEsc(lrnMapTxt(o,M))}</button>`;}).join('')}</div>`;}
      else h+=`<p class="ln">已點 ${LRN.picks.length} / ${lrnNeedN(q)} 個端子${LRN.picks.length?'：'+LRN.picks.map(tname).map(lrnEsc).join('、'):''}${LRN.picks.length&&!LRN.msg?'（點錯了再點一次就取消）':''}</p>`;
      if(LRN.msg)h+=`<div class="lmsg ${LRN.msg.ok?'ok':'bad'}">${LRN.msg.ok?'答對了！':'不對，'}${lrnEsc(lrnMapTxt(LRN.msg.t,M))}${LRN.msg.ok?'':(q.type==='pick'?'再點一次。':'再選一次。')}</div>`;
      if(q.type==='pick'&&LRN.hint&&!(LRN.msg&&LRN.msg.ok))h+=`<div class="lmsg hint">提示：${lrnEsc(LRN.hint===1?(q.hint||'想想看這個符號是哪個器具。'):LRN.hint===2?'答案在框起來的器具上。':'答案是圈起來的兩個端子。')}</div>`;
      h+=`<div class="lrow">${LRN.msg&&LRN.msg.ok?`<button class="btn pri" data-l="nq">${LRN.qi<n-1?'下一題':'看結果'}</button>`:(q.type==='pick'?`${LRN.picks.length&&!LRN.msg?'<button class="btn" data-l="clr">重選</button>':''}<button class="btn" data-l="hint"${LRN.hint>=3?' disabled':''}>提示${LRN.hint?`（${LRN.hint}/3）`:''}</button>`:'')}${LRN.msg&&LRN.msg.ok?'':'<button class="btn" data-l="skip">跳過這題</button>'}</div>`;}}
  document.getElementById('lrnBody').innerHTML=h;lrnSimMount();lrnDiaScroll();
  const L=lrnSecs(),last=LRN.sec===L.length-1&&LRN.step===st.length-1;
  const done=lrnStepDone(c);if(done)LRN.pass[lrnKey(c)]=true;
  const lock=false;/* Chang 2026-12-20：可以跳過、自己選要看哪一頁 */document.getElementById('lrnNeed').textContent=lock?lrnNeed(c):'';
  const q0=cur.k==='prac'?lrnQs(c)[LRN.qi]:null,hasBoard=!!LRN.bkey&&!(cur.k==='prac'&&(LRN.done||!q0||q0.type!=='pick'));
  const wasRead=document.body.classList.contains('lrn-read');document.body.classList.toggle('lrn-read',LRN_ONLY&&!hasBoard);document.body.classList.toggle('lrn-pick',LRN_ONLY&&hasBoard&&cur.k==='prac');document.body.classList.toggle('lrn-bld',LRN_ONLY&&cur.k!=='prac'&&!!(x.s.pages[cur.i]&&(x.s.pages[cur.i].build||x.s.pages[cur.i].free)));document.body.classList.toggle('lrn-free',LRN_ONLY&&cur.k!=='prac'&&!!(x.s.pages[cur.i]&&x.s.pages[cur.i].free));if(!document.body.classList.contains('lrn-free')&&document.body.classList.contains('lrn-fold'))lrnFold(false);else lrnFoldTab();
  if(LRN_ONLY&&cur.k!=='prac'&&x.s.pages[cur.i]&&x.s.pages[cur.i].build&&rt.mode!=='edit')setMode('edit');/* 3-4 沒有送電，切過來一律回配線 */document.body.classList.toggle('lrn-anim',LRN_ONLY&&cur.k!=='prac'&&!!(x.s.pages[cur.i]&&x.s.pages[cur.i].anim));
  if(LRN_ONLY&&hasBoard&&wasRead)requestAnimationFrame(()=>{try{lrnFit();}catch(e){}dirty=true;});
  document.getElementById('lrnPos').textContent=cur.k==='prac'?'練習':`${cur.i+1} / ${x.s.pages.length}`;
  document.getElementById('lrnPrev').disabled=LRN.sec===0&&LRN.step===0;document.getElementById('lrnNext').disabled=last||lock;
  document.getElementById('lrnNext').textContent=cur.k==='page'&&cur.i===x.s.pages.length-1&&st.length>x.s.pages.length?'開始練習 ›':'下一步 ›';
  document.getElementById('lrnPrac').checked=LRN.prac;}

function lrnOpen(v){const w=document.getElementById('lrn');LRN.open=v;w.hidden=!v;document.getElementById('lrnBtn').setAttribute('aria-pressed',String(v));
  if(v){let pos=null;try{pos=JSON.parse(localStorage.getItem(LRN_POSK));}catch(e){}if(Array.isArray(pos))lrnGo(pos[0]|0,pos[1]|0);else lrnGo(0,0);
    /* 開機時模擬器自己會再置中一次（不是教學用的置中），等它做完再照教學的方式置中 */requestAnimationFrame(()=>requestAnimationFrame(()=>{if(LRN.bkey){try{lrnFit();}catch(e){}dirty=true;}}));}
  else{if(LRN.sbx&&LRN.bkey&&LRN.bkey[0]==='b')LRN.keep[LRN.bkey]=snap();lrnLeaveBoard();}}

/* 電路圖放大 */
function lrnZoom(svg,sim){/* sim：模擬的電路圖——放大後套同樣的配色，而且跟著模擬即時更新（Chang 2026-12-20） */let o=document.getElementById('lrnZoom');if(!o){o=document.createElement('div');o.id='lrnZoom';o.innerHTML='<div class="lzbox"><button class="lx" aria-label="關閉">×</button><div class="lzin"></div></div>';document.body.appendChild(o);
    o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.lx'))o.hidden=true;});}
  const zi=o.querySelector('.lzin');zi.classList.toggle('lsimd',!!sim);o.dataset.sim=sim?'1':'';zi.innerHTML=svg;o.hidden=false;}

/* ---- 建立小窗 ---- */
(function(){
  const tools=document.querySelector('header .tools');const b=document.createElement('button');b.className='btn';b.id='lrnBtn';b.setAttribute('aria-pressed','false');b.title='配線教學：符號、電路組合、接線技巧';b.textContent='教學';tools.appendChild(b);
  const w=document.createElement('section');w.id='lrn';w.hidden=true;w.setAttribute('aria-label','配線教學');
  w.innerHTML=`<div class="lrnHd" id="lrnHd"><b>配線教學</b><select id="lrnSec" aria-label="章節">${lrnSecs().map(({c,s},i)=>`<option value="${i}">第 ${c.id} 章 ${lrnEsc(c.title)}・${lrnEsc(s.title)}</option>`).join('')}</select>
<div class="ltit" id="lrnTit"></div><button class="lx" id="lrnMin" aria-label="縮小" title="縮小">–</button><button class="lx" id="lrnX" aria-label="關閉" title="關閉">×</button></div>
<div class="lrnBody" id="lrnBody"></div>
<div class="lrnFt"><label class="lsw"><input type="checkbox" id="lrnPrac"><span>做練習</span></label><span class="lneed" id="lrnNeed"></span><span class="lpos" id="lrnPos"></span>
<button class="btn" id="lrnPrev" title="上一步（←）">‹ 上一步</button><button class="btn pri" id="lrnNext" title="下一步（→）">下一步 ›</button></div>`;
  document.body.appendChild(w);
  b.onclick=()=>lrnOpen(!LRN.open);
  document.getElementById('lrnX').onclick=()=>lrnOpen(false);
  document.getElementById('lrnMin').onclick=()=>{w.classList.toggle('min');document.getElementById('lrnMin').textContent=w.classList.contains('min')?'□':'–';};
  document.getElementById('lrnSec').onchange=e=>lrnGo(+e.target.value,0);
  document.getElementById('lrnPrev').onclick=()=>lrnGo(LRN.sec,LRN.step-1);
  document.getElementById('lrnNext').onclick=()=>{const c=lrnCur();lrnGo(LRN.sec,LRN.step+1);};
  document.getElementById('lrnPrac').onchange=e=>{LRN.prac=e.target.checked;try{localStorage.setItem('lrn-prac',LRN.prac?'1':'0');}catch(err){}
    const c=lrnCur();if(c&&c.cur.k==='prac'&&!LRN.prac){lrnGo(LRN.sec+1,0);}else lrnRender();};
  const body=document.getElementById('lrnBody');
  body.addEventListener('change',e=>{if(e.target.dataset.l==='afol'&&LRN.an){LRN.an.follow=e.target.checked;lrnAnimFocus();return;}if(e.target.dataset.l==='aspd'&&LRN.an){LRN.an.spd=+e.target.value;if(LRN.an.play){lrnAnimStop();lrnAnimPlay();}}});
  body.addEventListener('click',e=>{const z=e.target.closest('.ldwrap');if(z){lrnZoom(z.innerHTML,z.classList.contains('lsimd'));return;}
    const t=e.target.closest('button');if(!t)return;const q=lrnQ();
    if(t.dataset.std){LD.std=t.dataset.std;lrnRender();return;}
    if(t.dataset.l==='simr'&&LRN.sm){LRN.sm.key='';lrnRender();return;}
    if(t.dataset.opt!=null&&q){const i=+t.dataset.opt,ok=i===q.ans;LRN.msg={ok,pick:i,t:ok?q.why:`「${q.opts[i]}」不是答案。`};lrnScore(ok);lrnRender();}
    const a=t.dataset.l,A=LRN.an;
    if(t.dataset.qj!=null){LRN.qi=+t.dataset.qj;LRN.picks=[];LRN.hint=0;LRN.msg=null;lrnMark();lrnRender();return;}
    if(a==='nq')lrnNextQ();if(a==='skip'){if(LRN.res[LRN.qi]==null)LRN.res[LRN.qi]=0;lrnNextQ();}
    if(a==='clr'){LRN.picks=[];LRN.msg=null;lrnMark();lrnRender();}
    if(a==='hint'){LRN.hint=Math.min(3,LRN.hint+1);lrnMark();lrnRender();}
    if(a==='redo'){LRN.qs=null;LRN.qi=0;LRN.picks=[];LRN.hint=0;LRN.res=[];LRN.done=false;LRN.msg=null;lrnMark();lrnRender();}
    if(A&&a==='aplay')lrnAnimPlay();if(A&&a==='a0'){lrnAnimStop();lrnAnimSet(0);}if(A&&a==='ap'){lrnAnimStop();lrnAnimSet(A.i-1);}if(A&&a==='an'){lrnAnimStop();lrnAnimSet(A.i+1);}if(A&&a==='aend'){lrnAnimStop();lrnAnimSet(A.all.length);}
    if(a==='fold'){lrnFold(true);return;}
    if(a==='chk')lrnBuildCheck();
    if(a==='fadd'){/* 3-5：多一顆插件（電力電驛、通電延時、斷電延時、閃爍），放在盤面下方，標籤自動編號 */const k=t.dataset.t,type=k.replace(/-.*$/,''),md=k.split('-')[1],pre={ry8:'X',tmr:'T',fr:'FR'}[type];
      let n=1;while(M.els.some(e=>e.props&&e.props.tag===pre+n))n++;const bd=M.els.find(e=>e.type==='board'),cnt=M.els.filter(e=>e.props&&e.props.lrnFree).length;
      const id=Math.max(0,...M.els.map(e=>e.id),...M.wires.map(w=>w.id))+1,pr=Object.assign(defaultProps(type),{tag:pre+n,host:null,lrnFree:1},md?{mode:md,sec:3}:{});
      (LRN.fids=LRN.fids||new Set()).add(id);LRN.bids&&LRN.bids.add(id);M.els.push({id,type,x:(bd?bd.x+40:0)+(cnt%8)*150,y:(bd?bd.y+bd.props.h+40:0)+Math.floor(cnt/8)*200,props:pr});try{reindex();syncMounts&&syncMounts();}catch(e){}commit();dirty=true;refreshPanels&&refreshPanels();lrnRender();}
    if(a==='reb'){const c=lrnCur();delete LRN.keep[LRN.bkey];if(rt.mode!=='edit')setMode('edit');lrnEnterBoard(c.page.build.board,'build');LRN.bres=null;lrnRender();}});
  /* 拖標題列移動小窗 */
  const hd=document.getElementById('lrnHd');let dg=null;
  hd.addEventListener('pointerdown',e=>{if(LRN_ONLY||e.target.closest('button,select'))return;const r=w.getBoundingClientRect();dg={dx:e.clientX-r.left,dy:e.clientY-r.top};hd.setPointerCapture(e.pointerId);});
  hd.addEventListener('pointermove',e=>{if(!dg)return;const x=Math.max(0,Math.min(innerWidth-80,e.clientX-dg.dx)),y=Math.max(0,Math.min(innerHeight-40,e.clientY-dg.dy));w.style.left=x+'px';w.style.top=y+'px';w.style.right='auto';});
  hd.addEventListener('pointerup',()=>{dg=null;});
  /* 只有教學：小窗固定在右邊、盤面清空、直接打開 */
  if(LRN_ONLY){document.body.classList.add('lrn-only');document.title='配線教學';
    newColor='y';newSize='1.25';/* 接線固定 1.25 mm² 黃色 */if(rt.meter)setMeter(false);/* 三用電表：功能還不完善，教學版隱藏（程式留著，Chang 2026-12-20） */
    const app=document.getElementById('app');app.appendChild(w);
    LRN.sbx={j:JSON.stringify({els:[],wires:[]}),hist:[],hi:0};loadModel({els:[],wires:[]});hist=[snap()];hi=0;updBtns();document.body.classList.add('lrn-lock');
    hd.style.cursor='default';lrnOpen(true);}
})();
