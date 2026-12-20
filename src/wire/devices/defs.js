/* ---------- device definitions ---------- */
const thP12=el=>el.type==='thr'&&thBrand(el)==='shihlin'&&thModel(el)==='TH-P12';
const DEF={
src3:{name:'三相電源',g:0,tag:'電源',size:()=>({w:170,h:84}),
  terms:()=>[{id:'R',x:45,y:68,dir:1},{id:'S',x:85,y:68,dir:1},{id:'T',x:125,y:68,dir:1}],
  draw(el,s){const live=rt.mode==='run'&&!rt.killed;return R(1,1,168,82,6)+L('M1 46H169','bm')+TX(85,22,'三相電源 AC 220V')+TX(85,38,rt.killed?'短路停電（點一下復電）':live?'送電中':'未送電',live?'nt ont':rt.killed?'nt redt':'nt')+tlabels(el);}},
nfb3:{name:'無熔線斷路器 3P',g:0,tag:'NFB',prot:2,size:()=>({w:136,h:250}),
  terms:()=>colTerms(['L1','L2','L3'],['T1','T2','T3'],32,14,236,36),
  sw:(el,s,o)=>{const c=s.on&&!s.tripped&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c],['L3','T3',c]];},
  poles:()=>[['L1','T1'],['L2','T2'],['L3','T3']],closed:s=>s.on&&!s.tripped,draw(el,s){return nfbDraw(el,s,136,'3P');}},
nfb2:{name:'無熔線斷路器 2P',g:0,tag:'NFB',prot:1,size:()=>({w:100,h:250}),
  terms:()=>colTerms(['L1','L2'],['T1','T2'],32,14,236,36),
  sw:(el,s,o)=>{const c=s.on&&!s.tripped&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c]];},
  poles:()=>[['L1','T1'],['L2','T2']],closed:s=>s.on&&!s.tripped,draw(el,s){return nfbDraw(el,s,100,'2P');}},
/* 筒型（RT18-32，10×38 保險絲）照型錄：1P 寬 17.5～18、高 81 mm；2.8 單位/mm → 50×227 */
/* 栓型（旋蓋式）：照正泰 RL1-15 螺旋式外形約 39×63 mm（型錄表格排版亂，尺寸對應＝推的）高 63 → 176；寬照 Chang 改窄成 28 mm（78）（以前 18.6×51 太小、39 寬又太寬） */
fuse:{name:'保險絲',g:0,tag:'F',prot:0,size:el=>{const k=el&&el.props&&el.props.fk;return k==='tube'?{w:50,h:227}:k&&k!=='plug'?{w:52,h:170}:{w:78,h:176};},
  terms:el=>{const k=el&&el.props&&el.props.fk;if(!k||k==='plug')return [{id:'1',x:39,y:16,dir:-1,lbl:''},{id:'2',x:39,y:160,dir:1,lbl:''}];return [{id:'1',x:k==='tube'?25:26,y:k==='tube'?16:14,dir:-1,lbl:''},{id:'2',x:k==='tube'?25:26,y:k==='tube'?211:156,dir:1,lbl:''}];},
  sw:(el,s,o)=>[['1','2',!s.blown&&!(o.open&&o.open.has(el.id))]],poles:()=>[['1','2']],closed:s=>!s.blown,
  draw(el,s){const k=el.props.fk||'plug';if(k==='tube')return R(1,1,48,225,5)+fusePole(k,25,30,s,34,182)+TX(25,198,esc(el.props.tag)+' '+(s.blown?'熔斷':(el.props.amp||2)+'A'),s.blown?'nt redt':'clt',' font-size="7.5"');if(k!=='plug')return R(1,1,50,168,5)+fusePole(k,26,44,s,28,128)+TX(26,140,esc(el.props.tag)+' '+(s.blown?'熔斷':(el.props.amp||2)+'A'),s.blown?'nt redt':'clt',' font-size="7.5"');
   return plugFuse(s,el.props.tag,el.props.amp||2,0);}},
thr:{name:'積熱電驛 TH-RY（直插式）',g:0,tag:'TH-RY',size:el=>thSt(el)==='iec'?{w:thIecGeo(el).W,h:134}:thSt(el)==='teco'?{w:146,h:134}:{w:160,h:142},
  terms:el=>thOver(thSt(el)==='iec'?thTermsIEC(el):thSt(el)==='teco'?thTermsTECO(el):(P=>[{id:'L1',x:P[0],y:-2,dir:-1,lbl:'',pin:1},{id:'L2',x:P[1],y:-2,dir:-1,lbl:'',pin:1},{id:'L3',x:P[2],y:-2,dir:-1,lbl:'',pin:1},
    /* 士林 TH-P12：上排從左到右是 98 97｜95 96，97 跟 95 中間有隔板（Chang 2026-12-20 照片）；其他照原本 95 96 97 98 */...(thP12(el)?['98','97','95','96']:['95','96','97','98']).map((id,i)=>({id,x:[24,56,104,136][i],y:92,dir:1})),
    {id:'T1',x:32,y:128,dir:1,lbl:'2/T1'},{id:'T2',x:68,y:128,dir:1,lbl:'4/T2'},{id:'T3',x:104,y:128,dir:1,lbl:'6/T3'}])(thPins(el,[32,68,104]))),
  sw:(el,s)=>[['L1','T1',1],['L2','T2',1],['L3','T3',1],['95','96',!s.tripped],['97','98',!!s.tripped]],
  draw(el,s){if(thSt(el)==='iec')return thDrawIEC(el,s);if(thSt(el)==='teco')return thDrawTECO(el,s);const set=+el.props.set||5,tr=!!s.tripped,h=hostOf(el);let pins='',ribs='',gear='';
   thPins(el,[32,68,104]).forEach(x=>{pins+=`<rect x="${x-6}" y="-10" width="12" height="36" rx="1.5" fill="#c9ced2" stroke="#7d868e" stroke-width=".8"/><circle cx="${x}" cy="-2" r="2.6" fill="#8a9196"/>`;});
   if(thP12(el))ribs+=`<rect x="77" y="72" width="6" height="36" rx="1" fill="var(--thRib,#0d0f11)"/>`;[6,43,81,119,154].forEach(x=>{ribs+=`<rect x="${x-3}" y="106" width="6" height="34" rx="1" fill="var(--thRib,#0d0f11)"/>`;});
   gear=knurl(100,48,19.3,18,48);
   return pins+`<path fill="var(--thBody,#1a1d20)" stroke="var(--caseEdge,#000)" stroke-width="1" d="M18 20H122V26H154Q158 26 158 30V138Q158 141 154 141H6Q2 141 2 138V30Q2 26 6 26H18Z"/>`
    +`<path d="M2 74H158M2 106H158" stroke="var(--thLine,#2c3135)" stroke-width="1.2"/>`+ribs
    +(()=>{const A=el.props.ha==='A';return `<rect x="10" y="34" width="14" height="24" rx="2" fill="#cfd3d6"/><rect x="12" y="${A?47:36}" width="10" height="9" rx="1" fill="#f4f5f3" stroke="#8a9196" stroke-width=".6"/>`+`<text x="13" y="68" text-anchor="middle" style="font:700 7px var(--font-body);fill:${A?'#6c747a':'var(--on)'}">H</text><text x="21" y="68" text-anchor="middle" style="font:700 7px var(--font-body);fill:${A?'var(--on)':'#6c747a'}">A</text>`;})()
    +`<rect x="38" y="${tr?28:34}" width="24" height="24" rx="3" fill="#2f63d6" stroke="#1d3f8f" stroke-width="1"/><text x="50" y="68" text-anchor="middle" style="font:600 7px var(--font-body);fill:#6c747a">RESET</text>`
    +gear+`<circle cx="100" cy="48" r="17.2" fill="#f1f2ee" stroke="#c4c8c3" stroke-width=".7"/><circle cx="100" cy="48" r="14.5" fill="none" stroke="#dcdfd9" stroke-width=".6"/><path d="M94 48H106M100 42V54" stroke="#9aa1a5" stroke-width="3" stroke-linecap="round"/>`
    +(()=>{const h=thHeat(el);return [[-0.95,h[1]],[0,h[0]],[0.95,h[2]]];})().map(([a,v])=>`<text x="${(100+11.5*Math.sin(a)).toFixed(1)}" y="${(48-11.5*Math.cos(a)+2.2).toFixed(1)}" text-anchor="middle" style="font:700 5.8px var(--font-body);fill:#30363b">${+v.toFixed(v<10?1:0)}</text>`).join('')
    +`<rect x="${tr?130:126}" y="30" width="26" height="16" rx="2" fill="#f1f2ef" stroke="#a9aea9" stroke-width=".8"/><path d="M${tr?136:132} 34V42M${tr?140:136} 34V42M${tr?144:140} 34V42" stroke="#c8ccc7" stroke-width="1"/>`
    +`<path d="M128 54H148M142 50L148 54L142 58" fill="none" stroke="#6c747a" stroke-width="1.4"/><text x="139" y="68" text-anchor="middle" style="font:600 7px var(--font-body);fill:${tr?'#ff6b5e':'#6c747a'}">TRIP</text>`;}},
thr2:{name:'積熱電驛 TH-RY（分離式）',g:0,tag:'TH-RY',size:()=>({w:180,h:150}),
  terms:el=>[{id:'L1',x:24,y:14,dir:-1,lbl:'1/L1'},{id:'L2',x:58,y:14,dir:-1,lbl:'3/L2'},{id:'L3',x:92,y:14,dir:-1,lbl:'5/L3'},
    {id:'T1',x:24,y:68,dir:1,lbl:'2/T1'},{id:'T2',x:58,y:68,dir:1,lbl:'4/T2'},{id:'T3',x:92,y:68,dir:1,lbl:'6/T3'},
    /* 士林分離式 TH-P20：上階 96 95（NC）、下階 98 97（NO），跟 P12／P18 左右相反（Chang 2026-12-20 照片） */...(th2Std(el)&&el.props.model==='TH-P20'?[{id:'96',x:130,y:86,dir:1,only:1,over:'98'},{id:'95',x:162,y:86,dir:1,only:1,over:'97'},{id:'98',x:130,y:136,dir:1,only:1,low:1},{id:'97',x:162,y:136,dir:1,only:1,low:1}]:[{id:'95',x:130,y:86,dir:1,only:1,over:'97'},{id:'96',x:162,y:86,dir:1,only:1,over:'98'},{id:'97',x:130,y:136,dir:1,only:1,low:1},{id:'98',x:162,y:136,dir:1,only:1,low:1}])],
  sw:(el,s)=>[['L1','T1',1],['L2','T2',1],['L3','T3',1],['95','96',!s.tripped],['97','98',!!s.tripped]],
  draw(el,s){const set=+el.props.set||5;
   return R(2,2,108,80,3,'cs')+R(112,2,66,146,3,'cs')+[6,40,74,108].map(x=>R(x-4,0,7,84,1,'cs')).join('')
   /* 95/96 那排是墊高的一階：上排平台稍亮、下緣一道陰影＋亮邊當隔線 */
   +`<rect x="114" y="62" width="62" height="47" rx="1.5" fill="rgba(255,255,255,.06)"/><path d="M113 109.5H177" stroke="rgba(255,255,255,.22)" stroke-width=".8"/><path d="M113 111.2H177" stroke="#07090b" stroke-width="2.2"/><path d="M113 113.5H177" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/>`
   +knurl(133,26,16.3,15.2,42)+`<circle cx="133" cy="26" r="14.4" fill="#f1f2ee" stroke="#c4c8c3" stroke-width=".7"/><path d="M128 26H138M133 21V31" stroke="#d9c9a5" stroke-width="3" stroke-linecap="round"/><path d="M130 6h6l-3 4z" fill="none" stroke="#cfd3d6" stroke-width=".9"/>`+(()=>{const h=thHeat(el);return [[-0.9,h[1]],[0,h[0]],[0.9,h[2]]];})().map(([a,v])=>`<text x="${(133+9.6*Math.sin(a)).toFixed(1)}" y="${(26-9.6*Math.cos(a)+2).toFixed(1)}" text-anchor="middle" style="font:700 5px var(--font-body);fill:#30363b">${+v.toFixed(v<10?1:0)}</text>`).join('')
   +TX(162,10,'TRIP',s.tripped?'nt redt':'clt',' font-size="6"')+`<rect x="154" y="13" width="16" height="24" rx="1.5" fill="#0d0f11" stroke="#3a3f44"/><rect x="157" y="${s.tripped?15:23}" width="10" height="14" rx="1" fill="#f1f2ef" stroke="#a9aea9" stroke-width=".6"/>`+TX(162,44,'RESET','clt',' font-size="5.5"')
   +(()=>{const A=el.props.ha==='A',a=A?45:-45;return `<g transform="rotate(${a} 162 54)"><circle cx="162" cy="54" r="7" fill="#2f63d6" stroke="#1d3f8f"/><path d="M157.5 54H166.5M162 49.5V58.5" stroke="#1d3f8f" stroke-width="2" stroke-linecap="round"/></g>`+TX(150,57,'H','clt',` font-size="6"${A?'':' font-weight="700" style="fill:var(--on)"'}`)+TX(174,57,'A','clt',` font-size="6"${A?' font-weight="700" style="fill:var(--on)"':''}`);})()+'';}},
/* TH-RY 安裝底座（士林單體安裝座）：直插式 TH-RY 插上去就變成分離式，L 側改從底座上面的 1/L1 3/L2 5/L3 接線（Chang 2026-12-19 照片：TH-P12 裝在安裝座上）。
   外形照 TH-P18R 外形圖（裝好 54×71 mm＝151×199）：端子離左 8.3、間距 13、離頂 6.7；積熱插在下半部。只配士林 TH-P12（照片；型錄 TH-P12(PP)R 獨立裝 47×71，M4 固定孔 34×52；也能卡軌＝Chang 確定）。
   畫成 54 寬是配合畫面上的 TH-P12（畫出來 52.6 寬，型錄 45.5）；TH-P18 的直插式還沒做，其他品牌的底座還沒查 */
