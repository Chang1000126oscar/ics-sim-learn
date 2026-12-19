/* ===== 現場模擬：數值＋劇本積木 ===== */
const SCR_TOG=new Set(['ls','fs','ps','psw','tsw','door','px2','px3','reed','flow','pir','cds','tsw24','key']);
const SCR_PRESS=new Set(['pb','mcs','fts','ems','pull']);
const SCR_TRIP=new Set(['thr','thr2','eocr','e3','elr','ms','vfd']);
const SCR_MOTOR=/^(mtr|mtr6|mtr1|mtr2|dcm)$/;
const SCR_TMR=/^(tmr|tmr11|tmrf|tmrs|fr|twin|ydt)$/;
const scrField=el=>SCR_TOG.has(el.type)||SCR_PRESS.has(el.type)||SCR_TRIP.has(el.type)||el.type==='tank';
const isComp=el=>el&&el.type==='mtr'&&el.props&&el.props.load==='comp';
function scrStates(el){if(!el)return [['on','動作'],['off','不動作']];
  if(SCR_MOTOR.test(el.type))return [['on',isComp(el)?'運轉（打氣）':'運轉'],['off','停止'],['fwd','正轉'],['rev','反轉']];
  if(SCR_TMR.test(el.type))return [['coil','線圈通電'],['on','計時到（輸出）'],['off','輸出復歸']];
  if(SCR_TRIP.has(el.type))return [['trip','跳脫'],['off','正常']];
  if(el.type==='tank')return [['l0','水位低'],['l1','水位中'],['l2','水位高']];
  return [['on','動作'],['off','不動作']];}
function scrIs(el,st){const s=S(el.id);
  if(SCR_MOTOR.test(el.type)){const r=s.run===1;return st==='on'?r:st==='off'?!r:st==='fwd'?r&&s.dir>0:st==='rev'?r&&s.dir<0:false;}
  if(SCR_TMR.test(el.type)){return st==='coil'?!!s.en:st==='on'?!!s.out:!s.out;}
  if(SCR_TRIP.has(el.type)){const t=el.type==='vfd'?!!s.fault:!!s.tripped;return st==='trip'?t:!t;}
  if(el.type==='tank')return st==='l'+(s.lv||0);
  const a=!!(s.act||s.out||(s.on&&!s.tripped)||s.tog||s.pressed||s.lit);return st==='off'?!a:a;}
function scrSetOpts(el){if(!el)return [['1','動作'],['0','復歸']];if(SCR_TRIP.has(el.type))return [['1','跳脫'],['0','復歸']];if(el.type==='tank')return [['0','水位低'],['1','水位中'],['2','水位高']];
  if(SCR_PRESS.has(el.type))return [['1','壓下'],['0','放開']];return [['1','動作'],['0','復歸']];}
function scrCur(el){const s=S(el.id);return SCR_TRIP.has(el.type)?(el.type==='vfd'?+!!s.fault:+!!s.tripped):el.type==='tank'?(s.lv||0):SCR_PRESS.has(el.type)?+!!s.pressed:+!!s.tog;}
function scrApply(el,v,quiet){const s=S(el.id);v=+v;if(scrCur(el)===v)return;
  if(SCR_TRIP.has(el.type)){if(el.type==='vfd')s.fault=!!v;else s.tripped=!!v;}
  else if(el.type==='tank')s.lv=v;else if(SCR_PRESS.has(el.type))s.pressed=!!v;else s.tog=!!v;
  if(!quiet){const lb=(scrSetOpts(el).find(o=>+o[0]===v)||[,''])[1];log(`劇本：${el.props.tag} ${lb}`);}dirty=true;statDirty=true;scrDirty=true;}
/* 數值：器具內建（空壓機壓力、溫度、溫度感測器）＋自訂 */
function scrVars(){const out=[];M.els.forEach(e=>{if(isComp(e)){out.push([e.id+':p',e.props.tag+' 壓力','kg/cm²']);out.push([e.id+':t',e.props.tag+' 溫度','°C']);}else if(e.type==='tsen')out.push([e.id+':t',e.props.tag+' 溫度','°C']);});
  (M.vars||[]).forEach(v=>out.push(['u:'+v.n,v.n,v.u||'']));return out;}
