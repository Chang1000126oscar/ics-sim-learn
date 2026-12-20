/* ---------- geometry helpers ---------- */
function colTerms(top,bot,x0,yT,yB,p){const r=[];top.forEach((id,i)=>{if(id)r.push({id,x:x0+i*p,y:yT,dir:-1})});bot.forEach((id,i)=>{if(id)r.push({id,x:x0+i*p,y:yB,dir:1})});return r;}
function socketTerms(){return colTerms(['6','5','4','3'],['7','8','1','2'],16,14,146,29);}
/* 11P 底座（照歐姆龍 PF113A-E 端子圖，轉 180° 放）：3、9、4 在內排、墊高，出線跟外排一樣上下走，線從外排螺絲上面壓過去（同 MC 21/22） */
function sk11Terms(){return [{id:'8',x:16,y:14,dir:-1},{id:'7',x:45,y:14,dir:-1},{id:'6',x:74,y:14,dir:-1},{id:'5',x:103,y:14,dir:-1},{id:'4',x:103,y:52,dir:-1,over:'5',lx:-1},{id:'3',x:103,y:110,dir:1,over:'2',lx:-1},{id:'9',x:16,y:110,dir:1,over:'10',lx:1},{id:'10',x:16,y:146,dir:1},{id:'11',x:45,y:146,dir:1},{id:'1',x:74,y:146,dir:1},{id:'2',x:103,y:146,dir:1}];}
function mcCols(el){const t=['A1','L1','L2','L3','13','21'],b=['A2','T1','T2','T3','14','22'];if(el.props.aux){t.push('53','61','71','83');b.push('54','62','72','84');}return {t,b};}
/* t.ss：螺絲畫小一點（很窄的端子，例如歐規 UK 型一片 5.2 mm） */
function screw(t,sv){const k=t.ss||1,a=8*k,r=6*k,c=3*k;return `<rect x="${t.x-a}" y="${t.y-a}" width="${2*a}" height="${2*a}" rx="${2.5*k}" fill="#c3c8cc" stroke="#7d868e" stroke-width=".8"/><circle class="${sv?'tps':'tp'}" cx="${t.x}" cy="${t.y}" r="${r}"/><path class="${sv?'tpsx':'tpx'}" d="M${t.x-c} ${t.y}H${t.x+c}${t.slot?'':`M${t.x} ${t.y-c}V${t.y+c}`}"/>`;}/* t.slot：一字螺絲 */
const SILVER=new Set();
function tLbl(el,t){const c=el.props&&el.props.lbl&&el.props.lbl[t.id];return c!=null&&c!==''?c:(t.lbl!=null&&t.lbl!==''?t.lbl:t.id);}
function hasCustom(el){const p=el.props||{};return !!((p.pmap&&Object.keys(p.pmap).length)||(p.lbl&&Object.keys(p.lbl).length));}
const LC={R:'#e0453a',G:'#2fa35a',Y:'#f0b429',O:'#f07a1e',W:'#f4f4ef',K:'#1e2124'};
function lens(cx,cy,r,col,on){const c=LC[col]||LC.R;return (on?`<circle cx="${cx}" cy="${cy}" r="${r+7}" fill="${c}" opacity=".28"/>`:'')+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" fill-opacity="${on?1:.3}" stroke="${c}" stroke-width="2"/>`+`<circle cx="${cx-r*.35}" cy="${cy-r*.35}" r="${r*.28}" fill="#fff" opacity="${on?.55:.18}"/>`;}
const SKIN_EX=new Set(['mc','thr','thr2','tb','pe']);
function plate(el){if(SKIN_EX.has(el.type)||STRUCT.has(el.type))return '';const z=baseSize(el);return `<rect class="cs" x="0" y="0" width="${z.w}" height="${z.h}" rx="6"/>`;}
function sockBody(el,on,prog){const z=baseSize(el),W=z.w,H=z.h,n=/11/.test(el.type)?11:8,cx=W/2,cy=H/2,r=n===11?28:26;let pins='';
  for(let i=0;i<n;i++){const a=-Math.PI/2+(i+.5)/n*2*Math.PI;pins+=`<circle cx="${cx+r*.7*Math.cos(a)}" cy="${cy+r*.7*Math.sin(a)}" r="2.3" class="pk"/>`;}
  let arc='';if(prog>0&&prog<1){const a1=-Math.PI/2,a2=a1+prog*2*Math.PI-1e-4;arc=`<path class="onl" style="stroke-width:3" d="M${cx+(r+4)*Math.cos(a1)} ${cy+(r+4)*Math.sin(a1)}A${r+4} ${r+4} 0 ${prog>.5?1:0} 1 ${cx+(r+4)*Math.cos(a2)} ${cy+(r+4)*Math.sin(a2)}"/>`;}
  return R(1,1,W-2,H-2,3,'cs')
   +`<circle cx="${cx}" cy="${cy}" r="${r+2}" fill="var(--case2)" stroke="${on?'var(--on)':'#59626a'}" stroke-width="${on?2.6:1.2}"/>`+pins+`<circle cx="${cx}" cy="${cy}" r="${r*.28}" class="pk"/>`+`<rect x="${cx-2.5}" y="${cy+r*.2}" width="5" height="5" class="pk"/>`
   +`<circle cx="${cx-r-12}" cy="${cy}" r="4" class="pk"/><circle cx="${cx+r+12}" cy="${cy}" r="4" class="pk"/>`+arc;}
function sockText(el,a,b,bc){const W=baseSize(el).w,n=/11/.test(el.type);return TX(W/2,n?48:46,esc(el.props.tag),'clt',' font-size="9.5"');}
function tbLbl(el,i){const st=+el.props.start||1;if(el.props.lab==='num')return String(st+i-1);let k=st+i-2,t='';do{t=String.fromCharCode(65+k%26)+t;k=Math.floor(k/26)-1;}while(k>=0);return t;}
function pockets(el){return termsOf(el).filter(t=>!t.pin).map(t=>`<rect class="pk" x="${t.x-11}" y="${t.y-11}" width="22" height="22" rx="3"/>`).join('');}
function tlabels(el,cls){cls=cls||'ct';return termsOf(el).filter(t=>t.lbl!==''||(el.props.lbl&&el.props.lbl[t.id])).map(t=>{const L=esc(tLbl(el,t));if(t.lb)return `<text class="${cls}" x="${t.x}" y="${t.y+21}">${L}</text>`;if(t.la)return `<text class="${cls}" x="${t.x}" y="${t.y-13}">${L}</text>`;if(t.lx)return `<text class="${cls}" x="${t.x+t.lx*19}" y="${t.y+3}">${L}</text>`;if(t.vx!=null&&!t.only)return `<text class="${cls}" x="${t.x-t.vx*19}" y="${t.y+3}">${L}</text>`;return `<text class="${cls}" x="${t.x}" y="${t.dir<0?t.y+20:t.y-13}">${L}</text>`;}).join('');}
const R=(x,y,w,h,r,c)=>`<rect class="${c||'bx'}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||0}"/>`;
const L=(d,c)=>`<path class="${c||'bl'}" d="${d}"/>`;
const TX=(x,y,s,c,extra)=>`<text class="${c||'tg'}" x="${x}" y="${y}"${extra||''}>${s}</text>`;
function opBase(w){return R(2,58,w-4,48,4)+L(`M2 74H${w-2}`,'bm');}
function abMarks(n){return n?TX(21.5,69,'b','nt')+TX(59.5,69,'a','nt'):TX(32,69,'b','nt')+TX(80,69,'a','nt');}
const SWT=()=>colTerms([],['1','2','3','4'],12,0,94,19);

