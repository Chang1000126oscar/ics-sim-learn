/* ---------- solver ---------- */
function tsec(){return ((performance.now()-rt.t0)/1000).toFixed(1);}
function log(s,w){rt.log.unshift({t:rt.mode==='run'?tsec()+'s':'—',s,w:!!w});rt.log=rt.log.slice(0,60);statDirty=true;
  if(rt.mode==='run'){rt.stepItems.push(s.split('：')[0]);if(!rt.story.length)rt.story.push({h:'送電',t:tsec(),items:[]});rt.story[rt.story.length-1].items.push({t:tsec(),s,w:!!w});if(rt.story.length>30)rt.story.shift();}}
function storyAct(h){if(rt.mode!=='run')return;rt.story.push({h,t:tsec(),items:[]});if(rt.story.length>30)rt.story.shift();statDirty=true;}
/* 動作原因：從線圈端子往回找電源，列出經過的接點 */
function srcKeys(){const r=new Map();M.els.forEach(el=>{if(/^src/.test(el.type))termsOf(el).forEach(t=>r.set(KEY(el.id,t.id),(el.type==='src1'?'':'')+t.id));
  else if(el.type==='xf'||el.type==='pt')['S1','S2'].forEach(t=>r.set(KE(el.id,t),el.props.tag+' '+t));else if(el.type==='sps')['+V','0V'].forEach(t=>r.set(KE(el.id,t),el.props.tag+' '+t));});return r;}
function pathFrom(k0){const adj=new Map(),add=(a,b,l)=>{(adj.get(a)||adj.set(a,[]).get(a)).push([b,l]);(adj.get(b)||adj.set(b,[]).get(b)).push([a,l]);};
  M.wires.forEach(w=>add(KEY(w.a[0],w.a[1]),KEY(w.b[0],w.b[1]),null));
  M.els.forEach(el=>{const d=DEF[el.type];if(!d.sw)return;let pr=[];try{pr=d.sw(el,S(el.id),{});}catch(e){}pr.forEach(([a,b,c])=>{if(!c)return;const quiet=typeof c==='number'||/^tb[rd]?$/.test(el.type)||el.type==='pe';
    const ta=termsOf(el).find(t=>t.id===a),tb=termsOf(el).find(t=>t.id===b);add(KE(el.id,a),KE(el.id,b),quiet?null:{id:el.id,a,b,l:`${el.props.tag} ${ta?tLbl(el,ta):a}-${tb?tLbl(el,tb):b}`});});});
  const src=srcKeys(),prev=new Map([[k0,null]]),q=[k0];let hit=null;while(q.length&&!hit){const k=q.shift();if(src.has(k)&&k!==k0){hit=k;break;}(adj.get(k)||[]).forEach(([n,l])=>{if(!prev.has(n)){prev.set(n,[k,l]);q.push(n);}});}
  if(!hit)return null;const hops=[];let k=hit;while(prev.get(k)){const [pk,l]=prev.get(k);if(l)hops.push(l);k=pk;}return {src:src.get(hit),hops};}
function coilWhy(el,a,b){const pa=pathFrom(KE(el.id,a)),pb=pathFrom(KE(el.id,b));const f=(p,end)=>p?[p.src,...p.hops.map(h=>h.l)].join(' → ')+' → '+end:'';
  const hops=[...(pa?pa.hops:[]),...(pb?pb.hops:[])];return {txt:[f(pa,a),f(pb,b)].filter(Boolean).join('；'),hops};}