thb:{name:'TH-RY 安裝底座',g:0,tag:'THB',size:()=>({w:151,h:199}),
  terms:()=>[{id:'L1',x:23,y:19,dir:-1,lbl:'1/L1'},{id:'L2',x:60,y:19,dir:-1,lbl:'3/L2'},{id:'L3',x:96,y:19,dir:-1,lbl:'5/L3'}],
  draw(el,s){return R(1,1,149,197,4,'cs')+`<rect x="0" y="0" width="120" height="44" rx="2" fill="var(--case2)" stroke="var(--caseEdge)" stroke-width="1"/>`+[4,41.5,78,115].map(x=>R(x-2.5,0,5,46,1,'cs')).join('')
   +`<rect x="6" y="58" width="139" height="135" rx="3" fill="rgba(0,0,0,.25)" stroke="var(--caseEdge)" stroke-width=".8"/>`+[29,62,96].map(x=>`<rect x="${x-7}" y="50" width="14" height="14" rx="1.5" fill="#0d0f11" stroke="#3a3f44" stroke-width=".8"/>`).join('')
   +`<circle cx="136" cy="17" r="4.5" class="pk"/><circle cx="136" cy="44" r="4.5" class="pk"/>`+TX(75,130,'TH-RY 安裝座','clt',' style="font-size:9px"')+TX(75,145,'TH-P12','clt',' style="font-size:7px"');}},
mc:{name:'電磁接觸器 MC',g:1,tag:'MC',coil:['A1','A2'],
  size:el=>mcSize(el),terms:el=>mcTerms(el),
  sw:(el,s)=>{const a=!!s.act,c=mcCC(el),r=[['L1','T1',a],['L2','T2',a],['L3','T3',a]];MCSET.slice(0,c.length).forEach((q,i)=>r.push([q[0],q[1],c[i]==='a'?a:!a]));return r;},
  loads:()=>[['A1','A2',200,'coil']],
  draw(el,s){const st=mcModel(el).st,G=mcTab(el);if(G)return mcDrawTab(el,s,G);return st==='iec'?mcDrawIEC(el,s):st==='teco'?mcDrawTECO(el,s):mcDrawJP(el,s);}},
ry8:{name:'電力電驛 8P',g:1,tag:'R',coil:['2','7'],size:()=>({w:124,h:168}),terms:socketTerms,
  sw:(el,s)=>ryDef(el).p.filter(q=>q&&q[0]).flatMap(q=>{const a=!!s.act,r=[];if(q[1])r.push([q[0],q[1],a]);if(q[2])r.push([q[0],q[2],!a]);return r;}),
  loads:el=>[[...coilOf(el),3400,'coil']],
  draw(el,s){return sockBody(el,s.act)+sockText(el,ryTxt(el).coil,s.forced?'手壓中':s.act?'吸合':'電力電驛',s.act||s.forced?'nt ont':'nt')+tlabels(el,'clt');}},
tmr:{name:'限時電驛 8P',g:1,tag:'T',coil:['2','7'],size:()=>({w:124,h:168}),terms:socketTerms,
  sw:(el,s)=>{const c1=el.props.inst?!!s.inst:!!s.out,c2=!!s.out;return [['1','3',c1],['1','4',!c1],['8','6',c2],['8','5',!c2]];},
  loads:()=>[['2','7',8000,'coil']],
  draw(el,s){const p=el.props,sec=+p.sec||0;const counting=(p.mode==='on'&&s.en&&!s.out)||(p.mode==='off'&&!s.en&&s.out);const md={on:'ON',off:'OFF',flk:'閃爍'}[p.mode];
   return sockBody(el,s.out,counting&&sec>0?Math.min(1,s.el/sec):0)+sockText(el,(p.inst?'A 模式':'B 模式')+'・線圈 2-7',s.forced?'時間到':md+' '+sec+'s'+(s.out?' UP':''),s.out||s.forced?'nt ont':'nt')+tlabels(el,'clt');}},
pb:{name:'按鈕開關（可設附燈）',g:2,tag:'PB',size:()=>({w:80,h:108}),
  terms:el=>{const r=SWT();if(el.props.lamp)r.push({id:'X1',x:7,y:14,vx:-1,lb:1},{id:'X2',x:73,y:14,vx:1,lb:1});return r;},
  sw:(el,s)=>[['1','2',!s.pressed],['3','4',!!s.pressed]],
  loads:el=>el.props.lamp?[['X1','X2',2200,'lamp']]:[],
  draw(el,s){return opBase(80)+`<circle class="${s.lit?'onl':'bl'}" cx="40" cy="28" r="24"/><circle cx="40" cy="28" r="23" fill="#9aa1a7" stroke="#5c646b"/>${s.lit?`<circle cx="40" cy="28" r="25" fill="${LC[el.props.color]||LC.G}" opacity=".3"/>`:''}<circle cx="40" cy="28" r="${s.pressed?15:18}" fill="${LC[el.props.color]||LC.G}" stroke="#111" stroke-width="1"/>`+TX(40,32,esc(el.props.tag),'tg',` font-size="9" style="fill:${el.props.color==='Y'?'#222':'#fff'}"`)+abMarks(1)+tlabels(el);}},
ems:{name:'緊急停止開關（可設附燈）',g:2,tag:'EMS',size:()=>({w:80,h:108}),terms:el=>{const r=SWT();if(el.props.lamp)r.push({id:'X1',x:7,y:14,vx:-1,lb:1},{id:'X2',x:73,y:14,vx:1,lb:1});return r;},
  sw:(el,s)=>[['1','2',!s.pressed],['3','4',!!s.pressed]],
  loads:el=>el.props.lamp?[['X1','X2',2200,'lamp']]:[],
  draw(el,s){return opBase(80)+`<circle cx="40" cy="30" r="27" fill="#f0b429" stroke="#8a6a10"/>${s.lit?'<circle cx="40" cy="30" r="27" fill="#ff5a4a" opacity=".35"/>':''}<circle cx="40" cy="30" r="${s.pressed?17:21}" fill="${s.lit?'#ff4b3a':'#d93a30'}" stroke="#7a1a14" stroke-width="1.4"/><circle cx="34" cy="24" r="5" fill="#fff" opacity=".3"/>`+TX(40,34,s.pressed?'已按下':esc(el.props.tag),'tg',' font-size="8" style="fill:#fff"')+(emsB(el)?TX(21.5,69,'b','nt'):abMarks(1))+tlabels(el);}},
cs:{name:'切換開關',g:2,tag:'CS',size:()=>({w:80,h:108}),terms:SWT,
  sw:(el,s)=>el.props.p3?[['1','2',s.pos===0],['3','4',s.pos===2]]:[['1','2',!s.pos],['3','4',!!s.pos]],
  draw(el,s){const p3=el.props.p3,right=p3?s.pos===2:!!s.pos,mid=p3&&s.pos===1;const a=mid?0:right?35:-35;/* 旋鈕是實物（黑色），不跟背景變 */return opBase(80)+`<circle cx="40" cy="32" r="21" fill="#2a2e32" stroke="#9aa1a7" stroke-width="1.6"/><g transform="rotate(${a} 40 32)"><rect x="34" y="13" width="12" height="38" rx="4" fill="#15181b" stroke="#c3c9ce" stroke-width="1.2"/><path d="M40 16V26" stroke="#e8ecef" stroke-width="1.6"/></g>`
   +TX(8,14,esc(csL(el,'l')),!right&&!mid?'nt ont':'nt')+TX(72,14,esc(csL(el,'r')),right?'nt ont':'nt')+(p3?TX(40,7,esc(el.props.m||'停'),mid?'nt ont':'nt'):'')+TX(14,57,esc(el.props.tag),'tg',' font-size="9"')
   /* 下面接點標 a／b，跟按鈕一樣（Chang 2026-12-19）：兩段式、三段式都標 a、a（Chang：兩段式不會彈回來，1-2 是左邊位置的 a、3-4 是右邊位置的 a）；位置名稱（手動／自動）只放旋鈕上方 */+TX(21.5,69,'a','nt')+TX(59.5,69,'a','nt')+tlabels(el);}},
ls:{name:'限制開關',g:2,tag:'LS',size:()=>({w:112,h:108}),terms:()=>colTerms([],['1','2','3','4'],20,0,94,24),
  sw:(el,s)=>[['1','2',!s.tog],['3','4',!!s.tog]],
  draw(el,s){const a=s.tog?-28:0;return opBase(112)+R(34,30,44,26,3,'bl')+`<g transform="rotate(${a} 56 38)">${L('M56 38V10')}<circle class="${s.tog?'onf':'bl'}" cx="56" cy="9" r="6"/></g>`+TX(94,22,esc(el.props.tag),'tg',' font-size="10"')+abMarks()+tlabels(el);}},
pl:{name:'指示燈',g:3,tag:'PL',size:()=>({w:80,h:108}),terms:()=>[{id:'X1',x:26,y:94,dir:1},{id:'X2',x:54,y:94,dir:1}],
  loads:()=>[['X1','X2',2200,'lamp']],
  draw(el,s){let rays='';if(s.on)for(let i=0;i<8;i++){const a=i*Math.PI/4;rays+=`M${40+24*Math.cos(a)} ${28+24*Math.sin(a)}L${40+29*Math.cos(a)} ${28+29*Math.sin(a)}`;}
   return opBase(80)+`<circle cx="40" cy="28" r="23" fill="#9aa1a7" stroke="#5c646b"/>`+lens(40,28,18,el.props.color,s.on)+TX(40,69,esc(el.props.tag)+'・'+(LAMPN[el.props.color]||''),'nt')+tlabels(el);}},
bz:{name:'蜂鳴器',g:3,tag:'BZ',size:()=>({w:80,h:108}),terms:()=>[{id:'1',x:26,y:94,dir:1},{id:'2',x:54,y:94,dir:1}],
  loads:()=>[['1','2',5000,'bz']],
  /* 外觀照天得 TBY-302（Chang 2026-12-19 照片）：黑色滾花固定環、亮銀色面環、灰色出音面（放射狀出音孔）、中間灰色圓蓋 */
  draw(el,s){const ph=(performance.now()/180)%1,cx=40,cy=29,on=!!s.on;let kn='',sl='';
   for(let i=0;i<60;i++){const a=i/60*2*Math.PI,c=Math.cos(a),n=Math.sin(a);kn+=`M${(cx+21.2*c).toFixed(2)} ${(cy+21.2*n).toFixed(2)}L${(cx+23.4*c).toFixed(2)} ${(cy+23.4*n).toFixed(2)}`;}
   for(let i=0;i<8;i++){const a=i/8*2*Math.PI-Math.PI/2,c=Math.cos(a),n=Math.sin(a);sl+=`M${(cx+9*c).toFixed(2)} ${(cy+9*n).toFixed(2)}L${(cx+14*c).toFixed(2)} ${(cy+14*n).toFixed(2)}`;}
   const G=`<defs><linearGradient id="bzF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4b9bd"/><stop offset="1" stop-color="#7b8186"/></linearGradient>`
    +`<linearGradient id="bzC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c9ced2"/><stop offset=".55" stop-color="#8d949a"/><stop offset=".8" stop-color="#e8ebed"/><stop offset="1" stop-color="#a3aaaf"/></linearGradient>`
    +`<radialGradient id="bzD" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#a9afb4"/><stop offset="1" stop-color="#737a80"/></radialGradient>`
    +`<radialGradient id="bzK" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#c3c8cc"/><stop offset="1" stop-color="#858c92"/></radialGradient></defs>`;
   return opBase(80)+G
    /* 方形面框不畫（Chang：不要畫） */
    +(on?`<circle class="onl" cx="${cx}" cy="${cy}" r="${25+ph*9}" opacity="${(1-ph).toFixed(2)}"/>`:'')
    /* 黑色滾花固定環 */
    +`<circle cx="${cx}" cy="${cy}" r="23.6" fill="#1c1f22" stroke="#0d0f10" stroke-width=".6"/><path d="${kn}" stroke="#3d4247" stroke-width=".9"/>`
    /* 亮銀色面環 */
    +`<circle cx="${cx}" cy="${cy}" r="20.6" fill="url(#bzC)" stroke="#6f767c" stroke-width=".7"/><circle cx="${cx}" cy="${cy}" r="17.2" fill="none" stroke="#7d848a" stroke-width=".6"/>`
    +`<path d="M${cx-14.5} ${cy-11}A18.6 18.6 0 0 1 ${cx+6} ${cy-17.6}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".85"/>`
    /* 出音面（照 TBY-302 照片）：灰色外緣、黑色出音環被灰色放射狀肋條隔開、中間大的灰色圓蓋 */
    +`<circle cx="${cx}" cy="${cy}" r="16.4" fill="url(#bzD)" stroke="#4d5358" stroke-width=".8"/>`
    +`<circle cx="${cx}" cy="${cy}" r="13.8" fill="${on?'var(--on)':'#15181b'}" stroke="#2c3135" stroke-width=".6"/>`
    +`<path d="${sl}" stroke="#7d848a" stroke-width="1.7"/>`
    +`<circle cx="${cx}" cy="${cy}" r="9.4" fill="url(#bzK)" stroke="#3a3f44" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="7.2" fill="none" stroke="#9aa1a6" stroke-width=".5" opacity=".7"/><circle cx="${cx-2.8}" cy="${cy-3}" r="2.4" fill="#fff" opacity=".3"/>`
    +TX(40,69,esc(el.props.tag),'nt')+tlabels(el);}},
mtr:{name:'三相感應電動機',g:3,tag:'M',size:()=>({w:170,h:180}),
  terms:()=>[{id:'U',x:49,y:16,dir:-1},{id:'V',x:85,y:16,dir:-1},{id:'W',x:121,y:16,dir:-1}],
  loads:()=>[['U','N',3,'w'],['V','N',3,'w'],['W','N',3,'w']],
  draw(el,s){const st=s.run===1?(s.dir>0?'正轉':'反轉'):s.run===2?'欠相':'停止';const a=s.ang*Math.PI/180;
   return R(24,1,122,44,4)+L('M70 45V55M100 45V55')+`<circle class="${s.run===1?'onf':'bx'}" cx="85" cy="108" r="54"/>`+L(`M${85+30*Math.cos(a)} ${108+30*Math.sin(a)}L${85+46*Math.cos(a)} ${108+46*Math.sin(a)}`,s.run===1?'onl':'bm')
   +TX(85,88,esc(el.props.tag),'tg',' font-size="11"')+TX(85,116,'M','tg',' font-size="22"')+TX(85,132,'3~','nt')+TX(85,176,st,s.run===1?'tg ont':s.run===2?'tg redt':'nt',' font-size="12"')+tlabels(el);}},
