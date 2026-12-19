/* ---------- union-find nets ---------- */
function nets(o){
  const par=new Map();
  const f=k=>{let r=k,p;while((p=par.get(r))!==undefined&&p!==r)r=p;if(p===undefined)par.set(r,r);let c=k;while(c!==r){const n=par.get(c);par.set(c,r);c=n;}return r;};
  const u=(a,b)=>{const x=f(a),y=f(b);if(x!==y)par.set(x,y);};
  M.wires.forEach(w=>{if(o.openW&&o.openW.has(w.id))return;if(rt.wburn&&rt.wburn.has(w.id))return;u(KEY(w.a[0],w.a[1]),KEY(w.b[0],w.b[1]));});
  M.els.forEach(el=>{termsOf(el).forEach(t=>f(KE(el.id,t.id)));const sw=DEF[el.type].sw;if(sw)sw(el,S(el.id),o).forEach(([a,b,c])=>{if(c)u(KE(el.id,a),KE(el.id,b));});});
  const ph=new Map();const inj=(k,p)=>{const r=f(k);if(!ph.has(r))ph.set(r,new Set());ph.get(r).add(p);};
  if(o.power&&!rt.killed){M.els.forEach(el=>{if(el.type==='src3')['R','S','T'].forEach(p=>inj(KE(el.id,p),p));else if(el.type==='src1'){inj(KE(el.id,'L'),'L#'+el.id);inj(KE(el.id,'N'),'N#'+el.id);}else if(el.type==='src4'){['R','S','T'].forEach(p=>inj(KE(el.id,p),p));inj(KE(el.id,'N'),'N#'+el.id);}});
    const xfs=M.els.filter(e=>e.type==='xf'||e.type==='pt'),done=new Set();
    for(let pass=0;pass<3;pass++)xfs.forEach(el=>{if(done.has(el.id))return;const a=ph.get(f(KE(el.id,'P1'))),b=ph.get(f(KE(el.id,'P2')));
      if(a&&b&&a.size===1&&b.size===1){const x=[...a][0],y=[...b][0];if(x!==y){done.add(el.id);inj(KE(el.id,'S1'),'a#'+el.id);inj(KE(el.id,'S2'),'b#'+el.id);}}});
    M.els.forEach(el=>{if(el.type!=='sps')return;const a=ph.get(f(KE(el.id,'L'))),b=ph.get(f(KE(el.id,'N')));if(a&&b&&a.size===1&&b.size===1&&[...a][0]!==[...b][0]){inj(KE(el.id,'+V'),'+#'+el.id);inj(KE(el.id,'0V'),'-#'+el.id);}});
    M.els.forEach(el=>{if(el.type!=='vfd')return;const c=vfdCmd(el,k=>{const v=ph.get(f(k));return v&&v.size===1?[...v][0]:(v?'X':null);},f);
      if(c.ok&&c.cmd){const g='#v'+el.id;inj(KE(el.id,'U'),'R'+g);inj(KE(el.id,'V'),(c.cmd>0?'S':'T')+g);inj(KE(el.id,'W'),(c.cmd>0?'T':'S')+g);}});}
  const short=new Set();ph.forEach((v,r)=>{if(v.size>1)short.add(r);});
  return {f,ph,short};
}
function phaseAt(N,k){const r=N.f(k);if(N.short.has(r))return 'X';const s=N.ph.get(r);return s?[...s][0]:null;}
function powered(N,id,a,b){const x=phaseAt(N,KE(id,a)),y=phaseAt(N,KE(id,b));return !!(x&&y&&x!=='X'&&y!=='X'&&x!==y);}
function vfdCmd(el,phg,f){const ps=['R','S','T'].map(t=>phg(KE(el.id,t)));const inok=ps.every(p=>p&&p.length===1&&'RST'.includes(p))&&new Set(ps).size===3;
  const com=f(KE(el.id,'COM')),fw=f(KE(el.id,'FWD'))===com,rv=f(KE(el.id,'REV'))===com;const cmd=fw&&!rv?1:rv&&!fw?-1:0;return {inok,ok:inok&&!S(el.id).fault,cmd};}