function scrGet(k){if(!k)return 0;if(k.startsWith('u:')){const R=rt.scr;const v=(M.vars||[]).find(x=>'u:'+x.n===k);return R&&R.vals&&k in R.vals?R.vals[k]:(v?+v.v0||0:0);}
  const [id,f]=k.split(':'),s=S(+id);if(f==='p')return s.prs||0;if(f==='t')return s.temp==null?25:s.temp;return 0;}
function scrSetV(k,x){if(!k)return;x=Math.round(x*1000)/1000;if(k.startsWith('u:')){const R=rt.scr;if(R){R.vals=R.vals||{};R.vals[k]=x;}return;}
  const [id,f]=k.split(':'),s=S(+id),el=byId[+id];if(f==='p')s.prs=Math.max(0,Math.min(isComp(el)?+el.props.pmax||10:1e9,x));if(f==='t')s.temp=x;dirty=true;}
function scrCond(c){if(!c)return true;if(c.k==='var'){const a=scrGet(c.v),b=+c.n||0;return c.op==='>='?a>=b:c.op==='<='?a<=b:c.op==='>'?a>b:c.op==='<'?a<b:Math.abs(a-b)<1e-6;}
  const el=byId[c.el];return el?scrIs(el,c.st):false;}
let scrOpen=false,scrDirty=true;
function scrRules(){return M.script||(M.script=[]);}
function scrNorm(r){if(r.when.t==='state'){r.when={t:'cond',c:{k:'el',el:r.when.el,st:r.when.st}};}return r;}
function scrPhys(dt){M.els.forEach(e=>{if(!isComp(e))return;const s=S(e.id),p=e.props;if(s.prs==null)s.prs=0;if(s.temp==null)s.temp=25;
  if(s.run===1){s.prs=Math.min(+p.pmax||10,s.prs+(+p.prate||0.5)*dt);s.temp=Math.min(150,s.temp+(+p.trate||1.5)*dt);}
  else{s.prs=Math.max(0,s.prs-(+p.leak||0.1)*dt);s.temp=s.temp+(25-s.temp)*0.05*dt;}});}
function scrTick(dt){const R=rt.scr||(rt.scr={t:0,prev:{},thr:[],started:false,acc:{},vals:{}});
  if(!R.started){(M.vars||[]).forEach(v=>{R.vals['u:'+v.n]=+v.v0||0;});M.els.forEach(e=>{if(isComp(e)){const s=S(e.id);s.prs=+e.props.p0||0;s.temp=25;}});}
  R.t+=dt;scrPhys(dt);const rules=scrRules().map(scrNorm).filter(r=>r.on!==false);
  const spawn=r=>{if(R.thr.some(t=>t.r===r.id))return;R.thr.push({r:r.id,pc:0,until:null,n:0});scrDirty=true;};
  if(!R.started){R.started=true;rules.filter(r=>r.when.t==='start').forEach(spawn);}
  rules.forEach(r=>{const w=r.when;
    if(w.t==='cond'){const c=scrCond(w.c);if(c&&!R.prev[r.id])spawn(r);R.prev[r.id]=c;}
    else if(w.t==='every'){R.acc[r.id]=(R.acc[r.id]||0)+dt;if(R.acc[r.id]>=Math.max(.2,+w.sec||1)){R.acc[r.id]=0;spawn(r);}}
    else if(w.t==='while'){const c=scrCond(w.c);if(c!==R.prev[r.id])scrDirty=true;R.prev[r.id]=c;if(!c)return;
      r.acts.forEach(a=>{if(a.t==='rate')scrSetV(a.v,scrGet(a.v)+(+a.n||0)*dt);else if(a.t==='setv')scrSetV(a.v,+a.n||0);else if(a.t==='set'){const e=byId[a.el];if(e)scrApply(e,a.v,true);}});}});
  R.thr.forEach(th=>{if(th.rel&&R.t>=th.rel.at){const e=byId[th.rel.el];if(e){S(e.id).pressed=false;dirty=true;}th.rel=null;}});
  R.thr=R.thr.filter(th=>{const r=scrRules().find(x=>x.id===th.r);if(!r||r.when.t==='while')return false;let guard=0;
    while(th.pc<r.acts.length&&guard++<40){const a=r.acts[th.pc];
      if(a.t==='wait'){if(th.until==null)th.until=R.t+Math.max(0,+a.sec||0);if(R.t<th.until)break;th.until=null;th.pc++;continue;}
      if(a.t==='until'){if(!scrCond(a.c))break;th.pc++;continue;}
      if(a.t==='set'){const e=byId[a.el];if(e)scrApply(e,a.v);th.pc++;continue;}
      if(a.t==='press'){const e=byId[a.el];if(e){S(e.id).pressed=true;th.rel={el:e.id,at:R.t+.4};log(`劇本：按一下 ${e.props.tag}`);dirty=true;}th.pc++;th.until=null;continue;}
      if(a.t==='setv'){scrSetV(a.v,+a.n||0);th.pc++;continue;}
      if(a.t==='addv'||a.t==='rate'){scrSetV(a.v,scrGet(a.v)+(+a.n||0));th.pc++;continue;}
      if(a.t==='msg'){log('劇本：'+(a.text||''),!!a.warn);th.pc++;continue;}
      if(a.t==='loop'){th.n++;if(!r.acts.some(x=>(x.t==='wait'&&+x.sec>0)||x.t==='until')){th.pc=r.acts.length;break;}th.pc=0;scrDirty=true;break;}
      th.pc++;}
    if(th.pc!==th.lastPc){th.lastPc=th.pc;scrDirty=true;}
    return th.pc<r.acts.length||!!th.rel;});
  R.vt=(R.vt||0)+dt;if(R.vt>.25){R.vt=0;if(scrOpen)scrDirty=true;}
  if(scrDirty&&scrOpen)scrRender();}