aux:{name:'輔助接點 AP（正面，裝在 MC 上）',g:1,tag:'AU',size:el=>auxShl(el)?{w:baseSize(byId[el.props.host]).w-6,h:131}:{w:20+auxPairs(el).length*22,h:84},/* 士林：上下拉長，蓋住 MC 的 21、22（Chang 2026-12-20） */
  terms:el=>{const P=auxPairs(el);if(auxShl(el)){const w=DEF.aux.size(el).w,p=w/P.length;return colTerms(P.map(q=>q[0]),P.map(q=>q[1]),p/2,19,112,p).map(t=>Object.assign(t,{auxslot:1}));}/* 士林：螺絲平均分在整個寬度 */return colTerms(P.map(q=>q[0]),P.map(q=>q[1]),21,12,72,22);},
  sw:(el,s)=>{const h=auxHost(el);const a=h?!!S(h.id).act:false;return auxPairs(el).map(([x,y,k])=>[x,y,k==='a'?a:!a]);},
  draw(el,s){const {w,h}=DEF.aux.size(el);const hh=auxHost(el);const a=!!(hh&&S(hh.id).act);
   const g=R(1,1,w-2,h-2,4)+`<rect x="${w/2-22}" y="35" width="44" height="18" rx="2" class="pk"/><rect x="${w/2-18}" y="${a?41:36}" width="36" height="10" rx="2" class="${a?'onf':'cs'}"/>`+tlabels(el);
   if(!(hh&&hh.props&&hh.props.brand==='shihlin'))return g;
   /* 士林上掛輔助接點（照 Chang 拍的實物，2026-12-20）：白色、跟 MC 一樣寬，蓋住 21、22；上下各 4 顆螺絲平均排開，螺絲之間有隔板；
      中間是整塊動作的平台（吸合時整塊壓下），平台上下各有一排標籤凸片（53NO、61NC…），凸片之間有缺口 */
   const P=auxPairs(el),n=P.length,p=w/n,py=a?2:0,y1=34,y2=48,b1=h-34,b2=h-48;/* 螺絲槽比較長（Chang 2026-12-20）：槽從外緣一路到標籤凸片 */
   let rib='';for(let i=1;i<n;i++){const x=i*p;rib+=`M${x} 2V${y1}M${x} ${b1}V${h-2}`;}
   let d=`M4 ${y2}`;for(let i=0;i<n;i++){const l=i*p+3,r=(i+1)*p-3;d+=`H${l}V${y1}H${r}V${y2}`;}d+=`H${w-4}V${b2}`;for(let i=n-1;i>=0;i--){const l=i*p+3,r=(i+1)*p-3;d+=`H${r}V${b1}H${l}V${b2}`;}d+=`H4Z`;
   const lb=P.map(([x,y,k],i)=>{const c=i*p+p/2,t=k==='a'?'NO':'NC';return `<text x="${c}" y="${y1+10}" text-anchor="middle" class="auxl">${x}${t}</text><text x="${c}" y="${b1-4}" text-anchor="middle" class="auxl">${y}${t}</text>`;}).join('');
   return `<g class="auxw"><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="4" class="bx"/><path d="${rib}" stroke="#c3c9ce" stroke-width="2" fill="none"/><g transform="translate(0 ${py})"><path d="${d}" fill="${a?'#e3e7ea':'#f8f9fa'}" stroke="#6c757d" stroke-width="1.2" stroke-linejoin="round"/>${lb}</g></g>`;}},
auxs:{name:'輔助接點 APS-11（側掛，裝在 MC 左邊）',g:1,tag:'AS',size:()=>({w:46,h:176}),
  terms:el=>{const P=auxPairs(el),r=[];P.forEach(([x,y],i)=>{r.push({id:x,x:14,y:14+i*26,vx:-1},{id:y,x:14,y:162-i*26,vx:-1});});return r;},
  sw:(el,s)=>{const h=auxHost(el);const a=h?!!S(h.id).act:false;return auxPairs(el).map(([x,y,k])=>[x,y,k==='a'?a:!a]);},
  draw(el,s){const hh=auxHost(el);const a=!!(hh&&S(hh.id).act);return R(1,1,44,174,4)+`<rect x="30" y="74" width="10" height="28" rx="2" class="pk"/><rect x="31" y="${a?82:76}" width="8" height="18" rx="1" class="${a?'onf':'cs'}"/>`+tlabels(el);}},
ry11:{name:'電力電驛 11P（3c）',g:1,tag:'R',coil:['2','10'],size:()=>({w:136,h:180}),
  terms:()=>[{id:'8',x:20,y:14,dir:-1},{id:'7',x:52,y:14,dir:-1},{id:'6',x:84,y:14,dir:-1},{id:'5',x:116,y:14,dir:-1},
    {id:'4',x:116,y:46,vx:1},{id:'3',x:116,y:122,vx:1},{id:'9',x:20,y:122,vx:-1},
    {id:'10',x:20,y:166,dir:1},{id:'11',x:52,y:166,dir:1},{id:'1',x:84,y:166,dir:1},{id:'2',x:116,y:166,dir:1}],
  sw:(el,s)=>DEF.ry8.sw(el,s),
  loads:el=>[[...coilOf(el),3400,'coil']],
  draw(el,s){return sockBody(el,s.act)+sockText(el,ryTxt(el).coil,s.forced?'手壓中':s.act?'吸合':'電力電驛 3c',s.act||s.forced?'nt ont':'nt')+tlabels(el,'clt');}},
ry14:{name:'電力電驛 14P（4c）',g:1,tag:'R',coil:['13','14'],
  /* 歐姆龍 MY4＋PYF14A 底座：照歐姆龍 MY-GS 型錄 p13 端子配置圖（正面看）。外形 29.5×73 mm。
     最上排 4 3 2 1、第二排 8 7 6 5、第三排 12 11 10 9、最下排 14（A2）、13（A1）。 */
  size:()=>({w:83,h:204}),
  terms:()=>{const X=[13,32,51,70],r=(ids,y,o)=>ids.map((id,i)=>id?Object.assign({id,x:X[i],y,dir:y<100?-1:1},o):null).filter(Boolean);
    return [...r(['4','3','2','1'],13,{la:1}),...r(['8','7','6','5'],35,{lb:1}),...r(['12','11','10','9'],169,{la:1}),...r(['14','','','13'],191,{lb:1})];},
  sw:(el,s)=>DEF.ry8.sw(el,s),
  loads:el=>[[...coilOf(el),3400,'coil']],
  draw(el,s){const q=ryTxt(el),t=(y,v)=>`<text class="nt" x="41.5" y="${y}" style="font-size:5.5px">${esc(v)}</text>`;
   return R(1,1,81,202,4)+R(5,58,73,88,4,s.act?'onf':'bl')+TX(41.5,74,esc(el.props.tag))+t(88,q.coil)+t(98,q.com)+t(110,'a：'+q.a)+t(120,'b：'+q.b)
   +TX(41.5,138,s.forced?'手壓中':'',' nt ont')+tlabels(el);}},
mtr6:{name:'電動機（6 端子，Y-Δ 用）',g:3,tag:'M',size:()=>({w:200,h:206}),
  terms:()=>[{id:'U1',x:46,y:16,dir:-1},{id:'V1',x:96,y:16,dir:-1},{id:'W1',x:146,y:16,dir:-1},{id:'W2',x:70,y:54,dir:-1},{id:'U2',x:120,y:54,dir:-1},{id:'V2',x:170,y:54,dir:-1}],
  loads:()=>[['U1','U2',3,'w'],['V1','V2',3,'w'],['W1','W2',3,'w']],
  draw(el,s){const st=s.run===1?(s.mode==='Y'?'Y 接運轉':'Δ 接運轉')+(s.dir>0?'・正':'・反'):s.run===2?'接線異常':'停止';const a=s.ang*Math.PI/180;
   return R(24,1,166,78,4)+L('M90 79V88M120 79V88')+`<circle class="${s.run===1?'onf':'bx'}" cx="105" cy="138" r="50"/>`+L(`M${105+28*Math.cos(a)} ${138+28*Math.sin(a)}L${105+42*Math.cos(a)} ${138+42*Math.sin(a)}`,s.run===1?'onl':'bm')
   +TX(105,120,esc(el.props.tag),'tg',' font-size="11"')+TX(105,146,'M','tg',' font-size="20"')+TX(105,162,'3~','nt')+TX(105,203,st,s.run===1?'tg ont':s.run===2?'tg redt':'nt',' font-size="11"')+tlabels(el);}},
tb:{name:'端子台',g:4,tag:'TB',size:el=>{const g=tbG(el);return {w:Math.round(g.d*MMK),h:Math.round(g.L*MMK)};},
  terms:el=>{const g=tbG(el),r=[];for(let i=1;i<=g.n;i++){const y=Math.round(g.y(i)*MMK);r.push({id:i+'a',x:Math.round(g.d*0.26*MMK),y,vx:-1,lbl:''},{id:i+'b',x:Math.round(g.d*0.74*MMK),y,vx:1,lbl:''});}return r;},
  sw:el=>{const n=+el.props.n||6,r=[];for(let i=1;i<=n;i++)r.push([i+'a',i+'b',1]);return r;},
  draw(el,s){const g=tbG(el),K=MMK,w=g.d*K,h=g.L*K,sq=Math.min(24,g.p*K*0.86);let m='';
   for(let i=1;i<=g.n;i++){const y=g.y(i)*K;if(i>1)m+=`<rect x="${w*0.08}" y="${y-g.p*K/2-1.5}" width="${w*0.84}" height="3" fill="#0b0c0d"/>`;
     m+=`<rect x="${w*0.26*1-sq/2}" y="${y-sq/2}" width="${sq}" height="${sq}" rx="2" class="pk"/><rect x="${w*0.74-sq/2}" y="${y-sq/2}" width="${sq}" height="${sq}" rx="2" class="pk"/>`+TX(w/2,y+4,tbLbl(el,i),'clt',` font-size="${Math.min(11,g.p*K*0.45)}"`);}
   const e=g.e*K*0.62;
   return `<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="2" fill="#151719" stroke="var(--caseEdge)"/><rect x="${w*0.06}" y="${e}" width="${w*0.88}" height="${h-2*e}" class="cs"/>`
    +[e/2+1,h-e/2-1].map(cy=>{const r=Math.min(5.5,e/2.6);/* 兩端固定孔：鎖上螺絲後畫螺絲頭（Chang 2026-12-19：一體式端子台也要有螺絲） */return el.props.locked?`<circle cx="${w/2}" cy="${cy}" r="${r}" fill="#c7ccd0" stroke="#5b6167" stroke-width=".8"/><path d="M${w/2-r*.6} ${cy}H${w/2+r*.6}M${w/2} ${cy-r*.6}V${cy+r*.6}" stroke="#4a5056" stroke-width="1.1"/>`:`<circle cx="${w/2}" cy="${cy}" r="${Math.min(4,e/3)}" class="pk"/>`;}).join('')+m+TX(w/2,-6,esc(el.props.tag)+' <tspan font-size="8">TB-'+g.k+String(g.n).padStart(2,'0')+'</tspan>','tg olbl',' font-size="11"');}},
/* ===== 新增器具 ===== */
src1:{name:'單相電源',tag:'單相電源',size:()=>({w:130,h:84}),
  terms:()=>[{id:'L',x:45,y:68,dir:1},{id:'N',x:85,y:68,dir:1}],
  draw(el,s){const live=rt.mode==='run'&&!rt.killed;return R(1,1,128,82,6)+L('M1 46H129','bm')+TX(65,22,'單相 AC '+(+el.props.v||220)+'V')+TX(65,38,rt.killed?'短路停電（點一下復電）':live?'送電中':'未送電',live?'nt ont':rt.killed?'nt redt':'nt')+tlabels(el);}},
elb:{name:'漏電斷路器 ELB 3P',tag:'ELB',prot:2,size:()=>({w:136,h:250}),
  terms:()=>colTerms(['L1','L2','L3'],['T1','T2','T3'],32,14,236,36),
  sw:(el,s,o)=>{const c=s.on&&!s.tripped&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c],['L3','T3',c]];},
  poles:()=>[['L1','T1'],['L2','T2'],['L3','T3']],closed:s=>s.on&&!s.tripped,
  draw(el,s){return nfbDraw(el,s,136,'3P','ELB')+R(104,84,26,14,3,'bl')+TX(117,94,'TEST','nt',' font-size="6.5"');}},
eocr:{name:'電子式過電流電驛 EOCR',tag:'EOCR',size:()=>({w:164,h:124}),
  terms:()=>colTerms(['L1','L2','L3','95','97','A1'],['T1','T2','T3','96','98','A2'],22,14,110,24),
  sw:(el,s)=>[['L1','T1',1],['L2','T2',1],['L3','T3',1],['95','96',!s.tripped],['97','98',!!s.tripped]],
  loads:()=>[['A1','A2',4000,'coil']],
  draw(el,s){const run=rt.mode==='run';return R(1,1,162,122,6)+L('M1 38H163M1 86H163','bm')+R(10,45,64,34,3,'bl')
   +TX(42,62,s.tripped?'Trip':run&&s.pw?(s.i||0).toFixed(1)+'A':'----','tg',' font-size="11"')+TX(42,74,'EOCR','nt',' font-size="7"')
   +TX(120,58,esc(el.props.tag),'tg',' font-size="10"')+TX(120,74,s.tripped?'跳脫':run?(s.pw?'監視中':'未供電'):'',s.tripped?'nt redt':'nt')+tlabels(el);}},
