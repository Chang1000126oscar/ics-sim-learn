/* panel events */
document.getElementById('side').addEventListener('click',e=>{const pk=e.target.closest('[data-pick]');if(pk){pinSelT=pinSelT===pk.dataset.pick?null:pk.dataset.pick;renderInsp();dirty=true;const n=document.getElementById('pinNo');if(n&&!matchMedia('(max-width:820px)').matches)n.focus();return;}
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='lugSame'&&sel&&sel.wire){const w=M.wires.find(x=>x.id===sel.wire);if(w){const A=lugE(w,'a');if(!A)lugSet(w,'b',null);else if(A.std==='eu')lugSet(w,'b',{std:'eu'});else{const sm=scrM(byId[w.b[0]],w.b[1]);lugSet(w,'b',Object.assign({std:A.std,sh:A.sh,m:lugHas(A.sh,w.sz,sm)?sm:A.m},A.cov?{cov:A.cov}:{}));}commit();renderInsp();}return;}
  if(b.id==='delSel')delSel();
  if(b.dataset.man!=null&&sel&&sel.el){const el=byId[sel.el],r=manualList(el)[+b.dataset.man],s=S(el.id);if(r){if(r[4]==='force'&&(el.type==='auxs'||el.type==='aux')){const h=auxHost(el);if(h)operate(h,true);}else if(MOMENT.has(el.type)&&(s.pressed||s.pOn||s.pOff||s.pk))operate(el,false);else operate(el,true,r[4]==='force'?null:r[4]||null);}renderInsp();renderMeter();}
  if(b.dataset.man!=null)return;
  if(b.id==='dupSel')dupEls(selIds());
  if(b.id==='plugOut'&&sel&&sel.el){const el=byId[sel.el],h=hostOf(el);if(h){el.props.host=null;const z=sizeOf(h);el.x=h.x+z.w+40;el.y=h.y;el.rot=0;commit();refreshPanels();toast(`${el.props.tag} 從 ${h.props.tag} 拔出`);}}
  if(b.id==='clrMulti'){multi=new Set();dirty=true;refreshPanels();}
  if(b.id==='tidy'){M.tidy=!M.tidy;if(!M.tidy)delete M.tidy;commit();renderInsp();toast(M.tidy?'已整線：線束照轉出去的位置排好':'已取消整線');}
  if(b.id==='autoNo'){if(M.wires.some(w=>w.no)){M.wires.forEach(w=>{delete w.no;});M.autoNo=false;commit();renderInsp();toast('已取消全部線號');}else autoNumber();}
  if(b.id==='pinApply'&&sel&&sel.el){const el=byId[sel.el];let n=0;M.els.forEach(e=>{if(e.type===el.type&&e.id!==el.id&&!!e.props.plug===!!el.props.plug){if(el.props.pmap)e.props.pmap=JSON.parse(JSON.stringify(el.props.pmap));else delete e.props.pmap;if(el.props.lbl)e.props.lbl=JSON.parse(JSON.stringify(el.props.lbl));else delete e.props.lbl;n++;}});commit();renderInsp();toast(`已套用到 ${n} 個 ${DEF[el.type].name}`);}
  if(b.id==='pinReset'&&sel&&sel.el){const el=byId[sel.el];delete el.props.pmap;delete el.props.lbl;commit();renderInsp();}
  if(b.id==='rotBtn')rotateSel();
  if(b.id==='boardLock'&&sel&&sel.el){const r=byId[sel.el];r.props.locked=!r.props.locked;if(!r.props.locked)delete r.props.locked;commit();refreshPanels();toast(r.props.locked?`${r.props.tag} 已鎖定`:`${r.props.tag} 已解除鎖定`);return;}
  if(b.id==='ductCover'&&sel&&sel.el){const r=byId[sel.el];r.props.cover=!r.props.cover;if(!r.props.cover)delete r.props.cover;commit();refreshPanels();return;}
  if(b.id==='unmount'&&sel&&sel.el){const el=byId[sel.el],h=hostOf(el);if(el&&h){el.props.host=null;const hz=sizeOf(h);el.x=h.x+hz.w+40;el.y=h.y;toast(/^aux|thr/.test(el.type)?`${el.props.tag} 從 ${h.props.tag} 拆下`:`${el.props.tag} 從 ${h.props.tag} 拔出`);commit();renderInsp();}}
  if(b.id==='railLock'&&sel&&sel.el){const r=byId[sel.el];if(!r.props.locked&&!railScrewX((railV(r)?sizeOf(r).h:sizeOf(r).w)/2.8,r).length){toast('這段軌道沒有完整的孔可以鎖螺絲，長度要再長一點',true);return;}r.props.locked=!r.props.locked;if(!r.props.locked)delete r.props.locked;commit();refreshPanels();toast(r.props.locked?`${r.props.tag} 螺絲鎖上了`:`${r.props.tag} 螺絲鬆開了，可以移動`);}
  if(b.id==='gridBtn'&&sel&&sel.el&&byId[sel.el])holeGrid(byId[sel.el]);
  if(b.id==='holeBtn'&&sel&&sel.el){holeMode=holeMode===sel.el?null:sel.el;dirty=true;refreshPanels();if(holeMode)toast('開洞／補洞：點空白處開洞，點空洞補掉');}
  if(b.id==='holeClr'&&sel&&sel.el){const pn=byId[sel.el],H=pn.props.holes||[];const keep=[],map={};H.forEach((q,i)=>{if(M.els.some(o=>o.props&&o.props.panel===pn.id&&o.props.hole===i)){map[i]=keep.length;keep.push(q);}});M.els.forEach(o=>{if(o.props&&o.props.panel===pn.id)o.props.hole=map[o.props.hole];});pn.props.holes=keep;commit();refreshPanels();}
  if((b.id==='tbPlus'||b.id==='tbMinus')&&sel&&sel.el){const el=byId[sel.el];el.props.n=Math.max(1,Math.min(40,(+el.props.n||6)+(b.id==='tbPlus'?1:-1)));pruneWires(el);commit();renderInsp();}
  if(b.dataset.wc){const w=M.wires.find(x=>x.id===sel.wire);if(w){w.c=b.dataset.wc;newColor=w.c;try{localStorage.setItem('pwsim-color',newColor);}catch(e){}commit();renderInsp();}}
  if(b.dataset.nc){newColor=b.dataset.nc;try{localStorage.setItem('pwsim-color',newColor);}catch(e){}renderInsp();}
  if(b.id==='autoRoute'){const w=M.wires.find(x=>x.id===sel.wire);if(w){delete w.pts;commit();renderInsp();}}
  if(b.id==='meterOff')setMeter(false);
  if(b.id==='clrProbe'){rt.probes=[null,null];rt.pn=0;dirty=true;renderMeter();}
  if((b.id==='tUp'||b.id==='tDn')&&sel&&sel.el){const s=S(sel.el);s.temp=Math.max(-20,Math.min(400,(s.temp??25)+(b.id==='tUp'?10:-10)));if(rt.mode!=='run')solve(0);dirty=true;renderInsp();}
  if(b.id==='mcFix'&&sel&&sel.el){const s=S(sel.el);s.weld=false;s.wt=0;log(`${byId[sel.el].props.tag} 換上新主接點`);dirty=true;renderInsp();}
  if(b.id==='mtrFix'&&sel&&sel.el){const s=S(sel.el);s.burnt=false;s.mt=0;log(`${byId[sel.el].props.tag} 換上新馬達`);dirty=true;renderInsp();}
  if(b.id==='mpcbTrip'&&sel&&sel.el){const s=S(sel.el);if(s.on&&!s.tripped){s.tripped=true;log(`${byId[sel.el].props.tag} 過載跳脫`,true);}dirty=true;}
  if(b.id==='cntRst'&&sel&&sel.el){const s=S(sel.el);s.cnt=0;log(`${byId[sel.el].props.tag} 手動歸零`);renderInsp();}
  if(b.id==='elbTest'&&sel&&sel.el){const s=S(sel.el);if(s.on&&!s.tripped){s.tripped=true;log(`${byId[sel.el].props.tag} 漏電測試跳脫`,true);}dirty=true;}
});
document.getElementById('side').addEventListener('change',e=>{const tg=e.target;
  if(tg.id==='nLs'||tg.id==='nLh'||tg.id==='nLm'||tg.id==='nLc'){newLug=Object.assign({},newLug,tg.id==='nLs'?{std:tg.value}:tg.id==='nLh'?{sh:tg.value}:tg.id==='nLc'?{cov:tg.value||undefined}:{m:tg.value});try{localStorage.setItem('pwsim-lug',JSON.stringify(newLug));}catch(x){}refreshPanels();return;}
  if(tg.id==='nSz'){newSize=tg.value;try{localStorage.setItem('pwsim-size',newSize);}catch(x){}return;}
  if(tg.id==='showNo'){showNo=tg.checked;try{localStorage.setItem('pwsim-shownum',showNo?'1':'0');}catch(x){}dirty=true;return;}
  if(sel&&sel.wire&&tg.dataset&&tg.dataset.le){const w=M.wires.find(x=>x.id===sel.wire);if(!w)return;const e=tg.dataset.le,f=tg.dataset.lf,q=w[e],sm=scrM(byId[q[0]],q[1]);let L=lugE(w,e);L=L?Object.assign({},L):null;
    if(f==='std'){if(tg.value==='none')L=null;else if(tg.value==='eu')L={std:'eu'};else L={std:'jp',sh:lugHas('Y',w.sz,sm)?'Y':'O',m:sm};}
    else if(f==='cov'){if(tg.value)L.cov=tg.value;else delete L.cov;}
    else if(f==='sh'){L.sh=tg.value;if(!lugHas(L.sh,w.sz,L.m)&&lugHas(L.sh,w.sz,sm))L.m=sm;}
    else{if(tg.value!==sm){toast(`${tname({el:q[0],t:q[1]})} 是 M${sm} 螺絲，M${tg.value} 孔${parseFloat(tg.value)<parseFloat(sm)?'太小，螺絲穿不過去':'太大，接觸面小、容易鬆脫發熱'}`,true);renderInsp();return;}L.m=tg.value;}
    lugSet(w,e,L);commit();renderInsp();return;}
  if(sel&&sel.wire&&(tg.id==='wNo'||tg.id==='wSz')){const w=M.wires.find(x=>x.id===sel.wire);if(w){if(tg.id==='wNo'){const v=tg.value.trim();if(v)w.no=v;else delete w.no;}else{w.sz=tg.value;newSize=tg.value;}commit();renderInsp();}return;}
  if(!sel||!sel.el)return;const el=byId[sel.el];const t=e.target;const p=el.props;
  if(t.dataset.pl!=null){const k=t.dataset.pl,v=t.value.trim();p.lbl=p.lbl||{};if(v)p.lbl[k]=v;else delete p.lbl[k];if(!Object.keys(p.lbl).length)delete p.lbl;commit();renderInsp();return;}
  if(t.dataset.pp!=null){const f=t.dataset.pp,v=t.value,old=plugPin(el,f),fk=plugFake(el),m=Object.assign({},p.pmap||{});
    ORIGT[el.type](fk).forEach(q=>{if(q.id!==f&&plugPin(el,q.id)===v)m[q.id]=old;});m[f]=v;Object.keys(m).forEach(k=>{if(m[k]===((DEFPIN[el.type]||{})[k]||k))delete m[k];});
    if(Object.keys(m).length)p.pmap=m;else delete p.pmap;commit();renderInsp();return;}
  if(t.dataset.pf!=null){const T=t.dataset.pf,f=t.value,old=funcAt(el,T)||T,T2=physOf(el,f);const m=Object.assign({},p.pmap||{});m[f]=T;m[old]=T2;Object.keys(m).forEach(k=>{if(m[k]===k)delete m[k];});
    if(Object.keys(m).length)p.pmap=m;else delete p.pmap;commit();renderInsp();return;}
  if(t.id==='pMs')p.ms=t.value;if(t.id==='pCs')p.cs=t.value;
  if(t.id==='pBw')p.w=Math.max(200,Math.min(3000,Math.round(+t.value||900)));if(t.id==='pBh')p.h=Math.max(200,Math.min(3000,Math.round(+t.value||680)));if(t.id==='pHd')p.hd=+t.value;if(t.id==='gR')p.gr=Math.max(1,Math.min(12,Math.round(+t.value||4)));if(t.id==='gC')p.gc=Math.max(1,Math.min(8,Math.round(+t.value||2)));if(t.id==='gS')p.gs=Math.max(35,Math.min(150,Math.round(+t.value||70)));if(t.id==='pRw'){if(t.value==='ts35')delete p.rw;else p.rw=t.value;}if(t.id==='pFk'){if(t.value)p.fk=t.value;else delete p.fk;}if(t.id==='pWd'){const v=t.value.split('x');p.wd=+v[0];p.dh=+v[1];}if(t.id==='pDh'){p.hd=+t.value;if(p.panel!=null){delete p.panel;delete p.hole;}panelSnap(el,true);}if(t.id==='pLen')p.len=Math.max(80,Math.min(3000,Math.round(+t.value||480)));
  if(t.dataset&&t.dataset.pc)p[t.dataset.pc]=+t.value;
  if(t.id==='pTag')p.tag=t.value.trim()||p.tag;if(t.id==='pAux'){p.aux=t.value==='1';pruneWires(el);}
  if(t.id==='pMode')p.mode=t.value;if(t.id==='pSec')p.sec=Math.max(0,Math.min(RNGS[el.type]?rngMax(el):60,+t.value||0));if(t.id==='pRng'){p.rng=t.value;const mx=rngMax(el);if(el.type==='fr'){p.ton=p.toff=Math.min(+p.ton||1,mx);}else p.sec=Math.min(+p.sec||0,mx);}if(t.id==='pFk'){p.ton=p.toff=Math.max(0.1,Math.min(rngMax(el),+t.value||1));}if(t.id==='pInst')p.inst=t.value==='1';
  if(t.id==='pCol')p.color=t.value;if(t.id==='pL')p.l=t.value||'左';if(t.id==='pR')p.r=t.value||'右';
  if(t.id==='pHost'){p.host=t.value?+t.value:null;if(el.type==='auxs'&&p.host!=null&&miLeft(byId[p.host])){toast(`${byId[p.host].props.tag} 左側裝了機械互鎖，不能側掛`,true);p.host=null;}const o=p.host!=null&&mountedOn(byId[p.host],slotOf(el));if(o&&o!==el){toast(`${byId[p.host].props.tag} 上面已經有 ${o.props.tag}`,true);p.host=null;}syncMounts();}if(t.id==='pType'){p.type=t.value;pruneWires(el);}
  if(t.id==='pP3'){p.p3=t.value==='1';S(el.id).pos=0;}if(t.id==='pM')p.m=t.value||'停';
  if(t.id==='pN'){p.n=Math.max(1,Math.min(40,Math.round(+t.value||6)));pruneWires(el);}
  if(t.id==='pStart'){p.start=Math.max(1,Math.min(999,Math.round(+t.value||1)));}if(t.id==='pLab')p.lab=t.value;if(t.id==='pTsz')p.sz=t.value;if(t.id==='pTcol')p.col=t.value;if(t.id==='pSl')p.sl=t.value;if(t.id==='pPbBr'){p.br=t.value;M.wires.forEach(w=>{if(w.a[0]===el.id||w.b[0]===el.id)delete w.pts;});}
  if(t.id==='pLamp'){p.lamp=t.value==='1';pruneWires(el);}if(t.id==='pV')p.v=+t.value;if(t.id==='pVs')p.vs=+t.value;
  if(t.id==='pN2')p.n=Math.max(1,Math.min(999,Math.round(+t.value||1)));if(t.id==='pFm')p.mode=t.value;if(t.id==='pFs')p.fs=+t.value;if(t.id==='pRatio')p.ratio=t.value.trim()||'50/5A';
  if(t.id==='pV4')p.v=t.value;if(t.id==='pAmp'){p.amp=+t.value;M.wires.forEach(w=>{if(w.a[0]===el.id||w.b[0]===el.id)delete w.pts;});const th=mountedOn(el,'bottom');if(th&&!thFits(th,el)){th.props.host=null;th.y+=40;toast(`${th.props.tag}（${th.props.model||'TH-P20'}）跟 ${p.amp}A 的 MC 對不上，已經拆下來`,true);}syncMounts();}if(t.id==='pThm'){p.model=t.value;p.ht=null;p.ht=thHeat(el)[0];const r=thRng(el);p.set=Math.min(r[1],Math.max(r[0],+p.set||5));M.wires.forEach(w=>{if(w.a[0]===el.id||w.b[0]===el.id)delete w.pts;});const h=el.type==='thr'&&hostOf(el);if(h&&!thFits(el,h)){p.host=null;el.y+=40;toast(h.type==='thb'?`${t.value} 裝不上 ${h.props.tag}（只配 TH-P12），已經拆下來`:`${t.value} 跟 ${h.props.tag}（${mcModel(h).m}）對不上，已經拆下來`,true);}syncMounts();}
  if(t.id==='pMi'){const old=p.mi!=null?byId[p.mi]:null;if(old&&old.props.mi===el.id)old.props.mi=null;p.mi=t.value?+t.value:null;if(p.mi!=null){const q=byId[p.mi];if(q.props.mi!=null&&byId[q.props.mi]&&q.props.mi!==el.id)byId[q.props.mi].props.mi=null;q.props.mi=el.id;miSnap(el);}}if(t.id==='pVr')p.vr=t.value;if(t.id==='pHp')p.hp=+t.value;if(t.id==='pLoad')p.load=+t.value;if(t.id==='pAt')p.at=+t.value;if(t.id==='pRg'){p.rg=+t.value;p.ir=mpRg(el)[1];}if(t.id==='pIr')p.ir=+t.value;if(t.id==='pSet'){rt.ryDraft=null;const R=RYDEF[el.type];if(t.value==='custom'){const d=ryDef(el);p.pdef={coil:d.coil.slice(),p:Array.from({length:R.poles},(_,i)=>(d.p[i]||['','','']).slice())};p.pset='custom';}else{p.pset=t.value;delete p.pdef;}}
  if(/^p(Co[01]|P[cab]\d)$/.test(t.id)&&RYDEF[el.type]){const R=RYDEF[el.type],g=id=>{const e=document.getElementById(id);return e?e.value:'';};
    const nd={coil:[g('pCo0'),g('pCo1')],p:Array.from({length:R.poles},(_,i)=>[g('pPc'+i),g('pPa'+i),g('pPb'+i)])};const er=ryCheck(el.type,nd);
    if(!er){p.pdef=nd;p.pset='custom';rt.ryDraft=null;}else rt.ryDraft={id:el.id,d:nd,er};}
  if(t.id==='pTbs')p.tbs=t.value;if(t.id==='pBc')p.bc=t.value;if(t.id==='pBr2'){p.brand=t.value;p.mdl=t.value?BRT[BRK(el.type)][t.value].d:undefined;const R0=brModel(el);if(R0&&!R0.d.at.includes(+p.at))p.at=R0.d.at.find(v=>v>=(+p.at||30))||R0.d.at[R0.d.at.length-1];}if(t.id==='pMd2'){p.mdl=t.value;const R0=brModel(el);if(R0&&!R0.d.at.includes(+p.at))p.at=R0.d.at.find(v=>v>=(+p.at||30))||R0.d.at[R0.d.at.length-1];}if(t.id==='pFa')p.amp=+t.value;if(t.id==='pCc')p.cc=t.value;if(t.id==='pBr'||t.id==='pMd'){if(t.id==='pBr'){p.brand=t.value;p.mdl=MCM[t.value].d;}else p.mdl=t.value;p.amp=mcModel(el).a;p.cc=null;mcChanged(el);}if(t.id==='pTb'){p.brand=t.value;p.model=(el.type==='thr2'&&t.value==='shihlin')?'TH-P18':Object.keys(THB[t.value].m)[0];p.ht=null;p.ht=thHeat(el)[0];const r=thRng(el);p.set=Math.min(r[1],Math.max(r[0],+p.set||r[0]));const h=hostOf(el);if(h&&!thFits(el,h)){p.host=null;el.y+=40;toast(`${BRN[t.value]} 的 TH-RY 跟 ${h.props.tag} 不同品牌／尺寸，已經拆下來`,true);}M.wires.forEach(w=>{if(w.a[0]===el.id||w.b[0]===el.id)delete w.pts;});syncMounts();}if(t.id==='pHt'){p.ht=+t.value;const r=thRng(el);p.set=Math.min(r[1],Math.max(r[0],+p.set||r[0]));if(p.set<r[0]||p.set>r[1])p.set=+t.value;}if(t.id==='pHa'){p.ha=t.value;if(rt.mode==='run')log(`${p.tag} 藍色鈕旋到 ${t.value==='A'?'A（自動復歸）':'H（手動復歸）'}`);}if(t.id==='pSet'){if(el.type==='thr'||el.type==='thr2'){const r=thRng(el);const v=+t.value||5;p.set=Math.min(r[1],Math.max(r[0],v));if(p.set!==v)toast(`${thHeat(el)[0]}A 加熱子只能調 ${r[0]}～${r[1]}A，要更大或更小請換加熱子`,true);}else p.set=Math.max(0.5,+t.value||5);}if(t.id==='pOut')p.out=t.value;if(t.id==='pTon')p.ton=Math.max(0.1,+t.value||1);if(t.id==='pToff')p.toff=Math.max(0.1,+t.value||1);if(t.id==='pSv')p.sv=+t.value||0;if(t.id==='pHy')p.hyst=Math.max(0,+t.value||0);if(t.id==='pTm')p.mode=t.value;if(t.id==='pHz')p.hz=Math.max(1,Math.min(120,+t.value||60));
  commit();renderInsp();renderStat();});