const SCR_BLK={wait:'等待',until:'等到',set:'讓',press:'按一下',setv:'設定數值',addv:'改變數值',rate:'每秒改變',msg:'顯示訊息',loop:'重複執行'};
const SCR_CLS={wait:'ctl',until:'ctl',loop:'ctl',set:'mot',press:'snd',setv:'var',addv:'var',rate:'var',msg:'look'};
function scrElOpts(sel,filter){const els=M.els.filter(e=>!STRUCT.has(e.type)&&(!filter||filter(e)));if(!els.length)return '<option value="">（沒有可用的器具）</option>';
  return els.map(e=>`<option value="${e.id}"${+sel===e.id?' selected':''}>${esc(e.props.tag)}・${esc((isComp(e)?'空壓機':DEF[e.type].name||'').replace(/（.*?）/g,''))}</option>`).join('');}
function scrOpt(list,v){return list.map(([k,l])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${l}</option>`).join('');}
function scrVarOpts(v){const vs=scrVars();if(!vs.length)return '<option value="">（先在上面新增數值，或加入空壓機）</option>';return vs.map(([k,l,u])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}${u?'（'+esc(u)+'）':''}</option>`).join('');}
function scrCondUI(c,p){c=c||{k:'el'};let h=`<select data-k="${p}.k">${scrOpt([['el','器具'],['var','數值']],c.k)}</select>`;
  if(c.k==='var')h+=`<select data-k="${p}.v">${scrVarOpts(c.v)}</select><select data-k="${p}.op">${scrOpt([['>=','≥'],['<=','≤'],['>','＞'],['<','＜'],['=','＝']],c.op||'>=')}</select><input type="number" step="0.1" data-k="${p}.n" value="${c.n==null?0:c.n}">`;
  else h+=`<select data-k="${p}.el">${scrElOpts(c.el)}</select><select data-k="${p}.st">${scrOpt(scrStates(byId[c.el]),c.st)}</select>`;
  return h;}