e3:{name:'3E 電驛（欠相・逆相・過載）',tag:'3E',size:()=>({w:140,h:124}),
  terms:()=>colTerms(['L1','L2','L3','95','97'],['T1','T2','T3','96','98'],22,14,110,24),
  sw:(el,s)=>[['L1','T1',1],['L2','T2',1],['L3','T3',1],['95','96',!s.tripped],['97','98',!!s.tripped]],
  draw(el,s){return R(1,1,138,122,6)+L('M1 38H139M1 86H139','bm')+TX(52,60,esc(el.props.tag))+TX(52,76,s.tripped?(s.why||'過載')+' 跳脫':'正常',s.tripped?'nt redt':'nt')+R(88,54,40,18,9,s.tripped?'onf':'bl')+TX(108,66,'RESET','nt',' font-size="8"')+tlabels(el);}},
xf:{name:'控制變壓器',tag:'Tr',size:()=>({w:120,h:150}),
  terms:()=>[{id:'P1',x:30,y:14,dir:-1,lx:-1},{id:'P2',x:90,y:14,dir:-1,lx:1},{id:'S1',x:30,y:136,dir:1,lx:-1},{id:'S2',x:90,y:136,dir:1,lx:1}],
  loads:()=>[['P1','P2',60,'w'],['S1','S2',8,'w']],
  draw(el,s){const hump=(y,f)=>{let d=`M30 ${y}`;for(let i=0;i<4;i++)d+=`a7.5 7.5 0 0 ${f} 15 0`;return d;};
   return R(1,1,118,148,6)+L('M30 26V44M90 26V44M30 82V124M90 82V124')+L(hump(44,0),s.en?'onl':'bl')+L(hump(82,1),s.en?'onl':'bl')+L('M26 60H94M26 66H94')
   +TX(60,104,esc(el.props.tag),'tg',' font-size="10"')+TX(60,117,'220V/'+(+el.props.vs||110)+'V','nt',' font-size="8"')+(s.en?TX(60,38,'輸出中','nt ont'):'')+tlabels(el);}},
ydt:{name:'Y-Δ 限時電驛 8P',tag:'YDT',coil:['2','7'],size:()=>({w:124,h:168}),terms:socketTerms,
  sw:(el,s)=>[['8','5',!!s.y],['8','6',!!s.d],['1','3',!!s.inst]],
  loads:()=>[['2','7',8000,'coil']],
  draw(el,s){const sec=+el.props.sec||0;return sockBody(el,s.y||s.d,s.en&&sec>0&&s.el<sec?s.el/sec:0)+sockText(el,'Y 8-5・Δ 8-6',s.forced?'手動切換':s.d?'Δ 運轉':s.y?'Y 啟動':'Y-Δ '+sec+'s',s.y||s.d?'nt ont':'nt')+tlabels(el,'clt');}},
cnt:{name:'計數器',tag:'C',coil:['A1','A2'],size:()=>({w:172,h:124}),
  terms:()=>[...colTerms(['CP','RS','C','NO','NC'],[],22,14,0,32).map(t=>t.id==='RS'?Object.assign(t,{lbl:'RST'}):t),{id:'A1',x:54,y:110,dir:1},{id:'A2',x:118,y:110,dir:1}],
  sw:(el,s)=>[['C','NO',!!s.out],['C','NC',!s.out]],
  loads:()=>[['A1','A2',6000,'coil'],['CP','A2',20000,'w'],['RS','A2',20000,'w']],
  draw(el,s){const n=+el.props.n||1;return R(1,1,170,122,6)+L('M1 38H171M1 86H171','bm')+R(12,45,92,34,3,'bl')
   +TX(58,67,(s.cnt||0)+' / '+n,'tg',' font-size="13"')+TX(138,56,esc(el.props.tag),'tg',' font-size="10"')
   +`<circle class="${s.out?'onf':'bl'}" cx="128" cy="72" r="4"/>`+TX(146,75,'OUT','nt',' font-size="8"')+tlabels(el);}},
ar:{name:'交替電驛 AR',tag:'AR',coil:['A1','A2'],size:()=>({w:136,h:124}),
  terms:()=>[{id:'C',x:28,y:14,dir:-1,lbl:'COM'},{id:'1',x:68,y:14,dir:-1},{id:'2',x:108,y:14,dir:-1},{id:'A1',x:48,y:110,dir:1},{id:'A2',x:88,y:110,dir:1}],
  sw:(el,s)=>[['C','1',!!s.o1],['C','2',!!s.o2]],
  loads:()=>[['A1','A2',3400,'coil']],
  draw(el,s){return R(1,1,134,122,6)+L('M1 38H135M1 86H135','bm')+TX(40,58,esc(el.props.tag),'tg',' font-size="10"')+TX(40,72,'下次：'+((s.st||0)===0?'1':'2'),'nt')
   +`<circle class="${s.o1?'onf':'bl'}" cx="86" cy="62" r="6"/>`+TX(86,80,'1','nt')+`<circle class="${s.o2?'onf':'bl'}" cx="112" cy="62" r="6"/>`+TX(112,80,'2','nt')+tlabels(el);}},
fls:{name:'液面控制器（電極式）',tag:'FLS',coil:['A1','A2'],size:()=>({w:200,h:124}),
  terms:()=>[{id:'E1',x:22,y:14,dir:-1},{id:'E2',x:50,y:14,dir:-1},{id:'E3',x:78,y:14,dir:-1},{id:'C',x:122,y:14,dir:-1,lbl:'Tc'},{id:'a',x:150,y:14,dir:-1,lbl:'Ta'},{id:'b',x:178,y:14,dir:-1,lbl:'Tb'},{id:'A1',x:72,y:110,dir:1},{id:'A2',x:128,y:110,dir:1}],
  sw:(el,s)=>[['C','a',!!s.act],['C','b',!s.act]],
  loads:()=>[['A1','A2',5000,'coil']],
  draw(el,s){return R(1,1,198,122,6)+L('M1 38H199M1 86H199','bm')+L('M100 1V38','bm')+TX(50,50,'電極','nt')+TX(150,50,'輸出接點','nt')
   +TX(80,68,esc(el.props.tag),'tg',' font-size="10"')+TX(80,80,el.props.mode==='drain'?'排水控制':'給水控制','nt')
   +`<circle class="${s.act?'onf':'bl'}" cx="140" cy="68" r="5"/>`+TX(162,71,s.act?'動作':'','nt ont')+tlabels(el);}},
fs:{name:'浮球開關',tag:'FS',size:()=>({w:112,h:108}),terms:()=>colTerms([],['C','NO','NC'],28,0,94,28),
  sw:(el,s)=>[['C','NO',!!s.tog],['C','NC',!s.tog]],
  draw(el,s){const cy=s.tog?20:44;return opBase(112)+L(`M12 8Q30 ${cy-6} ${50} ${cy}`,'bm')+`<ellipse class="${s.tog?'onf':'bl'}" cx="62" cy="${cy}" rx="14" ry="9"/>`
   +TX(96,24,esc(el.props.tag),'tg',' font-size="10"')+TX(56,69,'液位'+(s.tog?'高':'低'),s.tog?'nt ont':'nt')+tlabels(el);}},
ps:{name:'光電／近接開關（繼電器輸出）',tag:'PS',size:()=>({w:148,h:108}),terms:()=>colTerms([],['1','2','C','NO','NC'],22,0,94,26),
  sw:(el,s)=>[['C','NO',!!s.on],['C','NC',!s.on]],
  loads:()=>[['1','2',5000,'coil']],
  draw(el,s){return opBase(148)+R(14,14,66,30,4,'bl')+`<circle class="${s.pw?'onf':'bl'}" cx="26" cy="29" r="4"/>`+`<circle class="bl" cx="74" cy="29" r="8"/>`
   +(s.tog?L('M86 23H104M86 29H112M86 35H104','onl'):'')+TX(124,32,esc(el.props.tag),'tg',' font-size="10"')+TX(35,69,'電源','nt')+TX(100,69,s.tog?'偵測到':'輸出',s.tog?'nt ont':'nt')+tlabels(el);}},
vs:{name:'電壓切換開關 VS',tag:'VS',size:()=>({w:140,h:132}),
  terms:()=>[{id:'R',x:34,y:14,dir:-1},{id:'S',x:70,y:14,dir:-1},{id:'T',x:106,y:14,dir:-1},{id:'V1',x:52,y:118,dir:1},{id:'V2',x:88,y:118,dir:1}],
  sw:(el,s)=>{const p=s.pos||0;return [['R','V1',p===1],['S','V2',p===1],['S','V1',p===2],['T','V2',p===2],['T','V1',p===3],['R','V2',p===3]];},
  draw(el,s){return knobDraw(el,s,70,68,['OFF','RS','ST','TR'])+tlabels(el);}},
as:{name:'電流切換開關 AS',tag:'AS',size:()=>({w:164,h:132}),
  terms:()=>[{id:'1',x:28,y:14,dir:-1},{id:'2',x:64,y:14,dir:-1},{id:'3',x:100,y:14,dir:-1},{id:'0',x:136,y:14,dir:-1},{id:'A1',x:64,y:118,dir:1},{id:'A2',x:100,y:118,dir:1}],
  sw:(el,s)=>{const p=s.pos||0,r=[['0','A2',1]];[1,2,3].forEach(i=>r.push(p===i?[String(i),'A1',1]:[String(i),'0',1]));return r;},
  draw(el,s){return knobDraw(el,s,82,68,['OFF','R','S','T'])+tlabels(el);}},
bell:{name:'電鈴',tag:'BL',size:()=>({w:80,h:108}),terms:()=>[{id:'1',x:26,y:94,dir:1},{id:'2',x:54,y:94,dir:1}],
  loads:()=>[['1','2',3000,'bz']],
  draw(el,s){const sh=s.on?Math.sin(performance.now()/35)*3:0;return opBase(80)+L('M40 26V18')+`<path class="${s.on?'onf':'bl'}" d="M22 46A18 18 0 0 1 58 46Z"/>`+`<circle class="inkf" cx="${40+sh}" cy="50" r="3"/>`
   +(s.on?L('M14 32L8 27M66 32L72 27M12 42H5M68 42H75','onl'):'')+TX(40,69,esc(el.props.tag),'nt')+tlabels(el);}},
vm:{name:'交流電壓表',tag:'V',size:()=>({w:110,h:132}),terms:()=>[{id:'1',x:35,y:118,dir:1,lx:-1},{id:'2',x:75,y:118,dir:1,lx:1}],
  loads:()=>[['1','2',100000,'w']],draw(el,s){return meterDraw(el,s.v||0,300,'V',0);}},
am:{name:'交流電流表',tag:'A',size:()=>({w:110,h:132}),terms:()=>[{id:'1',x:35,y:118,dir:1,lx:-1},{id:'2',x:75,y:118,dir:1,lx:1}],
  loads:()=>[['1','2',0.05,'w']],draw(el,s){return meterDraw(el,s.i||0,+el.props.fs||10,'A',1);}},
ct:{name:'比流器 CT',tag:'CT',size:()=>({w:110,h:100}),
  terms:()=>[{id:'P1',x:40,y:14,dir:-1,lx:-1},{id:'P2',x:40,y:86,dir:1,lx:-1},{id:'k',x:96,y:36,vx:1},{id:'l',x:96,y:64,vx:1}],
  sw:()=>[['P1','P2',1]],loads:()=>[['k','l',0.2,'w']],
  draw(el,s){return R(1,1,108,98,6)+L('M40 20V80','bl')+`<circle class="bl" cx="40" cy="50" r="17"/><circle class="bm" cx="40" cy="50" r="8"/>`+L('M57 50H62M62 36H70M62 64H70M62 36V64','bm')
   +TX(78,20,esc(el.props.tag),'tg',' font-size="10"')+TX(80,92,esc(el.props.ratio||'50/5A'),'nt')+(rt.mode==='run'&&s.i?TX(14,54,s.i.toFixed(1)+'A','nt ont',' text-anchor="start"'):'')+tlabels(el);}},
tank:{name:'水槽（電極棒）',tag:'TK',size:()=>({w:120,h:176}),
  terms:()=>[{id:'E1',x:30,y:14,dir:-1},{id:'E2',x:60,y:14,dir:-1},{id:'E3',x:90,y:14,dir:-1}],
  sw:(el,s)=>[['E3','E2',(s.lv||0)>=1],['E3','E1',(s.lv||0)>=2]],
  draw(el,s){const lv=s.lv||0,wy=[150,110,72][lv];return R(1,1,118,40,4)+R(8,44,104,128,4)+`<rect x="9" y="${wy}" width="102" height="${171-wy}" fill="var(--phT)" opacity=".22"/>`
   +L('M30 38V82M60 38V122M90 38V162','bl')+TX(33,100,esc(el.props.tag),'nt')+TX(33,112,['低水位','中水位','高水位'][lv],'nt')+tlabels(el);}},

src4:{name:'三相四線電源',tag:'三相四線電源',size:()=>({w:210,h:84}),
  terms:()=>[{id:'R',x:45,y:68,dir:1},{id:'S',x:85,y:68,dir:1},{id:'T',x:125,y:68,dir:1},{id:'N',x:165,y:68,dir:1}],
  draw(el,s){const live=rt.mode==='run'&&!rt.killed;return R(1,1,208,82,6)+L('M1 46H209','bm')+TX(105,22,'三相四線 AC '+(el.props.v||'380/220')+'V')+TX(105,38,rt.killed?'短路停電（點一下復電）':live?'送電中':'未送電',live?'nt ont':rt.killed?'nt redt':'nt')+tlabels(el);}},
