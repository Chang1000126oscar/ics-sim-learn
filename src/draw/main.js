/* ================= definitions ================= */
const GRID=10;
const IDX={R:0,S:1,T:2};
const PHC={R:'var(--phR)',S:'var(--phS)',T:'var(--phT)',L:'var(--phR)',N:'var(--phN)'};
const LAMPC={red:'var(--red)',green:'var(--green)',yellow:'var(--yellow)',orange:'#f07a1e',white:'var(--white)'};
const LAMPN={red:'紅',green:'綠',yellow:'黃',orange:'橘',white:'白'};
const MODEN={on:'通電延時',off:'斷電延時',flk:'閃爍'};
const MODES={on:'ON',off:'OFF',flk:'FR'};
const M_='var(--muted)';
const L=(x1,y1,x2,y2,c,w=2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${c};stroke-width:${w}" stroke-linecap="round"/>`;
const D=(x,y,c,r=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${c}"/>`;
const P=(d,c,w=1.5,fill='none',dash)=>`<path d="${d}" style="stroke:${c};stroke-width:${w};fill:${fill}${dash?';stroke-dasharray:'+dash:''}" stroke-linejoin="round" stroke-linecap="round"/>`;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const DEF={};
const CTD=[
 ['ca','輔助接點 a','a','dev','inst',null,'cb','ta','跟著同標籤的線圈動作（電磁接觸器、電驛、計時器的瞬時接點、計數器、交替電驛）。線圈通電時閉合。'],
 ['cb','輔助接點 b','b','dev','inst',null,'ca','tb','跟著同標籤的線圈動作。線圈通電時打開。'],
 ['ta','限時接點 a','a','dev','delay','tm','tb','ca','計時器的限時接點。依計時器模式動作：通電延時＝計時到才閉合；斷電延時＝通電立刻閉合、斷電後計時到才打開；閃爍＝通電期間一開一關。'],
 ['tb','限時接點 b','b','dev','delay','tm','ta','cb','計時器的限時接點（b）。動作和限時 a 相反。'],
 ['tha','積熱電驛 a','a','th',null,'th','thb',null,'積熱電驛（TH-RY／OL）的 a 接點，過載跳脫時閉合，常接過載燈或蜂鳴器。'],
 ['thb','積熱電驛 b','b','th',null,'th','tha',null,'積熱電驛的 b 接點，過載跳脫時打開，串在控制電路切斷所有線圈。'],
 ['pba','按鈕 a','a','pb',null,'pb','pbb',null,'按住才接通，放開彈回。同標籤的按鈕 a、b 會一起動作（1a1b）。'],
 ['pbb','按鈕 b','b','pb',null,'pb','pba',null,'平常接通，按住才打開。常用作停止按鈕。'],
 ['ems','緊急停止','b','tog',null,'em',null,null,'b 接點，按下後卡住保持打開，再按一次才解除。'],
 ['lsa','限制開關 a','a','tog',null,'ls','lsb',null,'被機構碰到時閉合。送電模式下點一下切換「被碰到／放開」。'],
 ['lsb','限制開關 b','b','tog',null,'ls','lsa',null,'被機構碰到時打開。'],
 ['sna','感測器 a','a','tog',null,'sn','snb',null,'近接開關、光電開關、浮球開關、壓力開關等。偵測到時閉合，點一下切換。'],
 ['snb','感測器 b','b','tog',null,'sn','sna',null,'偵測到時打開。'],
 ['fta','腳踏開關 a','a','pb',null,'ft','ftb',null,'踩住才接通，放開彈回。'],
 ['ftb','腳踏開關 b','b','pb',null,'ft','fta',null,'平常接通，踩住才打開。'],
 ['mca','微動開關 a','a','pb',null,'mcs','mcb',null,'按住才接通，放開彈回。'],
 ['mcb','微動開關 b','b','pb',null,'mcs','mca',null,'平常接通，按住才打開。'],
 ['pra','壓力開關 a','a','tog',null,'pr','prb',null,'壓力到達設定值時閉合。送電模式下點一下切換。'],
 ['prb','壓力開關 b','b','tog',null,'pr','pra',null,'壓力到達設定值時打開。'],
 ['tsa','溫度開關 a','a','tog',null,'ts','tsb',null,'溫度到達設定值時閉合（溫控器輸出、溫度開關）。送電模式下點一下切換。'],
 ['tsb','溫度開關 b','b','tog',null,'ts','tsa',null,'溫度到達設定值時打開。']
];
CTD.forEach(([k,n,c,src,sub,deco,pair,subPair,desc])=>{
  DEF[k]={name:n,kind:'contact',c,src,sub,deco,pair,subPair,desc,tag:true,terms:[['a',-30,0],['b',30,0]],box:[-32,-28,64,50],draw:drawContact};
});
DEF.cos={name:'切換開關 COS',kind:'cos',tag:true,desc:'共同端 COM 切換到第 1 段或第 2 段。可設成三段式（中間為 0 段，兩邊都不通）。送電模式下點一下換段。',terms:[['com',-30,0],['p1',30,-20],['p2',30,20]],box:[-32,-30,64,64],draw:drawCos};
const COILS={mc:['電磁接觸器線圈','MC','線圈通電後吸合，帶動同標籤的主接點與輔助接點。'],xr:['電力電驛線圈','X','一般電驛（輔助電驛），用來增加接點或隔離訊號。'],tr:['限時電驛線圈','TR','計時器。可選通電延時、斷電延時、閃爍三種模式，並設定時間。瞬時接點跟著線圈動作，限時接點依模式動作。'],cn:['計數器線圈','C','每次通電（上升緣）計數加 1，達到設定值時同標籤接點動作。'],cnr:['計數器復歸線圈','C','通電時把同標籤計數器歸零。'],mr:['交替電驛線圈','MR','每次線圈斷電時，接點切換一次狀態，用於兩台交替運轉。']};
Object.entries(COILS).forEach(([k,[n,pre,desc]])=>{DEF[k]={name:n,kind:'coil',tag:true,desc,terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawCoil};});
DEF.lamp={name:'指示燈',kind:'load',tag:true,desc:'兩端有電壓時亮。顏色可改：常見紅燈運轉、綠燈停止、黃燈故障，以題目為準。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawLamp};
DEF.bz={name:'蜂鳴器',kind:'load',tag:true,desc:'兩端有電壓時響。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawBz};
const P3=[['i1',-20,-30],['i2',0,-30],['i3',20,-30],['o1',-20,30],['o2',0,30],['o3',20,30]];
DEF.nfb3={name:'無熔絲開關 3P',kind:'pole',tag:true,desc:'總開關。送電模式下點一下切 ON／OFF。發生短路時會自動跳脫。',terms:P3,box:[-30,-34,100,68],draw:draw3};
DEF.nfb2={name:'無熔絲開關 2P',kind:'pole',tag:true,desc:'兩極開關，常用作控制電路電源。短路時自動跳脫。',terms:[['i1',-10,-30],['i2',10,-30],['o1',-10,30],['o2',10,30]],box:[-24,-34,90,68],draw:draw3};
DEF.mc3={name:'電磁接觸器主接點',kind:'pole',tag:true,desc:'三極主接點，跟著同標籤的電磁接觸器線圈吸合，負責送電給馬達。',terms:P3,box:[-30,-34,100,68],draw:draw3};
DEF.thr={name:'積熱電驛（熱元件）',kind:'pole',tag:true,desc:'串在主電路。送電模式下點一下模擬過載跳脫，再點一下復歸。跳脫時同標籤的積熱電驛接點動作。',terms:P3,box:[-30,-34,100,68],draw:draw3};
DEF.fuse={name:'保險絲',kind:'fuse',tag:true,desc:'保護控制電路。短路時會燒斷，送電模式下點一下更換。',terms:[['a',-30,0],['b',30,0]],box:[-32,-12,64,36],draw:drawFuse};
DEF.src3={name:'三相電源',kind:'src',tag:false,desc:'提供 R、S、T 三相電源（3φ 220V）。',terms:[['R',-20,20],['S',0,20],['T',20,20]],box:[-36,-24,72,48],draw:drawSrc};
DEF.src4={name:'三相四線電源',kind:'src',tag:false,desc:'提供 R、S、T、N（3φ4W 380/220V）。線間 380V，各相對 N 220V。',terms:[['R',-30,20],['S',-10,20],['T',10,20],['N',30,20]],box:[-46,-24,92,48],draw:drawSrc};
DEF.src1={name:'單相電源',kind:'src',tag:false,desc:'提供單相電源（L、N）。',terms:[['L',-10,20],['N',10,20]],box:[-30,-24,60,48],draw:drawSrc};
DEF.m3={name:'三相馬達',kind:'motor',tag:true,desc:'U、V、W 接三相電源就會轉。任意對調兩相會反轉；少一相會欠相。',terms:[['U',-20,-30],['V',0,-30],['W',20,-30]],box:[-32,-34,96,92],draw:drawM3};
DEF.m6={name:'三相馬達（六線）',kind:'motor',tag:true,desc:'六個線頭 U1、V1、W1（頭）與 U2、V2、W2（尾），可接成 Y 接或 Δ 接，用於 Y-Δ 降壓啟動。',terms:[['U1',-20,-40],['V1',0,-40],['W1',20,-40],['U2',-20,40],['V2',0,40],['W2',20,40]],box:[-34,-44,104,88],draw:drawM6};
DEF.node={name:'接線點',kind:'node',tag:false,desc:'用來分岔或轉彎。多條線接在同一個接線點上就是相連。',terms:[['n',0,0]],box:[-11,-11,22,22],draw:drawNode,thit:4};
const TH=new Set(['thr','eocr','e3']);
DEF.elb={name:'漏電斷路器 ELB',kind:'pole',tag:true,desc:'三極漏電斷路器，用法和無熔絲開關一樣，多一個 TEST 鈕。送電模式下點一下切 ON／OFF，短路時跳脫。',terms:P3,box:[-30,-34,100,68],draw:draw3};
DEF.eocr={name:'EOCR（電子式過電流電驛）',kind:'pole',tag:true,desc:'串在主電路，作用和積熱電驛一樣。接點用「積熱電驛 a／b」並設成同標籤（95-96 b、97-98 a）。送電模式下點一下模擬過載。',terms:P3,box:[-30,-34,100,68],draw:draw3};
DEF.e3={name:'3E 電驛（欠相・逆相・過載）',kind:'pole',tag:true,desc:'串在主電路。欠相或相序不是 R S T 時自動跳脫，點一下模擬過載。接點用「積熱電驛 a／b」並設成同標籤。',terms:P3,box:[-30,-34,100,68],draw:draw3};
DEF.xf={name:'控制變壓器',kind:'xf',tag:true,desc:'一次側 p1-p2 接 220V，二次側 s1-s2 輸出設定的電壓，和一次側隔離。',terms:[['p1',-20,-30],['p2',20,-30],['s1',-20,30],['s2',20,30]],box:[-30,-34,100,68],draw:drawXf};
DEF.heat={name:'電熱器',kind:'load',tag:true,desc:'兩端有電壓時加熱。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawHeat};
DEF.sv={name:'電磁閥',kind:'load',tag:true,desc:'線圈通電時閥門打開。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawSv};
DEF.bell={name:'電鈴',kind:'load',tag:true,desc:'兩端有電壓時響。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawBell};
DEF.vm={name:'電壓表',kind:'vmeter',tag:true,desc:'並聯在兩點之間，送電時顯示電壓。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawMeterSym};
DEF.am={name:'電流表',kind:'ameter',tag:true,desc:'串在主線上（實際是經 CT），送電時顯示這條線上運轉中電動機的電流。',terms:[['a',-30,0],['b',30,0]],box:[-32,-14,64,44],draw:drawMeterSym};
DEF.text={name:'文字標註',kind:'text',tag:false,desc:'在畫布上加說明文字，不影響電路。',terms:[],box:[-4,-14,120,20],draw:drawText};

const CATS=[
 ['電源與保護',['src3','src4','src1','nfb3','nfb2','elb','fuse','thr','eocr','e3','xf']],
 ['主電路',['mc3','m3','m6']],
 ['線圈',['mc','xr','tr','cn','cnr','mr']],
 ['接點',['ca','cb','ta','tb','tha','thb']],
 ['操作與感測',['pba','pbb','ems','cos','lsa','lsb','fta','ftb','mca','mcb','sna','snb','pra','prb','tsa','tsb']],
 ['負載與其他',['lamp','bz','bell','heat','sv','vm','am','node','text']]
];
const PRE={fta:'FTS',ftb:'FTS',mca:'MCS',mcb:'MCS',pra:'PRS',prb:'PRS',tsa:'TS',tsb:'TS',heat:'H',sv:'SV',elb:'ELB',eocr:'EOCR',e3:'3E',xf:'Tr',bell:'BL',vm:'V',am:'A',mc:'MC',xr:'X',tr:'TR',cn:'C',mr:'MR',thr:'TH',nfb3:'NFB',nfb2:'NFB',fuse:'F',lamp:'PL',bz:'BZ',m3:'M',m6:'M',pba:'PB',pbb:'PB',ems:'EMS',cos:'COS',lsa:'LS',lsb:'LS',sna:'S',snb:'S'};
const COILK={mc:'mc',xr:'x',tr:'tr',cn:'cnt',cnr:'cnt',mr:'mr'};

/* ================= symbol drawing ================= */
function mkTx(rot){
  const r=rot*Math.PI/180,c=Math.round(Math.cos(r)),s=Math.round(Math.sin(r));
  return (x,y,str,cls='tg',note='',force)=>{
    if(str===''&&!note)return '';
    const dx=x*c-y*s;
    let anc=force||(Math.abs(dx)<4?'middle':(dx>0?'start':'end'));
    const vert=rot%180!==0;
    const tr=rot?` transform="rotate(${-rot} ${x} ${y})"`:'';
    let yy=y,base='';
    if(vert||force){base=' dominant-baseline="central"';if(note)yy=y-6;}
    return `<text class="${cls}" x="${x}" y="${yy}" text-anchor="${anc}"${base}${tr}>${esc(str)}${note?`<tspan class="nt" x="${x}" dy="${str===''?0:11.5}">${esc(note)}</tspan>`:''}</text>`;
  };
}
function drawContact(el,lv,tx){
  const d=DEF[el.type],A=lv.c.a,B=lv.c.b,cl=lv.cl[0];
  let s=L(-30,0,-12,0,A)+L(12,0,30,0,B)+D(-12,0,A)+D(12,0,B);
  if(d.c==='a')s+=cl?L(-12,0,12,0,A,2.6):L(-12,0,9,-13,A,2.6);
  else{s+=L(12,0,12,-9,B,1.6);s+=cl?L(-12,0,15,-10,A,2.6):L(-12,0,5,-16,A,2.6);}
  const st='M0 -6V';
  switch(d.deco){
    case 'pb':s+=P(st+'-19',M_,1.3,'none','2 2')+P('M-7 -19H7',M_,1.6);break;
    case 'em':s+=P(st+'-16',M_,1.3,'none','2 2')+P('M-8 -16A8 8 0 0 1 8 -16Z',M_,1.4);break;
    case 'ls':s+=P(st+'-13',M_,1.3,'none','2 2')+P('M-5 -13L0 -21L5 -13Z',M_,1.4);break;
    case 'sn':s+=P(st+'-12',M_,1.3,'none','2 2')+P('M0 -12L6 -18L0 -24L-6 -18Z',M_,1.4);break;
    case 'tm':s+=P(st+'-15',M_,1.3)+P('M-7 -15A7 7 0 0 1 7 -15',M_,1.4);break;
    case 'th':s+=P(st+'-15',M_,1.3,'none','2 2')+P('M-8 -15H-3V-21H3V-15H8',M_,1.4);break;
    case 'ft':s+=P(st+'-15',M_,1.3,'none','2 2')+P('M-8 -15L8 -22M-8 -15H8',M_,1.4);break;
    case 'mcs':s+=P(st+'-14',M_,1.3,'none','2 2')+P('M-6 -14H6M-6 -14L8 -20',M_,1.4);break;
    case 'pr':s+=P(st+'-12',M_,1.3,'none','2 2')+`<circle cx="0" cy="-18" r="6" style="fill:none;stroke:${M_};stroke-width:1.4"/>`+P('M0 -18L3 -22',M_,1.2);break;
    case 'ts':s+=P(st+'-12',M_,1.3,'none','2 2')+P('M-2 -26V-15M2 -26V-15',M_,1.2)+`<circle cx="0" cy="-14" r="3" style="fill:${M_}"/>`;break;
  }
  const sub=d.sub==='delay'?'限時':'';
  const nt=[sub,el.props.note].filter(Boolean).join(' ');
  return s+tx(0,19,el.props.tag||'?','tg',nt);
}
function drawCos(el,lv,tx){
  const A=lv.c.com,pos=lv.cl[0];
  let s=L(-30,0,-12,0,A)+D(-12,0,A)+L(12,-20,30,-20,lv.c.p1)+L(12,20,30,20,lv.c.p2)+D(12,-20,lv.c.p1)+D(12,20,lv.c.p2);
  s+=pos===1?L(-12,0,12,-20,A,2.6):pos===2?L(-12,0,12,20,A,2.6):L(-12,0,10,0,A,2.6);
  s+=tx(32,-28,el.props.l1||'1','nt','', 'start')+tx(32,30,el.props.l2||'2','nt','', 'start');
  return s+tx(-14,18,el.props.tag||'?','tg',el.props.note);
}
function drawCoil(el,lv,tx){
  const A=lv.c.a,B=lv.c.b,on=lv.pw,fill=on?'var(--onfill)':'var(--panel)',st=on?'var(--on)':'var(--ink)';
  let s=L(-30,0,-17,0,A)+L(17,0,30,0,B)+`<rect x="-17" y="-10" width="34" height="20" rx="2" style="fill:${fill};stroke:${st};stroke-width:1.6"/>`;
  if(el.type==='tr')s+=`<rect x="7" y="-10" width="10" height="20" style="fill:none;stroke:${st};stroke-width:1.1"/>`+L(7,-10,17,10,st,1)+L(17,-10,7,10,st,1);
  let inner=el.type==='cnr'?'R':el.type==='cn'?'C':el.type==='mr'?'MR':'';
  if(inner)s+=tx(el.type==='tr'?-5:0,0,inner,'ct','', 'middle');
  return s+tx(0,22,el.props.tag||'?','tg',[lv.x,el.props.note].filter(Boolean).join(' '));
}
function drawLamp(el,lv,tx){
  const A=lv.c.a,B=lv.c.b,col=LAMPC[el.props.color]||LAMPC.red,on=lv.pw;
  let s=L(-30,0,-11,0,A)+L(11,0,30,0,B)+`<circle cx="0" cy="0" r="11" style="fill:${on?col:'var(--panel)'};stroke:${on?col:'var(--ink)'};stroke-width:1.6"/>`;
  const xc=on&&el.props.color!=='white'&&el.props.color!=='yellow'?'#fff':'var(--ink)';
  s+=L(-7.5,-7.5,7.5,7.5,xc,1.3)+L(7.5,-7.5,-7.5,7.5,xc,1.3);
  return s+tx(0,22,el.props.tag||'?','tg',[LAMPN[el.props.color]+'燈',el.props.note].filter(Boolean).join(' '));
}
function drawBz(el,lv,tx){
  const on=lv.pw;
  let s=L(-30,0,-9,0,lv.c.a)+L(1,0,30,0,lv.c.b)+P('M-9 -10V10A10 10 0 0 0 -9 -10Z',on?'var(--red)':'var(--ink)',1.6,on?'var(--red)':'var(--panel)');
  return s+tx(0,22,el.props.tag||'?','tg',[on?'響':'',el.props.note].filter(Boolean).join(' '));
}
function draw3(el,lv,tx){
  const n=el.type==='nfb2'?2:3,xs=n===2?[-10,10]:[-20,0,20];let s='';
  if(TH.has(el.type))s+=`<rect x="-28" y="-15" width="56" height="30" rx="2" style="fill:none;stroke:${lv.x?'var(--red)':M_};stroke-width:1.2"/>`;
  xs.forEach((x,i)=>{const I=lv.c['i'+(i+1)],O=lv.c['o'+(i+1)],cl=lv.cl[i];
    s+=L(x,-30,x,-12,I)+L(x,12,x,30,O);
    if(TH.has(el.type)){s+=P(`M${x} -12V-6H${x+5}V0H${x-5}V6H${x}V12`,I,1.8);}
    else{s+=D(x,12,O)+(cl?L(x,-12,x,12,I,2.6):L(x,-12,x+9,9,I,2.6));
      if(el.type!=='mc3')s+=P(`M${x-3} -15L${x+3} -9M${x+3} -15L${x-3} -9`,M_,1.3);
      else s+=P(`M${x-4} 16A4 4 0 0 1 ${x+4} 16`,M_,1.2);}
  });
  if(el.type==='elb')s+=`<rect x="${xs[2]+12}" y="-24" width="12" height="9" rx="1" style="fill:none;stroke:${M_};stroke-width:1.1"/>`+tx(xs[2]+18,-19.5,'T','ct','','middle');
  if(!TH.has(el.type))s+=P(`M${xs[0]-6} 0H${xs[xs.length-1]+10}`,M_,1,'none','3 3');
  const xr=TH.has(el.type)?34:n===2?16:26; /* 熱元件、3E 有外框（到 x=28），標籤要從框外開始 */
  return s+tx(xr,0,el.props.tag||'',' tg',[lv.x,el.props.note].filter(Boolean).join(' '),'start');
}
function drawFuse(el,lv,tx){
  const A=lv.c.a,B=lv.c.b,ok=lv.cl[0];
  let s=L(-30,0,-14,0,A)+L(14,0,30,0,B)+`<rect x="-14" y="-6" width="28" height="12" rx="2" style="fill:var(--panel);stroke:${ok?'var(--ink)':'var(--red)'};stroke-width:1.4"/>`;
  s+=ok?L(-14,0,14,0,A,1.4):L(-14,0,-3,0,A,1.4)+L(3,0,14,0,B,1.4)+P('M-3 -4L3 4M3 -4L-3 4','var(--red)',1.4);
  return s+tx(0,18,el.props.tag||'?','tg',[ok?'':'燒斷',el.props.note].filter(Boolean).join(' '));
}
function drawSrc(el,lv,tx){
  const three=el.type!=='src1',w=el.type==='src4'?88:three?68:56;
  let s=`<rect x="${-w/2}" y="-22" width="${w}" height="32" rx="3" style="fill:var(--panel);stroke:var(--ink);stroke-width:1.4"/>`;
  s+=tx(0,-12,el.type==='src4'?'3φ4W 380/220V':three?'3φ 220V':'1φ 110V','nt','','middle');
  DEF[el.type].terms.forEach(([n,x])=>{s+=L(x,10,x,20,lv.c[n],2.2)+tx(x,2,n,'tg','','middle');});
  return s;
}
function motorBody(cx,cy,r,lv,label){
  const st=lv.pw,fill=st==='run'?'var(--onfill)':st==='err'?'var(--warnbg)':st==='hum'?'var(--warnbg)':'var(--panel)';
  const sc=st==='run'?'var(--on)':st==='err'||st==='hum'?'var(--red)':'var(--ink)';
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${fill};stroke:${sc};stroke-width:1.8"/>`;
  if(st==='run'){const a=lv.a||0;s+=D(cx+(r-6)*Math.cos(a),cy+(r-6)*Math.sin(a),'var(--on)',3.5);}
  return s;
}
function drawM3(el,lv,tx){
  const cy=14,r=22;let s='';
  [['U',-20],['V',0],['W',20]].forEach(([n,x])=>{s+=L(x,-30,x,cy-Math.sqrt(r*r-x*x),lv.c[n]);s+=tx(x+(x<0?-5:5),-22,n,'nt','',x<0?'end':x>0?'start':'middle');});
  s+=motorBody(0,cy,r,lv)+tx(0,cy-3,'M','ct','','middle')+tx(0,cy+8,'3~','nt','','middle');
  return s+tx(28,cy,el.props.tag||'M','tg',[lv.x,el.props.note].filter(Boolean).join(' '),'start');
}
function drawM6(el,lv,tx){
  const r=26;let s='';
  [['U1',-20],['V1',0],['W1',20]].forEach(([n,x])=>{s+=L(x,-40,x,-Math.sqrt(r*r-x*x),lv.c[n]);});
  [['U2',-20],['V2',0],['W2',20]].forEach(([n,x])=>{s+=L(x,40,x,Math.sqrt(r*r-x*x),lv.c[n]);});
  s+=motorBody(0,0,r,lv)+tx(0,-4,'M','ct','','middle')+tx(0,8,'3~','nt','','middle');
  s+=tx(-24,-36,'U1','nt','','end')+tx(24,-36,'W1','nt','','start')+tx(-24,38,'U2','nt','','end')+tx(24,38,'W2','nt','','start');
  return s+tx(32,0,el.props.tag||'M','tg',[lv.x,el.props.note].filter(Boolean).join(' '),'start');
}
function drawXf(el,lv,tx){const on=lv.pw,st=on?'var(--on)':'var(--ink)';let h1='M-20 -14',h2='M-20 14';for(let i=0;i<4;i++){h1+='a5 5 0 0 0 10 0';h2+='a5 5 0 0 1 10 0';}
  let s=L(-20,-30,-20,-14,lv.c.p1)+L(20,-30,20,-14,lv.c.p2)+L(-20,14,-20,30,lv.c.s1)+L(20,14,20,30,lv.c.s2)+P(h1,st,1.6)+P(h2,st,1.6)+L(-23,-3,23,-3,M_,1.4)+L(-23,3,23,3,M_,1.4);
  return s+tx(28,0,el.props.tag||'Tr','tg',['220/'+(+el.props.vs||110)+'V',el.props.note].filter(Boolean).join(' '),'start');}
function drawHeat(el,lv,tx){const on=lv.pw,c=on?'var(--red)':'var(--ink)';
  let s=L(-30,0,-15,0,lv.c.a)+L(15,0,30,0,lv.c.b)+`<rect x="-15" y="-7" width="30" height="14" rx="1" style="fill:var(--panel);stroke:${c};stroke-width:1.5"/>`+P('M-12 0l3 -4l4 8l4 -8l4 8l4 -8l3 4',c,1.2);
  return s+tx(0,22,el.props.tag||'?','tg',[on?'加熱':'',el.props.note].filter(Boolean).join(' '));}
function drawSv(el,lv,tx){const on=lv.pw,c=on?'var(--on)':'var(--ink)';
  let s=L(-30,0,-10,0,lv.c.a)+L(10,0,30,0,lv.c.b)+`<rect x="-10" y="-8" width="20" height="16" style="fill:${on?'var(--onfill)':'var(--panel)'};stroke:${c};stroke-width:1.5"/>`+L(-10,8,10,-8,c,1.2);
  return s+tx(0,22,el.props.tag||'?','tg',[on?'開':'',el.props.note].filter(Boolean).join(' '));}
function drawBell(el,lv,tx){const on=lv.pw;
  let s=L(-30,0,-10,0,lv.c.a)+L(10,0,30,0,lv.c.b)+P('M-11 5A11 11 0 0 1 11 5Z',on?'var(--red)':'var(--ink)',1.6,on?'var(--red)':'var(--panel)')+D(0,8,on?'var(--red)':'var(--ink)',2.4)+L(0,-6,0,-10,'var(--ink)',1.4);
  return s+tx(0,22,el.props.tag||'?','tg',[on?'響':'',el.props.note].filter(Boolean).join(' '));}
function drawMeterSym(el,lv,tx){const u=el.type==='vm'?'V':'A',on=!!lv.pw;
  let s=L(-30,0,-12,0,lv.c.a)+L(12,0,30,0,lv.c.b)+`<circle cx="0" cy="0" r="12" style="fill:var(--panel);stroke:${on?'var(--on)':'var(--ink)'};stroke-width:1.6"/>`+tx(0,0,u,'ct','','middle');
  return s+tx(0,22,el.props.tag||u,'tg',[lv.x,el.props.note].filter(Boolean).join(' '));}
function drawNode(el,lv){return D(0,0,lv.c.n==='var(--dead)'?'var(--ink)':lv.c.n,3.6);}
function drawText(el,lv,tx){return `<text class="note" x="0" y="0" dominant-baseline="central">${esc(el.props.text||'')}</text>`;}

/* ================= state ================= */
let M={els:[],wires:[]},nextId=1,byId={},sel=null,view={x:40,y:40,z:1};
let rt=freshRt();
function freshRt(){return{mode:'edit',pressed:{},tog:{},cos:{},nfb:{},blown:{},trip:{},sig:{},dev:{},rot:{},forced:{},probes:[null,null],pn:0,shorts:0,killed:false,chatter:[],log:[]};}
let NET=null,MI={},DI={},THT=new Set(),SIG={},ELG={},WG={};
const key=(id,t)=>id+':'+t;

function defaultProps(type){
  const p={tag:'',note:''};
  if(type==='tr'){p.mode='on';p.t=5;}
  if(type==='cn')p.n=3;
  if(type==='lamp')p.color='red';
  if(type==='xf')p.vs=110;
  if(type==='cos'){p.pos3=false;p.l1='1';p.l2='2';}
  if(type==='text'){p.text='說明文字';delete p.tag;}
  return p;
}
function nextTag(pre){let n=0;M.els.forEach(e=>{const m=(e.props.tag||'').match(new RegExp('^'+pre+'(\\d+)$'));if(m)n=Math.max(n,+m[1]);});return pre+(n+1);}
function lastTagOf(types){for(let i=M.els.length-1;i>=0;i--){const e=M.els[i];if(types.includes(e.type)&&e.props.tag)return e.props.tag;}return null;}
function defTag(type){
  if(type==='ca'||type==='cb')return lastTagOf(['mc','xr','tr','cn','mr'])||'MC1';
  if(type==='ta'||type==='tb')return lastTagOf(['tr'])||'TR1';
  if(type==='tha'||type==='thb')return lastTagOf(['thr','eocr','e3'])||'TH1';
  if(type==='mc3')return lastTagOf(['mc'])||'MC1';
  if(type==='cnr')return lastTagOf(['cn'])||'C1';
  if(PRE[type])return nextTag(PRE[type]);
  return '';
}
function buildDI(){
  DI={};THT=new Set();
  M.els.forEach(e=>{const k=COILK[e.type];if(k&&e.props.tag){const t=e.props.tag;const o=DI[t]||{kind:k};
    if(e.type==='tr'){o.mode=e.props.mode||'on';o.t=Math.max(0.1,+e.props.t||1);}
    if(e.type==='cn')o.n=Math.max(1,parseInt(e.props.n)||1);
    if(o.kind!==k)o.conflict=true;DI[t]=o;}
    if(TH.has(e.type)&&e.props.tag)THT.add(e.props.tag);});
}
function dev(tag){return rt.dev[tag]||(rt.dev[tag]={on:false,rst:false,el:0,offEl:1e9,wasOn:false,count:0,out:false});}
function act(tag,sub){
  const i=DI[tag];if(!i)return false;if(rt.mode==='test')return !!rt.forced[tag];const d=dev(tag);
  if(i.kind==='tr'){
    if(sub==='delay'){
      if(i.mode==='on')return d.on&&d.el>=i.t;
      if(i.mode==='off')return d.on||(d.wasOn&&d.offEl<i.t);
      if(i.mode==='flk')return d.on&&(Math.floor(d.el/i.t)%2===0);
    }
    return d.on;
  }
  if(i.kind==='cnt')return d.count>=(i.n||1);
  if(i.kind==='mr')return d.out;
  return d.on;
}
function actuated(el){const d=DEF[el.type],t=el.props.tag;
  switch(d.src){case 'dev':return act(t,d.sub);case 'th':return !!rt.trip[t];case 'pb':return !!rt.pressed[t];case 'tog':return !!rt.tog[t];}return false;}
function contactClosed(el){const a=actuated(el);return DEF[el.type].c==='a'?a:!a;}
const cosPos=tag=>rt.cos[tag]??1;
const nfbOn=id=>rt.nfb[id]!==false;
function poles(el,open){
  const d=DEF[el.type];
  switch(d.kind){
    case 'contact':return [['a','b',contactClosed(el)]];
    case 'cos':{const p=cosPos(el.props.tag);return [['com','p1',p===1],['com','p2',p===2]];}
    case 'pole':{const n=el.type==='nfb2'?2:3;let c;
      if(TH.has(el.type))c=true;else if(el.type==='mc3')c=act(el.props.tag,'inst');else c=nfbOn(el.id)&&!(open&&open.has(el.id));
      return Array.from({length:n},(_,i)=>['i'+(i+1),'o'+(i+1),c]);}
    case 'fuse':return [['a','b',!rt.blown[el.id]&&!(open&&open.has(el.id))]];
    case 'ameter':return [['a','b',true]];
  }
  return [];
}

/* ================= electrical solve ================= */
function nets(open){
  const par={};
  const find=k=>{if(!(k in par)){par[k]=k;return k;}let r=k;while(par[r]!==r)r=par[r];let c=k;while(par[c]!==r){const n=par[c];par[c]=r;c=n;}return r;};
  const uni=(a,b)=>{const ra=find(a),rb=find(b);if(ra!==rb)par[ra]=rb;};
  M.wires.forEach(w=>uni(key(w.a[0],w.a[1]),key(w.b[0],w.b[1])));
  M.els.forEach(e=>poles(e,open).forEach(([a,b,c])=>{if(c)uni(key(e.id,a),key(e.id,b));}));
  const phase={},shortRoots=new Set();
  const inj=(k,n)=>{const r=find(k);if(phase[r]&&phase[r]!==n)shortRoots.add(r);else phase[r]=n;};
  if(!rt.killed&&rt.mode==='run'){M.els.forEach(e=>{if(DEF[e.type].kind!=='src')return;DEF[e.type].terms.forEach(([n])=>inj(key(e.id,n),n));});
    const xs=M.els.filter(e=>e.type==='xf'),done=new Set();
    for(let pass=0;pass<3;pass++)xs.forEach(e=>{if(done.has(e.id))return;const r1=find(key(e.id,'p1')),r2=find(key(e.id,'p2'));const a=phase[r1],b=phase[r2];
      if(a&&b&&a!==b&&!shortRoots.has(r1)&&!shortRoots.has(r2)){done.add(e.id);inj(key(e.id,'s1'),'a#'+e.id);inj(key(e.id,'s2'),'b#'+e.id);}});}
  let live=0;for(const r in phase)if(!shortRoots.has(r))live++;
  return {find,phase,shortRoots,short:shortRoots.size>0,live};
}
function voltOf(p,q){if(!p||!q||p===q)return 0;const has4=M.els.some(e=>e.type==='src4');const g=x=>x.indexOf('#')>=0?x.split('#')[1]:(x in IDX?'RST':'1PH');if(has4&&((p in IDX&&q==='N')||(q in IDX&&p==='N')))return 220;if(g(p)!==g(q))return 0;const G=g(p);if(G==='RST')return has4?380:220;if(G==='1PH')return 110;const e=byId[+G];return e?(+e.props.vs||110):0;}
function phaseAt(id,t){const r=NET.find(key(id,t));if(NET.shortRoots.has(r))return null;return NET.phase[r]||null;}
function powered(el){const a=phaseAt(el.id,'a'),b=phaseAt(el.id,'b');return !!(a&&b&&a!==b);}
function addLog(s,w){const d=new Date();rt.log.unshift({t:d.toTimeString().slice(0,8),s,w:!!w});rt.log=rt.log.slice(0,40);logDirty=true;}
function tripForShort(){
  const cands=M.els.filter(e=>((e.type==='nfb3'||e.type==='nfb2'||e.type==='elb')&&nfbOn(e.id))||(e.type==='fuse'&&!rt.blown[e.id]));
  let best=null,bs=-1;
  for(const c of cands){const N=nets(new Set([c.id]));if(!N.short){const sc=N.live+(c.type==='fuse'?0.5:0);if(sc>bs){bs=sc;best=c;}}}
  if(!best)return false;
  if(best.type==='fuse')rt.blown[best.id]=true;else rt.nfb[best.id]=false;
  rt.shorts++;addLog(`短路！${best.props.tag||DEF[best.type].name} ${best.type==='fuse'?'燒斷':'跳脫'}`,true);
  return true;
}
function setSig(s,v){
  rt.sig[s]=v;const reset=s.endsWith('#r'),tag=reset?s.slice(0,-2):s,d=dev(tag),i=DI[tag];
  if(reset){d.rst=v;if(v){d.count=0;addLog(`${tag} 計數歸零`);}return;}
  d.on=v;
  if(i&&i.kind==='tr'){if(v){d.el=0;}else{d.offEl=0;d.wasOn=true;}addLog(`${tag} ${v?'通電，開始計時':'斷電'}`);}
  else if(i&&i.kind==='cnt'){if(v&&!d.rst){d.count++;addLog(`${tag} 計數 ${d.count}`);}}
  else if(i&&i.kind==='mr'){if(!v){d.out=!d.out;addLog(`${tag} 切換`);}else addLog(`${tag} 通電`);}
  else addLog(`${tag} ${v?'吸合':'釋放'}`);
}
function tickTimers(dt){
  for(const tag in DI){const i=DI[tag];if(i.kind!=='tr')continue;const d=dev(tag);
    if(d.on){const p=d.el;d.el+=dt;if(i.mode==='on'&&p<i.t&&d.el>=i.t)addLog(`${tag} 計時到，限時接點動作`);}
    else{const p=d.offEl;d.offEl+=dt;if(i.mode==='off'&&d.wasOn&&p<i.t&&d.offEl>=i.t)addLog(`${tag} 斷電延時到，限時接點復歸`);}}
}
function solve(dt){
  if(rt.mode!=='run'){NET=nets();MI={};rt.chatter=[];return;}
  tickTimers(dt);
  let guard=0,sg=0;const flips={};rt.chatter=[];
  while(true){
    if(++guard>90){rt.chatter=Object.keys(flips).filter(k=>flips[k]>4).map(k=>k.replace('#r',''));break;}
    NET=nets();
    if(NET.short){if(sg++<6&&tripForShort())continue;if(!rt.killed){rt.killed=true;rt.shorts++;addLog('電源端直接短路，已切斷總電源',true);}continue;}
    let e3t=false;M.els.forEach(e=>{if(e.type!=='e3'||!e.props.tag||rt.trip[e.props.tag])return;const ps=['i1','i2','i3'].map(t=>phaseAt(e.id,t)).filter(Boolean);if(!ps.length)return;
      let why='';if(ps.length<3||new Set(ps).size<3)why='欠相';else if(ps.every(p=>p in IDX)&&(IDX[ps[1]]-IDX[ps[0]]+3)%3!==1)why='逆相';
      if(why){rt.trip[e.props.tag]=true;rt.why=rt.why||{};rt.why[e.props.tag]=why;addLog(`${e.props.tag} 偵測到${why}，跳脫`,true);e3t=true;}});
    if(e3t)continue;
    const want={};
    M.els.forEach(e=>{if(DEF[e.type].kind!=='coil'||!e.props.tag)return;const s=e.type==='cnr'?e.props.tag+'#r':e.props.tag;want[s]=want[s]||powered(e);});
    const offs=Object.keys(rt.sig).filter(s=>rt.sig[s]&&!want[s]);
    if(offs.length){offs.forEach(s=>{setSig(s,false);flips[s]=(flips[s]||0)+1;});continue;}
    const on=Object.keys(want).find(s=>want[s]&&!rt.sig[s]);
    if(on){setSig(on,true);flips[on]=(flips[on]||0)+1;continue;}
    break;
  }
  MI={};M.els.forEach(e=>{if(DEF[e.type].kind==='motor')MI[e.id]=motorEval(e);});
  for(const id in MI){const m=MI[id];if(m.st==='run')rt.rot[id]=((rt.rot[id]||0)+dt*m.spd*m.dir)%(Math.PI*2);}
}
function motorEval(el){
  const ph=t=>phaseAt(el.id,t),root=t=>NET.find(key(el.id,t));
  const rst=p=>p in IDX,dirOf=(a,b)=>((IDX[b]-IDX[a]+3)%3===1)?1:-1;
  if(el.type==='m3'){
    const p=['U','V','W'].map(ph),live=p.filter(Boolean),set=new Set(live);
    if(live.length===3&&set.size===3&&live.every(rst)){const dir=dirOf(p[0],p[1]);return {st:'run',dir,spd:9,txt:dir>0?'正轉':'反轉'};}
    if(set.size>=2)return {st:'hum',txt:'欠相'};
    return {st:'stop',txt:'停止'};
  }
  const H=['U1','V1','W1'],T=['U2','V2','W2'],ph_h=H.map(ph),ph_t=T.map(ph),all=[...ph_h,...ph_t];
  if(all.every(Boolean)&&all.every(rst)){
    const okW=[0,1,2].every(i=>ph_h[i]!==ph_t[i]);
    if(!okW)return {st:'err',txt:'有線圈被短接'};
    if(new Set(ph_h).size===3&&new Set(ph_t).size===3){
      const off=[0,1,2].map(i=>(IDX[ph_t[i]]-IDX[ph_h[i]]+3)%3);
      if(off.every(o=>o===off[0])){const dir=dirOf(ph_h[0],ph_h[1]);return {st:'run',dir,spd:9,conn:'Δ',txt:`Δ 接 ${dir>0?'正轉':'反轉'}`};}
    }
    return {st:'err',txt:'Δ 接線錯誤'};
  }
  const ends=[...H,...T],liveE=ends.filter(t=>ph(t)),deadE=ends.filter(t=>!ph(t));
  if(liveE.length===3){
    const lp=liveE.map(ph),roots=new Set(deadE.map(root));
    if(roots.size===1&&new Set(lp).size===3&&lp.every(rst)){
      const hl=H.every(t=>ph(t)),tl=T.every(t=>ph(t));
      if(hl||tl){const p=(hl?H:T).map(ph),dir=dirOf(p[0],p[1]);return {st:'run',dir,spd:4,conn:'Y',txt:`Y 接 ${dir>0?'正轉':'反轉'}`};}
      return {st:'err',txt:'Y 接線錯誤（頭尾接反）'};
    }
  }
  if(liveE.length)return {st:'hum',txt:'接線不完整／欠相'};
  return {st:'stop',txt:'停止'};
}

/* ================= rendering ================= */
const svg=document.getElementById('cv'),world=document.getElementById('world'),wiresG=document.getElementById('wiresG'),elsG=document.getElementById('elsG'),tempG=document.getElementById('tempG'),ovG=document.getElementById('ovG');
let pend=null,hoverT=null,toastMsg=null,toastTm=null;
function nearTerm(p){let best=null,bd=Math.max(10,9/view.z);for(const el of M.els){for(const tt of (DEF[el.type].terms||[])){const q=termPos(el,tt[0]);if(!q)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=[el.id,tt[0]];}}}return best;}
function tname(q){const el=byId[q[0]];if(!el)return '';if(el.type==='node')return '接線點';return `${el.props.tag||DEF[el.type].name} ${q[1]}`;}
function wcount(q){return M.wires.filter(w=>(w.a[0]===q[0]&&w.a[1]===q[1])||(w.b[0]===q[0]&&w.b[1]===q[1])).length;}
function cleanNodes(){const used=new Set();M.wires.forEach(w=>{used.add(w.a[0]);used.add(w.b[0]);});M.els=M.els.filter(e=>e.type!=='node'||used.has(e.id));}
function toast(s,bad){toastMsg={s,bad};hudSig='';refreshHud();clearTimeout(toastTm);toastTm=setTimeout(()=>{toastMsg=null;hudSig='';refreshHud();},2200);}
function renderOv(){let s='';
  if(hoverT&&byId[hoverT[0]]){const q=termPos(byId[hoverT[0]],hoverT[1]);if(q)s+=`<circle cx="${q.x}" cy="${q.y}" r="8" style="fill:none;stroke:var(--steel);stroke-width:2;pointer-events:none"/>`;}
  if(pend&&byId[pend[0]]&&rt.mode==='edit'){const a=termPos(byId[pend[0]],pend[1]);const h=hoverT&&!(hoverT[0]===pend[0]&&hoverT[1]===pend[1])?termPos(byId[hoverT[0]],hoverT[1]):null;const bx=h?h.x:snap(mouseW.x),by=h?h.y:snap(mouseW.y);
    if(a)s+=`<circle cx="${a.x}" cy="${a.y}" r="7" style="fill:none;stroke:var(--steel);stroke-width:2.4;pointer-events:none"/><path d="M${a.x} ${a.y}H${bx}V${by}" style="fill:none;stroke:var(--steel);stroke-width:2;stroke-dasharray:5 4;pointer-events:none"/>`;}
  if(rt.mode==='edit'&&sel&&sel.wire){const w=M.wires.find(x=>x.id===sel.wire);if(w)['a','b'].forEach(end=>{const q=termPos(byId[w[end][0]],w[end][1]);if(!q)return;
    if(drag&&drag.type==='reend'&&drag.wid===w.id&&drag.end===end){const o=termPos(byId[w[end==='a'?'b':'a'][0]],w[end==='a'?'b':'a'][1]);s+=`<path d="M${o.x} ${o.y}L${mouseW.x} ${mouseW.y}" style="fill:none;stroke:var(--steel);stroke-width:2;stroke-dasharray:5 4;pointer-events:none"/>`;}
    else s+=`<circle class="wend" data-wid="${w.id}" data-end="${end}" cx="${q.x}" cy="${q.y}" r="6" style="fill:var(--steel);stroke:var(--board);stroke-width:2;cursor:grab"><title>拖到別的端點可以改接</title></circle>`;});}
  ovG.innerHTML=s;}
let mouseW={x:0,y:0};
function rotPt(x,y,rot){const r=rot*Math.PI/180,c=Math.round(Math.cos(r)),s=Math.round(Math.sin(r));return [x*c-y*s,x*s+y*c];}
function termPos(el,n){const t=(DEF[el.type].terms||[]).find(q=>q[0]===n);if(!t)return null;const [x,y]=rotPt(t[1],t[2],el.rot||0);return {x:el.x+x,y:el.y+y};}
const tf=e=>`translate(${e.x} ${e.y}) rotate(${e.rot||0})`;
function wirePts(w){const a=termPos(byId[w.a[0]],w.a[1]),b=termPos(byId[w.b[0]],w.b[1]);if(!a||!b)return null;
  if(w.pts&&w.pts.length){const P=[{x:a.x,y:a.y},...w.pts.map(q=>({x:q.x,y:q.y})),{x:b.x,y:b.y}];const n=P.length;
    if(w.ax==='h')P[1].y=a.y;else P[1].x=a.x;if(w.bx==='h')P[n-2].y=b.y;else P[n-2].x=b.x;return P;}
  if(a.x===b.x||a.y===b.y)return [a,b];
  return w.mode==='vh'?[a,{x:a.x,y:b.y},b]:[a,{x:b.x,y:a.y},b];}
function wpath(w){const P=wirePts(w);return P?'M'+P.map(q=>q.x+' '+q.y).join('L'):'';}
function simplifyPts(P){let Q=[P[0]];for(let i=1;i<P.length;i++){const q=P[i],l=Q[Q.length-1];if(Math.abs(q.x-l.x)<.5&&Math.abs(q.y-l.y)<.5&&i<P.length-1)continue;Q.push(q);}
  let ch=true;while(ch){ch=false;for(let i=1;i<Q.length-1;i++){const a=Q[i-1],b=Q[i],c=Q[i+1];if((Math.abs(a.x-b.x)<.5&&Math.abs(b.x-c.x)<.5)||(Math.abs(a.y-b.y)<.5&&Math.abs(b.y-c.y)<.5)){Q.splice(i,1);ch=true;break;}}}return Q;}
function segDragStart(w,p){let P=wirePts(w);if(!P)return null;let k=0,bd=1e9;
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;let u=L2?((p.x-a.x)*dx+(p.y-a.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));const d=Math.hypot(a.x+u*dx-p.x,a.y+u*dy-p.y);if(d<bd){bd=d;k=i;}}
  const A0=P[k],B0=P[k+1];const horiz=Math.abs(A0.y-B0.y)<.5;
  if(k===0){P.splice(1,0,{...P[0]},{...P[0]});k=2;}
  if(k===P.length-2){const e=P[P.length-1];P.splice(P.length-1,0,{...e},{...e});}
  return {type:'seg',wid:w.id,P,k,horiz,ox:p.x,oy:p.y,a0:{...P[k]},b0:{...P[k+1]},moved:false};}
function netColor(k){if(!NET)return 'var(--dead)';const r=NET.find(k);if(NET.shortRoots.has(r))return 'var(--short)';const p=NET.phase[r];return p?(PHC[p]||(p[0]==='a'?'var(--phS)':'var(--phT)')):'var(--dead)';}
function liveOf(el){
  const d=DEF[el.type],lv={c:{},cl:[],pw:false,x:''};
  (d.terms||[]).forEach(([n])=>lv.c[n]=netColor(key(el.id,n)));
  switch(d.kind){
    case 'contact':lv.cl=[contactClosed(el)];break;
    case 'cos':lv.cl=[cosPos(el.props.tag)];break;
    case 'pole':lv.cl=poles(el).map(p=>p[2]);
      if(TH.has(el.type))lv.x=rt.trip[el.props.tag]?(el.type==='e3'&&rt.why&&rt.why[el.props.tag]||'')+'跳脫':'';
      else if(el.type!=='mc3')lv.x=nfbOn(el.id)?'ON':'OFF';break;
    case 'fuse':lv.cl=[!rt.blown[el.id]];break;
    case 'coil':case 'load':lv.pw=NET?powered(el):false;
      if(el.type==='tr'){const i=DI[el.props.tag],dd=dev(el.props.tag);if(i){const sec=i.mode==='off'?(dd.on?0:Math.min(dd.offEl,i.t)):Math.min(dd.el,i.t);
        lv.x=`${MODES[i.mode]} ${(dd.on||(i.mode==='off'&&dd.wasOn&&dd.offEl<i.t))&&i.mode!=='flk'?sec.toFixed(1)+'/':''}${i.t}s`;}}
      if(el.type==='cn'){const i=DI[el.props.tag];lv.x=`${dev(el.props.tag).count}/${i?i.n:'?'}`;}
      break;
    case 'xf':lv.pw=NET?(()=>{const a=phaseAt(el.id,'p1'),b=phaseAt(el.id,'p2');return !!(a&&b&&a!==b);})():false;break;
    case 'vmeter':if(rt.mode==='run'&&NET){const v=voltOf(phaseAt(el.id,'a'),phaseAt(el.id,'b'));lv.pw=v>0;lv.x=v+' V';}break;
    case 'ameter':if(rt.mode==='run'&&NET){const r=NET.find(key(el.id,'a'));let i=0;M.els.forEach(m=>{const mi=MI[m.id];if(!mi||mi.st!=='run')return;if((DEF[m.type].terms||[]).some(([n])=>NET.find(key(m.id,n))===r))i+=m.type==='m3'?3.6:(mi.conn==='Y'?2.1:6.3);});lv.pw=i>0;lv.x=i.toFixed(1)+' A';}break;
    case 'motor':{const mi=MI[el.id]||{st:'stop',txt:'停止'};lv.pw=mi.st;lv.x=mi.txt;lv.a=+(rt.rot[el.id]||0).toFixed(2);break;}
  }
  lv.s=sel&&sel.el===el.id?1:0;
  if(rt.mode==='test'&&(d.kind==='coil'||el.type==='mc3')&&rt.forced[el.props.tag])lv.f=1;
  return lv;
}
function drawEl(el,lv){
  const d=DEF[el.type];let [bx,by,bw,bh]=d.box;
  if(el.type==='text')bw=Math.max(40,(el.props.text||'').length*13+8);
  const tx=mkTx(el.rot||0);
  let s=`<rect class="hit" x="${bx}" y="${by}" width="${bw}" height="${bh}"/>`;
  if(lv.s)s+=`<rect class="selbox" x="${bx-2}" y="${by-2}" width="${bw+4}" height="${bh+4}" rx="4"/>`;
  s+=d.draw(el,lv,tx);
  if(lv.f)s+=`<text x="0" y="0" text-anchor="start" transform="rotate(${-(el.rot||0)}) translate(14 -26)" style="fill:var(--on);font-size:11px;font-weight:700">手壓中</text>`;
  (d.terms||[]).forEach(([n,x,y])=>{s+=`<circle class="tp" cx="${x}" cy="${y}" r="3" style="fill:${lv.c[n]==='var(--dead)'?'var(--muted)':lv.c[n]}"/><circle class="thit" data-term="${n}" cx="${x}" cy="${y}" r="${d.thit||9}"/>`;});
  return s;
}
function renderAll(){
  byId={};M.els.forEach(e=>byId[e.id]=e);
  M.wires=M.wires.filter(w=>byId[w.a[0]]&&byId[w.b[0]]&&termPos(byId[w.a[0]],w.a[1])&&termPos(byId[w.b[0]],w.b[1]));
  wiresG.innerHTML=M.wires.map(w=>`<g data-wid="${w.id}" class="wire${sel&&sel.wire===w.id?' sel':''}"><path class="whit" d="${wpath(w)}"/><path class="wv" d="${wpath(w)}" style="stroke:var(--dead)"/></g>`).join('');
  elsG.innerHTML=M.els.map(e=>`<g class="el" data-id="${e.id}" transform="${tf(e)}"></g>`).join('');
  ELG={};elsG.querySelectorAll('.el').forEach(g=>ELG[g.dataset.id]=g);
  WG={};wiresG.querySelectorAll('[data-wid]').forEach(g=>WG[g.dataset.wid]={g,vis:g.querySelector('.wv'),col:''});
  SIG={};liveUpdate();
}
function updateGeom(){M.wires.forEach(w=>{const g=WG[w.id];if(!g)return;const d=wpath(w);g.g.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));});}
function liveUpdate(){
  M.els.forEach(e=>{const g=ELG[e.id];if(!g)return;const lv=liveOf(e);const s=JSON.stringify(lv)+e.rot+JSON.stringify(e.props)+e.type;if(SIG[e.id]!==s){SIG[e.id]=s;g.innerHTML=drawEl(e,lv);}});
  M.wires.forEach(w=>{const g=WG[w.id];if(!g)return;const c=netColor(key(w.a[0],w.a[1]));if(g.col!==c){g.col=c;g.vis.style.stroke=c;g.g.classList.toggle('short',c==='var(--short)');}});
}
function applyView(){world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.z})`);}

/* ================= model ops & history ================= */
let hist=[],hi=-1,logDirty=true;
function snapshot(){return JSON.stringify({els:M.els,wires:M.wires});}
function commit(noHist){
  if(!noHist){const j=snapshot();if(j!==hist[hi]){hist=hist.slice(0,hi+1);hist.push(j);if(hist.length>120)hist.shift();hi=hist.length-1;}}
  {let ok=true;const j=snapshot();try{localStorage.setItem('icsim-v1',j);}catch(e){ok=false;}FM.onCommit(j,ok);}
  buildDI();renderAll();renderPanel();updBtns();renderOv();
}
function loadModel(m,keepHist){
  M={els:m.els.map(e=>({id:e.id,type:e.type,x:e.x,y:e.y,rot:e.rot||0,props:Object.assign(defaultProps(e.type),e.props||{})})).filter(e=>DEF[e.type]),wires:(m.wires||[]).map(w=>{const o={id:w.id,a:w.a,b:w.b,mode:w.mode||'hv'};if(w.pts&&w.pts.length){o.pts=w.pts;o.ax=w.ax;o.bx=w.bx;}return o;})};cleanNodes();
  nextId=1+Math.max(0,...M.els.map(e=>e.id),...M.wires.map(w=>w.id));
  const mode=rt.mode;rt=freshRt();rt.mode=mode;sel=null;
  if(!keepHist){hist=[];hi=-1;}
  commit();fit();
}
function addEl(type,x,y){
  const e={id:nextId++,type,x:snap(x),y:snap(y),rot:0,props:defaultProps(type)};
  if(DEF[type].tag)e.props.tag=defTag(type);
  M.els.push(e);return e;
}
function addWire(a,b,mode){
  if(a[0]===b[0]&&a[1]===b[1])return null;
  if(M.wires.some(w=>(w.a[0]===a[0]&&w.a[1]===a[1]&&w.b[0]===b[0]&&w.b[1]===b[1])||(w.a[0]===b[0]&&w.a[1]===b[1]&&w.b[0]===a[0]&&w.b[1]===a[1])))return null;
  const w={id:nextId++,a,b,mode:mode||'hv'};M.wires.push(w);return w;
}
function delSel(){
  if(!sel)return;
  if(sel.el){M.els=M.els.filter(e=>e.id!==sel.el);M.wires=M.wires.filter(w=>w.a[0]!==sel.el&&w.b[0]!==sel.el);}
  if(sel.wire)M.wires=M.wires.filter(w=>w.id!==sel.wire);
  cleanNodes();sel=null;commit();
}
const snap=v=>Math.round(v/GRID)*GRID;
function select(s){sel=s;wiresG.querySelectorAll('.wire').forEach(g=>g.classList.toggle('sel',!!(s&&s.wire===+g.dataset.wid)));SIG={};liveUpdate();renderPanel();renderOv();}

/* ================= view ================= */
function fit(){
  const r=svg.getBoundingClientRect();if(!M.els.length){view={x:r.width/2,y:r.height/2,z:1};applyView();return;}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  M.els.forEach(e=>{const [bx,by,bw,bh]=DEF[e.type].box;const pts=[[bx,by],[bx+bw,by],[bx,by+bh],[bx+bw,by+bh]].map(([x,y])=>rotPt(x,y,e.rot||0));pts.forEach(([x,y])=>{x0=Math.min(x0,e.x+x);x1=Math.max(x1,e.x+x);y0=Math.min(y0,e.y+y);y1=Math.max(y1,e.y+y);});});
  const pad=30,z=Math.min((r.width-pad*2)/(x1-x0||1),(r.height-pad*2)/(y1-y0||1),1.6);
  view.z=Math.max(0.25,z);view.x=(r.width-(x1-x0)*view.z)/2-x0*view.z;view.y=(r.height-(y1-y0)*view.z)/2-y0*view.z;applyView();
}
function zoomAt(f,cx,cy){const nz=Math.min(4,Math.max(0.2,view.z*f));view.x=cx-(cx-view.x)*nz/view.z;view.y=cy-(cy-view.y)*nz/view.z;view.z=nz;applyView();}
function toWorld(cx,cy){const r=svg.getBoundingClientRect();return {x:(cx-r.left-view.x)/view.z,y:(cy-r.top-view.y)/view.z};}

/* ================= interaction ================= */
let drag=null;const ptrs=new Map();
function operate(el,phase){
  const d=DEF[el.type],t=el.props.tag;
  if(d.kind==='contact'){
    if(d.src==='pb'){rt.pressed[t]=phase==='down';if(phase==='down')addLog(`按下 ${t}${el.props.note?'（'+el.props.note+'）':''}`);return true;}
    if(d.src==='tog'&&phase==='down'){rt.tog[t]=!rt.tog[t];addLog(`${t} ${el.type==='ems'?(rt.tog[t]?'按下（卡住）':'解除'):(rt.tog[t]?'動作':'復歸')}`);return true;}
    if(d.src==='th'&&phase==='down'){rt.trip[t]=!rt.trip[t];addLog(`${t} ${rt.trip[t]?'過載跳脫':'復歸'}`,rt.trip[t]);return true;}
    return false;
  }
  if(phase!=='down')return false;
  if(el.type==='cos'){const seq=el.props.pos3?[1,0,2,0]:[1,2];const cur=cosPos(t);let i=seq.indexOf(cur);if(el.props.pos3&&cur===0)i=(rt._cosLast&&rt._cosLast[t]===2)?3:1;const nx=seq[(i+1)%seq.length];rt._cosLast=rt._cosLast||{};rt._cosLast[t]=cur;rt.cos[t]=nx;addLog(`${t} 切到 ${nx===0?'0':nx===1?(el.props.l1||'1'):(el.props.l2||'2')}`);return true;}
  if(el.type==='nfb3'||el.type==='nfb2'||el.type==='elb'){rt.nfb[el.id]=!nfbOn(el.id);addLog(`${t||'NFB'} ${nfbOn(el.id)?'ON':'OFF'}`);return true;}
  if(TH.has(el.type)){rt.trip[t]=!rt.trip[t];if(rt.why)delete rt.why[t];addLog(`${t} ${rt.trip[t]?'過載跳脫':'復歸'}`,rt.trip[t]);return true;}
  if(el.type==='fuse'&&rt.blown[el.id]){rt.blown[el.id]=false;addLog(`${t} 已更換`);return true;}
  return false;
}
svg.addEventListener('pointerdown',e=>{
  if(e.button===2)return;
  svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){if(drag&&drag.type==='op'){const el=byId[drag.id];if(el)operate(el,'up');}
    const [a,b]=[...ptrs.values()];drag={type:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y),z0:view.z,vx:view.x,vy:view.y,mx:(a.x+b.x)/2,my:(a.y+b.y)/2};tempG.innerHTML='';return;}
  const w=toWorld(e.clientX,e.clientY);mouseW=w;
  const we=e.target.closest('.wend');
  if(we&&rt.mode==='edit'){drag={type:'reend',wid:+we.dataset.wid,end:we.dataset.end};return;}
  let tEl=e.target.closest('[data-term]'),gEl=e.target.closest('[data-id]');const wEl=e.target.closest('[data-wid]');
  const nt=(tEl&&gEl)?[+gEl.dataset.id,tEl.dataset.term]:nearTerm(w);
  if(rt.mode==='edit'){
    if(nt){if(pend&&pend[0]===nt[0]&&pend[1]===nt[1]){pend=null;renderOv();refreshHud();return;}
      if(pend){const ok=addWire(pend,nt);if(ok){commit();toast(`已接上：${tname(pend)} → ${tname(nt)}`);}else toast(pend[0]===nt[0]&&pend[1]===nt[1]?'':'這兩個端點已經接過了',true);pend=(ok&&e.shiftKey)?nt:null;renderOv();refreshHud();return;}
      pend=nt;drag={type:'wire',from:nt,sx:e.clientX,sy:e.clientY};renderOv();refreshHud();return;}
    if(gEl){const id=+gEl.dataset.id,el=byId[id];select({el:id});drag={type:'move',id,ox:w.x-el.x,oy:w.y-el.y,moved:false,sx:e.clientX,sy:e.clientY};return;}
    if(wEl){const wid=+wEl.dataset.wid;select({wire:wid});const ww=M.wires.find(q=>q.id===wid);drag=ww?segDragStart(ww,w):null;return;}
  }else if(nt){rt.probes[rt.pn]=nt;rt.pn=1-rt.pn;renderProbes();refreshMeter();drag=null;return;}
  else if(gEl){const id=+gEl.dataset.id,el=byId[id];if(!sel||sel.el!==id)select({el:id});
    if(rt.mode==='test'&&(DEF[el.type].kind==='coil'||el.type==='mc3')&&el.props.tag){const t=el.props.tag;rt.forced[t]=!rt.forced[t];addLog(`${t} ${rt.forced[t]?'用手壓下（測試）':'放開'}`);SIG={};drag=null;return;}
    operate(el,'down');drag={type:'op',id};return;}
  drag={type:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false};
});
svg.addEventListener('pointermove',e=>{
  if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  mouseW=toWorld(e.clientX,e.clientY);
  if(!drag||drag.type==='wire'||drag.type==='reend'){const h=nearTerm(mouseW);const k=h?h.join(':'):null;if(k!==(hoverT?hoverT.join(':'):null)){hoverT=h;hudSig='';refreshHud();}renderOv();}
  if(!drag)return;
  if(drag.type==='reend')return;
  if(drag.type==='pinch'&&ptrs.size>=2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const r=svg.getBoundingClientRect();const nz=Math.min(4,Math.max(0.2,drag.z0*d/drag.d0));const mx=drag.mx-r.left,my=drag.my-r.top;view.z=nz;view.x=mx-(mx-drag.vx)*nz/drag.z0+((a.x+b.x)/2-drag.mx);view.y=my-(my-drag.vy)*nz/drag.z0+((a.y+b.y)/2-drag.my);applyView();return;}
  if(drag.type==='pan'){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;view.x=drag.vx+dx;view.y=drag.vy+dy;applyView();return;}
  if(drag.type==='seg'){const w=toWorld(e.clientX,e.clientY),ww=M.wires.find(q=>q.id===drag.wid);if(!ww)return;const d=drag.horiz?snap(w.y-drag.oy):snap(w.x-drag.ox);
    if(d===0&&!drag.moved)return;drag.moved=true;const P=drag.P.map(q=>({...q})),A=P[drag.k],B=P[drag.k+1];
    if(drag.horiz){A.y=drag.a0.y+d;B.y=drag.b0.y+d;}else{A.x=drag.a0.x+d;B.x=drag.b0.x+d;}
    ww.pts=P.slice(1,-1);const n=P.length;ww.ax=Math.abs(P[1].x-P[0].x)<.5&&Math.abs(P[1].y-P[0].y)>=.5?'v':(Math.abs(P[1].y-P[0].y)<.5&&Math.abs(P[1].x-P[0].x)>=.5?'h':(Math.abs(P[2].x-P[1].x)<.5?'h':'v'));
    ww.bx=Math.abs(P[n-2].x-P[n-1].x)<.5&&Math.abs(P[n-2].y-P[n-1].y)>=.5?'v':(Math.abs(P[n-2].y-P[n-1].y)<.5&&Math.abs(P[n-2].x-P[n-1].x)>=.5?'h':(Math.abs(P[n-3].x-P[n-2].x)<.5?'h':'v'));
    updateGeom();return;}
  if(drag.type==='move'){if(!drag.moved&&Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)<5)return;drag.moved=true;const w=toWorld(e.clientX,e.clientY),el=byId[drag.id];el.x=snap(w.x-drag.ox);el.y=snap(w.y-drag.oy);ELG[el.id].setAttribute('transform',tf(el));updateGeom();return;}
  if(drag.type==='wire'){if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)>6)drag.moved=true;}
});
function endPtr(e){
  ptrs.delete(e.pointerId);
  if(!drag)return;
  if(drag.type==='pinch'){if(ptrs.size===0)drag=null;return;}
  if(drag.type==='wire'){tempG.innerHTML='';
    if(drag.moved&&e.type==='pointerup'){const w=toWorld(e.clientX,e.clientY);const to=nearTerm(w);
      if(to&&!(to[0]===drag.from[0]&&to[1]===drag.from[1])){if(addWire(drag.from,to)){commit();toast(`已接上：${tname(drag.from)} → ${tname(to)}`);}else toast('這兩個端點已經接過了',true);}
      else if(!to){const n=addEl('node',w.x,w.y);addWire(drag.from,[n.id,'n']);commit();toast('拉到空白處，新增了一個接線點（可以從這裡再分出去）');}
      pend=null;}
    drag=null;renderOv();refreshHud();return;}
  if(drag.type==='reend'){const ww=M.wires.find(x=>x.id===drag.wid);const q=nearTerm(toWorld(e.clientX,e.clientY));
    if(ww&&q){const other=drag.end==='a'?ww.b:ww.a;
      if(q[0]===other[0]&&q[1]===other[1])toast('兩端不能接在同一個端點',true);
      else if(M.wires.some(x=>x.id!==ww.id&&((x.a[0]===q[0]&&x.a[1]===q[1]&&x.b[0]===other[0]&&x.b[1]===other[1])||(x.b[0]===q[0]&&x.b[1]===q[1]&&x.a[0]===other[0]&&x.a[1]===other[1]))))toast('這兩個端點已經接過了',true);
      else{ww[drag.end]=q;delete ww.pts;delete ww.ax;delete ww.bx;cleanNodes();commit();toast(`改接到 ${tname(q)}`);}}
    drag=null;renderOv();return;}
  if(drag.type==='seg'){const ww=M.wires.find(q=>q.id===drag.wid);if(drag.moved&&ww){const P=simplifyPts(wirePts(ww));const n=P.length;
      if(n<=2){delete ww.pts;delete ww.ax;delete ww.bx;}else{ww.pts=P.slice(1,-1);ww.ax=Math.abs(P[1].x-P[0].x)<.5?'v':'h';ww.bx=Math.abs(P[n-2].x-P[n-1].x)<.5?'v':'h';}commit();}
    drag=null;return;}
  if(drag.type==='move'){if(drag.moved)commit();drag=null;return;}
  if(drag.type==='pan'){if(!drag.moved){if(pend){pend=null;renderOv();refreshHud();}select(null);}drag=null;return;}
  if(drag.type==='op'){const el=byId[drag.id];if(el)operate(el,'up');drag=null;return;}
  drag=null;
}
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*0.0015),e.clientX-r.left,e.clientY-r.top);},{passive:false});
svg.addEventListener('contextmenu',e=>{e.preventDefault();if(rt.mode!=='edit')return;
  if(pend){pend=null;renderOv();refreshHud();return;}
  const wEl=e.target.closest('[data-wid]');if(wEl){const id=+wEl.dataset.wid;const ww=M.wires.find(x=>x.id===id);M.wires=M.wires.filter(x=>x.id!==id);cleanNodes();if(sel&&sel.wire===id)sel=null;commit();if(ww)toast(`已刪除：${tname(ww.a)} — ${tname(ww.b)}`);}});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return;}
  if(e.key==='Escape'&&pend){pend=null;renderOv();refreshHud();return;}
  if(rt.mode!=='edit'||!sel)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel();return;}
  if(sel.el){const el=byId[sel.el];
    if(e.key==='r'||e.key==='R'){el.rot=((el.rot||0)+90)%360;commit();return;}
    const mv={ArrowLeft:[-GRID,0],ArrowRight:[GRID,0],ArrowUp:[0,-GRID],ArrowDown:[0,GRID]}[e.key];
    if(mv){e.preventDefault();el.x+=mv[0];el.y+=mv[1];commit();}}
});

/* ================= palette ================= */
const pal=document.getElementById('pal');
function paletteIcon(type){
  const d=DEF[type],el={id:0,type,x:0,y:0,rot:0,props:Object.assign(defaultProps(type),{tag:''})};
  const lv={c:{},cl:[false,false,false],pw:false,x:'',s:0};(d.terms||[]).forEach(([n])=>lv.c[n]='var(--muted)');
  if(d.kind==='contact')lv.cl=[d.c==='b'];if(d.kind==='cos')lv.cl=[1];if(d.kind==='pole')lv.cl=[true,true,true];if(d.kind==='fuse')lv.cl=[true];if(d.kind==='motor')lv.pw='stop';
  if(type==='text')return `<svg viewBox="0 0 44 30"><text x="22" y="20" text-anchor="middle" style="font-size:15px;fill:var(--ink)">Aa</text></svg>`;
  const [bx,by,bw,bh]=d.box;const vb=d.kind==='pole'?`-30 -34 64 68`:`${bx} ${by} ${bw} ${bh}`;
  const inner=d.draw(el,lv,()=>'');
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
}
function wbox(type,x,y,rot){const [bx,by,bw,bh]=DEF[type].box;const pts=[[bx,by],[bx+bw,by+bh]].map(([a,c])=>rotPt(a,c,rot||0));return [x+Math.min(pts[0][0],pts[1][0]),y+Math.min(pts[0][1],pts[1][1]),x+Math.max(pts[0][0],pts[1][0]),y+Math.max(pts[0][1],pts[1][1])];}
function freeSpot(type,c){
  const hit=(x,y)=>{const a=wbox(type,x,y,0);return M.els.some(e=>{const b=wbox(e.type,e.x,e.y,e.rot);return a[0]<b[2]+10&&a[2]>b[0]-10&&a[1]<b[3]+10&&a[3]>b[1]-10;});};
  const cx=snap(c.x),cy=snap(c.y);
  for(let ring=0;ring<12;ring++){for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){if(Math.max(Math.abs(i),Math.abs(j))!==ring)continue;const x=cx+i*80,y=cy+j*60;if(!hit(x,y))return {x,y};}}
  return {x:cx,y:cy};
}
let palDrag=null,ghost=null;
CATS.forEach(([cat,types])=>{
  const h=document.createElement('h3');h.textContent=cat;pal.appendChild(h);
  types.forEach(t=>{const b=document.createElement('button');b.className='pi';b.type='button';b.dataset.type=t;b.innerHTML=paletteIcon(t)+`<span>${DEF[t].name}</span>`;b.title=DEF[t].desc;pal.appendChild(b);
    b.addEventListener('pointerdown',e=>{palDrag={type:t,sx:e.clientX,sy:e.clientY,moved:false,id:e.pointerId};});});
});
document.addEventListener('pointermove',e=>{if(!palDrag||e.pointerId!==palDrag.id)return;
  if(!palDrag.moved&&Math.abs(e.clientX-palDrag.sx)+Math.abs(e.clientY-palDrag.sy)>10){palDrag.moved=true;ghost=document.createElement('div');ghost.className='ghost';ghost.textContent=DEF[palDrag.type].name;document.body.appendChild(ghost);}
  if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}});
document.addEventListener('pointerup',e=>{if(!palDrag||e.pointerId!==palDrag.id)return;const pd=palDrag;palDrag=null;if(ghost){ghost.remove();ghost=null;}
  const r=svg.getBoundingClientRect();let w;
  if(pd.moved){if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;w=toWorld(e.clientX,e.clientY);}
  else{w=freeSpot(pd.type,toWorld(r.left+r.width/2,r.top+r.height/2));}
  setMode('edit');const el=addEl(pd.type,w.x,w.y);commit();select({el:el.id});});
document.addEventListener('pointercancel',()=>{palDrag=null;if(ghost){ghost.remove();ghost=null;}});

/* ================= meter ================= */
const RCOIL={mc:200,xr:3400,tr:8000,cn:5000,cnr:5000,mr:3400};
function loadRes(e){const t=e.type;
  if(RCOIL[t])return [['a','b',RCOIL[t]]];
  if(t==='lamp')return [['a','b',2200]];if(t==='bz')return [['a','b',5000]];if(t==='bell')return [['a','b',3000]];if(t==='heat')return [['a','b',48]];if(t==='sv')return [['a','b',1500]];if(t==='vm')return [['a','b',100000]];if(t==='xf')return [['p1','p2',60],['s1','s2',8]];
  if(t==='m3')return [['U','N',3],['V','N',3],['W','N',3]];
  if(t==='m6')return [['U1','U2',3],['V1','V2',3],['W1','W2',3]];
  return [];}
function ohms(ka,kb){const N=nets();const ra=N.find(ka),rb=N.find(kb);if(ra===rb)return 0;
  const res=[];M.els.forEach(e=>loadRes(e).forEach(([a,b,R])=>{const x=N.find(key(e.id,a)),y=N.find(key(e.id,b));if(x!==y)res.push([x,y,R]);}));
  const adj=new Map();res.forEach(([x,y],i)=>{(adj.get(x)||adj.set(x,[]).get(x)).push(i);(adj.get(y)||adj.set(y,[]).get(y)).push(i);});
  const seen=new Set([ra]),q=[ra];while(q.length){const n=q.pop();(adj.get(n)||[]).forEach(i=>{const [x,y]=res[i];const m=x===n?y:x;if(!seen.has(m)){seen.add(m);q.push(m);}});}
  if(!seen.has(rb))return Infinity;
  const nodes=[...seen].filter(n=>n!==rb),ix=new Map(nodes.map((n,i)=>[n,i])),n=nodes.length;
  const A=Array.from({length:n},()=>new Float64Array(n+1));
  res.forEach(([x,y,R])=>{if(!seen.has(x))return;const g=1/R,i=ix.get(x),j=ix.get(y);if(i!=null)A[i][i]+=g;if(j!=null)A[j][j]+=g;if(i!=null&&j!=null){A[i][j]-=g;A[j][i]-=g;}});
  A[ix.get(ra)][n]=1;
  for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c];if(Math.abs(d)<1e-12)continue;
    for(let r=0;r<n;r++){if(r===c)continue;const k=A[r][c]/d;if(k)for(let k2=c;k2<=n;k2++)A[r][k2]-=k*A[c][k2];}}
  const i=ix.get(ra);return A[i][n]/A[i][i];}
function fmtOhm(r){if(r===Infinity)return ['OL','Ω'];if(r<0.05)return ['0.0','Ω'];if(r<1000)return [r.toFixed(r<10?1:0),'Ω'];if(r<1e6)return [(r/1000).toFixed(r<1e4?2:1),'kΩ'];return [(r/1e6).toFixed(2),'MΩ'];}
function probeOk(p){return p&&byId[p[0]]&&termPos(byId[p[0]],p[1]);}
function meterReading(){const [a,b]=rt.probes;if(!probeOk(a)||!probeOk(b))return null;const ka=key(a[0],a[1]),kb=key(b[0],b[1]);
  if(rt.mode==='run'){if(!NET)return null;const sa=NET.shortRoots.has(NET.find(ka)),sb=NET.shortRoots.has(NET.find(kb));if(sa||sb)return ['---','短路'];
    const x=phaseAt(a[0],a[1]),y=phaseAt(b[0],b[1]);return [String(voltOf(x,y)),'V AC'];}
  if(rt.mode==='test')return fmtOhm(ohms(ka,kb));return null;}
function probeName(p){if(!probeOk(p))return '（點一個端點）';const e=byId[p[0]];return `${esc(e.props.tag||DEF[e.type].name)} ${esc(p[1])}`;}
function meterHTML(){if(rt.mode==='edit')return '';const r=meterReading();
  return `<div><div class="lbl">三用電表・${rt.mode==='run'?'AC 電壓':'電阻'}</div><div class="meter"><div class="lcd" id="lcd">${r?`${r[0]}<small>${r[1]}</small>`:'－－－'}</div>
  <div class="probes"><div><b style="color:var(--red)">+</b>紅棒：<span id="pr0">${probeName(rt.probes[0])}</span></div><div><b>COM</b>黑棒：<span id="pr1">${probeName(rt.probes[1])}</span></div></div>
  <div class="row"><button class="btn" id="bProbe">拿起探棒</button></div></div></div>`;}
function refreshMeter(){const l=document.getElementById('lcd');if(!l)return;const r=meterReading();const h=r?`${r[0]}<small>${r[1]}</small>`:'－－－';if(l.innerHTML!==h)l.innerHTML=h;
  const p0=document.getElementById('pr0'),p1=document.getElementById('pr1');if(p0)p0.innerHTML=probeName(rt.probes[0]);if(p1)p1.innerHTML=probeName(rt.probes[1]);}
const probeG=document.getElementById('probeG');let probeSig='';
function renderProbes(){let s='';if(rt.mode!=='edit')rt.probes.forEach((p,i)=>{if(!probeOk(p))return;const a=termPos(byId[p[0]],p[1]);const c=i?'var(--ink)':'var(--red)';
    s+=`<g transform="translate(${a.x} ${a.y})"><circle r="8" fill="none" style="stroke:${c};stroke-width:2.2"/><path d="M6 -6L20 -20" style="stroke:${c};stroke-width:2.6" stroke-linecap="round"/><text x="22" y="-22" style="fill:${c};font-size:11px;font-weight:700;font-family:var(--font-mono)">${i?'COM':'+'}</text></g>`;});
  if(s!==probeSig){probeSig=s;probeG.innerHTML=s;}}

/* ================= panel ================= */
const panel=document.getElementById('panel');
function allTags(){return [...new Set(M.els.map(e=>e.props.tag).filter(Boolean))].sort();}
function statusHTML(el){
  if(!el)return '';const d=DEF[el.type],t=el.props.tag;let rows=[];
  if(d.kind==='contact'){const cl=contactClosed(el);rows.push(`目前：<b>${cl?'閉合':'打開'}</b>`);
    if(d.src==='dev'){const i=DI[t];if(!i)rows.push(`<span class="warn">找不到標籤 ${esc(t)} 的線圈，這個接點不會動作。</span>`);else{rows.push(`對應：${esc(t)}（${coilState(t)}）`);if(d.sub==='delay'&&i.kind!=='tr')rows.push('<span class="warn">此標籤不是計時器，限時接點會當作瞬時接點。</span>');}}
    if(d.src==='th'&&!THT.has(t))rows.push(`<span class="warn">找不到標籤 ${esc(t)} 的積熱電驛熱元件。</span>`);
    if(d.src==='pb')rows.push('送電模式下按住＝按下。');if(d.src==='tog')rows.push(`狀態：${rt.tog[t]?'動作中':'未動作'}（送電模式下點一下切換）`);}
  if(d.kind==='coil'){rows.push(`線圈：<b>${powered(el)?'有電':'沒電'}</b>`);rows.push(`狀態：${coilState(t)}`);if(DI[t]&&DI[t].conflict)rows.push('<span class="warn">同一個標籤用在不同種類的線圈上。</span>');
    const cnt=M.els.filter(e=>e.props.tag===t&&DEF[e.type].kind==='coil'&&e.type===el.type).length;if(cnt>1)rows.push(`<span class="warn">有 ${cnt} 個同標籤的線圈（視為並聯）。</span>`);}
  if(d.kind==='load')rows.push(`目前：<b>${powered(el)?(el.type==='bz'?'響':'亮'):(el.type==='bz'?'不響':'熄')}</b>`);
  if(d.kind==='motor'){const m=MI[el.id]||{txt:'停止'};rows.push(`馬達：<b>${m.txt}</b>`);}
  if(el.type==='nfb3'||el.type==='nfb2')rows.push(`開關：<b>${nfbOn(el.id)?'ON':'OFF'}</b>（送電模式下點一下切換）`);
  if(el.type==='mc3'){rows.push(`主接點：<b>${act(t,'inst')?'閉合':'打開'}</b>`);if(!DI[t])rows.push(`<span class="warn">找不到標籤 ${esc(t)} 的線圈。</span>`);}
  if(TH.has(el.type))rows.push(`狀態：<b>${rt.trip[t]?'跳脫':'正常'}</b>（送電模式下點一下模擬過載）`);
  if(el.type==='fuse')rows.push(`狀態：<b>${rt.blown[el.id]?'燒斷（送電模式下點一下更換）':'正常'}</b>`);
  if(el.type==='cos'){const p=cosPos(t);rows.push(`目前段位：<b>${p===0?'0':p===1?esc(el.props.l1||'1'):esc(el.props.l2||'2')}</b>`);}
  return rows.length?`<div class="stat">${rows.map(r=>`<div>${r}</div>`).join('')}</div>`:'';
}
function coilState(t){const i=DI[t];if(!i)return '無線圈';const d=dev(t);
  if(i.kind==='tr'){if(i.mode==='on')return d.on?(d.el>=i.t?'計時到':`計時中 ${d.el.toFixed(1)}/${i.t} 秒`):'未通電';
    if(i.mode==='off')return d.on?'通電中':(d.wasOn&&d.offEl<i.t?`斷電延時中 ${d.offEl.toFixed(1)}/${i.t} 秒`:'未通電');
    return d.on?`閃爍中（${i.t} 秒切換一次）`:'未通電';}
  if(i.kind==='cnt')return `計數 ${d.count}/${i.n}${d.count>=i.n?'（已到）':''}`;
  if(i.kind==='mr')return `接點狀態 ${d.out?'切換後':'初始'}，線圈${d.on?'通電':'未通電'}`;
  return d.on?'吸合':'未吸合';}
function helpHTML(){
  return `<h2>使用說明</h2><div class="help">
  <p><b>配線模式</b></p><ul>
   <li>從元件庫點一下或拖曳到畫布加入元件。</li>
   <li>拖曳元件移動；從端點（小圓點）拖到另一個端點就是接線。</li>
   <li>拖到空白處會建立接線點，可以從接線點再分岔。</li>
   <li>點元件後，在這裡改標籤、a／b、計時器模式，或旋轉、刪除。</li>
   <li>快速鍵：<kbd>Delete</kbd> 刪除、<kbd>R</kbd> 旋轉、方向鍵微調、<kbd>Ctrl</kbd>+<kbd>Z</kbd> 復原。</li></ul>
  <p><b>電表測試</b>（斷電的靜態測試）</p><ul>
   <li>點一個端點放紅棒，再點一個放黑棒，右邊電表顯示電阻：通路 0Ω、不通 OL、MC 線圈約 200Ω、電驛約 3.4kΩ。</li>
   <li>按鈕、開關、NFB 一樣可以操作；點線圈或主接點＝用手壓下，同標籤的接點全部動作，再點一次放開。</li></ul>
  <p><b>送電</b></p><ul>
   <li>按住按鈕＝按下；點限制開關、感測器、緊急停止切換狀態。</li>
   <li>點 NFB 切 ON／OFF；點積熱電驛模擬過載；點切換開關換段；點燒斷的保險絲更換。</li>
   <li>點兩個端點可以量電壓。</li></ul>
  <p><b>標籤規則</b>：接點靠標籤對應線圈。例如標籤 MC1 的接點跟著 MC1 線圈動作；主接點也一樣。同標籤的按鈕 a、b 會一起動作（1a1b）。</p>
  <div class="legend"><span><i style="background:var(--phR)"></i>R／L</span><span><i style="background:var(--phS)"></i>S</span><span><i style="background:var(--phT)"></i>T</span><span><i style="background:var(--phN)"></i>N</span><span><i style="background:var(--dead)"></i>沒電</span><span><i style="background:var(--short)"></i>短路</span></div>
  <p style="color:var(--muted)">簡化說明：線圈兩端接到不同相才算通電；兩個線圈串聯不算通電；不計算電壓等級與電流大小。短路時，會讓最靠近短路點的 NFB 或保險絲跳脫。</p>
  </div>`;
}
function logHTML(){return `<div><div class="lbl">動作紀錄</div><ul class="log" id="logList">${rt.log.map(l=>`<li class="${l.w?'w':''}"><time>${l.t}</time>${esc(l.s)}</li>`).join('')||'<li>還沒有動作。</li>'}</ul></div>`;}
function renderPanel(){
  let h=meterHTML();
  if(sel&&sel.el&&byId[sel.el]){const el=byId[sel.el],d=DEF[el.type],p=el.props;
    h+=`<div><h2>${d.name}</h2><p class="desc">${d.desc}</p></div>`;
    if(d.tag)h+=`<div class="fld"><label for="fTag">標籤</label><input id="fTag" list="tagList" value="${esc(p.tag)}" autocomplete="off"><datalist id="tagList">${allTags().map(t=>`<option value="${esc(t)}">`).join('')}</datalist></div>`;
    if(d.pair||d.subPair){h+=`<div class="row">`;
      if(d.pair)h+=`<div class="seg" role="group" aria-label="接點種類"><button data-ty="${d.c==='a'?el.type:d.pair}" aria-pressed="${d.c==='a'}">a 接點</button><button data-ty="${d.c==='b'?el.type:d.pair}" aria-pressed="${d.c==='b'}">b 接點</button></div>`;
      if(d.subPair)h+=`<div class="seg" role="group" aria-label="動作方式"><button data-ty="${d.sub==='inst'?el.type:d.subPair}" aria-pressed="${d.sub==='inst'}">瞬時</button><button data-ty="${d.sub==='delay'?el.type:d.subPair}" aria-pressed="${d.sub==='delay'}">限時</button></div>`;
      h+=`</div>`;}
    if(el.type==='tr')h+=`<div class="fld"><label for="fMode">計時器模式</label><select id="fMode">${Object.entries(MODEN).map(([k,v])=>`<option value="${k}"${p.mode===k?' selected':''}>${v}（${MODES[k]}）</option>`).join('')}</select></div><div class="fld"><label for="fT">設定時間（秒）</label><input id="fT" type="number" min="0.1" step="0.1" value="${p.t}"></div>`;
    if(el.type==='cn')h+=`<div class="fld"><label for="fN">設定值（次）</label><input id="fN" type="number" min="1" step="1" value="${p.n}"></div>`;
    if(el.type==='xf')h+=`<div class="fld"><label for="fVs">二次側電壓</label><select id="fVs">${[110,220,24].map(v=>`<option value="${v}"${+p.vs===v?' selected':''}>${v}V</option>`).join('')}</select></div>`;
    if(el.type==='lamp')h+=`<div class="fld"><label for="fCol">顏色</label><select id="fCol">${Object.entries(LAMPN).map(([k,v])=>`<option value="${k}"${p.color===k?' selected':''}>${v}燈</option>`).join('')}</select></div>`;
    if(el.type==='cos')h+=`<div class="fld"><label><input type="checkbox" id="fP3"${p.pos3?' checked':''}> 三段式（中間 0 段）</label></div><div class="fld"><label for="fL1">第 1 段名稱</label><input id="fL1" value="${esc(p.l1)}"></div><div class="fld"><label for="fL2">第 2 段名稱</label><input id="fL2" value="${esc(p.l2)}"></div>`;
    if(el.type==='text')h+=`<div class="fld"><label for="fTx">文字</label><input id="fTx" value="${esc(p.text)}"></div>`;
    else if(d.kind!=='node'&&d.kind!=='src')h+=`<div class="fld"><label for="fNote">附註（例如：啟動、停止、正轉）</label><input id="fNote" value="${esc(p.note)}"></div>`;
    h+=`<div class="row"><button class="btn" id="bRot">旋轉</button><button class="btn" id="bDup">複製</button><button class="btn" id="bDel">刪除</button></div>`;
    h+=`<div id="stat">${statusHTML(el)}</div>`;
  }else if(sel&&sel.wire){const w=M.wires.find(q=>q.id===sel.wire);
    h+=`<div><h2>導線</h2><p class="desc">兩端接到的端點會變成同一個電位。拖曳線段可以移動位置：橫的上下移、直的左右移，拖靠近端點的那一段會自動多一個轉彎。走線怎麼走都不影響電路。</p></div><div class="row">${w&&w.pts?'<button class="btn" id="bAuto">恢復自動走線</button>':'<button class="btn" id="bFlip">切換轉角</button>'}<button class="btn" id="bDel">刪除</button></div>`;
  }else h+=helpHTML();
  h+=`<div class="stat"><div>短路次數：<b>${rt.shorts}</b></div>${rt.killed?'<div class="warn">總電源已切斷。</div><button class="btn" id="resetPw">重設電源</button>':''}</div>`+logHTML();
  panel.innerHTML='<div class="sheetx"><span>屬性・電表</span><button onclick="window.mbSet&&mbSet(null)">關閉</button></div>'+h;logDirty=false;
  const el=sel&&sel.el&&byId[sel.el];
  const on=(id,ev,fn)=>{const x=document.getElementById(id);if(x)x.addEventListener(ev,fn);};
  if(el){
    on('fTag','change',e=>{el.props.tag=e.target.value.trim();commit();});
    panel.querySelectorAll('[data-ty]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.ty!==el.type){el.type=b.dataset.ty;commit();}}));
    on('fMode','change',e=>{el.props.mode=e.target.value;commit();});
    on('fT','change',e=>{el.props.t=Math.max(0.1,+e.target.value||1);commit();});
    on('fN','change',e=>{el.props.n=Math.max(1,parseInt(e.target.value)||1);commit();});
    on('fCol','change',e=>{el.props.color=e.target.value;commit();});
    on('fVs','change',e=>{el.props.vs=+e.target.value;commit();});
    on('fP3','change',e=>{el.props.pos3=e.target.checked;commit();});
    on('fL1','change',e=>{el.props.l1=e.target.value;commit();});
    on('fL2','change',e=>{el.props.l2=e.target.value;commit();});
    on('fTx','change',e=>{el.props.text=e.target.value;commit();});
    on('fNote','change',e=>{el.props.note=e.target.value;commit();});
    on('bRot','click',()=>{el.rot=((el.rot||0)+90)%360;commit();});
    on('bDup','click',()=>{const c={id:nextId++,type:el.type,x:el.x+40,y:el.y+40,rot:el.rot,props:JSON.parse(JSON.stringify(el.props))};M.els.push(c);commit();select({el:c.id});});
  }
  on('bDel','click',delSel);
  on('bProbe','click',()=>{rt.probes=[null,null];rt.pn=0;renderProbes();refreshMeter();});
  on('bAuto','click',()=>{const w=M.wires.find(q=>q.id===sel.wire);if(w){delete w.pts;delete w.ax;delete w.bx;commit();}});
  on('bFlip','click',()=>{const w=M.wires.find(q=>q.id===sel.wire);if(w){w.mode=w.mode==='vh'?'hv':'vh';commit();}});
}
function refreshStat(){
  refreshMeter();renderProbes();
  const st=document.getElementById('stat');if(st&&sel&&sel.el&&byId[sel.el])st.innerHTML=statusHTML(byId[sel.el]);
  if(logDirty){const ll=document.getElementById('logList');if(ll){ll.innerHTML=rt.log.map(l=>`<li class="${l.w?'w':''}"><time>${l.t}</time>${esc(l.s)}</li>`).join('')||'<li>還沒有動作。</li>';}
    const sc=panel.querySelector('.stat:last-of-type');logDirty=false;}
}
const hud=document.getElementById('hud');let hudSig='';
function refreshHud(){
  const chips=[];if(toastMsg&&toastMsg.s)chips.push(`<span class="chip ${toastMsg.bad?'bad':'mode'}">${esc(toastMsg.s)}</span>`);
  if(hoverT&&byId[hoverT[0]])chips.push(`<span class="chip">${esc(tname(hoverT))}・已接 ${wcount(hoverT)} 條</span>`);
  chips.push(`<span class="chip mode">${rt.mode==='edit'?(pend?`從 ${esc(tname(pend))} 拉線：點另一個端點完成（按住 Shift 可以連續接，Esc 或右鍵取消）`:'配線：點端點接線，拖曳元件移動'):rt.mode==='test'?'電表測試（斷電）：點兩個端點量電阻，點線圈＝用手壓下':'送電：按按鈕、點開關，點兩個端點量電壓'}</span>`);
  if(rt.killed)chips.push('<span class="chip bad">總電源已切斷</span>');
  if(rt.shorts)chips.push(`<span class="chip bad">短路 ${rt.shorts} 次</span>`);
  if(rt.chatter.length)chips.push(`<span class="chip bad">${rt.chatter.join('、')} 不斷吸放（振盪）</span>`);
  for(const id in MI){const m=MI[id];if(m.st==='err'||m.st==='hum'){const e=byId[id];if(e)chips.push(`<span class="chip bad">${esc(e.props.tag||'M')}：${m.txt}</span>`);}}
  const s=chips.join('');if(s!==hudSig){hudSig=s;hud.innerHTML=s;}
}

/* ================= top bar ================= */
function setMode(m){if(rt.mode===m)return;const prev=rt.mode;if(m==='run'){const lg=rt.log;rt=freshRt();rt.log=lg;}rt.mode=m;rt.pressed={};
  if(prev==='test'||m==='test'){rt.forced={};rt.sig={};rt.dev={};}
  if(m==='edit'){rt.probes=[null,null];rt.pn=0;rt.dev={};rt.sig={};}
  [['mEdit','edit'],['mRun','run']].forEach(([id,k])=>document.getElementById(id).setAttribute('aria-pressed',String(m===k||(k==='edit'&&m==='test'))));document.getElementById('mTest').setAttribute('aria-pressed',String(m!=='edit'));
  const op=m!=='edit';document.getElementById('app').classList.toggle('run',op);svg.classList.toggle('run',op);tempG.innerHTML='';drag=null;SIG={};
  solve(0);liveUpdate();renderProbes();renderPanel();refreshHud();}
document.getElementById('mEdit').onclick=()=>setMode('edit');
document.getElementById('mTest').onclick=()=>{if(rt.mode==='edit')setMode('test');else if(rt.mode==='test')setMode('edit');else toast('送電時直接點兩個端點就能量電壓');};
document.getElementById('mRun').onclick=()=>setMode('run');
function undo(){if(hi>0){hi--;restore(hist[hi]);}}
function redo(){if(hi<hist.length-1){hi++;restore(hist[hi]);}}
function restore(j){const m=JSON.parse(j);M=m;nextId=1+Math.max(0,...M.els.map(e=>e.id),...M.wires.map(w=>w.id));sel=null;commit(true);}
function updBtns(){document.getElementById('undo').disabled=hi<=0;document.getElementById('redo').disabled=hi>=hist.length-1;}
document.getElementById('undo').onclick=undo;document.getElementById('redo').onclick=redo;
document.getElementById('zin').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(1.25,r.width/2,r.height/2);};
document.getElementById('zout').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(0.8,r.width/2,r.height/2);};
document.getElementById('fit').onclick=fit;
function resetPower(){const m=rt.mode,log=rt.log;rt=freshRt();rt.mode=m;rt.log=log;addLog('已重設電源：NFB 全部 ON、保險絲更換、積熱電驛復歸、所有線圈歸零');renderPanel();};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#resetPw'))resetPower();});
XP.init({svg:()=>document.getElementById('cv'),worldId:'world',content:()=>['wiresG','elsG'].map(i=>document.getElementById(i)),strip:["#tempG", ".selbox"],msg:(t,b)=>toast(t,b)});
FM.init({toast:(t,b)=>toast(t,b),check:d=>Array.isArray(d.els)&&Array.isArray(d.wires),key:'icsim-files',ind:'saveInd',templates:[],snap:()=>snapshot(),
  load:m=>{loadModel(m,true);renderPanel();},loadTpl:v=>{loadModel(TEMPLATES[v](),true);addLog('已載入範例，可以用「復原」回到之前的電路');renderPanel();}});
const modal=document.getElementById('modal');
(document.getElementById('io')||{}).onclick=()=>{document.getElementById('ioText').value=JSON.stringify({els:M.els,wires:M.wires});document.getElementById('ioErr').hidden=true;modal.hidden=false;};
document.getElementById('ioClose').onclick=()=>{modal.hidden=true;};
document.getElementById('ioCopy').onclick=()=>{const ta=document.getElementById('ioText');const p=navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject();p.then(()=>{document.getElementById('ioCopy').textContent='已複製';setTimeout(()=>document.getElementById('ioCopy').textContent='複製',1500);}).catch(()=>{ta.focus();ta.select();});};
document.getElementById('ioApply').onclick=()=>{const er=document.getElementById('ioErr');try{const m=JSON.parse(document.getElementById('ioText').value);if(!Array.isArray(m.els)||!Array.isArray(m.wires))throw 0;loadModel(m,true);modal.hidden=true;}catch(x){er.textContent='資料格式不正確，請確認貼上的是完整的電路資料。';er.hidden=false;}};

/* ================= templates ================= */
function TB(){
  const b={els:[],wires:[],id:1};
  b.add=(type,x,y,props={},rot=0)=>{const id=b.id++;b.els.push({id,type,x,y,rot,props:Object.assign(defaultProps(type),props)});return id;};
  b.w=(a,ta,c,tc,mode='hv')=>{b.wires.push({id:b.id++,a:[a,ta],b:[c,tc],mode});};
  b.p3=(a,c,n=3)=>{for(let i=1;i<=n;i++)b.w(a,'o'+i,c,'i'+i);};
  return b;
}
function VL(b,yT,yB,topStart,botStart){
  const Lr={top:topStart,bot:botStart};
  Lr.topNode=x=>{const n=b.add('node',x,yT);b.w(Lr.top,'n',n,'n');Lr.top=n;return n;};
  Lr.botNode=x=>{const n=b.add('node',x,yB);b.w(Lr.bot,'n',n,'n');Lr.bot=n;return n;};
  Lr.railEl=(type,props,x)=>{const e=b.add(type,x,yT,props,0);b.w(Lr.top,'n',e,'a');const n=b.add('node',x+40,yT);b.w(e,'b',n,'n');Lr.top=n;return e;};
  Lr.rung=(x,items,out)=>{
    const tn=Lr.topNode(x);let y=yT,prev=[tn,'n'],cols=1;
    for(const it of items){
      if(it.par){
        const ny=y+20,nt=b.add('node',x,ny);b.w(prev[0],prev[1],nt,'n');
        const maxLen=Math.max(...it.par.map(br=>br.length)),yEnd=ny+maxLen*70+10,nb=b.add('node',x,yEnd);
        let ct=nt,cb=nb;
        it.par.forEach((br,k)=>{const bx=x+k*70;let top=nt,bot=nb;
          if(k>0){top=b.add('node',bx,ny);b.w(ct,'n',top,'n');ct=top;bot=b.add('node',bx,yEnd);b.w(cb,'n',bot,'n');cb=bot;}
          let p=[top,'n'],yy=ny;
          br.forEach(([t,pr])=>{const e=b.add(t,bx,yy+40,pr,90);b.w(p[0],p[1],e,'a');p=[e,'b'];yy+=70;});
          b.w(p[0],p[1],bot,'n');});
        cols=Math.max(cols,it.par.length);prev=[nb,'n'];y=yEnd;
      }else{const [t,pr]=it;const e=b.add(t,x,y+40,pr,90);b.w(prev[0],prev[1],e,'a');prev=[e,'b'];y+=70;}
    }
    const o=b.add(out[0],x,yB-40,out[1],90);b.w(prev[0],prev[1],o,'a');const bn=Lr.botNode(x);b.w(o,'b',bn,'n');
    return cols;
  };
  return Lr;
}
const TEMPLATES={
  blank:()=>({els:[],wires:[]}),
  hold:()=>{const b=TB();
    const src=b.add('src3',100,60),nfb=b.add('nfb3',100,140,{tag:'NFB1'});
    b.w(src,'R',nfb,'i1');b.w(src,'S',nfb,'i2');b.w(src,'T',nfb,'i3');
    const tR=b.add('node',80,190),tT=b.add('node',120,210),mc=b.add('mc3',100,280,{tag:'MC1'}),th=b.add('thr',100,380,{tag:'TH1'}),m=b.add('m3',100,470,{tag:'M1'});
    b.w(nfb,'o1',tR,'n');b.w(tR,'n',mc,'i1');b.w(nfb,'o2',mc,'i2');b.w(nfb,'o3',tT,'n');b.w(tT,'n',mc,'i3');
    b.p3(mc,th);b.w(th,'o1',m,'U');b.w(th,'o2',m,'V');b.w(th,'o3',m,'W');
    const f1=b.add('fuse',190,190,{tag:'F1'}),f2=b.add('fuse',190,210,{tag:'F2'});
    b.w(tR,'n',f1,'a');b.w(tT,'n',f2,'a');
    const t0=b.add('node',260,150),b0=b.add('node',240,620);b.w(f1,'b',t0,'n','vh');b.w(f2,'b',b0,'n','hv');
    const Lr=VL(b,150,620,t0,b0);
    Lr.rung(300,[['tha',{tag:'TH1'}]],['lamp',{tag:'YL',color:'yellow',note:'過載'}]);
    Lr.railEl('thb',{tag:'TH1'},370);Lr.railEl('pbb',{tag:'PB1',note:'停止'},450);
    Lr.rung(530,[{par:[[['pba',{tag:'PB2',note:'啟動'}]],[['ca',{tag:'MC1'}]]]}],['mc',{tag:'MC1'}]);
    Lr.rung(690,[['ca',{tag:'MC1'}]],['lamp',{tag:'RL',color:'red',note:'運轉'}]);
    Lr.rung(770,[['cb',{tag:'MC1'}]],['lamp',{tag:'GL',color:'green',note:'停止'}]);
    return b;},
  fr:()=>{const b=TB();
    const src=b.add('src3',100,40),nfb=b.add('nfb3',100,130,{tag:'NFB1'});
    b.w(src,'R',nfb,'i1');b.w(src,'S',nfb,'i2');b.w(src,'T',nfb,'i3');
    const tR=b.add('node',80,172),tT=b.add('node',120,192);
    const b1=b.add('node',80,214),b2=b.add('node',100,228),b3=b.add('node',120,242);
    b.w(nfb,'o1',tR,'n');b.w(tR,'n',b1,'n');b.w(nfb,'o2',b2,'n');b.w(nfb,'o3',tT,'n');b.w(tT,'n',b3,'n');
    const mf=b.add('mc3',100,300,{tag:'MCF',note:'正轉'}),mr=b.add('mc3',240,300,{tag:'MCR',note:'反轉'});
    [b1,b2,b3].forEach((n,i)=>{b.w(n,'n',mf,'i'+(i+1));b.w(n,'n',mr,'i'+(i+1),'hv');});
    const j1=b.add('node',80,360),j2=b.add('node',100,372),j3=b.add('node',120,384);
    b.w(mf,'o1',j1,'n');b.w(mf,'o2',j2,'n');b.w(mf,'o3',j3,'n');
    b.w(mr,'o1',j3,'n','vh');b.w(mr,'o2',j2,'n','vh');b.w(mr,'o3',j1,'n','vh');
    const th=b.add('thr',100,450,{tag:'TH1'}),m=b.add('m3',100,540,{tag:'M1'});
    b.w(j1,'n',th,'i1');b.w(j2,'n',th,'i2');b.w(j3,'n',th,'i3');b.w(th,'o1',m,'U');b.w(th,'o2',m,'V');b.w(th,'o3',m,'W');
    const f1=b.add('fuse',330,172,{tag:'F1'}),f2=b.add('fuse',330,192,{tag:'F2'});b.w(tR,'n',f1,'a');b.w(tT,'n',f2,'a');
    const t0=b.add('node',400,110),b0=b.add('node',380,700);b.w(f1,'b',t0,'n','vh');b.w(f2,'b',b0,'n','hv');
    const Lr=VL(b,110,700,t0,b0);
    Lr.rung(440,[['tha',{tag:'TH1'}]],['lamp',{tag:'YL',color:'yellow',note:'過載'}]);
    Lr.railEl('thb',{tag:'TH1'},510);Lr.railEl('pbb',{tag:'PB1',note:'停止'},590);
    Lr.rung(680,[{par:[[['pba',{tag:'PB2',note:'正轉'}]],[['ca',{tag:'MCF'}]]]},['cb',{tag:'MCR',note:'互鎖'}]],['mc',{tag:'MCF'}]);
    Lr.rung(840,[{par:[[['pba',{tag:'PB3',note:'反轉'}]],[['ca',{tag:'MCR'}]]]},['cb',{tag:'MCF',note:'互鎖'}]],['mc',{tag:'MCR'}]);
    Lr.rung(1000,[['ca',{tag:'MCF'}]],['lamp',{tag:'RL',color:'red',note:'正轉'}]);
    Lr.rung(1080,[['ca',{tag:'MCR'}]],['lamp',{tag:'GL',color:'green',note:'反轉'}]);
    return b;},
  yd:()=>{const b=TB();
    const src=b.add('src3',120,40),nfb=b.add('nfb3',120,130,{tag:'NFB1'});
    b.w(src,'R',nfb,'i1');b.w(src,'S',nfb,'i2');b.w(src,'T',nfb,'i3');
    const tR=b.add('node',100,172),tT=b.add('node',140,192),mm=b.add('mc3',120,250,{tag:'MCM',note:'主'});
    b.w(nfb,'o1',tR,'n');b.w(tR,'n',mm,'i1');b.w(nfb,'o2',mm,'i2');b.w(nfb,'o3',tT,'n');b.w(tT,'n',mm,'i3');
    const th=b.add('thr',120,340,{tag:'TH1'});b.p3(mm,th);
    const l1=b.add('node',100,390),l2=b.add('node',120,402),l3=b.add('node',140,414);
    b.w(th,'o1',l1,'n');b.w(th,'o2',l2,'n');b.w(th,'o3',l3,'n');
    const m=b.add('m6',120,480,{tag:'M1'});b.w(l1,'n',m,'U1');b.w(l2,'n',m,'V1');b.w(l3,'n',m,'W1');
    const md=b.add('mc3',260,470,{tag:'MCD',note:'Δ'});b.w(l1,'n',md,'i1','hv');b.w(l2,'n',md,'i2','hv');b.w(l3,'n',md,'i3','hv');
    const nu=b.add('node',100,550),nv=b.add('node',120,562),nw=b.add('node',140,574);
    b.w(m,'U2',nu,'n');b.w(m,'V2',nv,'n');b.w(m,'W2',nw,'n');
    b.w(md,'o1',nw,'n','vh');b.w(md,'o2',nu,'n','vh');b.w(md,'o3',nv,'n','vh');
    const my=b.add('mc3',60,650,{tag:'MCY',note:'Y'});b.w(nu,'n',my,'i1','hv');b.w(nv,'n',my,'i2','hv');b.w(nw,'n',my,'i3','hv');
    b.w(my,'o1',my,'o2');b.w(my,'o2',my,'o3');
    const f1=b.add('fuse',330,172,{tag:'F1'}),f2=b.add('fuse',330,192,{tag:'F2'});b.w(tR,'n',f1,'a');b.w(tT,'n',f2,'a');
    const t0=b.add('node',400,110),b0=b.add('node',380,760);b.w(f1,'b',t0,'n','vh');b.w(f2,'b',b0,'n','hv');
    const Lr=VL(b,110,760,t0,b0);
    Lr.railEl('thb',{tag:'TH1'},470);Lr.railEl('pbb',{tag:'PB1',note:'停止'},550);
    Lr.rung(640,[{par:[[['pba',{tag:'PB2',note:'啟動'}]],[['ca',{tag:'MCM'}]]]}],['mc',{tag:'MCM'}]);
    Lr.rung(800,[['ca',{tag:'MCM'}],['cb',{tag:'MCD'}]],['tr',{tag:'TR1',mode:'on',t:5}]);
    Lr.rung(880,[['ca',{tag:'MCM'}],['tb',{tag:'TR1'}],['cb',{tag:'MCD',note:'互鎖'}]],['mc',{tag:'MCY'}]);
    Lr.rung(960,[['ca',{tag:'MCM'}],{par:[[['ta',{tag:'TR1'}]],[['ca',{tag:'MCD'}]]]},['cb',{tag:'MCY',note:'互鎖'}]],['mc',{tag:'MCD'}]);
    return b;}
};

/* ================= loop & boot ================= */
let last=null,lastStat=0;
function frame(t){
  const dt=last===null?0:Math.min((t-last)/1000,0.1);last=t;
  solve(dt);liveUpdate();
  if(t-lastStat>200){lastStat=t;refreshStat();refreshHud();}
  requestAnimationFrame(frame);
}
(function boot(){
  let saved=null;try{saved=JSON.parse(localStorage.getItem('icsim-v1')||'null');}catch(e){}
  applyView();
  loadModel(saved&&saved.els&&saved.els.length?saved:{els:[],wires:[]});
  window.addEventListener('resize',()=>{});
  requestAnimationFrame(frame);
})();