const fmtV=x=>(Math.round(x*10)/10).toString();
function scrRender(){const box=document.getElementById('scrBody');if(!box)return;scrDirty=false;const R=rt.mode==='run'?rt.scr:null;
  const act=document.activeElement;if(act&&box.contains(act)&&(act.tagName==='INPUT'&&act.type!=='checkbox'))return;
  const vs=scrVars();
  let h=`<div class="scr-sec"><div class="scr-h">數值 <button class="scr-add" data-sact="newvar">＋ 自訂數值</button></div>`;
  h+=vs.length?`<div class="scr-vars">${vs.map(([k,l,u])=>{const uv=k.startsWith('u:')?(M.vars||[]).find(x=>'u:'+x.n===k):null;
      return `<div class="scr-var"><b>${esc(l)}</b>${uv?`<label>起始 <input type="number" step="0.1" data-vk="${esc(uv.n)}" data-vf="v0" value="${+uv.v0||0}"></label><label>單位 <input type="text" maxlength="8" data-vk="${esc(uv.n)}" data-vf="u" value="${esc(uv.u||'')}" style="width:56px"></label><button class="scr-x" data-sact="delvar" data-vk="${esc(uv.n)}">刪除</button>`:'<span class="sub">器具內建</span>'}<i>${R?fmtV(scrGet(k))+' '+esc(u):'—'}</i></div>`;}).join('')}</div>`
    :`<p class="scr-empty">加入「空壓機」會自動有壓力、溫度兩個數值；也可以自訂數值（例如水位、輸送帶位置）。</p>`;
  h+=`</div><div class="scr-sec"><div class="scr-h">劇本積木 <button class="scr-add" data-sact="newrule">＋ 新劇本</button></div>`;
  const rules=scrRules().map(scrNorm);
  if(!rules.length)h+=`<p class="scr-empty">用積木寫「當…發生 → 做什麼」，送電時自動執行。例如：當 PS1 壓力 ≥ 7 → 讓 PS1 動作；或「一直執行：當 AC1 運轉時，溫度每秒 +2」。</p>`;
  rules.forEach((r,ri)=>{const w=r.when,th=R&&R.thr.find(t=>t.r===r.id),live=th||(R&&w.t==='while'&&R.prev[r.id]);
    h+=`<div class="scr-rule${r.on===false?' off':''}" data-ri="${ri}"><div class="scr-rh"><label><input type="checkbox" data-sact="toggle"${r.on!==false?' checked':''}> 啟用</label><span>${live?`<i class="scr-live">${w.t==='while'?'持續中':'執行中'}</i>`:''}</span><button class="scr-x" data-sact="delrule" aria-label="刪除劇本">刪除</button></div>
      <div class="blk hat"><span>${w.t==='while'?'一直執行，當':'當'}</span><select data-k="when.t">${scrOpt([['cond','條件成立時'],['while','條件成立期間（持續）'],['start','送電開始時'],['every','每隔幾秒']],w.t)}</select>
      ${w.t==='cond'||w.t==='while'?scrCondUI(w.c,'when.c'):''}${w.t==='every'?`<input type="number" min="0.2" step="0.5" data-k="when.sec" value="${w.sec||1}"> 秒`:''}</div>`;
    r.acts.forEach((a,ai)=>{const run=th&&th.pc===ai;const ael=byId[a.el];let body='';
      if(a.t==='wait')body=`等待 <input type="number" min="0" step="0.5" data-k="sec" value="${a.sec}"> 秒`;
      else if(a.t==='until')body=`等到 ${scrCondUI(a.c,'c')}`;
      else if(a.t==='set')body=`讓 <select data-k="el">${scrElOpts(a.el,scrField)}</select><select data-k="v">${scrOpt(scrSetOpts(ael),a.v)}</select>`;
      else if(a.t==='press')body=`按一下 <select data-k="el">${scrElOpts(a.el,e=>SCR_PRESS.has(e.type))}</select>`;
      else if(a.t==='setv')body=`設定 <select data-k="v">${scrVarOpts(a.v)}</select> 為 <input type="number" step="0.1" data-k="n" value="${a.n||0}">`;
      else if(a.t==='addv')body=`把 <select data-k="v">${scrVarOpts(a.v)}</select> 改變 <input type="number" step="0.1" data-k="n" value="${a.n||0}">`;
      else if(a.t==='rate')body=`<select data-k="v">${scrVarOpts(a.v)}</select> 每秒改變 <input type="number" step="0.1" data-k="n" value="${a.n||0}">${w.t==='while'?'':'<em>（放在「持續」劇本才會一直變）</em>'}`;
      else if(a.t==='msg')body=`顯示訊息 <input type="text" data-k="text" value="${esc(a.text||'')}" maxlength="40">`;
      else if(a.t==='loop')body=`重複執行（從頭再跑一次）`;
      h+=`<div class="blk ${SCR_CLS[a.t]||'ctl'}${run?' run':''}" data-ai="${ai}">${body}<span class="blk-ops"><button data-sact="up" aria-label="上移">▲</button><button data-sact="down" aria-label="下移">▼</button><button data-sact="del" aria-label="刪除積木">✕</button></span></div>`;});
    const avail=w.t==='while'?['set','setv','rate']:Object.keys(SCR_BLK);
    h+=`<div class="scr-addrow">${avail.map(k=>`<button class="blk-add ${SCR_CLS[k]}" data-sact="add" data-t="${k}">＋${SCR_BLK[k]}</button>`).join('')}</div></div>`;});
  h+=`</div>`;box.innerHTML=h;}
