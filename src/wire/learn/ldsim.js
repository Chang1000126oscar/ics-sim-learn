/* ---------- 配線教學：電路圖動作模擬（第 2 章，Chang 2026-12-20：加入動作、更詳細） ----------
   直接用電路圖（LDIA 的 rungs/via）算：哪些接點通、哪些線圈通電，圖上即時上色，旁邊記下每一步為什麼。
   接點：pb 按鈕（按著才動作）、th 積熱（過載才動作）、tm 通電延時（通電滿 sec 秒才動作）、to 斷電延時（通電馬上動作，斷電後 sec 秒才復歸）、
         fr 閃爍（通電後 a 先通，每 sec 秒換一次）、其他 a/b＝跟著同名線圈（瞬時）。
   時間：spec.sim={T1:3,FR:6}（秒），沒寫的計時器 3 秒、FR 1 秒。 */
function ldsGraph(spec){let nid=2;const E=[],nn=()=>nid++,W=(a,b)=>{if(a!==b)E.push({w:1,a,b});};
  function seq(s,a,end){for(let i=0;i<s.length;i++){const it=s[i];
      if(it.par){const z=ldSize(it);
        if(z.term){const rest=s.slice(i+1),J=rest.length?nn():end;it.par.forEach(b=>{const o=seq(b,a,J);W(o,J);});if(!rest.length)return end;return post(rest,J,end);}
        const out=nn();it.par.forEach(b=>W(seq(b,a,out),out));a=out;continue;}
      const m=nn();E.push({n:it,a,b:m});if(ldLoad(it))return post(s.slice(i+1),m,end);a=m;}
    return a;}
  function post(rest,a,end){rest.forEach(it=>{const m=nn();E.push({n:it,a,b:m});a=m;});W(a,end);return end;}
  const vn={};(spec.via||[]).forEach(v=>{const x=nn();v.r.forEach(r=>vn[r]=x);E.push({n:v.c,a:x,b:1});});
  spec.rungs.forEach((r,i)=>{const end=vn[i]!=null?vn[i]:1;W(seq(r,0,end),end);});
  return E;}
const ldsBase=k=>(k||'').split('-').pop(),ldsDeco=k=>(k||'').includes('-')?k.split('-')[0]:'';
function ldsNew(spec){return {spec,E:ldsGraph(spec),why:{},t:0,pr:new Set(),trip:false,on:{},ton:{},toff:{},ever:{},log:[],last:null};}
function ldsSec(S,t,fr){const v=(S.spec.sim||{})[t];return v!=null?v:fr?1:3;}
function ldsAct(S,n){const t=n.t,d=ldsDeco(n.k);
  if(d==='pb')return S.pr.has(t);
  if(d==='th')return S.trip;
  if(d==='tm')return !!S.on[t]&&S.ton[t]>=ldsSec(S,t)-1e-9;
  if(d==='to')return !!S.on[t]||(S.ever[t]&&S.toff[t]<ldsSec(S,t)-1e-9);
  if(d==='fr')return !!S.on[t]&&Math.floor(S.ton[t]/ldsSec(S,t,1)+1e-9)%2===0;
  return !!S.on[t];}
function ldsClosed(S,n){if(ldLoad(n))return false;const a=ldsAct(S,n);return ldsBase(n.k)==='b'?!a:a;}
/* 從 F1（節點 0）、F2（節點 1）各自走得到哪些點（不能穿過負載）；par 記怎麼走過來的 */
function ldsReach(S,from){const seen=new Map([[from,null]]),q=[from];while(q.length){const x=q.shift();S.E.forEach(e=>{if(e.n&&ldLoad(e.n))return;if(!(e.w||ldsClosed(S,e.n)))return;
    [[e.a,e.b],[e.b,e.a]].forEach(([p,r])=>{if(p===x&&!seen.has(r)){seen.set(r,{from:x,e});q.push(r);}});});}return seen;}