ks:{name:'閘刀開關 KS 3P',tag:'KS',size:()=>({w:110,h:170}),
  terms:()=>colTerms(['L1','L2','L3'],['T1','T2','T3'],31,14,156,24),
  sw:(el,s)=>[['L1','T1',!!s.on],['L2','T2',!!s.on],['L3','T3',!!s.on]],
  draw(el,s){let b='';[31,55,79].forEach(x=>{b+=R(x-4,42,8,10,1,'bl')+`<circle class="inkf" cx="${x}" cy="108" r="3"/>`+(s.on?L(`M${x} 108V48`,'onl'):L(`M${x} 108L${x+18} 62`));});
   return R(1,1,108,168,6)+b+(s.on?R(20,70,70,10,3,'onf'):L('M22 88L96 82','bl'))+TX(55,127,esc(el.props.tag)+' '+(s.on?'ON':'OFF'),s.on?'tg ont':'tg',' font-size="10"')+tlabels(el);}},
/* 筒型 3P（RT18-32 3P）：寬 52.5、高 81 mm，極距 17.5 mm → 147×227、極距 49（本型有 GSC 1.25，所以底下的數字再除 1.25） */
fuse3:{name:'保險絲座 3P',tag:'F',prot:0,size:el=>{const k=el&&el.props&&el.props.fk;return k==='tube'?{w:118,h:182}:k==='plug'?{w:187,h:141}:{w:110,h:k?180:144};},
  terms:el=>{const k=el&&el.props&&el.props.fk;if(k==='plug')return colTerms(['L1','L2','L3'],['T1','T2','T3'],31,13,128,62);return k==='tube'?colTerms(['L1','L2','L3'],['T1','T2','T3'],20,13,169,39):colTerms(['L1','L2','L3'],['T1','T2','T3'],31,14,k?166:130,24);},
  sw:(el,s,o)=>{const c=!s.blown&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c],['L3','T3',c]];},
  poles:()=>[['L1','T1'],['L2','T2'],['L3','T3']],closed:s=>!s.blown,
  draw(el,s){const k=el.props.fk||'box';if(k==='tube'&&el.props.fk)return R(2,2,114,178,5)+L('M39.3 4V178M78.7 4V178','bm')+[20,59,98].map(x=>fusePole(k,x,30,s,40,140)).join('')+TX(59,-6,esc(el.props.tag)+' '+(el.props.amp||15)+'A'+(s.blown?' 熔斷':''),s.blown?'tg redt olbl':'tg olbl',' font-size="9"')+tlabels(el);/* 栓型 3P＝三顆 RL1 並排（GSC 1.25 → 縮 0.8 倍才是實際大小） */if(k==='plug')return `<g transform="scale(.8)">${[0,78,156].map((o,i)=>plugFuse(s,i?'':el.props.tag,el.props.amp||15,o)).join('')}</g>`+tlabels(el);if(el.props.fk)return R(2,2,106,176,5)+[31,55,79].map(x=>fusePole(k,x,23,s,40,126)).join('')+TX(55,138,esc(el.props.tag)+' '+(el.props.amp||15)+'A'+(s.blown?' 熔斷':''),s.blown?'tg redt':'tg',' font-size="9"')+tlabels(el);
   let f='';[31,55,79].forEach(x=>{f+=R(x-8,38,16,52,3,'bl')+(s.blown?L(`M${x-5} 44L${x+5} 84M${x+5} 44L${x-5} 84`,'onl'):L(`M${x} 42V86`,'bm'));});
   return R(2,2,106,140,5)+f+TX(55,106,esc(el.props.tag)+' '+(el.props.amp||15)+'A'+(s.blown?' 熔斷':''),s.blown?'tg redt':'tg',' font-size="10"')+tlabels(el);}},
ms:{name:'電磁開關 MS（MC＋TH-RY）',tag:'MS',coil:['A1','A2'],size:()=>({w:188,h:170}),
  terms:()=>colTerms(['A1','L1','L2','L3','13','95','97'],['A2','T1','T2','T3','14','96','98'],22,14,156,24),
  sw:(el,s)=>{const a=!!s.act;return [['L1','T1',a],['L2','T2',a],['L3','T3',a],['13','14',a],['95','96',!s.tripped],['97','98',!!s.tripped]];},
  loads:()=>[['A1','A2',200,'coil']],
  draw(el,s){return R(1,1,186,168,6)+L('M1 38H187M1 92H187M1 132H187','bm')+TX(94,56,esc(el.props.tag))+TX(94,70,'電磁開關','nt')
   +R(76,76,36,12,2,'bl')+(s.act?R(95,78,15,8,1,'onf'):R(78,78,15,8,1,'bm'))+TX(60,116,s.tripped?'TRIP 過載':'TH 正常',s.tripped?'nt redt':'nt')+R(116,104,48,18,9,s.tripped?'onf':'bl')+TX(140,116,'RESET','nt',' font-size="8"')
   +TX(150,70,s.forced?'手壓中':s.act?'吸合':'',s.forced||s.act?'nt ont':'nt')+tlabels(el);}},
fr:{name:'閃爍電驛 FR 8P',tag:'FR',coil:['2','7'],size:()=>({w:124,h:168}),terms:socketTerms,
  sw:(el,s)=>{const a=!!s.out;return [['1','3',a],['1','4',!a],['8','6',a],['8','5',!a]];},
  loads:()=>[['2','7',8000,'coil']],
  draw(el,s){const p=el.props;return sockBody(el,s.out)+sockText(el,'線圈 2-7','亮 '+(+p.ton||1)+'s／暗 '+(+p.toff||1)+'s',s.out?'nt ont':'nt')+tlabels(el,'clt');}},
tc:{name:'溫度控制器',tag:'TC',coil:['A1','A2'],size:()=>({w:196,h:124}),
  terms:()=>[{id:'A',x:20,y:14,dir:-1},{id:'B',x:44,y:14,dir:-1},{id:'B2',x:68,y:14,dir:-1,lbl:'B'},{id:'C',x:112,y:14,dir:-1},{id:'NO',x:140,y:14,dir:-1},{id:'NC',x:168,y:14,dir:-1},{id:'A1',x:70,y:110,dir:1},{id:'A2',x:126,y:110,dir:1}],
  sw:(el,s)=>[['C','NO',!!s.act],['C','NC',!s.act]],
  loads:()=>[['A1','A2',6000,'coil']],
  draw(el,s){const run=rt.mode==='run';const pv=!run||!s.en?'----':s.pv==null?'oPEn':s.pv==='rev'?'-Er-':Math.round(s.pv)+'°C';
   return R(1,1,194,122,6)+L('M1 38H195M1 86H195','bm')+R(12,44,104,36,3,'bl')+TX(64,63,pv,s.pv==null&&run&&s.en?'tg redt':'tg',' font-size="14"')+TX(64,76,'SV '+(+el.props.sv||0)+'°C','nt')
   +TX(156,56,esc(el.props.tag),'tg',' font-size="10"')+`<circle class="${s.act?'onf':'bl'}" cx="140" cy="72" r="4"/>`+TX(160,75,(el.props.mode==='cool'?'冷':'熱')+' OUT','nt',' font-size="8"')+TX(36,50,'','nt')+tlabels(el);}},
tsen:{name:'溫度感測器（PT100 三線式）',tag:'RTD',size:()=>({w:130,h:100}),
  terms:()=>[{id:'A',x:30,y:14,dir:-1},{id:'B1',x:55,y:14,dir:-1,lbl:'B'},{id:'B2',x:80,y:14,dir:-1,lbl:'B'}],
  loads:el=>{const t=S(el.id).temp??25;return [['A','B1',100*(1+0.00385*t),'w'],['B1','B2',0.5,'w']];},
  draw(el,s){const t=s.temp==null?25:s.temp;return R(14,40,82,20,4,'bl')+L('M51 60V92M59 60V92M51 92A4 4 0 0 0 59 92')+TX(108,80,Math.round(t)+'°C',t>60?'tg redt':'tg',' font-size="11"')+TX(108,93,esc(el.props.tag),'nt')+tlabels(el);}},
psw:cSw('壓力開關','PRS',0,(el,a)=>`<circle class="bl" cx="40" cy="30" r="17"/>`+L(`M40 30L${40+12*Math.cos(a?-0.5:-2.4)} ${30+12*Math.sin(a?-0.5:-2.4)}`,a?'onl':'bl')+L('M40 47V56'),a=>'壓力'+(a?'高':'低')),
tsw:cSw('溫度開關','TS',0,(el,a)=>L('M40 6V34M46 6V34M40 6A3 3 0 0 1 46 6')+`<circle class="${a?'onf':'bl'}" cx="43" cy="42" r="8"/>`,a=>'溫度'+(a?'高':'低')),
mcs:cSw('微動開關','MCS',1,(el,a)=>R(24,28,52,20,2,'bl')+`<circle class="inkf" cx="58" cy="26" r="3"/>`+L(a?'M28 26L72 22':'M28 26L72 12',a?'onl':'bl'),a=>a?'按下':'放開'),
fts:cSw('腳踏開關','FTS',1,(el,a)=>R(14,40,72,10,2,'bl')+`<path class="${a?'onf':'bl'}" d="${a?'M18 40L82 34L82 28L18 34Z':'M18 40L82 18L82 12L18 34Z'}"/>`,a=>a?'踩下':'放開'),
mtr1:{name:'單相電動機（可逆）',tag:'M',size:()=>({w:150,h:164}),
  terms:()=>[{id:'C',x:39,y:16,dir:-1,lbl:'COM'},{id:'F',x:75,y:16,dir:-1,lbl:'CW'},{id:'R',x:111,y:16,dir:-1,lbl:'CCW'}],
  loads:()=>[['C','F',30,'w'],['C','R',30,'w']],
  draw(el,s){const st=s.run===1?(s.dir>0?'正轉':'反轉'):s.run===2?'接線異常':'停止';const a=s.ang*Math.PI/180;
   return R(20,1,110,44,4)+L('M60 45V52M90 45V52')+`<circle class="${s.run===1?'onf':'bx'}" cx="75" cy="100" r="46"/>`+L(`M${75+26*Math.cos(a)} ${100+26*Math.sin(a)}L${75+40*Math.cos(a)} ${100+40*Math.sin(a)}`,s.run===1?'onl':'bm')
   +TX(75,82,esc(el.props.tag),'tg',' font-size="11"')+TX(75,108,'M','tg',' font-size="20"')+TX(75,124,'1~','nt')+TX(75,160,st,s.run===1?'tg ont':s.run===2?'tg redt':'nt',' font-size="12"')+tlabels(el);}},
sv:{name:'電磁閥 SV',tag:'SV',size:()=>({w:100,h:124}),terms:()=>[{id:'1',x:35,y:110,dir:1,lx:-1},{id:'2',x:65,y:110,dir:1,lx:1}],
  loads:()=>[['1','2',1500,'coil']],
  draw(el,s){return R(28,6,44,30,3,s.on?'onf':'bl')+TX(50,25,esc(el.props.tag),'tg',' font-size="10"')+L('M50 36V56')+L('M4 76H14M86 76H96')+`<path class="bl" d="M14 58L50 76L14 94ZM86 58L50 76L86 94Z"/>`
   +(s.on?L('M20 76H80M72 70L80 76L72 82','onl'):'')+TX(50,52,s.on?'開':'關',s.on?'nt ont':'nt',' text-anchor="start" dx="6"')+tlabels(el);}},
heater:{name:'電熱器',tag:'H',size:()=>({w:120,h:96}),terms:()=>[{id:'1',x:40,y:82,dir:1,lx:-1},{id:'2',x:80,y:82,dir:1,lx:1}],
  loads:()=>[['1','2',48,'w']],
  draw(el,s){let z='M20 34l6 -10';for(let i=0;i<5;i++)z+='l7 20l7 -20';z+='l6 10';return R(1,1,118,94,6)+L(z,s.on?'onl':'bl')+(s.on?L('M34 18q4 -6 0 -12M60 18q4 -6 0 -12M86 18q4 -6 0 -12','onl'):'')
   +TX(60,64,esc(el.props.tag)+(s.on?' 加熱中':''),s.on?'tg ont':'tg',' font-size="10"')+tlabels(el);}},
tower:{name:'警示塔燈（紅黃綠）',tag:'TL',size:()=>({w:106,h:176}),
  terms:()=>[{id:'R',x:20,y:162,dir:1},{id:'Y',x:42,y:162,dir:1},{id:'G',x:64,y:162,dir:1},{id:'C',x:86,y:162,dir:1,lbl:'COM'}],
  loads:()=>[['R','C',2200,'lamp'],['Y','C',2200,'lamp'],['G','C',2200,'lamp']],
  draw(el,s){const lc={R:'#e0453a',Y:'#f0b429',G:'#2fa35a'};let t='';[['R',8],['Y',40],['G',72]].forEach(([k,y])=>{const on=s.tl&&s.tl[k];t+=`<rect x="28" y="${y}" width="50" height="30" rx="3" style="fill:${lc[k]};stroke:${lc[k]};fill-opacity:${on?1:.28}"/>`+(on?`<rect x="22" y="${y-4}" width="62" height="38" rx="6" style="fill:${lc[k]};opacity:.25"/>`:'');});
   return t+R(46,104,14,20,0,'bl')+R(4,124,98,50,4)+TX(53,140,esc(el.props.tag),'nt')+tlabels(el);}},
vfd:{name:'變頻器 VFD',tag:'INV',size:()=>({w:232,h:200}),
  terms:()=>[...colTerms(['R','S','T'],['FWD','REV','COM'],30,14,186,32),...colTerms(['U','V','W'],['FA','FB','FC'],138,14,186,32).map(t=>t.id[0]==='F'?Object.assign(t,{lbl:'30'+t.id[1]}):t)],
  sw:(el,s)=>[['FC','FB',!s.fault],['FC','FA',!!s.fault]],
  loads:()=>[['R','S',500,'w'],['S','T',500,'w']],
  draw(el,s){const hz=+el.props.hz||60,run=rt.mode==='run'&&s.run;return R(1,1,230,198,8)+L('M1 38H231M1 162H231M116 162V199','bm')+R(16,50,120,46,4,'bl')
   +TX(76,74,(run?hz.toFixed(1):'0.0')+' Hz','tg',' font-size="15"')+TX(76,89,s.fault?'FAULT':run?(s.dir>0?'FWD 正轉':'REV 反轉'):s.inok?'STOP':'—',s.fault?'nt redt':run?'nt ont':'nt')
   +TX(184,66,esc(el.props.tag),'tg',' font-size="11"')+TX(184,82,'變頻器','nt')+TX(62,150,'控制端子','nt')+TX(170,150,'異常輸出','nt')+TX(116,124,'輸入 R S T　輸出 U V W','nt')+tlabels(el);}},
