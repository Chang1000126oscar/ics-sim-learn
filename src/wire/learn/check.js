/* ---------- 配線教學：動作測試 ----------
   照動作說明一步一步自動操作，檢查每一步之後器具的狀態。
   步驟 {say:'按 PB2', do:[動作...], exp:{MC1:1, PL1:0}}
     動作：['press','PB2'] 按著、['release','PB2'] 放開、['tap','PB2'] 按一下放開、
           ['trip','TH-RY'] 過載跳脫、['reset','TH-RY'] 復歸、['wait',秒]
     exp：1＝要動作（MC／電驛吸合、燈亮、蜂鳴器響），0＝不能動作
     alt:['PL1','PL2'] ＝這兩個要輪流亮；blink:['PL1'] ＝要一亮一暗（都會等約 4 秒取樣）
   lrnTest(steps) 回傳 {ok, i, msg}，結束後回到配線模式，器具狀態全部復原 */
function lrnTagEl(tag){const c=M.els.filter(e=>e.props&&e.props.tag===tag);return c.find(e=>!/^sk\d/.test(e.type))||null;}
function lrnState(el){if(!el)return null;const s=S(el.id),t=el.type;
  if(t==='pl'||t==='bz'){const N=nets({power:true});const ts=termsOf(el).map(q=>q.id);return powered(N,el.id,ts[0],ts[1])?1:0;}
  if(t==='tmr'||t==='tmrf'||t==='tmr11')return s.en?1:0;
  if(t==='fr')return s.en?1:0;
  return s.act?1:0;}
const lrnVerb=(el,v)=>{const t=el.type;if(t==='pl')return v?'亮':'滅';if(t==='bz')return v?'響':'不響';if(/^tmr|^fr$/.test(t))return v?'通電':'斷電';return v?'激磁（吸合）':'不動作';};
function lrnSettle(){for(let k=0;k<3;k++)solve(0);}
function lrnStep(dt){solve(dt);}
function lrnTest(steps){
  /* 送電前的檢查：違規（線壓器具、端子不合）照模擬器原本的規則擋 */
  const unplug=M.els.filter(e=>e.props&&e.props.plug&&PLUG[e.type]&&!hostOf(e));
  if(unplug.length)return {ok:false,i:-1,msg:`${unplug.map(e=>e.props.tag).join('、')} 還沒插到底座上。接好底座的線，再把它拖到底座上插好。`};
  const brk=M.els.filter(e=>/^(nfb|elb|mpcb)/.test(e.type)).map(e=>[e,S(e.id).on]);
  const why=[[railCross().size,'條線跨過鋁軌／鐵軌'],[lugBadCount(),'條線的壓接端子跟螺絲不合'],[bendBadCount(),'條線在壓接端子還沒結束就轉彎'],[exitBadCount(),'條線出線方向不對'],[bodyCrossCount(),'條線從器具或別條線的端子上面壓過去']].filter(([n])=>n).map(([n,t])=>`有 ${n} ${t}`);
  setMode('run');if(rt.mode!=='run')return {ok:false,i:-1,msg:(why.join('、')||'有違規的地方')+'（紅色的地方），不能送電。'};
  brk.forEach(([e])=>{S(e.id).on=true;});lrnSettle();
  let res={ok:true};
  try{
    for(let i=0;i<steps.length;i++){const st=steps[i];
      (st.do||[]).forEach(([v,a])=>{const el=lrnTagEl(a);
        if(v==='press'&&el){S(el.id).pressed=true;}
        else if(v==='release'&&el){S(el.id).pressed=false;}
        else if(v==='tap'&&el){S(el.id).pressed=true;lrnSettle();for(let k=0;k<4;k++)lrnStep(0.05);S(el.id).pressed=false;}
        else if(v==='trip'&&el){S(el.id).tripped=true;}
        else if(v==='reset'&&el){S(el.id).tripped=false;}
        else if(v==='wait'){const n=Math.round((+a||0)/0.05);for(let k=0;k<n;k++)lrnStep(0.05);}
        lrnSettle();});
      if(rt.killed||rt.shorts){res={ok:false,i,msg:`「${st.say}」的時候發生短路，保險絲燒斷了。檢查有沒有哪裡直接把 F1 和 F2 接在一起。`};break;}
      if(st.alt){const [a,b]=st.alt.map(lrnTagEl);if(!a||!b){res={ok:false,i,msg:`板子上找不到 ${st.alt.join('、')}。`};break;}
        let seenA=0,seenB=0,both=0;for(let k=0;k<80;k++){lrnStep(0.05);const x=lrnState(a),y=lrnState(b);if(x&&y)both++;if(x&&!y)seenA++;if(y&&!x)seenB++;}
        if(both){res={ok:false,i,msg:`「${st.say}」之後，${st.alt[0]} 和 ${st.alt[1]} 應該輪流亮，但它們同時亮了。`};break;}
        if(!seenA||!seenB){res={ok:false,i,msg:`「${st.say}」之後，${st.alt[0]} 和 ${st.alt[1]} 應該輪流亮，但${!seenA?st.alt[0]:st.alt[1]}一直沒亮。`};break;}}
      if(st.blink){const els=st.blink.map(lrnTagEl);if(els.some(e=>!e)){res={ok:false,i,msg:`板子上找不到 ${st.blink.join('、')}。`};break;}
        const on=els.map(()=>0),off=els.map(()=>0);for(let k=0;k<80;k++){lrnStep(0.05);els.forEach((e,j)=>{if(lrnState(e))on[j]++;else off[j]++;});}
        const j=els.findIndex((e,j)=>!on[j]||!off[j]);if(j>=0){res={ok:false,i,msg:`「${st.say}」的時候，${st.blink[j]} 應該一亮一暗，但它${on[j]?'一直亮著':'一直沒亮'}。`};break;}}
      const bad=[];Object.entries(st.exp||{}).forEach(([tag,v])=>{const el=lrnTagEl(tag);if(!el){bad.push(`板子上找不到 ${tag}`);return;}const now=lrnState(el);if(now!==v)bad.push(`${tag} 應該${lrnVerb(el,v)}，但是${lrnVerb(el,now)}`);});
      if(bad.length){res={ok:false,i,msg:`第 ${i+1} 步「${st.say}」之後：${bad.join('；')}。`};break;}}
  }catch(e){res={ok:false,i:-1,msg:'測試時出錯了：'+e.message};}
  M.els.forEach(el=>{const s=S(el.id);if(s){s.pressed=false;if(el.type==='thr')s.tripped=false;}});
  brk.forEach(([e,v])=>{S(e.id).on=v;});setMode('edit');rt.log=[];return res;
}