function whyOff(el,s){const hs=s.path||[];for(const h of hs){const e=byId[h.id];if(!e)continue;let pr=[];try{pr=DEF[e.type].sw(e,S(e.id),{});}catch(x){}const q=pr.find(([x,y])=>(x===h.a&&y===h.b)||(x===h.b&&y===h.a));if(q&&!q[2])return h.l+' 打開了';}return '線圈失去電源';}
function solve(dt){
  const power=rt.mode==='run';if(power&&dt>0)scrTick(dt);
  M.els.forEach(el=>{if(el.type==='tmrs'){const s=S(el.id);if(!power){s.el=0;return;}if(s.en&&!s.sig&&s.out)s.el+=dt;return;}if(el.type!=='tmr'&&el.type!=='tmr11'&&el.type!=='tmrf')return;const s=S(el.id),p=el.props;if(!power){s.el=0;return;}
    if(p.mode==='on'&&s.en&&!s.out)s.el+=dt;else if(p.mode==='off'&&!s.en&&s.out)s.el+=dt;else if(p.mode==='flk'&&s.en)s.el+=dt;});
  M.els.forEach(el=>{if(el.type!=='ydt')return;const s=S(el.id);if(!power){s.el=0;return;}if(s.en&&s.el<(+el.props.sec||0)+1)s.el+=dt;});
  M.els.forEach(el=>{if(el.type!=='fr'&&el.type!=='twin')return;const s=S(el.id);if(!power){s.el=0;return;}if(s.en)s.el+=dt;});
  if(power&&dt>0){const hot=M.els.filter(e=>e.type==='heater'&&S(e.id).on).length;M.els.forEach(el=>{if(el.type!=='tsen')return;const s=S(el.id);if(s.temp==null)s.temp=25;s.temp=hot?Math.min(400,s.temp+6*hot*dt):s.temp+(25-s.temp)*0.08*dt;});}
  let N;
  for(let pass=0;pass<4;pass++){
    let it=0,changed=true,halt=false;
    while(changed&&it<60){changed=false;it++;N=nets({power});
      for(const el of M.els){const s=S(el.id),t=el.type;
        if(t==='mc'||t==='ms'||t==='ry8'||t==='ry11'||t==='ry14'){const c=coilOf(el);const en=power&&coilOn(N,el,c[0],c[1]);let act=en||!!s.forced||!!s.weld;if(t==='mc'&&el.props.mi!=null){const pe=byId[el.props.mi];if(pe&&pe.type==='mc'&&pe.props.mi===el.id&&S(pe.id).act&&!s.act&&act){act=false;if(!s.miB){s.miB=true;if(power)log(`${el.props.tag} 被機械互鎖擋住（${pe.props.tag} 已吸合）`);}}else if(!act||s.act)s.miB=false;}
          if(en!==s.en||act!==s.act){if(power&&act!==s.act){if(act&&en){const w=coilWhy(el,c[0],c[1]);s.path=w.hops;log(`${el.props.tag} 激磁：${w.txt}`);}else if(act)log(`${el.props.tag} 手壓吸合`);else log(`${el.props.tag} 失磁：${s.forced===false&&!en?whyOff(el,s):'放開手壓'}`);}s.en=en;s.act=act;changed=true;}}
        else if(t==='tmrs'){const p=el.props,sec=Math.max(0,+p.sec||0);let en,sig,out,e2=s.el;
          if(!power){en=false;sig=false;out=false;e2=0;}else{en=coilOn(N,el,'2','10');sig=en&&N.f(KE(el.id,'6'))===N.f(KE(el.id,'7'));if(sig){out=true;e2=0;}else out=en&&!!s.out&&e2<sec;}
          if(s.forced)out=true;
          if(en!==s.en||sig!==s.sig||out!==s.out||e2!==s.el){if(power){if(en!==s.en)log(en?`${p.tag} 通電（2-10）`:`${p.tag} 斷電，接點立即復歸`);if(sig&&!s.sig)log(`${p.tag} 訊號 6-7 閉合，接點立即動作`);else if(!sig&&s.sig&&en)log(`${p.tag} 訊號 6-7 打開，開始計時 ${fmtSec(sec)}`);if(!out&&s.out&&en&&!sig)log(`${p.tag} 時間到，接點復歸`);}s.en=en;s.sig=sig;s.out=out;s.inst=out;s.el=e2;changed=true;}}
        else if(t==='tmr'||t==='tmr11'||t==='tmrf'){const p=el.props,sec=Math.max(0,+p.sec||0);let en,out,inst,e2=s.el;
          if(!power){en=false;out=false;inst=false;e2=0;}
          else{en=coilOn(N,el,DEF[t].coil[0],DEF[t].coil[1]);inst=en;
            if(en!==s.en){if(p.mode==='on'&&!en)e2=0;if(p.mode==='off'&&en)e2=0;if(p.mode==='flk'&&!en)e2=0;}
            if(p.mode==='on')out=en&&e2>=sec;else if(p.mode==='off')out=en?true:(s.out&&e2<sec);else out=en&&(Math.floor(e2/Math.max(sec,0.1))%2===1);}
          if(s.forced){out=true;inst=true;}
          if(en!==s.en||out!==s.out||inst!==s.inst||e2!==s.el){if(power&&en!==s.en){if(en){const w=coilWhy(el,coilOf(el)[0],coilOf(el)[1]);s.path=w.hops;log(p.mode==='off'?`${p.tag} 通電，接點立即動作：${w.txt}`:`${p.tag} 通電，開始計時 ${fmtSec(sec)}：${w.txt}`);}else log(p.mode==='off'?`${p.tag} 斷電，開始計時 ${fmtSec(sec)}：${whyOff(el,s)}`:`${p.tag} 斷電：${whyOff(el,s)}`);}if(power&&out!==s.out)log(`${p.tag} 限時接點${out?'動作（時間到）':'復歸'}`);s.en=en;s.out=out;s.inst=inst;s.el=e2;changed=true;}}
        else if(t==='ydt'){const sec=Math.max(0,+el.props.sec||0);let en,y,d,e2=s.el;
          if(!power){en=false;y=false;d=false;e2=0;}else{en=coilOn(N,el,'2','7');if(!en)e2=0;y=en&&e2<sec;d=en&&e2>=sec+0.1;}if(s.forced){y=s.forced===1;d=s.forced===2;}
          if(en!==s.en||y!==s.y||d!==s.d||e2!==s.el){s.inst=(power&&en)||!!s.forced;if(power&&d&&!s.d)log(`${el.props.tag} 切換到 Δ`);if(power&&y&&!s.y)log(`${el.props.tag} Y 接點閉合，開始計時`);s.en=en;s.y=y;s.d=d;s.el=e2;changed=true;}}
        else if(t==='cnt'){const n=Math.max(1,+el.props.n||1);let en,cp,rs,c=s.cnt,out;
          if(!power){out=false;en=false;cp=false;}else{en=coilOn(N,el,'A1','A2');cp=en&&powered(N,el.id,'CP','A2');rs=en&&powered(N,el.id,'RS','A2');
            if(rs)c=0;else if(cp&&!s.cp)c=c+1;out=en&&c>=n;}if(s.forced)out=true;
          if(en!==s.en||cp!==s.cp||c!==s.cnt||out!==s.out){if(power&&c!==s.cnt)log(c?`${el.props.tag} 計數 ${c}`:`${el.props.tag} 歸零`);if(power&&out!==s.out)log(`${el.props.tag} 計數到，接點${out?'動作':'復歸'}`);s.en=en;s.cp=cp;s.cnt=c;s.out=out;changed=true;}}
        else if(t==='ar'){let en,st=s.st,o1,o2;
          if(!power){en=false;o1=false;o2=false;}else{en=coilOn(N,el,'A1','A2');if(s.en&&!en){st=1-st;}o1=en&&st===0;o2=en&&st===1;}if(s.forced){o1=s.forced===1;o2=s.forced===2;}
          if(en!==s.en||st!==s.st||o1!==s.o1||o2!==s.o2){if(power&&en&&!s.en)log(`${el.props.tag} 通電，${st===0?'1':'2'} 號接點閉合`);s.en=en;s.st=st;s.o1=o1;s.o2=o2;changed=true;}}
        else if(t==='fls'){let en,a=s.act;
          if(!power){en=false;a=false;}else{en=coilOn(N,el,'A1','A2');const r3=N.f(KE(el.id,'E3')),hi=N.f(KE(el.id,'E1'))===r3,lo=N.f(KE(el.id,'E2'))===r3;
            if(!en)a=false;else if(el.props.mode==='drain'){if(hi)a=true;else if(!lo)a=false;}else{if(!lo)a=true;else if(hi)a=false;}}if(s.forced)a=true;
          if(en!==s.en||a!==s.act){if(power&&a!==s.act)log(`${el.props.tag} ${a?'動作':'復歸'}（${el.props.mode==='drain'?'排水':'給水'}）`);s.en=en;s.act=a;changed=true;}}
        else if(t==='fr'||t==='twin'){const on=Math.max(0.1,+el.props.ton||1),off=Math.max(0.1,+el.props.toff||1);let en,out,e2=s.el;
          if(!power){en=false;out=false;e2=0;}else{en=coilOn(N,el,'2','7');if(!en)e2=0;out=en&&(e2%(on+off))<on;}if(s.forced)out=true;
          if(en!==s.en||out!==s.out||e2!==s.el){s.en=en;s.out=out;s.el=e2;changed=true;}}
        else if(t==='tc'){let en,a=s.act,pv=null;
          if(!power){en=false;a=false;}else{en=coilOn(N,el,'A1','A2');const ta=N.f(KE(el.id,'A')),tb=N.f(KE(el.id,'B')),tb2=N.f(KE(el.id,'B2'));
            M.els.forEach(q=>{if(q.type!=='tsen')return;const qa=N.f(KE(q.id,'A')),q1=N.f(KE(q.id,'B1')),q2=N.f(KE(q.id,'B2'));const Bs=new Set([q1,q2]);
              if(qa===ta&&Bs.has(tb)&&Bs.has(tb2)&&tb!==tb2)pv=S(q.id).temp;else if(pv==null&&(qa===tb||qa===tb2)&&(q1===ta||q2===ta))pv='rev';});
            const sv=+el.props.sv||0,hy=Math.max(0,+el.props.hyst||0);
            if(!en||pv==null||pv==='rev')a=false;else if(el.props.mode==='cool'){if(pv>sv+hy)a=true;else if(pv<=sv)a=false;}else{if(pv<sv-hy)a=true;else if(pv>=sv)a=false;}}if(s.forced)a=true;
          if(en!==s.en||a!==s.act){if(power&&a!==s.act)log(`${el.props.tag} 輸出${a?'ON':'OFF'}`);s.en=en;s.act=a;changed=true;}s.pv=pv;}
        else if(t==='ssr'||t==='px3'){const a=phaseAt(N,KE(el.id,t==='ssr'?'+':'BN')),b=phaseAt(N,KE(el.id,t==='ssr'?'-':'BU'));const pw=power&&!!(a&&b&&a[0]==='+'&&b[0]==='-'&&grpOf(a)===grpOf(b));
          const on=t==='ssr'?((power&&pw)||!!s.forced):(power?pw&&!!s.tog:!!s.tog);if(pw!==s.pw||on!==s.on){if(power&&t==='ssr'&&on!==s.on)log(`${el.props.tag} 輸出${on?'ON':'OFF'}`);s.pw=pw;s.on=on;changed=true;}}
        else if(t==='ratchet'){let a=s.act,en=s.en;if(power){en=coilOn(N,el,'A1','A2');if(en&&!s.en)a=!a;}else{en=false;}
          if(en!==s.en||a!==s.act){if(power&&a!==s.act)log(`${el.props.tag} 切換為 ${a?'ON':'OFF'}`);s.en=en;s.act=a;changed=true;}}
        else if(t==='uvr'){const q=['R','S','T'].map(x=>power?phaseAt(N,KE(el.id,x)):null).filter(p=>p&&p!=='X');const a=q.length===3&&new Set(q).size===3;if(a!==s.act){if(power)log(`${el.props.tag} ${a?'電壓正常':'欠電壓'}`,!a);s.act=a;changed=true;}}
        else if(t==='pir'||t==='cds'||t==='tsw24'){const pw=power&&powered(N,el.id,t==='tsw24'?'1':'L',t==='tsw24'?'2':'N');const on=power?pw&&!!s.tog:!!s.tog;if(pw!==s.pw||on!==s.on){s.pw=pw;s.on=on;changed=true;}}
        else if(t==='kp'){let a=s.act;if(power){const st=coilOn(N,el,'S','A2'),rs=coilOn(N,el,'RS','A2');if(rs)a=false;else if(st)a=true;}
          if(a!==s.act){if(power)log(`${el.props.tag} ${a?'SET 保持':'RESET 復歸'}`);s.act=a;changed=true;}}
        else if(t==='pfr'){const q=['R','S','T'].map(x=>power?phaseAt(N,KE(el.id,x)):null);const ok3=q.filter(p=>p&&p!=='X');let a=false,why='';
          if(power&&ok3.length){if(ok3.length<3||new Set(ok3).size<3)why='欠相';else if(!ok3.every(p=>'RST'.includes(p))||(('RST'.indexOf(q[1])-'RST'.indexOf(q[0])+3)%3)!==1)why='逆相';else a=true;}
          if(a!==s.act){if(power)log(`${el.props.tag} ${a?'相序正常':why}`,!a);s.act=a;changed=true;}s.why=why;}
        else if(t==='elr'){s.en=power&&powered(N,el.id,'A1','A2');const k=N.f(KE(el.id,'k')),l=N.f(KE(el.id,'l'));s.zok=M.els.some(z=>z.type==='zct'&&N.f(KE(z.id,'k'))===k&&N.f(KE(z.id,'l'))===l&&k!==l);}
        else if(t==='ps'){const pw=power&&powered(N,el.id,'1','2');const on=power?(pw&&!!s.tog):!!s.tog;
          if(pw!==s.pw||on!==s.on){s.pw=pw;s.on=on;changed=true;}}
        else if(t==='e3'&&power&&!s.tripped){const ps=['L1','L2','L3'].map(x=>phaseAt(N,KE(el.id,x)));const live=ps.filter(p=>p&&p!=='X');
          if(live.length){let why='';if(live.length<3||new Set(live).size<3)why='欠相';else if(live.every(p=>'RST'.indexOf(p)>=0)){const ix=live.map(p=>'RST'.indexOf(p));if((ix[1]-ix[0]+3)%3!==1)why='逆相';}
            if(why){s.tripped=true;s.why=why;log(`${el.props.tag} 偵測到${why}，跳脫`,true);changed=true;}}}
      }
      if(changed&&power&&rt.step&&rt.stepItems.length){rt.paused=true;halt=true;updStepBtns();break;}}
    if(halt){N=nets({power});break;}
    if(it>=60&&power){if(!rt.chatter){rt.chatter=true;log('電路振盪：有線圈一直吸放停不下來',true);}}
    if(power&&N.short.size){tripShort(N);continue;}
    break;
  }
  M.els.forEach(el=>{const s=S(el.id),t=el.type;
    if(t==='pb'||t==='ems')s.lit=!!el.props.lamp&&power&&powered(N,el.id,'X1','X2');
    else if(t==='pb2')s.lit=power&&powered(N,el.id,'X1','X2');
    else if(t==='sps')s.en=power&&powered(N,el.id,'L','N');
    else if(t==='bell')s.on=power&&powered(N,el.id,'1','2');
    else if(t==='xf'||t==='pt')s.en=power&&powered(N,el.id,'P1','P2');
    else if(t==='eocr')s.pw=power&&powered(N,el.id,'A1','A2');
    else if(t==='vm')s.v=power?voltOf(phaseAt(N,KE(el.id,'1')),phaseAt(N,KE(el.id,'2'))):0;
    if(t==='pl'){s.on=power&&coilOn(N,el,'X1','X2');}
    else if(t==='bz'){s.on=power&&powered(N,el.id,'1','2');}
    else if(/^mtr[612]?$/.test(t)&&s.burnt){if(s.run){s.run=0;s.dir=0;}}
    else if(t==='mtr'){const ps=['U','V','W'].map(x=>power?phaseAt(N,KE(el.id,x)):null);const ok=ps.filter(p=>p&&p!=='X');const dis=new Set(ok);
      let run=0,dir=0;if(dis.size===3&&new Set(ok.map(grpOf)).size===1&&ok.every(p=>'RST'.includes(p[0]))){run=1;const ix=ps.map(p=>'RST'.indexOf(p[0]));dir=((ix[1]-ix[0]+3)%3===1)?1:-1;}else if(dis.size>=2)run=2;
      if(run!==s.run||dir!==s.dir){if(power)log(`${el.props.tag} ${run===1?(dir>0?'正轉':'反轉'):run===2?'欠相（只有兩相）':'停止'}`,run===2);s.run=run;s.dir=dir;}
      if(run===1)s.ang=(s.ang+dir*dt*900*hzOf(ok[0])/60)%360;}
    else if(t==='mtr6'){const ph=x=>power?phaseAt(N,KE(el.id,x)):null;const L1=['U1','V1','W1'].map(ph);const ends=[['U1','U2'],['V1','V2'],['W1','W2']];
      const ok=p=>p&&p!=='X';const lineOK=L1.every(ok)&&new Set(L1).size===3&&new Set(L1.map(grpOf)).size===1;
      const star=power&&N.f(KE(el.id,'U2'))===N.f(KE(el.id,'V2'))&&N.f(KE(el.id,'V2'))===N.f(KE(el.id,'W2'))&&!ph('U2');
      const wind=ends.map(([x,y])=>{const a=ph(x),b=ph(y);return ok(a)&&ok(b)&&a!==b;});
      let run=0,mode='',dir=0;
      if(lineOK&&star){run=1;mode='Y';}else if(lineOK&&wind.every(Boolean)){run=1;mode='D';}
      else if(wind.some(Boolean)||(star&&new Set(L1.filter(ok)).size>=2))run=2;
      if(run===1){const ix=L1.map(p=>'RST'.indexOf(p[0]));dir=((ix[1]-ix[0]+3)%3===1)?1:-1;}
      if(run!==s.run||mode!==s.mode||dir!==s.dir){if(power)log(`${el.props.tag} ${run===1?(mode==='Y'?'Y 接':'Δ 接')+(dir>0?'正轉':'反轉'):run===2?'接線異常':'停止'}`,run===2);s.run=run;s.mode=mode;s.dir=dir;}
      if(run===1)s.ang=(s.ang+dir*dt*(mode==='Y'?500:900)*hzOf(L1[0])/60)%360;}
    else if(t==='mtr2'){const ph=x=>power?phaseAt(N,KE(el.id,x)):null,ok=p=>p&&p!=='X';const A=['1U','1V','1W'].map(ph),B=['2U','2V','2W'].map(ph);
      const three=P=>P.every(ok)&&new Set(P).size===3&&new Set(P.map(grpOf)).size===1&&P.every(p=>'RST'.includes(p[0]));const open=P=>P.every(p=>!p);const r=x=>N.f(KE(el.id,x));
      const B3=['2U','2V','2W'].map(r),A3=['1U','1V','1W'].map(r);let run=0,mode='',dir=0,P=null;
      if(three(A)&&open(B)&&new Set(B3).size===3){run=1;mode='L';P=A;}else if(three(B)&&open(A)&&new Set(A3).size===1){run=1;mode='H';P=B;}else if(A.some(ok)||B.some(ok))run=2;
      if(P){const ix=P.map(p=>'RST'.indexOf(p[0]));dir=((ix[1]-ix[0]+3)%3===1)?1:-1;}
      if(run!==s.run||mode!==s.mode||dir!==s.dir){if(power)log(`${el.props.tag} ${run===1?(mode==='L'?'低速':'高速')+(dir>0?'正轉':'反轉'):run===2?'接線異常':'停止'}`,run===2);s.run=run;s.mode=mode;s.dir=dir;}
      if(run===1)s.ang=(s.ang+dir*dt*(mode==='L'?450:900))%360;}
    else if(t==='mtr1'){const f=power&&powered(N,el.id,'C','F'),r=power&&powered(N,el.id,'C','R');let run=0,dir=0;if(f&&r)run=2;else if(f||r){run=1;dir=f?1:-1;}
      if(run!==s.run||dir!==s.dir){if(power)log(`${el.props.tag} ${run===1?(dir>0?'正轉':'反轉'):run===2?'正反兩邊同時通電':'停止'}`,run===2);s.run=run;s.dir=dir;}if(run===1)s.ang=(s.ang+dir*dt*700)%360;}
    else if(t==='sv'||t==='hm'){const on=power&&(t==='sv'?coilOn(N,el,'1','2'):powered(N,el.id,'1','2'));if(on!==s.on&&power&&t==='sv')log(`${el.props.tag} ${on?'開啟':'關閉'}`);s.on=on;if(t==='hm'&&on)s.hrs=(s.hrs||0)+dt*0.1;}
    else if(t==='heater'){s.on=power&&powered(N,el.id,'1','2');}
    else if(t==='lamp'||t==='fan'||t==='rot'||t==='brake'||t==='sol'){s.on=power&&((t==='brake'||t==='sol')?coilOn(N,el,'1','2'):powered(N,el.id,'1','2'));if(s.on&&(t==='fan'||t==='rot'))s.ang=((s.ang||0)+dt*(t==='fan'?600:360))%360;}
    else if(t==='outlet')s.on=power&&powered(N,el.id,'L','N');
    else if(t==='cap')s.on=power&&powered(N,el.id,'U','V');
    else if(t==='spd')s.pw=power&&['L1','L2','L3','N'].some(x=>{const p=phaseAt(N,KE(el.id,x));return p&&p!=='X';});
    else if(t==='pfm'){s.pf=null;s.bad=false;s.lead=false;}
    else if(t==='dmm'){const a=power?phaseAt(N,KE(el.id,'1')):null,b=power?phaseAt(N,KE(el.id,'2')):null;s.v=voltOf(a,b);s.hz=hzOf(a);}
    else if(t==='dcm'){const a=power?phaseAt(N,KE(el.id,'+')):null,b=power?phaseAt(N,KE(el.id,'-')):null;let run=0,dir=0;if(a&&b&&a!=='X'&&b!=='X'&&a!==b&&'+-'.includes(a[0])&&'+-'.includes(b[0])&&grpOf(a)===grpOf(b)){run=1;dir=a[0]==='+'?1:-1;}
      if(run!==s.run||dir!==s.dir){if(power)log(`${el.props.tag} ${run?(dir>0?'正轉':'反轉'):'停止'}`);s.run=run;s.dir=dir;}if(run)s.ang=((s.ang||0)+dir*dt*600)%360;}
    else if(t==='tower'){s.tl={R:power&&powered(N,el.id,'R','C'),Y:power&&powered(N,el.id,'Y','C'),G:power&&powered(N,el.id,'G','C')};}
    else if(t==='hz'){const a=power?phaseAt(N,KE(el.id,'1')):null,b=power?phaseAt(N,KE(el.id,'2')):null;s.v=voltOf(a,b)>0?hzOf(a):0;}
    else if(t==='psi'){const q=['R','S','T'].map(x=>power?phaseAt(N,KE(el.id,x)):null);const ok=q.filter(p=>p&&p!=='X');s.ps=q.map(p=>!!(p&&p!=='X'));
      s.seq=!power||!ok.length?'':ok.length<3||new Set(ok).size<3?'欠相':((('RST'.indexOf(q[1][0])-'RST'.indexOf(q[0][0]))+3)%3===1?'正相序':'逆相序');}
    else if(t==='vfd'){const c=vfdCmd(el,k=>power?phaseAt(N,k):null,N.f);const run=power&&c.ok&&!!c.cmd;if(power&&(run!==!!s.run||c.cmd!==s.cmd))log(`${el.props.tag} ${run?(c.cmd>0?'正轉運轉':'反轉運轉'):'停止'}`);s.inok=power&&c.inok;s.run=run?1:0;s.dir=c.cmd;s.cmd=c.cmd;}});
  M.els.forEach(el=>{const t=el.type;if(t!=='thr'&&t!=='thr2'&&t!=='ms'&&t!=='eocr')return;const s=S(el.id);if(!power){s.olt=0;return;}
    if((t==='thr'||t==='thr2')&&s.tripped&&el.props.ha==='A'){s.cool=(s.cool||0)+dt;if(s.cool>=5){s.tripped=false;s.cool=0;log(`${el.props.tag} 自動復歸（A 模式）`);}}else s.cool=0;
    const I=Math.max(...['L1','L2','L3'].map(x=>lineAmp(N,KE(el.id,x))));if(t!=='eocr')s.i=I;const set=+el.props.set||5,lim=t==='eocr'?2:4;
    if(!s.tripped&&(t!=='eocr'||s.pw)&&I>set*1.05){s.olt=(s.olt||0)+dt;if(s.olt>=lim){s.tripped=true;s.olt=0;log(`${el.props.tag} 過載跳脫（${I.toFixed(1)}A > 設定 ${set}A）`,true);}}else s.olt=Math.max(0,(s.olt||0)-dt);});
  if(power){rt.at=(rt.at||0)+dt;if(rt.at>=0.2||!dt){rt.at=0;ampThru(N);wireAmps(N);}wireHeat(dt);}
  M.els.forEach(el=>{const t=el.type,s=S(el.id);if(!power){s.mt=0;s.wt=0;s.nt=0;return;}
    if(/^mtr[612]?$/.test(t)&&!s.burnt){const I=motorAmp(el),r0=t==='mtr6'?(HPA[el.props.hp||1]||3.6):ratedAmp(el)||1;if(s.run&&I>r0*1.15){s.mt=(s.mt||0)+dt;if(s.mt>=(I>r0*4?6:15)){s.burnt=true;s.mt=0;log(`${el.props.tag} 馬達過熱燒毀（${I.toFixed(1)}A，額定 ${r0.toFixed(1)}A，沒有保護跳脫）`,true);}}else s.mt=Math.max(0,(s.mt||0)-dt);}
    else if(t==='mc'){const amp=+el.props.amp||24,I=s.act?Math.max(...['T1','T2','T3'].map(x=>lineAmp(N,KE(el.id,x)))):0;s.i=I;if(!s.weld&&I>amp*1.1){s.wt=(s.wt||0)+dt;if(s.wt>=5){s.weld=true;s.wt=0;log(`${el.props.tag} 主接點熔著（${I.toFixed(1)}A 超過額定 ${amp}A），線圈斷電也跳不開`,true);}}else s.wt=Math.max(0,(s.wt||0)-dt);}
    else if((t==='fuse'||t==='fuse3')&&!s.blown){const fa=+el.props.amp||(t==='fuse'?2:15),I=s.ia||0;s.i=I;
      if(I>fa*1.5){s.nt=(s.nt||0)+dt;if(s.nt>=(I>fa*5?0.05:I>fa*2.5?1.5:10)){s.blown=true;s.nt=0;log(`${el.props.tag} 熔斷（${I.toFixed(2)}A 超過 ${fa}A）`,true);}}else s.nt=Math.max(0,(s.nt||0)-dt);}
    else if(t==='mpcb'&&DEF[t].closed(s)){const ir=mpIr(el),I=s.ia||0;s.i=I;if(I>ir*13){s.tripped=true;s.nt=0;log(`${el.props.tag} 短路瞬時跳脫（${I.toFixed(1)}A）`,true);}else if(I>ir*1.2){s.nt=(s.nt||0)+dt;if(s.nt>=(I>ir*7.2?1:I>ir*3?3:8)){s.tripped=true;s.nt=0;log(`${el.props.tag} 過載跳脫（${I.toFixed(1)}A 超過 Ir ${ir}A）`,true);}}else s.nt=Math.max(0,(s.nt||0)-dt);}
    else if(/^(nfb|elb)/.test(t)&&DEF[t].closed&&DEF[t].closed(s)){const at=+el.props.at||30,I=s.ia||0;s.i=I;if(I>at*1.25){s.nt=(s.nt||0)+dt;if(s.nt>=(I>at*8?0.05:I>at*3?2:8)){s.tripped=true;s.nt=0;log(`${el.props.tag} 過載跳脫（${I.toFixed(1)}A 超過 ${at}AT）`,true);}}else s.nt=Math.max(0,(s.nt||0)-dt);}});
  M.els.forEach(el=>{if(el.type!=='wm')return;const s=S(el.id);s.p=power?voltOf(phaseAt(N,KE(el.id,'L2')),phaseAt(N,KE(el.id,'N2')))*lineAmp(N,KE(el.id,'L2'))/1000:0;});
  M.els.forEach(el=>{if(el.type!=='kwh')return;const s=S(el.id);if(!power){s.p=0;return;}const v=voltOf(phaseAt(N,KE(el.id,'L2')),phaseAt(N,KE(el.id,'N2')));s.p=v*lineAmp(N,KE(el.id,'L2'))/1000;s.kwh=(s.kwh||0)+s.p*dt/6;s.ang=(s.ang+s.p*dt*120)%360;});
  M.els.forEach(el=>{const s=S(el.id);if(el.type==='ct')s.i=power?lineAmp(N,KE(el.id,'P1')):0;else if(el.type==='eocr')s.i=power?lineAmp(N,KE(el.id,'L1')):0;});
  M.els.forEach(el=>{if(el.type!=='am'&&el.type!=='dmm')return;const s=S(el.id);s.i=0;if(!power)return;const a=N.f(KE(el.id,el.type==='dmm'?'k':'1')),b=N.f(KE(el.id,el.type==='dmm'?'l':'2'));if(a===b)return;
    M.els.forEach(c=>{if(c.type!=='ct')return;const k=N.f(KE(c.id,'k')),l=N.f(KE(c.id,'l'));if(k===l)return;if((k===a&&l===b)||(k===b&&l===a))s.i+=S(c.id).i;});});
  /* 功率因數表：電壓 R S T 要齊、而且是同一組電源；電流從 k ℓ 接到的 CT 來。
     CT 穿的相要跟錶的 R 同相、錶的 R S T 要正相序，不然讀值錯（顯示相位不對）；k ℓ 接反讀成 LEAD */
  M.els.forEach(el=>{if(el.type!=='pfm'||!power)return;const s=S(el.id);const q=['R','S','T'].map(x=>phaseAt(N,KE(el.id,x)));
    if(!q.every(p=>p&&p!=='X')||new Set(q).size<3||new Set(q.map(grpOf)).size>1||!q.every(p=>'RST'.includes(p[0])))return;
    const mk=N.f(KE(el.id,'k')),ml=N.f(KE(el.id,'l'));if(mk===ml)return;let ct=null,rev=false;
    M.els.forEach(c=>{if(c.type!=='ct'||!S(c.id).i)return;const k=N.f(KE(c.id,'k')),l=N.f(KE(c.id,'l'));if(k===mk&&l===ml)ct=c;else if(k===ml&&l===mk){ct=c;rev=true;}});
    if(!ct)return;const cp=phaseAt(N,KE(ct.id,'P1'))||phaseAt(N,KE(ct.id,'P2'));const ix=p=>'RST'.indexOf(p[0]);
    const seqOK=(ix(q[1])-ix(q[0])+3)%3===1;if(!cp||cp[0]!==q[0][0]||!seqOK){s.bad=true;return;}
    s.pf=M.els.some(c=>c.type==='cap'&&S(c.id).on)?0.97:0.85;s.lead=rev;});
  rt.N=N;
}
function tripShort(N){
  const cand=M.els.filter(el=>DEF[el.type].prot!=null&&DEF[el.type].closed(S(el.id))&&DEF[el.type].poles(el).some(([a,b])=>N.short.has(N.f(KE(el.id,a)))||N.short.has(N.f(KE(el.id,b)))));
  cand.sort((a,b)=>DEF[a.type].prot-DEF[b.type].prot);
  rt.shorts++;
  const trip=el=>{const s=S(el.id),fz=el.type==='fuse'||el.type==='fuse3';if(fz)s.blown=true;else s.tripped=true;log(`短路！${el.props.tag} ${fz?'熔斷':'跳脫'}`,true);};
  for(const c of cand){const N2=nets({power:true,open:new Set([c.id])});if(!N2.short.size){trip(c);return;}}
  if(cand.length){cand.forEach(trip);return;}
  rt.killed=true;log('電源端直接短路，電源已切斷（點電源可復電）',true);
}

