/* ---------- meter ---------- */
function ohms(ka,kb){const N=nets({power:false});const ra=N.f(ka),rb=N.f(kb);if(ra===rb)return 0;
  const res=[];M.els.forEach(el=>{const L=DEF[el.type].loads;if(!L)return;L(el).forEach(([a,b,R])=>{const x=N.f(KE(el.id,a)),y=N.f(KE(el.id,b));if(x!==y)res.push([x,y,R]);});});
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
function meterReading(){const [a,b]=rt.probes;if(!a||!b||!byId[a[0]]||!byId[b[0]])return null;
  if(rt.mode==='run'){const N=rt.N||nets({power:true});const x=phaseAt(N,KEY(a[0],a[1])),y=phaseAt(N,KEY(b[0],b[1]));if(x==='X'||y==='X')return ['---','短路'];const dc=x&&x.indexOf('#')>=0&&(byId[+grpOf(x)]||{}).type==='sps';return [String(voltOf(x,y)),dc?'V DC':'V AC'];}
  return fmtOhm(ohms(KEY(a[0],a[1]),KEY(b[0],b[1])));}