function scrSave(){commit();}
function setPath(o,p,v){const ks=p.split('.');let x=o;for(let i=0;i<ks.length-1;i++){x[ks[i]]=x[ks[i]]||{};x=x[ks[i]];}x[ks[ks.length-1]]=v;return x;}
function scrDefCond(){const f=M.els.find(x=>!STRUCT.has(x.type));return {k:'el',el:f?f.id:null,st:f?scrStates(f)[0][0]:'on'};}
function scrInit(){const p=document.getElementById('scrPanel'),b=document.getElementById('scrBtn');if(!p||!b)return;
  const setOpen=v=>{scrOpen=v;p.hidden=!v;b.setAttribute('aria-pressed',String(v));if(v)scrRender();};
  b.onclick=()=>setOpen(!scrOpen);document.getElementById('scrClose').onclick=()=>setOpen(false);
  const body=document.getElementById('scrBody');
  body.addEventListener('click',e=>{const bt=e.target.closest('[data-sact]');if(!bt||bt.tagName==='INPUT')return;const a=bt.dataset.sact,rules=scrRules();
    if(a==='newvar'){M.vars=M.vars||[];let n='數值'+(M.vars.length+1);while(M.vars.some(v=>v.n===n))n+='′';M.vars.push({n,v0:0,u:''});scrSave();scrRender();return;}
    if(a==='delvar'){M.vars=(M.vars||[]).filter(v=>v.n!==bt.dataset.vk);scrSave();scrRender();return;}
    if(a==='newrule'){rules.push({id:Date.now().toString(36),on:true,when:{t:'cond',c:scrDefCond()},acts:[]});scrSave();scrRender();return;}
    const rEl=bt.closest('.scr-rule');if(!rEl)return;const r=rules[+rEl.dataset.ri];
    if(a==='delrule'){rules.splice(+rEl.dataset.ri,1);scrSave();scrRender();return;}
    if(a==='add'){const t=bt.dataset.t,f=M.els.find(scrField),pb=M.els.find(x=>SCR_PRESS.has(x.type)),v0=(scrVars()[0]||[''])[0];
      r.acts.push(t==='wait'?{t,sec:1}:t==='until'?{t,c:scrDefCond()}:t==='set'?{t,el:f?f.id:null,v:'1'}:t==='press'?{t,el:pb?pb.id:null}:(t==='setv'||t==='addv'||t==='rate')?{t,v:v0,n:t==='setv'?0:1}:t==='msg'?{t,text:''}:{t});scrSave();scrRender();return;}
    const bEl=bt.closest('.blk');if(!bEl)return;const i=+bEl.dataset.ai;
    if(a==='del')r.acts.splice(i,1);else if(a==='up'&&i>0)[r.acts[i-1],r.acts[i]]=[r.acts[i],r.acts[i-1]];else if(a==='down'&&i<r.acts.length-1)[r.acts[i+1],r.acts[i]]=[r.acts[i],r.acts[i+1]];
    scrSave();scrRender();});
  body.addEventListener('change',e=>{const t=e.target;
    if(t.dataset.vk&&t.dataset.vf){const v=(M.vars||[]).find(x=>x.n===t.dataset.vk);if(v){v[t.dataset.vf]=t.dataset.vf==='v0'?+t.value:t.value;scrSave();}scrRender();return;}
    if(t.dataset.sact==='toggle'){const r=scrRules()[+t.closest('.scr-rule').dataset.ri];r.on=t.checked;scrSave();scrRender();return;}
    const k=t.dataset.k;if(!k)return;const rEl=t.closest('.scr-rule');if(!rEl)return;const r=scrNorm(scrRules()[+rEl.dataset.ri]);
    let v=t.type==='number'?+t.value:t.value;const tgt=k.startsWith('when.')?r.when:r.acts[+t.closest('.blk').dataset.ai];const path=k.startsWith('when.')?k.slice(5):k;
    const last=path.split('.').pop();if(last==='el')v=+v;
    const holder=setPath(tgt,path,v);
    if(path==='t'&&(v==='cond'||v==='while')&&!tgt.c)tgt.c=scrDefCond();
    if(last==='k'){if(v==='var'){const vk=(scrVars()[0]||[''])[0];Object.assign(holder,{v:vk,op:'>=',n:0});}else Object.assign(holder,scrDefCond());}
    if(last==='el'&&'st' in holder)holder.st=scrStates(byId[v])[0][0];
    if(last==='el'&&tgt.t==='set'&&holder===tgt)tgt.v=scrSetOpts(byId[v])[0][0];
    scrSave();scrRender();});}