kwh:{name:'瓦時計（單相）',tag:'WH',size:()=>({w:130,h:160}),
  terms:()=>[{id:'L1',x:20,y:146,dir:1,lbl:'1'},{id:'L2',x:50,y:146,dir:1,lbl:'2'},{id:'N1',x:80,y:146,dir:1,lbl:'3'},{id:'N2',x:110,y:146,dir:1,lbl:'4'}],
  sw:()=>[['L1','L2',1],['N1','N2',1]],
  /* 電壓線圈 1-3：感應式瓦時計約幾百 Ω 到 1 kΩ（推的，等型錄或實測） */
  loads:()=>[['L1','N1',1000,'coil']],
  draw(el,s){const a=s.ang*Math.PI/180;return R(1,1,128,158,8)+R(24,12,82,24,2,'bl')+TX(65,29,(s.kwh||0).toFixed(1).padStart(7,'0'),'tg',' font-size="12"')
   +`<ellipse class="bl" cx="65" cy="62" rx="38" ry="8"/>`+`<circle class="inkf" cx="${65+32*Math.cos(a)}" cy="${62+6*Math.sin(a)}" r="2.6"/>`+TX(65,86,'kWh','nt')+TX(65,102,esc(el.props.tag),'tg',' font-size="10"')
   +TX(65,118,rt.mode==='run'?(s.p||0).toFixed(2)+' kW':'','nt ont')+tlabels(el);}},
hz:{name:'頻率表',tag:'F',size:()=>({w:110,h:132}),terms:()=>[{id:'1',x:35,y:118,dir:1,lx:-1},{id:'2',x:75,y:118,dir:1,lx:1}],
  loads:()=>[['1','2',100000,'w']],draw(el,s){return meterDraw(el,s.v||0,70,'Hz',0);}},
psi:{name:'相序計',tag:'PSI',size:()=>({w:120,h:110}),terms:()=>colTerms(['R','S','T'],[],30,14,0,30),
  loads:()=>[['R','S',8000,'w'],['S','T',8000,'w']], /* 內部線圈電阻（推的） */
  draw(el,s){const q=s.ps||[];return R(1,1,118,108,6)+[30,60,90].map((x,i)=>`<circle class="${q[i]?'onf':'bl'}" cx="${x}" cy="50" r="7"/>`).join('')
   +TX(60,78,s.seq||'',s.seq==='正相序'?'tg ont':s.seq?'tg redt':'tg',' font-size="11"')+TX(60,96,esc(el.props.tag),'nt')+tlabels(el);}},
hm:{name:'計時表（運轉時數）',tag:'HM',size:()=>({w:110,h:90}),terms:()=>[{id:'1',x:35,y:76,dir:1,lx:-1},{id:'2',x:75,y:76,dir:1,lx:1}],
  loads:()=>[['1','2',20000,'w']],
  draw(el,s){return R(1,1,108,88,6)+R(14,12,82,26,3,'bl')+TX(55,30,(s.hrs||0).toFixed(1).padStart(7,'0'),'tg',' font-size="12"')+TX(55,52,esc(el.props.tag)+' 小時'+(s.on?' ▶':''),s.on?'nt ont':'nt')+tlabels(el);}},

sps:{name:'DC 24V 電源供應器',tag:'SPS',size:()=>({w:150,h:110}),
  terms:()=>[{id:'L',x:30,y:14,dir:-1},{id:'N',x:60,y:14,dir:-1},{id:'+V',x:90,y:96,dir:1},{id:'0V',x:120,y:96,dir:1}],
  loads:()=>[['L','N',200,'w']],
  draw(el,s){return R(1,1,148,108,6)+L('M1 38H149M1 72H149','bm')+TX(75,54,esc(el.props.tag)+' DC 24V','tg',' font-size="10"')+`<circle class="${s.en?'onf':'bl'}" cx="126" cy="22" r="4"/>`+TX(126,34,'DC OK','nt',' font-size="7"')
   +TX(45,66,'AC 輸入','nt')+TX(105,66,'DC 輸出','nt')+tlabels(el);}},
mpcb:{name:'馬達保護斷路器 MPCB',tag:'MPCB',prot:2,size:()=>({w:96,h:160}),
  terms:()=>colTerms(['L1','L2','L3'],['T1','T2','T3'],24,14,146,24),
  sw:(el,s,o)=>{const c=s.on&&!s.tripped&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c],['L3','T3',c]];},
  poles:()=>[['L1','T1'],['L2','T2'],['L3','T3']],closed:s=>s.on&&!s.tripped,
  draw(el,s){const a=s.tripped?-45:s.on?0:-90,on=s.on&&!s.tripped;return R(1,1,94,158,6)+`<circle class="bl" cx="48" cy="84" r="20"/>`+`<g transform="rotate(${a} 48 84)">${R(44,64,8,40,3,on?'onf':'bl')}</g>`
   +TX(48,52,esc(el.props.tag),'tg',' font-size="10"')+TX(48,120,s.tripped?'TRIP':on?'ON':'OFF',s.tripped?'nt redt':on?'nt ont':'nt')+tlabels(el);}},
pfr:{name:'相序保護電驛',tag:'PR',size:()=>({w:120,h:120}),
  terms:()=>colTerms(['R','S','T'],['C','NO','NC'],30,14,106,30),
  sw:(el,s)=>[['C','NO',!!s.act],['C','NC',!s.act]],loads:()=>[['R','S',8000,'w'],['S','T',8000,'w']],
  draw(el,s){return R(1,1,118,118,6)+L('M1 38H119M1 82H119','bm')+TX(60,54,esc(el.props.tag),'tg',' font-size="10"')+`<circle class="${s.act?'onf':'bl'}" cx="60" cy="68" r="5"/>`+TX(60,78,'','nt')+TX(88,71,s.act?'正常':s.why||'',s.act?'nt ont':'nt redt',' font-size="8"')+tlabels(el);}},
elr:{name:'漏電電驛 ELR',tag:'ELR',size:()=>({w:172,h:124}),
  terms:()=>[{id:'k',x:22,y:14,dir:-1},{id:'l',x:50,y:14,dir:-1},{id:'C',x:94,y:14,dir:-1},{id:'NO',x:122,y:14,dir:-1},{id:'NC',x:150,y:14,dir:-1},{id:'A1',x:60,y:110,dir:1},{id:'A2',x:112,y:110,dir:1}],
  sw:(el,s)=>[['C','NO',!!s.tripped],['C','NC',!s.tripped]],loads:()=>[['A1','A2',5000,'coil'],['k','l',10,'w']],
  draw(el,s){const run=rt.mode==='run';return R(1,1,170,122,6)+L('M1 38H171M1 86H171','bm')+TX(36,50,'ZCT','nt')+TX(122,50,'輸出','nt')+TX(60,68,esc(el.props.tag),'tg',' font-size="10"')
   +TX(60,80,s.tripped?'漏電跳脫':run?(!s.en?'未供電':!s.zok?'ZCT 未接':'監視中'):'',s.tripped||(run&&s.en&&!s.zok)?'nt redt':'nt')+R(116,60,40,18,9,s.tripped?'onf':'bl')+TX(136,72,'TEST','nt',' font-size="8"')+tlabels(el);}},
zct:{name:'零相比流器 ZCT',tag:'ZCT',size:()=>({w:110,h:130}),
  terms:()=>[...colTerms(['L1','L2','L3'],['T1','T2','T3'],25,14,116,24),{id:'k',x:96,y:52,vx:1,la:1},{id:'l',x:96,y:76,vx:1,lb:1}],
  sw:()=>[['L1','T1',1],['L2','T2',1],['L3','T3',1]],loads:()=>[['k','l',10,'w']],
  draw(el,s){return R(1,1,108,128,6)+`<ellipse class="bl" cx="46" cy="64" rx="30" ry="18"/>`+L('M25 38V92M49 38V92M73 38V92','bm')+TX(96,22,esc(el.props.tag),'nt')+tlabels(el);}},
kp:{name:'保持電驛（SET／RESET）',tag:'KP',size:()=>({w:196,h:124}),
  terms:()=>[...colTerms(['C1','NO1','NC1','C2','NO2','NC2'],[],22,14,0,30).map(t=>Object.assign(t,{lbl:t.id.replace(/\d/,'')})),{id:'S',x:48,y:110,dir:1,lbl:'SET'},{id:'RS',x:98,y:110,dir:1,lbl:'RST'},{id:'A2',x:148,y:110,dir:1}],
  sw:(el,s)=>{const a=!!s.act;return [['C1','NO1',a],['C1','NC1',!a],['C2','NO2',a],['C2','NC2',!a]];},
  loads:()=>[['S','A2',3000,'coil'],['RS','A2',3000,'coil']],
  draw(el,s){return R(1,1,194,122,6)+L('M1 38H195M1 86H195M97 1V38','bm')+TX(98,58,esc(el.props.tag),'tg',' font-size="10"')+TX(98,74,s.act?'SET（保持）':'RESET',s.act?'nt ont':'nt')+`<circle class="${s.act?'onf':'bl'}" cx="150" cy="62" r="5"/>`+tlabels(el);}},
ssr:{name:'固態電驛 SSR',tag:'SSR',size:()=>({w:120,h:110}),
  terms:()=>[{id:'+',x:30,y:14,dir:-1,lbl:'3+'},{id:'-',x:60,y:14,dir:-1,lbl:'4−'},{id:'1',x:40,y:96,dir:1},{id:'2',x:80,y:96,dir:1}],
  sw:(el,s)=>[['1','2',!!s.on]],loads:()=>[['+','-',1000,'w']],
  draw(el,s){return R(1,1,118,108,6)+L('M1 38H119M1 72H119','bm')+TX(60,54,esc(el.props.tag),'tg',' font-size="10"')+`<circle class="${s.on?'onf':'bl'}" cx="98" cy="22" r="4"/>`+TX(60,66,'DC 輸入・AC 輸出','nt')+tlabels(el);}},
pb2:{name:'雙層按鈕（ON／OFF 附燈）',tag:'PB',size:()=>({w:112,h:132}),
  terms:()=>[...colTerms([],['1','2','3','4'],20,0,118,24),{id:'X1',x:8,y:40,vx:-1,lb:1},{id:'X2',x:104,y:40,vx:1,lb:1}],
  sw:(el,s)=>[['1','2',!s.pOff],['3','4',!!s.pOn]],loads:()=>[['X1','X2',2200,'lamp']],
  draw(el,s){return R(26,2,60,78,8,s.lit?'onl':'bl')+`<g data-sub="on" style="cursor:pointer">${R(32,8,48,26,5,s.pOn?'onf':'bl')}${TX(56,25,'ON','tg',' font-size="9"')}</g>`+`<circle class="${s.lit?'onf':'bl'}" cx="56" cy="42" r="5"/>`
   +`<g data-sub="off" style="cursor:pointer">${R(32,50,48,26,5,s.pOff?'onf':'bl')}${TX(56,67,'OFF','tg',' font-size="9"')}</g>`+R(2,82,108,48,4)+L('M2 98H110','bm')+TX(32,93,'b OFF','nt')+TX(80,93,'a ON','nt')+TX(100,14,esc(el.props.tag),'nt')+tlabels(el);}},
key:{name:'鑰匙開關',tag:'KEY',size:()=>({w:80,h:108}),terms:SWT,
  sw:(el,s)=>[['1','2',!s.tog],['3','4',!!s.tog]],
  draw(el,s){return opBase(80)+`<circle cx="40" cy="31" r="18" fill="#c9ced2" stroke="#6b747c" stroke-width="1.4"/>`+`<g transform="rotate(${s.tog?45:-45} 40 31)">${s.tog?R(36.5,17,7,28,2,'onf'):'<rect x="36.5" y="17" width="7" height="28" rx="2" fill="#3a3f44" stroke="#15181b"/>'}<circle cx="40" cy="19" r="4.5" fill="#8a9196" stroke="#3a3f44"/></g>`+TX(12,12,'OFF',s.tog?'nt':'nt ont',' font-size="7.5"')+TX(69,12,'ON',s.tog?'nt ont':'nt',' font-size="7.5"')+TX(68,52,esc(el.props.tag),'nt',' font-size="7.5"')+abMarks(1)+tlabels(el);}},
cam:{name:'凸輪開關（正反轉）',tag:'CAM',size:()=>({w:110,h:170}),
  terms:()=>colTerms(['L1','L2','L3'],['T1','T2','T3'],31,14,156,24),
  sw:(el,s)=>{const p=s.pos||0;return [['L1','T1',p>0],['L2','T2',p===1],['L3','T3',p===1],['L2','T3',p===2],['L3','T2',p===2]];},
  draw(el,s){const p=s.pos||0,a=p===1?45:p===2?-45:0;return R(1,1,108,168,6)+`<circle class="bl" cx="55" cy="86" r="24"/>`+`<g transform="rotate(${a} 55 86)">${R(49,60,12,52,4,p?'onf':'bl')}${L('M55 64V74')}</g>`
   +TX(24,58,'反',p===2?'nt ont':'nt')+TX(55,52,'0',p===0?'nt ont':'nt')+TX(86,58,'正',p===1?'nt ont':'nt')+TX(55,128,esc(el.props.tag),'tg',' font-size="10"')+tlabels(el);}},