function hzOf(p){const g=p?grpOf(p):'';if(g[0]==='v'){const e=byId[+g.slice(1)];return e?(+e.props.hz||60):60;}return 60;}
function lineV(){const e=M.els.find(x=>x.type==='src4');return e?(e.props.v==='220/127'?220:380):220;}
const COILV=['mc','ms','ry8','ry11','ry14','tmr','tmrf','tmrs','tmr11','ydt','fr','twin','ratchet','kp','cnt','ar','fls','tc','pl','sv','brake','sol'];
function isDC(p){if(!p||p.indexOf('#')<0)return false;const e=byId[+grpOf(p)];return !!(e&&e.type==='sps');}
function coilOn(N,el,a,b){const s=S(el.id);if(s.burnt)return false;const x=phaseAt(N,KE(el.id,a)),y=phaseAt(N,KE(el.id,b));if(!x||!y||x==='X'||y==='X'||x===y){s.low=false;return false;}
  const v=voltOf(x,y),r=el.props.vr||'AC220',rv=+r.slice(2),rdc=r.slice(0,2)==='DC';if(!v){s.low=false;return false;}
  if(isDC(x)!==rdc){if(!s.low)log(`${el.props.tag} 是 ${r} 線圈，接到 ${isDC(x)?'直流':'交流'} 不會動作`,true);s.low=true;return false;}
  if(v>rv*1.3){s.burnt=true;log(`${el.props.tag} 線圈燒毀（${r} 接到 ${v}V）`,true);return false;}
  if(v<rv*0.8){if(!s.low)log(`${el.props.tag} 電壓不足（${r} 只有 ${v}V），吸不住`,true);s.low=true;return false;}
  s.low=false;return true;}
function grpOf(p){return p.indexOf('#')>=0?p.split('#')[1]:'RST';}
function voltOf(p,q){if(!p||!q||p==='X'||q==='X'||p===q)return 0;const g=grpOf(p),gq=grpOf(q);const isN=(x,gg)=>x[0]==='N'&&byId[+gg]&&byId[+gg].type==='src4';
  if((g==='RST'&&isN(q,gq))||(gq==='RST'&&isN(p,g)))return Math.round(lineV()/1.732);
  if(g!==gq)return 0;if(g==='RST')return lineV();if(g[0]==='v')return Math.round(220*hzOf(p)/60);const el=byId[+g];if(el&&el.type==='sps')return 24;if(!el)return 0;return el.type==='src1'?(+el.props.v||220):(+el.props.vs||110);}
function phCol(p){if(PHV[p])return PHV[p];const c=p[0];if(PHV[c])return PHV[c];return c==='+'?'var(--phR)':c==='-'?'var(--phT)':c==='L'?'var(--phR)':c==='N'?'var(--phN)':c==='a'?'var(--phS)':'var(--phT)';}
const HPA={0.5:2.0,1:3.6,2:6.6,3:9.6,5:15,7.5:22,10:28};
function ratedAmp(el){const s=S(el.id),t=el.type,b=HPA[el.props.hp||1]||3.6;if(t==='mtr')return b;if(t==='mtr6')return s.mode==='Y'?b/3:b;if(t==='mtr2')return s.mode==='L'?2.4:4.8;if(t==='mtr1')return 3.0;return 0;}
function mcChanged(el){M.wires.forEach(w=>{if(w.a[0]===el.id||w.b[0]===el.id)delete w.pts;});const th=mountedOn(el,'bottom');if(th&&!thFits(th,el)){th.props.host=null;th.y+=40;toast(`${th.props.tag} 跟 ${mcModel(el).m} 對不上，已經拆下來（要用 ${thForMc(el)}）`,true);}
  const sa=M.els.find(e=>e.type==='auxs'&&e.props.host===el.id);if(sa&&miLeft(el)){sa.props.host=null;sa.y+=40;toast(`${sa.props.tag} 拆下來了：這顆 MC 左側有本體接點`,true);}
  const ids=new Set(termsOf(el).map(q=>q.id));M.wires=M.wires.filter(w=>!((w.a[0]===el.id&&!ids.has(w.a[1]))||(w.b[0]===el.id&&!ids.has(w.b[1]))));syncMounts();}
function mcVA(a){a=mcAmpN(a);return a<=12?8:a<=26?10:a<=44?12:20;}
function coilVA(el){const t=el.type;if(t==='mc')return mcVA(el.props.amp);if(t==='ms')return 10;if(/^ry/.test(t))return 2;if(t==='sol'||t==='brake')return 20;if(t==='sv')return 10;return 3;}
function ldList(N){const r=[],live=k=>{const p=phaseAt(N,k);return !!p&&p!=='X';};
  M.els.forEach(el=>{const s=S(el.id),t=el.type,ts=AMPT[t];if(ts){const I=motorAmp(el);if(I>0)r.push({ks:ts.map(x=>KE(el.id,x)).filter(live),I,c:false});return;}
    const L=DEF[t].loads;if(!L||s.burnt)return;L(el).forEach(([a,b,Rr,k])=>{if(k!=='coil'&&k!=='lamp')return;const ka=KE(el.id,a),kb=KE(el.id,b),v=voltOf(phaseAt(N,ka),phaseAt(N,kb));if(!(v>0))return;r.push({ks:[ka,kb],I:k==='coil'?coilVA(el)/v:v/Rr,c:true});});});return r;}
