/* ---------- 配線教學：直式電路圖（上 F1、下 F2，跟學校白板一樣） ----------
   電路寫法（每一行 rung 是一個陣列，由上往下）：
     接點  {k:'pb-b', t:'PB1', p:'1-2'}     k 用 LSYMG 的種類（a、b、pb-a、pb-b、th-a、th-b、tm-a、tm-b、to-a、to-b、fr-a、fr-b）
     負載  {k:'coil'|'lamp'|'bz', t:'MC1'}   負載下面還可以再串接點
     並聯  {par:[[...],[...]]}               每一支是一個陣列；支路裡有負載的話，那一支會一直往下接
                                              有負載的並聯後面還有東西：各支路在負載下面併起來，再往下串
   LDIA({rungs:[...], via:[{r:[行號...], c:{k:'th-b',t:'TH-RY',p:'95-96'}}], title})
     via：這幾行（要連在一起）下面先併在一起，經過 c 這個接點再到 F2（例如全部經過 TH-RY 的 b 接點）
   回傳 SVG 字串 */
const LD={CW:84,RH:62,J:0.22,std:'jis'};/* std：'jis' 日規、'iec' 歐規 */
const ldLoad=n=>!!n&&!n.par&&(/coil$/.test(n.k)||n.k==='lamp'||n.k==='bz');
/* 尺寸：w 欄數；pre 負載上面佔幾列；post 負載下面佔幾列；term 會不會接到 F2 */
function ldSize(n){
  if(Array.isArray(n)){let w=1,pre=0,post=0,term=false,after=false;
    n.forEach(it=>{const z=ldSize(it);w=Math.max(w,z.w);
      if(after){post+=it.par?z.pre:1;return;}
      if(ldLoad(it)){term=true;after=true;return;}
      if(it.par){pre+=z.pre;if(z.term){term=true;after=true;post=z.post+LD.J;}return;}
      pre+=1;});
    return {w,pre,post,term};}
  if(n.par){const zs=n.par.map(ldSize),term=zs.some(z=>z.term),mp=Math.max(...zs.map(z=>z.pre));
    return {w:zs.reduce((a,z)=>a+z.w,0),pre:mp+(term?LD.J:2*LD.J),post:Math.max(...zs.map(z=>z.post)),term};}
  return {w:1,pre:ldLoad(n)?0:1,post:0,term:ldLoad(n)};
}
/* 每個符號照畫的順序編號（LD.nodes），動畫時 LD.hl(第幾個) 回傳 'cur'（正在接）或 'done'（接好了）來上色 */
function ldSym(n,x,y){const i=(LD.nodes=LD.nodes||[]).push(n)-1,c=LD.hl?LD.hl(i,n):'',k=(n.k||'').replace(/[^a-z-]/g,'');
  /* 分上下兩半上色（Chang 2026-12-20：接上面只亮上面，下面接了下面才亮）：c＝'h-上-下'，各是 c（正在接）／d（接好了）／n（還沒） */
  if(/^h-/.test(c)){const [,t,b]=c.split('-'),S=ldSym0(n,x,y),cl={c:'cur',d:'done'},half=(v,ins)=>cl[v]?`<g class="ldhalf ld${cl[v]}" style="clip-path:inset(${ins})" aria-hidden="true">${S}</g>`:'';
    return `<g class="ldn k-${k}" data-i="${i}">${S}${half(t,'0 0 50% 0')}${half(b,'50% 0 0 0')}</g>`;}
  return `<g class="ldn k-${k}${c?' ld'+c:''}" data-i="${i}">${ldSym0(n,x,y)}</g>`;}