/* 空壓機：用三相電動機的電路，外觀換成空壓機 */
function compDraw(el,s){const run=s.run===1,P=s.prs||0,pm=+el.props.pmax||10,T=s.temp==null?25:s.temp,ang=-130+260*Math.min(1,P/pm),a=ang*Math.PI/180;
  return R(24,1,122,44,4)+L('M70 45V55M100 45V55')
   +`<rect x="18" y="56" width="70" height="44" rx="8" class="${run?'onf':'bx'}"/>`+[0,1,2,3,4].map(i=>`<path d="M${26+i*12} 60V96" stroke="rgba(0,0,0,.25)" stroke-width="3"/>`).join('')+TX(53,74,esc(el.props.tag),'nt',' font-size="11" style="font-weight:700"')+TX(53,91,run?'運轉中':'停止','nt',' font-size="9"')
   +`<rect x="10" y="112" width="150" height="50" rx="25" fill="#c7cdd2" stroke="#7d868e" stroke-width="1.2"/><path d="M30 112V162M140 112V162" stroke="#9aa1a7" stroke-width="1"/><rect x="30" y="162" width="10" height="12" fill="#6d737a"/><rect x="130" y="162" width="10" height="12" fill="#6d737a"/>`
   +`<path d="M88 78H112V100" fill="none" stroke="#7d868e" stroke-width="5"/>`
   +`<circle cx="132" cy="78" r="21" fill="#f4f5f2" stroke="#5c646b" stroke-width="2"/>`+[-130,-65,0,65,130].map(d=>{const r=d*Math.PI/180;return `<path d="M${132+15*Math.sin(r)} ${78-15*Math.cos(r)}L${132+19*Math.sin(r)} ${78-19*Math.cos(r)}" stroke="#333" stroke-width="1.2"/>`;}).join('')
   +`<path d="M132 78L${(132+15*Math.sin(a)).toFixed(1)} ${(78-15*Math.cos(a)).toFixed(1)}" stroke="#d93a30" stroke-width="2" stroke-linecap="round"/><circle cx="132" cy="78" r="2.5" fill="#333"/>`
   +`<text x="85" y="134" text-anchor="middle" style="font:700 11px var(--font-mono);fill:#222">${P.toFixed(1)} kg/cm²</text><text x="85" y="150" text-anchor="middle" style="font:600 10px var(--font-mono);fill:${T>80?'#c62828':'#333'}">${Math.round(T)} °C</text>`
   +tlabels(el);}
DEF.comp=Object.assign({},DEF.mtr,{name:'空壓機（三相）',tag:'AC',draw:(el,s)=>compDraw(el,s||{})});
{const md=DEF.mtr.draw;DEF.mtr.draw=function(el,s){return isComp(el)?compDraw(el,s):md.call(this,el,s);};}