px3:{name:'近接開關（DC 三線式）',tag:'PX',size:()=>({w:120,h:108}),
  terms:()=>colTerms([],['BN','BU','BK'],30,0,94,30).map(t=>Object.assign(t,{lbl:{BN:'褐+',BU:'藍−',BK:'黑'}[t.id]})),
  sw:(el,s)=>[el.props.out==='npn'?['BK','BU',!!s.on]:['BK','BN',!!s.on]],loads:()=>[['BN','BU',5000,'w']],
  draw(el,s){return opBase(120)+R(16,18,60,22,4,'bl')+R(76,22,14,14,2,s.tog?'onf':'bl')+`<circle class="${s.on?'onf':'bl'}" cx="26" cy="29" r="3.5"/>`+(s.tog?R(96,18,14,22,2,'bm'):'')
   +TX(100,54,esc(el.props.tag),'nt')+TX(60,69,(el.props.out==='npn'?'NPN':'PNP')+(s.tog?' 偵測到':''),s.tog?'nt ont':'nt')+tlabels(el);}},
mtr2:{name:'雙速電動機（變極）',tag:'M',size:()=>({w:200,h:220}),
  terms:()=>[{id:'1U',x:46,y:16,dir:-1},{id:'1V',x:96,y:16,dir:-1},{id:'1W',x:146,y:16,dir:-1},{id:'2U',x:70,y:54,dir:-1},{id:'2V',x:120,y:54,dir:-1},{id:'2W',x:170,y:54,dir:-1}],
  loads:()=>[['1U','2U',3,'w'],['1V','2V',3,'w'],['1W','2W',3,'w']],
  draw(el,s){const st=s.run===1?(s.mode==='L'?'低速':'高速')+(s.dir>0?'・正':'・反'):s.run===2?'接線異常':'停止';const a=s.ang*Math.PI/180;
   return R(24,1,166,78,4)+L('M90 79V90M120 79V90')+`<circle class="${s.run===1?'onf':'bx'}" cx="105" cy="148" r="52"/>`+L(`M${105+30*Math.cos(a)} ${148+30*Math.sin(a)}L${105+44*Math.cos(a)} ${148+44*Math.sin(a)}`,s.run===1?'onl':'bm')
   +TX(105,128,esc(el.props.tag),'tg',' font-size="11"')+TX(105,156,'M','tg',' font-size="20"')+TX(105,172,'3~ 雙速','nt')+TX(105,216,st,s.run===1?'tg ont':s.run===2?'tg redt':'nt',' font-size="11"')+tlabels(el);}},
wm:{name:'瓦特表（單相）',tag:'W',size:()=>({w:130,h:150}),
  terms:()=>[{id:'L1',x:20,y:136,dir:1,lbl:'1'},{id:'L2',x:50,y:136,dir:1,lbl:'2'},{id:'N1',x:80,y:136,dir:1,lbl:'3'},{id:'N2',x:110,y:136,dir:1,lbl:'4'}],
  sw:()=>[['L1','L2',1],['N1','N2',1]],
  /* 電壓線圈 1-3（含串聯電阻）約 10 kΩ（推的） */
  loads:()=>[['L1','N1',10000,'w']],
  draw(el,s){const w=(s.p||0)*1000,fr=Math.min(1,w/3000),a=(-150+120*fr)*Math.PI/180,cx=65,cy=78;
   return R(1,1,128,148,6)+R(10,8,110,84,4,'fc')+`<g class="face"><path class="bm" d="M${cx+46*Math.cos(-150*Math.PI/180)} ${cy+46*Math.sin(-150*Math.PI/180)}A46 46 0 0 1 ${cx+46*Math.cos(-30*Math.PI/180)} ${cy+46*Math.sin(-30*Math.PI/180)}"/>`
   +L(`M${cx} ${cy}L${cx+42*Math.cos(a)} ${cy+42*Math.sin(a)}`,w>0?'onl':'bl')+TX(cx,62,'W','tg',' font-size="13"')+TX(20,22,esc(el.props.tag),'nt',' text-anchor="start"')+'</g>'+TX(cx,110,Math.round(w)+' W',w>0?'tg ont':'tg',' font-size="11"')+tlabels(el);}},

nfb1:{name:'無熔線斷路器 1P',tag:'NFB',prot:1,size:()=>({w:64,h:250}),terms:()=>colTerms(['L1'],['T1'],32,14,236,36),
  sw:(el,s,o)=>[['L1','T1',s.on&&!s.tripped&&!(o.open&&o.open.has(el.id))]],poles:()=>[['L1','T1']],closed:s=>s.on&&!s.tripped,draw(el,s){return nfbDraw(el,s,64,'1P');}},
nfb4:{name:'無熔線斷路器 4P',tag:'NFB',prot:2,size:()=>({w:172,h:250}),
  terms:()=>colTerms(['L1','L2','L3','N'],['T1','T2','T3','NT'],32,14,236,36).map(t=>t.id==='NT'?Object.assign(t,{lbl:'N'}):t),
  sw:(el,s,o)=>{const c=s.on&&!s.tripped&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c],['L3','T3',c],['N','NT',c]];},
  poles:()=>[['L1','T1'],['L2','T2'],['L3','T3'],['N','NT']],closed:s=>s.on&&!s.tripped,draw(el,s){return nfbDraw(el,s,172,'4P');}},
elb2:{name:'漏電斷路器 ELB 2P',tag:'ELB',prot:1,size:()=>({w:100,h:250}),terms:()=>colTerms(['L1','L2'],['T1','T2'],32,14,236,36),
  sw:(el,s,o)=>{const c=s.on&&!s.tripped&&!(o.open&&o.open.has(el.id));return [['L1','T1',c],['L2','T2',c]];},
  poles:()=>[['L1','T1'],['L2','T2']],closed:s=>s.on&&!s.tripped,draw(el,s){return nfbDraw(el,s,100,'2P','ELB')+R(70,84,24,14,3,'bl')+TX(82,94,'T','nt',' font-size="7"');}},
iso:{name:'隔離開關（旋轉式 3P）',tag:'DS',size:()=>({w:110,h:170}),terms:()=>colTerms(['L1','L2','L3'],['T1','T2','T3'],31,14,156,24),
  sw:(el,s)=>[['L1','T1',!!s.on],['L2','T2',!!s.on],['L3','T3',!!s.on]],
  draw(el,s){return R(1,1,108,168,6)+`<circle class="bl" cx="55" cy="84" r="26"/>`+`<g transform="rotate(${s.on?90:0} 55 84)">${R(28,78,54,12,5,s.on?'onf':'bl')}</g>`+TX(22,52,'OFF',s.on?'nt':'nt ont')+TX(90,52,'ON',s.on?'nt ont':'nt')+TX(55,130,esc(el.props.tag),'tg',' font-size="10"')+tlabels(el);}},
dt:{name:'雙投切換開關 3P（電源切換）',tag:'COS',size:()=>({w:166,h:170}),
  terms:()=>[...colTerms(['1L1','1L2','1L3','2L1','2L2','2L3'],[],22,14,0,24).map(t=>Object.assign(t,{lbl:t.id.slice(1)})),...colTerms([],['T1','T2','T3'],59,0,156,24)],
  sw:(el,s)=>{const p=s.pos||0,r=[];['1','2','3'].forEach(i=>{r.push(['1L'+i,'T'+i,p===1],['2L'+i,'T'+i,p===2]);});return r;},
  draw(el,s){const p=s.pos||0,a=p===1?-45:p===2?45:0;return R(1,1,164,168,6)+L('M83 1V38','bm')+TX(46,46,'電源 1',p===1?'nt ont':'nt')+TX(120,46,'電源 2',p===2?'nt ont':'nt')+`<circle class="bl" cx="83" cy="88" r="24"/>`
   +`<g transform="rotate(${a} 83 88)">${R(77,62,12,52,4,p?'onf':'bl')}${L('M83 66V76')}</g>`+TX(83,58,'OFF',p?'nt':'nt ont')+TX(83,130,esc(el.props.tag),'tg',' font-size="10"')+tlabels(el);}},
spd:{name:'突波吸收器 SPD',tag:'SPD',size:()=>({w:120,h:120}),terms:()=>[...colTerms(['L1','L2','L3','N'],[],24,14,0,24),{id:'E',x:60,y:106,dir:1}],
  draw(el,s){return R(1,1,118,118,6)+L('M1 38H119M1 82H119','bm')+R(40,48,40,16,3,s.pw?'onf':'bl')+TX(60,60,s.pw?'正常':'','nt ont',' font-size="8"')+TX(60,76,esc(el.props.tag),'nt')+tlabels(el);}},
uvr:{name:'電壓保護電驛（欠／過電壓）',tag:'UVR',size:()=>({w:120,h:120}),terms:()=>colTerms(['R','S','T'],['C','NO','NC'],30,14,106,30),
  sw:(el,s)=>[['C','NO',!!s.act],['C','NC',!s.act]],loads:()=>[['R','S',8000,'w'],['S','T',8000,'w']],
  draw(el,s){return R(1,1,118,118,6)+L('M1 38H119M1 82H119','bm')+TX(60,54,esc(el.props.tag),'tg',' font-size="10"')+`<circle class="${s.act?'onf':'bl'}" cx="44" cy="68" r="5"/>`+TX(72,71,s.act?'電壓正常':rt.mode==='run'?'欠電壓':'',s.act?'nt ont':'nt redt',' font-size="8"')+tlabels(el);}},
cap:{name:'進相電容器（3φ）',tag:'SC',size:()=>({w:120,h:110}),terms:()=>colTerms(['U','V','W'],[],30,14,0,30),
  loads:()=>[['U','V',500000,'w'],['V','W',500000,'w'],['W','U',500000,'w']], /* 內部放電電阻，三角形接，每邊 500 kΩ（推的） */
  draw(el,s){return R(1,1,118,108,6)+L('M30 38V50M60 38V50M90 38V50')+L('M20 50H100M20 58H100',s.on?'onl':'bl')+TX(60,80,esc(el.props.tag),'tg',' font-size="10"')+TX(60,96,s.on?'投入中':'','nt ont')+tlabels(el);}},
pt:{name:'比壓器 PT',tag:'PT',size:()=>({w:120,h:150}),
  terms:()=>[{id:'P1',x:30,y:14,dir:-1,lx:-1},{id:'P2',x:90,y:14,dir:-1,lx:1},{id:'S1',x:30,y:136,dir:1,lx:-1},{id:'S2',x:90,y:136,dir:1,lx:1}],
  loads:()=>[['P1','P2',600,'w'],['S1','S2',8,'w']],draw(el,s){return DEF.xf.draw(el,s);}},
tmr11:{name:'限時電驛 11P',tag:'T',coil:['2','10'],size:()=>({w:136,h:180}),terms:()=>DEF.ry11.terms(),
  sw:(el,s)=>{const c1=el.props.inst?!!s.inst:!!s.out,c=!!s.out;return [['1','4',c1],['1','5',!c1],['3','6',c],['3','7',!c],['11','8',c],['11','9',!c]];},
  loads:()=>[['2','10',8000,'coil']],
  draw(el,s){const p=el.props,sec=+p.sec||0;const counting=(p.mode==='on'&&s.en&&!s.out)||(p.mode==='off'&&!s.en&&s.out);const md={on:'ON',off:'OFF',flk:'閃爍'}[p.mode];
   return sockBody(el,s.out,counting&&sec>0?Math.min(1,s.el/sec):0)+sockText(el,'線圈 2-10',s.forced?'時間到':md+' '+sec+'s'+(s.out?' UP':''),s.out||s.forced?'nt ont':'nt')+tlabels(el,'clt');}},
ratchet:{name:'棘輪電驛',tag:'RR',size:()=>({w:136,h:124}),
  terms:()=>[{id:'C',x:28,y:14,dir:-1,lbl:'COM'},{id:'NO',x:68,y:14,dir:-1},{id:'NC',x:108,y:14,dir:-1},{id:'A1',x:48,y:110,dir:1},{id:'A2',x:88,y:110,dir:1}],
  sw:(el,s)=>[['C','NO',!!s.act],['C','NC',!s.act]],loads:()=>[['A1','A2',3400,'coil']],
  draw(el,s){return R(1,1,134,122,6)+L('M1 38H135M1 86H135','bm')+TX(46,58,esc(el.props.tag),'tg',' font-size="10"')+TX(46,72,'每通電一次切換','nt',' font-size="8"')+`<circle class="${s.act?'onf':'bl'}" cx="104" cy="62" r="6"/>`+TX(104,80,s.act?'ON':'OFF',s.act?'nt ont':'nt')+tlabels(el);}},
pbs:{name:'三連按鈕（正轉・停止・反轉）',tag:'PBS',size:()=>({w:160,h:120}),terms:()=>colTerms([],['1','2','3','4','5','6'],20,0,106,24),
  sw:(el,s)=>[['1','2',s.pk==='f'],['3','4',s.pk!=='s'],['5','6',s.pk==='r']],
  draw(el,s){const b=(k,x,t,c)=>`<g data-sub="${k}" style="cursor:pointer"><circle class="${s.pk===k?'onf':'bl'}" cx="${x}" cy="32" r="${s.pk===k?15:18}"/>${TX(x,36,t,'tg',' font-size="9"')}</g>`;
   return R(4,6,152,54,6,'bl')+b('f',32,'正')+b('s',80,'停')+b('r',128,'反')+R(2,70,156,48,4)+L('M2 86H158','bm')+TX(32,81,'a 1-2','nt')+TX(80,81,'b 3-4','nt')+TX(128,81,'a 5-6','nt')+tlabels(el);}},
pend:{name:'吊式按鈕（上下左右）',tag:'PDB',size:()=>({w:200,h:160}),terms:()=>colTerms([],['1','2','3','4','5','6','7','8'],19,0,146,23),
  sw:(el,s)=>[['1','2',s.pk==='u'],['3','4',s.pk==='d'],['5','6',s.pk==='l'],['7','8',s.pk==='r']],
  draw(el,s){const b=(k,x,y,t)=>`<g data-sub="${k}" style="cursor:pointer">${R(x-20,y-12,40,24,5,s.pk===k?'onf':'bl')}${TX(x,y+4,t,'tg',' font-size="10"')}</g>`;
   return R(54,4,92,100,10,'bl')+b('u',100,24,'上')+b('d',100,84,'下')+b('l',76,54,'左')+b('r',124,54,'右')+TX(30,30,esc(el.props.tag),'nt')+R(2,110,196,48,4)+L('M2 126H198','bm')+TX(30,121,'上','nt')+TX(76,121,'下','nt')+TX(122,121,'左','nt')+TX(168,121,'右','nt')+tlabels(el);}},