function ldSym0(n,x,y){/* 中心 (x,y)，直的 */
  const {RH}=LD;
  if(ldLoad(n)&&LD.std==='iec'){return `<g transform="translate(${x} ${y}) rotate(90) scale(${RH/60})">${LSYMG(n.k,'iec')}</g>`+(/coil$/.test(n.k)?`<text x="${x+22}"/* 往右一點，計時器外圈才不會壓到名稱 */ y="${y+4}" class="ldt">${n.t||''}</text>`:`<text x="${x+15}" y="${y+4}" class="ldt">${n.t||''}</text>`)+(n.p?`<text x="${x+15}" y="${y+16}" class="ldp">${n.p}</text>`:'');}
  if(ldLoad(n)){const r=15;
    let s=`<line x1="${x}" y1="${y-RH/2}" x2="${x}" y2="${y-r}"/><line x1="${x}" y1="${y+r}" x2="${x}" y2="${y+RH/2}"/><circle cx="${x}" cy="${y}" r="${r}" class="ldf"/>`;
    if(!/coil$/.test(n.k))[45,135,225,315].forEach(a=>{const c=Math.cos(a*Math.PI/180),q=Math.sin(a*Math.PI/180);s+=`<line x1="${x+c*(r+2)}" y1="${y+q*(r+2)}" x2="${x+c*(r+7)}" y2="${y+q*(r+7)}" stroke-width="1.2"/>`;});
    s+=`<text x="${x}" y="${y}" class="ldc">${n.t||''}</text>`;
    return s+(n.p?`<text x="${x+r+5}" y="${y+r+2}" class="ldp">${n.p}</text>`:'');}
  return `<g transform="translate(${x} ${y}) rotate(90) scale(${RH/60})">${LSYMG(n.k,LD.std)}</g>`+
    `<text x="${x+(/^pb/.test(n.k)?21:15)}" y="${y-3}" class="ldt">${n.t||''}</text>`+(n.p?`<text x="${x+15}" y="${y+11}" class="ldp">${n.p}</text>`:'');
}
const ldLc=n=>{const c=LD.hlN?LD.hlN(n):'';return c?` class="ldl${c}"`:'';};
function LDIA(spec){LD.nodes=[];
  /* 一邊畫一邊記電的節點：0＝F1 那條、1＝F2 那條；每條線記它屬於哪個節點（data-n），每個符號接在哪兩個節點（LD.G），第 2 章動作模擬用 */
  let nid=2;const nn=()=>nid++,G={E:[],W:[]},U=(a,b)=>{if(a!==b)G.W.push([a,b]);};
  const {CW,RH}=LD,J=LD.J*RH,rungs=spec.rungs,zs=rungs.map(ldSize),via=spec.via||[];
  const preMax=Math.max(1,...zs.map(z=>z.pre)),postMax=Math.max(0,...zs.map(z=>z.post));
  const top=34,loadY=top+preMax*RH+RH/2,bot=loadY+RH/2+postMax*RH+12,bot2=via.length?bot+RH+8:bot;
  let svg='',ends=[];const lines=[],ln=(a,b,c,d,n)=>{lines.push([a,b,c,d,n]);if(d===bot&&b!==bot&&a===c)ends.push(a);};
  const sym=(it,x,y,a,b)=>{G.E.push({n:it,a,b});svg+=ldSym(it,x,y);};
  function seq(s,cx,y,endY,a,endN){
    for(let i=0;i<s.length;i++){const it=s[i];
      if(it.par){const z=ldSize(it);let bx=cx-z.w*CW/2;const xs=it.par.map(b=>{const bw=ldSize(b).w,c=bx+bw*CW/2;bx+=bw*CW;return c;});
        ln(cx,y,cx,y+J,a);ln(xs[0],y+J,xs[xs.length-1],y+J,a);
        if(z.term){const rest=s.slice(i+1),jy=rest.length?loadY+RH/2+z.post*RH+J:endY,JN=rest.length?nn():endN;
          it.par.forEach((b,k)=>{const e=seq(b,xs[k],y+J,jy,a,JN);if(e.y<jy)ln(xs[k],e.y,xs[k],jy,e.n);U(e.n,JN);});
          if(!rest.length)return {y:endY,n:endN};
          ln(xs[0],jy,xs[xs.length-1],jy,JN);return post(rest,cx,jy,endY,JN,endN);}
        const out=nn(),es=it.par.map((b,k)=>seq(b,xs[k],y+J,endY,a,out)),ye=y+J+(z.pre-2*LD.J)*RH;
        es.forEach((e,k)=>{ln(xs[k],e.y,xs[k],ye,e.n);U(e.n,out);});ln(xs[0],ye,xs[xs.length-1],ye,out);ln(cx,ye,cx,ye+J,out);y=ye+J;a=out;continue;}
      if(ldLoad(it)){ln(cx,y,cx,loadY-RH/2,a);const m=nn();sym(it,cx,loadY,a,m);return post(s.slice(i+1),cx,loadY+RH/2,endY,m,endN);}
      const m=nn();sym(it,cx,y+RH/2,a,m);a=m;y+=RH;}
    return {y,n:a};}
  function post(rest,cx,y,endY,a,endN){rest.forEach(it=>{const m=nn();sym(it,cx,y+RH/2,a,m);a=m;y+=RH;});ln(cx,y,cx,endY,a);U(a,endN);return {y:endY,n:endN};}
  let x=46;const xs=[],vEnd={},vN={};via.forEach(v=>{vEnd[Math.max(...v.r)]=v;const q=nn();v.r.forEach(r=>vN[r]=q);v._n=q;});
  const inVia=new Set();via.forEach(v=>v.r.forEach(i=>inVia.add(i)));const rEnds=[];
  rungs.forEach((r,i)=>{const cx=x+zs[i].w*CW/2,endN=vN[i]!=null?vN[i]:1;xs.push(cx);ends=[];const e=seq(r,cx,top,bot,0,endN);if(e.y<bot)ln(cx,e.y,cx,bot,e.n);U(e.n,endN);rEnds[i]=ends.slice();x+=zs[i].w*CW;
    if(!inVia.has(i)&&bot2>bot)rEnds[i].forEach(ex=>ln(ex,bot,ex,bot2,1));
    if(vEnd[i]){const v=vEnd[i],xc=x+CW*0.35,x0=Math.min(...v.r.flatMap(k=>rEnds[k]));ln(x0,bot,xc,bot,v._n);sym(v.c,xc,bot+RH/2+4,v._n,1);ln(xc,bot+RH+4,xc,bot2,1);x+=CW*0.7;v.xc=xc;}});
  LD.G=G;
  const xe=Math.max(...xs,...via.map(v=>v.xc||0)),W=x+20,H=bot2+30,fuse=(y,t,ty)=>`<rect x="10" y="${y-6}" width="22" height="12" class="ldf"/><line x1="12" y1="${y+5}" x2="30" y2="${y-5}" stroke-width="1"/><text x="21" y="${ty}" class="ldt" text-anchor="middle">${t}</text>`;
  const bus=`<line x1="32" y1="${top}" x2="${xe}" y2="${top}" data-n="0"${ldLc(0)}/><line x1="32" y1="${bot2}" x2="${xe}" y2="${bot2}" data-n="1"${ldLc(1)}/><line x1="0" y1="${top}" x2="10" y2="${top}" data-n="0"/><line x1="0" y1="${bot2}" x2="10" y2="${bot2}" data-n="1"/>`+fuse(top,'F1',top-12)+fuse(bot2,'F2',bot2+22);
  const L=lines.map(([a,b,c,d,n])=>`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" data-n="${n}"${ldLc(n)}/>`).join('');
  return `<svg class="ldia" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="max-width:${W.toFixed(0)}px" role="img" aria-label="${spec.title||'電路圖'}"><g stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round">${bus}${L}${svg}</g></svg>`;
}