function ampThru(N){const L=ldList(N);M.els.forEach(el=>{const d=DEF[el.type];if(d.prot==null)return;const s=S(el.id);if(!d.closed(s)||!L.length){s.ia=0;s.ic=0;return;}
  const N2=nets({power:true,open:new Set([el.id])});let I=0,C=0;L.forEach(l=>{if(l.ks.some(k=>{const p=phaseAt(N2,k);return !p||p==='X';})){I+=l.I;if(l.c)C+=l.I;}});s.ia=I;s.ic=C;});}
/* 每條線實際流過多少電流：把那條線拿掉，看哪些負載會沒電。只算「總負載電流有可能超過它線徑」的線，負載沒變就不重算 */
function wireAmps(N){const L=ldList(N),tot=L.reduce((a,l)=>a+l.I,0);rt.wi=rt.wi||{};const C=M.wires.filter(w=>!(rt.wburn&&rt.wburn.has(w.id))&&tot>(WAMP[w.sz||'1.25']||12));
  const sig=L.map(l=>l.ks.join(',')+':'+l.I.toFixed(2)).join('|')+'#'+C.map(w=>w.id).join(',');if(sig===rt.wsig)return;rt.wsig=sig;rt.wi={};
  C.forEach(w=>{const N2=nets({power:true,openW:new Set([w.id])});let I=0;L.forEach(l=>{if(l.ks.some(k=>{const p=phaseAt(N2,k);return !p||p==='X';}))I+=l.I;});if(I>0)rt.wi[w.id]=I;});}
function wireHeat(dt){rt.wt=rt.wt||{};rt.whot=rt.whot||new Set();rt.wburn=rt.wburn||new Set();M.wires.forEach(w=>{if(rt.wburn.has(w.id))return;const I=(rt.wi||{})[w.id]||0,sz=w.sz||'1.25',cap=WAMP[sz]||12,r=I/cap,nm=()=>`${w.no?'線號 '+w.no+' ':''}${tname({el:w.a[0],t:w.a[1]})}↔${tname({el:w.b[0],t:w.b[1]})}`;
  if(r>1.05){rt.wt[w.id]=(rt.wt[w.id]||0)+dt;const th=r>3?.5:r>2?2:r>1.5?5:10;
    if(!rt.whot.has(w.id)&&rt.wt[w.id]>=th){rt.whot.add(w.id);log(`導線過熱：${nm()}，${sz}mm² 大約只能過 ${cap}A，現在 ${I.toFixed(1)}A（線徑太細）`,true);dirty=true;}
    if(rt.wt[w.id]>=th+(r>3?1:r>2?4:8)){rt.wburn.add(w.id);rt.whot.delete(w.id);delete rt.wi[w.id];rt.wsig=null;log(`導線燒斷：${nm()}，絕緣燒壞、線路斷開，要換成較粗的線`,true);dirty=true;}}
  else if(rt.wt[w.id]){rt.wt[w.id]=Math.max(0,rt.wt[w.id]-dt);if(!rt.wt[w.id]&&rt.whot.delete(w.id))dirty=true;}});}
function motorAmp(el){const s=S(el.id);if(el.type==='heater')return s.on?4.5:0;if(s.burnt)return 0;const k=(+el.props.load||100)/100;if(s.run===2&&/^mtr[62]?$/.test(el.type))return (HPA[el.props.hp||1]||3.6)*1.8*k;if(s.run!==1)return 0;return ratedAmp(el)*k;}
const AMPT={mtr2:['1U','1V','1W','2U','2V','2W'],mtr:['U','V','W'],mtr6:['U1','V1','W1','U2','V2','W2'],mtr1:['C','F','R'],heater:['1','2']};
function lineAmp(N,k){const r=N.f(k);let i=0;M.els.forEach(el=>{const ts=AMPT[el.type];if(!ts)return;if(ts.some(t=>N.f(KE(el.id,t))===r))i+=motorAmp(el);});return i;}