pull:{name:'拉繩開關',tag:'PCS',size:()=>({w:112,h:108}),terms:()=>colTerms([],['1','2','3','4'],20,0,94,24),
  sw:(el,s)=>[['1','2',!s.pressed],['3','4',!!s.pressed]],
  draw(el,s){return opBase(112)+R(30,18,52,26,3,s.pressed?'onf':'bl')+L(s.pressed?'M4 30Q16 40 30 31':'M4 22Q16 26 30 31','bl')+L('M82 31H108','bl')+TX(56,35,s.pressed?'拉下':'','nt ont')+TX(96,14,esc(el.props.tag),'nt')+abMarks()+tlabels(el);}},
door:{name:'安全門開關',tag:'DR',size:()=>({w:112,h:108}),terms:()=>colTerms([],['1','2','3','4'],20,0,94,24),
  sw:(el,s)=>[['1','2',!s.tog],['3','4',!!s.tog]],
  draw(el,s){return opBase(112)+R(20,12,40,28,3,'bl')+R(s.tog?72:62,17,22,18,2,s.tog?'bm':'onf')+TX(56,54,s.tog?'門打開':'門關閉',s.tog?'nt redt':'nt ont')+TX(96,12,esc(el.props.tag),'nt')+TX(32,69,'b 關門通','nt')+TX(80,69,'a 開門通','nt')+tlabels(el);}},
pot:{name:'可變電阻（旋鈕）',tag:'VR',size:()=>({w:110,h:108}),terms:()=>colTerms([],['1','2','3'],27,0,94,28),
  loads:()=>[['1','3',10000,'w'],['1','2',5000,'w'],['2','3',5000,'w']],
  draw(el,s){return opBase(110)+`<circle class="bl" cx="55" cy="30" r="20"/>`+L('M55 30L66 16','bl')+TX(96,14,esc(el.props.tag),'nt')+TX(55,69,'10kΩ','nt')+tlabels(el);}},
px2:{name:'近接開關（AC 二線式）',tag:'PX',size:()=>({w:112,h:108}),terms:()=>colTerms([],['1','2'],40,0,94,32),
  sw:(el,s)=>[['1','2',!!s.tog]],
  draw(el,s){return opBase(112)+R(20,18,60,22,4,'bl')+R(80,22,14,14,2,s.tog?'onf':'bl')+TX(96,52,esc(el.props.tag),'nt')+TX(56,69,s.tog?'偵測到':'串接負載',s.tog?'nt ont':'nt')+tlabels(el);}},
reed:{name:'磁簧開關',tag:'RS',size:()=>({w:112,h:108}),terms:()=>colTerms([],['1','2'],40,0,94,32),
  sw:(el,s)=>[['1','2',!!s.tog]],
  draw(el,s){return opBase(112)+R(18,22,56,16,8,'bl')+L(s.tog?'M30 30H62':'M30 30L58 24','bl')+R(80,20,18,20,2,s.tog?'onf':'bm')+TX(89,34,'N','nt')+TX(56,69,s.tog?'磁鐵靠近':'a 接點',s.tog?'nt ont':'nt')+TX(30,52,esc(el.props.tag),'nt')+tlabels(el);}},
flow:cSw('流量開關','FW',0,(el,a)=>L('M8 30H70')+L(a?'M40 30L56 40':'M40 30L40 46',a?'onl':'bl')+`<circle class="bl" cx="40" cy="30" r="3"/>`,a=>a?'有流量':'無流量'),
pir:{name:'人體感應開關',tag:'PIR',size:()=>({w:120,h:108}),terms:()=>colTerms([],['L','N','LO'],30,0,94,30).map(t=>t.id==='LO'?Object.assign(t,{lbl:"L'"}):t),
  sw:(el,s)=>[['L','LO',!!s.on]],loads:()=>[['L','N',20000,'w']],
  draw(el,s){return opBase(120)+`<path class="${s.on?'onf':'bl'}" d="M36 46A24 24 0 0 1 84 46Z"/>`+(s.tog?L('M30 14L40 22M60 6V16M90 14L80 22','onl'):'')+TX(104,20,esc(el.props.tag),'nt')+TX(60,69,s.tog?'有人':'沒人',s.tog?'nt ont':'nt')+tlabels(el);}},
cds:{name:'自動點滅器（光控開關）',tag:'CDS',size:()=>({w:120,h:108}),terms:()=>colTerms([],['L','N','LO'],30,0,94,30).map(t=>t.id==='LO'?Object.assign(t,{lbl:"L'"}):t),
  sw:(el,s)=>[['L','LO',!!s.on]],loads:()=>[['L','N',20000,'w']],
  draw(el,s){return opBase(120)+`<circle class="${s.on?'onf':'bl'}" cx="60" cy="28" r="18"/>`+L('M50 24H70M50 32H70','bm')+TX(104,20,esc(el.props.tag),'nt')+TX(60,69,s.tog?'天黑（點燈）':'天亮',s.tog?'nt ont':'nt')+tlabels(el);}},
tsw24:{name:'定時開關（24 小時）',tag:'TS',size:()=>({w:136,h:110}),terms:()=>colTerms([],['1','2','3','4'],26,0,96,28),
  sw:(el,s)=>[['3','4',!!s.on]],loads:()=>[['1','2',20000,'w']],
  draw(el,s){let t='';for(let i=0;i<24;i++){const a=i/24*2*Math.PI-Math.PI/2;t+=`M${68+19*Math.cos(a)} ${31+19*Math.sin(a)}L${68+22*Math.cos(a)} ${31+22*Math.sin(a)}`;}
   return R(1,1,134,108,6)+`<circle class="bl" cx="68" cy="31" r="22"/>`+L(t,'bm')+L('M68 31L68 14',s.tog?'onl':'bl')+TX(118,20,esc(el.props.tag),'nt')+L('M1 70H135','bm')+TX(36,65,'電源 1-2','nt')+TX(100,65,s.on?'接點 ON':'接點 3-4',s.on?'nt ont':'nt')+tlabels(el);}},
lamp:{name:'燈泡（照明）',tag:'L',size:()=>({w:80,h:108}),terms:()=>[{id:'1',x:26,y:94,dir:1},{id:'2',x:54,y:94,dir:1}],
  loads:()=>[['1','2',800,'lamp']],
  draw(el,s){return opBase(80)+`<circle class="${s.on?'onf':'bl'}" cx="40" cy="26" r="17"/>`+R(32,42,16,10,1,'bl')+(s.on?L('M40 2V-2M18 12L14 8M62 12L66 8','onl'):'')+L('M34 32L40 22L46 32','bm')+TX(40,69,esc(el.props.tag),'nt')+tlabels(el);}},
fan:{name:'排風扇',tag:'FAN',size:()=>({w:100,h:120}),terms:()=>[{id:'1',x:36,y:106,dir:1,lx:-1},{id:'2',x:64,y:106,dir:1,lx:1}],
  loads:()=>[['1','2',150,'w']],
  draw(el,s){const a=s.ang||0;let b='';for(let i=0;i<3;i++)b+=`<ellipse class="${s.on?'onf':'bl'}" cx="50" cy="26" rx="6" ry="17" transform="rotate(${a+i*120} 50 44)"/>`;
   return R(4,2,92,84,8,'bl')+b+`<circle class="inkf" cx="50" cy="44" r="4"/>`+TX(11,16,esc(el.props.tag),'nt',' text-anchor="start"')+tlabels(el);}},
rot:{name:'旋轉警示燈',tag:'RL',size:()=>({w:80,h:108}),terms:()=>[{id:'1',x:26,y:94,dir:1},{id:'2',x:54,y:94,dir:1}],
  loads:()=>[['1','2',2000,'lamp']],
  draw(el,s){const a=(s.ang||0)*Math.PI/180;return opBase(80)+`<path class="${s.on?'onf':'bl'}" d="M24 48V28A16 16 0 0 1 56 28V48Z"/>`+(s.on?L(`M40 30L${40+30*Math.cos(a)} ${30+12*Math.sin(a)}`,'onl'):'')+R(18,48,44,8,2,'bl')+TX(40,69,esc(el.props.tag),'nt')+tlabels(el);}},
brake:{name:'電磁煞車',tag:'MB',size:()=>({w:110,h:110}),terms:()=>[{id:'1',x:40,y:96,dir:1,lx:-1},{id:'2',x:70,y:96,dir:1,lx:1}],
  loads:()=>[['1','2',600,'coil']],
  draw(el,s){return R(1,1,108,108,6)+`<circle class="bl" cx="55" cy="40" r="26"/>`+R(s.on?20:26,30,8,20,2,s.on?'bm':'onf')+R(s.on?82:76,30,8,20,2,s.on?'bm':'onf')+TX(55,44,s.on?'釋放':'煞車',s.on?'nt ont':'nt redt')+TX(55,80,esc(el.props.tag),'nt')+tlabels(el);}},
sol:{name:'電磁鐵',tag:'SOL',size:()=>({w:100,h:110}),terms:()=>[{id:'1',x:35,y:96,dir:1},{id:'2',x:65,y:96,dir:1}],
  loads:()=>[['1','2',400,'coil']],
  draw(el,s){return R(20,10,40,50,3,s.on?'onf':'bl')+L('M24 20H56M24 30H56M24 40H56M24 50H56','bm')+R(s.on?60:70,26,26,18,2,'bl')+TX(50,76,esc(el.props.tag)+(s.on?' 吸合':''),s.on?'nt ont':'nt')+tlabels(el);}},
outlet:{name:'插座（單相附接地）',tag:'CO',size:()=>({w:110,h:110}),terms:()=>colTerms([],['L','N','E'],25,0,96,30),
  draw(el,s){return R(1,1,108,108,8)+R(30,6,50,50,6,'bl')+R(41,17,5,15,1,'bl')+R(64,17,5,15,1,'bl')+`<path class="bl" d="M51 40h8v8h-8z"/>`+TX(55,69,esc(el.props.tag)+(s.on?' 有電':''),s.on?'nt ont':'nt')+tlabels(el);}},
dcm:{name:'直流電動機（DC 24V）',tag:'DM',size:()=>({w:120,h:140}),terms:()=>[{id:'+',x:40,y:14,dir:-1},{id:'-',x:80,y:14,dir:-1}],
  loads:()=>[['+','-',5,'w']], /* 電樞繞組約 5 Ω（推的，小型 DC 24V 馬達） */
  draw(el,s){const a=(s.ang||0)*Math.PI/180;return `<circle class="${s.run===1?'onf':'bx'}" cx="60" cy="76" r="40"/>`+L(`M${60+22*Math.cos(a)} ${76+22*Math.sin(a)}L${60+34*Math.cos(a)} ${76+34*Math.sin(a)}`,s.run===1?'onl':'bm')+TX(60,80,'M','tg',' font-size="18"')+TX(60,96,'DC','nt')
   +TX(60,134,s.run===1?(s.dir>0?'正轉':'反轉'):esc(el.props.tag),s.run===1?'tg ont':'nt')+tlabels(el);}},
/* 功率因數表（三相三線、R 相一個 CT）：R S T 接電壓，k ℓ 接 R 相 CT 二次側。刻度中間 1，左 LAG（落後）、右 LEAD（超前）
   電壓線圈電阻、馬達 0.85、電容投入 0.97 都是推的 */
pfm:{name:'功率因數表（三相三線）',tag:'PF',size:()=>({w:150,h:146}),
  terms:()=>[{id:'R',x:22,y:132,dir:1},{id:'S',x:48,y:132,dir:1},{id:'T',x:74,y:132,dir:1},{id:'k',x:104,y:132,dir:1},{id:'l',x:130,y:132,dir:1}],
  loads:()=>[['R','S',8000,'w'],['S','T',8000,'w'],['k','l',0.05,'w']],
  draw(el,s){return pfDraw(el,s);}},
dmm:{name:'數位多功能電表',tag:'MFM',size:()=>({w:150,h:132}),
  terms:()=>[{id:'1',x:25,y:118,dir:1,lbl:'V1'},{id:'2',x:55,y:118,dir:1,lbl:'V2'},{id:'k',x:95,y:118,dir:1},{id:'l',x:125,y:118,dir:1}],
  loads:()=>[['1','2',100000,'w'],['k','l',0.05,'w']],
  draw(el,s){const r=rt.mode==='run';return R(1,1,148,130,6)+R(12,10,126,78,4,'bl')+TX(75,32,(r?(s.v||0):0).toFixed(0)+' V','tg',' font-size="13"')+TX(75,54,(r?(s.i||0):0).toFixed(1)+' A','tg',' font-size="13"')+TX(75,76,(r&&s.v?s.hz:0)+' Hz','tg',' font-size="13"')+TX(18,22,esc(el.props.tag),'nt',' text-anchor="start" font-size="8"')+tlabels(el);}},
pe:{name:'接地排／中性線排',tag:'E',size:el=>({w:64+(+el.props.n||6)*26,h:62}),
  terms:el=>{const n=+el.props.n||6,r=[];for(let i=1;i<=n;i++)r.push({id:String(i),x:45+(i-1)*26,y:22,dir:-1,lbl:''});return r;},
  sw:el=>{const n=+el.props.n||6,r=[];for(let i=2;i<=n;i++)r.push(['1',String(i),1]);return r;},
  draw(el,s){const n=+el.props.n||6,w=64+n*26;return `<rect x="2" y="4" width="28" height="56" rx="3" class="cs"/><rect x="${w-30}" y="4" width="28" height="56" rx="3" class="cs"/>`
   +`<rect x="6" y="10" width="${w-12}" height="24" rx="3" fill="var(--brass)" stroke="var(--brassd)"/><circle cx="16" cy="22" r="3.5" fill="var(--brassd)"/><circle cx="${w-16}" cy="22" r="3.5" fill="var(--brassd)"/>`
   +screw({x:16,y:48})+screw({x:w-16,y:48})+TX(w/2,52,esc(el.props.tag)+'（整排相通）','nt');}},
};