function ldsPath(R,x){const L=[];let c=R.get(x);while(c){if(c.e.n)L.unshift(c.e.n);c=R.get(c.from);}return L;}
function ldsSolve(S){let ch=true,k=0,res={};while(ch&&k++<12){ch=false;const T=ldsReach(S,0),B=ldsReach(S,1);res={};
    S.E.forEach(e=>{if(!e.n||!ldLoad(e.n))return;const on=(T.has(e.a)&&B.has(e.b))||(T.has(e.b)&&B.has(e.a));res[e.n.t]=res[e.n.t]||(on?{p:ldsPath(T,T.has(e.a)?e.a:e.b).concat(ldsPath(B,B.has(e.b)?e.b:e.a).reverse())}:null);});
    Object.keys(res).forEach(t=>{const v=!!res[t];if(!!S.on[t]!==v){S.on[t]=v;ch=true;if(v){S.ton[t]=0;S.ever[t]=1;(S.why=S.why||{})[t]=res[t];}else S.toff[t]=0;}});}
  return res;}
const ldsNm=n=>{const d=ldsDeco(n.k),b=ldsBase(n.k);return `${n.t} ${d==='tm'?'通電延時 ':d==='to'?'斷電延時 ':d==='fr'?'閃爍 ':''}${b}${n.p?'（'+n.p+'）':''}`;};
/* 推進時間＋記下變化 */
function ldsStep(S,dt,cause){const before=ldsSnap(S);if(dt){S.t+=dt;Object.keys(S.on).forEach(t=>{if(S.on[t])S.ton[t]=(S.ton[t]||0)+dt;else S.toff[t]=(S.toff[t]||0)+dt;});}
  ldsSolve(S);const after=ldsSnap(S),ev=[];
  Object.keys(after.l).forEach(t=>{if(before.l[t]!==after.l[t]){const n=S.E.find(e=>e.n&&e.n.t===t&&ldLoad(e.n)).n,lamp=n.k==='lamp',bz=n.k==='bz';
    ev.push(after.l[t]?`${t} ${lamp?'亮':bz?'響':'線圈通電'}${S.why[t]&&S.why[t].p.length?`：經過 ${S.why[t].p.map(ldsNm).join(' → ')}`:''}`:`${t} ${lamp?'滅':bz?'停':'線圈斷電（復歸）'}`);}});
  const cc=[];S.E.forEach(e=>{if(!e.n||ldLoad(e.n))return;const k=S.E.indexOf(e);if(before.c[k]!==after.c[k]&&!/^pb|^th/.test(e.n.k))cc.push(`${ldsNm(e.n)} ${after.c[k]?'接通':'打開'}`);});
  const uniq=[...new Set(cc)];
  if(cause||ev.length||uniq.length)S.log.unshift({t:S.t,h:cause||'',items:ev.concat(uniq)});S.log=S.log.slice(0,12);}
function ldsSnap(S){const l={},c={};S.E.forEach((e,k)=>{if(!e.n)return;if(ldLoad(e.n))l[e.n.t]=!!S.on[e.n.t];else c[k]=ldsClosed(S,e.n);});return {l,c};}
/* 圖上上色：負載通電 on、接點接通 cl */
function ldsHl(S){return (i,n)=>{if(!n)return '';if(ldLoad(n))return S.on[n.t]?'on':'';return ldsClosed(S,n)?'cl':'';};}
function ldsTimers(S){const out=[];const seen=new Set();S.E.forEach(e=>{const n=e.n;if(!n)return;const d=ldsDeco(n.k);if(!/tm|to|fr/.test(d)||seen.has(n.t+d))return;seen.add(n.t+d);const s=ldsSec(S,n.t,d==='fr');
    if(d==='tm'&&S.on[n.t])out.push(`${n.t} 通電延時 ${Math.min(S.ton[n.t],s).toFixed(1)} / ${s} 秒`);
    if(d==='to'&&!S.on[n.t]&&S.ever[n.t]&&S.toff[n.t]<s)out.push(`${n.t} 斷電延時 ${S.toff[n.t].toFixed(1)} / ${s} 秒`);
    if(d==='fr'&&S.on[n.t])out.push(`${n.t} 每 ${s} 秒換一次`);});return out;}
