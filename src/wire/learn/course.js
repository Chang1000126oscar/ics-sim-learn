/* ---------- 配線教學：課程內容（草稿，Chang 要改說明文字就改這個檔） ----------
   結構：LCOURSE = [章 { id, title, secs:[節 { id, title, pages:[頁], prac:練習 }] }]
   頁 { title, html, syms:[[符號種類, 標籤], ...] }   符號種類見 LSYM
   練習 { board:()=>電路資料, qs:[題目] }
     choice：{ type:'choice', sym:[種類,標籤], q, opts:[...], ans:正確選項編號, why }
     pick  ：{ type:'pick', sym:[種類,標籤], q, ans:[{type:器具類型, tag?:只接受這個名稱, t:[端子,端子]}], why, hint }
*/

/* 符號：跟畫圖模式同一套畫法（座標 -30～30，接點左右兩端在 ±30）
   LSYMG 回傳線條群組（給電路圖用），LSYM 包成一個小圖 */
function LSYMG(kind,std,flat){/* flat：第 1 章符號頁（橫放），文字另外擺正 */
  if(std==='jis')return LSYMJ(kind);
  /* 歐規＝IEC 60617（2026-12-20 查 IEC 官方資料庫 library.iec.ch 逐一對過）。
     下面座標照 IEC 圖的方向寫：電從上往下（引線在 x=0，y -30～30），操作記號在左邊；
     最後整組轉 -90 度變成橫的（給第 1 章符號頁），電路圖再轉 +90 度轉回直的，剛好跟 IEC 圖一樣。
     接點：S00227 a、S00229 b（沒有端點小圓圈）；按鈕 S00254（推的操作記號 S00171＝E 字形＋虛線）；
     積熱接點＝一般 a、b 接點（IEC 嚴格畫法：控制電路分開畫時不加記號，靠代號 TH-RY 95-96／97-98 對應主電路的熱元件 S00325）；限時 S00243～S00246（傘形＝降落傘：弧口朝接點＝通電延時，弧背朝接點＝斷電延時，a、b 都一樣）；
     線圈 S00305（長方形，長邊跟電線垂直）；通電延時線圈 S00312（旁邊一格打 ×）、斷電延時線圈 S00311（旁邊一格塗黑）；
     指示燈 S00965（圓圈打 ×）；蜂鳴器 S00973（半圓，平的那邊朝上，兩隻腳從圓弧那邊出來）。
     閃爍電驛：IEC 60617 沒有專用符號（2026-12-20 查過線圈的所有變化型 S00305～S00326 都沒有）。
     歐洲實際畫法＝一般線圈，用文字標明是閃爍電驛（Chang 2026-12-20 選這種）：線圈方框裡寫「FR」（Chang 2026-12-20 改，原本寫「閃爍」）；閃爍接點就畫一般 a、b。 */
  const L=(x1,y1,x2,y2,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w||1.6}"/>`;
  const P=(d,w,dash,fill)=>`<path d="${d}" stroke-width="${w||1.4}"${dash?` stroke-dasharray="${dash}"`:''} fill="${fill||'none'}"/>`;
  const f=v=>(+v.toFixed(2));
  let s='';const k=kind.split('-'),base=k[k.length-1],deco=k.length>1?k[0]:'';
  if(base==='a'||base==='b'){
    const A=base==='a',bx0=0,by0=12,tx=A?-7:8,ty=A?-12:-15;/* 可動片：下面那端固定，往上斜（a 往左、b 往右越過擋片） */
    const bx=y=>bx0+(tx-bx0)*(by0-y)/(by0-ty);/* 可動片在高度 y 的 x */
    s+=L(0,-30,0,-12)+L(0,12,0,30)+`<g class="${A?'mvia':'mvib'}">${L(bx0,by0,tx,ty,1.8)}</g>`;/* 可動片：模擬時繞下面的固定端轉（a 轉過去接通、b 轉開），Chang 2026-12-20：歐規不會動 */
    if(!A)s+=L(0,-12,7,-12,1.6);/* b 接點上面的擋片 */
    if(deco==='pb'){s+=`<g class="mvip">${P(`M-19 0H${f(bx(0))}`,1.2,'2.4 2')+P('M-15 -5H-19V5H-15',1.5)}</g>`;/* 按鈕的操作記號跟著往前推 */}
    /* 積熱（th）：照 IEC 嚴格畫法，就是一般 a、b 接點，靠代號 TH-RY 95-96／97-98 對應主電路的熱元件（Chang 2026-12-20 選嚴格畫法） */
    else if(deco==='tm'||deco==='to'){const r=6,h=1.4,on=deco==='tm',cx=on?-15:-21,ax=on?cx-Math.sqrt(r*r-h*h):cx+Math.sqrt(r*r-h*h);
      s+=P(`M${f(ax)} ${-h}H${f(bx(-h))}M${f(ax)} ${h}H${f(bx(h))}`,1.2)+P(on?`M${cx} ${-r}A${r} ${r} 0 0 0 ${cx} ${r}`:`M${cx} ${-r}A${r} ${r} 0 0 1 ${cx} ${r}`,1.5);}
  }else if(base==='coil'||base==='oncoil'||base==='offcoil'){
    s+=L(0,-30,0,-7)+L(0,7,0,30)+`<rect x="-14" y="-7" width="28" height="14" stroke-width="1.6" class="lsf"/>`;
    if(base!=='coil')s+=`<rect x="-14" y="-7" width="7" height="14" stroke-width="1.4" class="${base==='offcoil'?'lsk':'lsf'}"/>`+(base==='oncoil'?`<g class="lsx">${L(-14,-7,-7,7,1.1)+L(-7,-7,-14,7,1.1)}</g>`:'');}
  else if(base==='frcoil'){s+=L(0,-30,0,-7)+L(0,7,0,30)+`<rect x="-14" y="-7" width="28" height="14" stroke-width="1.6" class="lsf"/>`;
    if(!flat)s+=`<text class="lsx" x="0" y="0.5" style="stroke:none;fill:currentColor;font:700 6px sans-serif;text-anchor:middle;dominant-baseline:central">FR</text>`;/* 電路圖：轉回直的後字是正的 */
    else{const t=`<text class="lsx" x="0" y="0.5" style="stroke:none;fill:currentColor;font:700 6px sans-serif;text-anchor:middle;dominant-baseline:central">FR</text>`;
      return `<g stroke="currentColor" stroke-linecap="round" fill="none"><g transform="rotate(-90)">${s}</g></g><g transform="rotate(180)">${t}</g>`;}/* 符號頁：方框是直的，字直著寫（LSYM 會整組轉 180 度，這裡先轉回來） */}
  /* 主電路熱元件＝S00325（熱動電驛的操作元件）：跟線圈一樣的橫方框，電線穿進去、在框裡往旁邊折一下（熱效應記號 S00120） */
  else if(base==='heat'){s+=`<rect x="-14" y="-7" width="28" height="14" stroke-width="1.6" class="lsf"/>`+P('M0 -30V-3.5H7V3.5H0V30',1.6);}
  else if(base==='lamp'){s+=L(0,-30,0,-10)+L(0,10,0,30)+`<circle cx="0" cy="0" r="10" stroke-width="1.6" class="lsf"/>`+L(-7.07,-7.07,7.07,7.07,1.3)+L(7.07,-7.07,-7.07,7.07,1.3);}
  else if(base==='bz'){const y1=f(-6+Math.sqrt(81-16));/* 腳在 x=±4 碰到圓弧的高度 */
    /* 符號頁：只畫 IEC 原本的樣子（半圓、平的那邊朝上、兩隻腳從圓弧往下），不畫繞線；LSYM 會整組轉 180 度，這裡先轉回來 */
    if(flat){const yb=f(-8+Math.sqrt(100-25));return `<g transform="rotate(180)"><g stroke="currentColor" stroke-linecap="round" fill="none">${P('M-10 -8H10A10 10 0 0 1 -10 -8Z',1.6,'','var(--panel)')}${L(-5,yb,-5,14)}${L(5,yb,5,14)}</g></g>`;}
    /* 電路圖：兩隻腳在同一邊，要串進電路只能讓上面的線繞到左腳 */
    s+=P('M-9 -6H9A9 9 0 0 1 -9 -6Z',1.6,'','var(--panel)')+P(`M0 -30V-13H-14V14H-4V${y1}`,1.6)+P(`M4 ${y1}V14H0V30`,1.6);}
  return `<g stroke="currentColor" stroke-linecap="round" fill="none"><g transform="rotate(-90)">${s}</g></g>`;
}
/* 日規（學校白板的畫法）：
   電驛／MC 接點＝兩片平行板（a），b 再加一條斜線；按鈕、限時、閃爍、積熱的接點＝兩個小圓＋可動片，旁邊加記號
   （按鈕 T 字、限時 ▷、斷電延時 ◁、閃爍 ◇、積熱 ×）；線圈＝圓圈（裡面寫名稱）；指示燈、蜂鳴器＝圓圈加光芒 */
function LSYMJ(kind,tag){
  const L=(x1,y1,x2,y2,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w||1.6}"/>`;
  const P=(d,w,dash,fill)=>`<path d="${d}" stroke-width="${w||1.4}"${dash?` stroke-dasharray="${dash}"`:''} fill="${fill||'none'}"/>`;
  const O=(x)=>`<circle cx="${x}" cy="0" r="2.6" class="lsd"/>`;
  const T=(t)=>t?`<text x="0" y="0.5" class="lsin"${t.length>2?' style="font-size:6px"':''}>${t}</text>`:'';
  let s='';const k=kind.split('-'),base=k[k.length-1],deco=k.length>1?k[0]:'';
  /* 會動的部分包在 class="mv…" 裡，第 2 章動作模擬時用 CSS 移動（接點動作的樣子） */
  if((base==='a'||base==='b')&&!deco){s+=L(-30,0,-4,0)+L(4,0,30,0)+`<g class="mvl">${L(-4,-10,-4,10,2.2)}</g><g class="mvr">${L(4,-10,4,10,2.2)}</g>`;if(base==='b')s+=`<g class="mvs">${L(-11,10,11,-10,1.6)}</g>`;}
  else if(base==='a'||base==='b'){
    s+=L(-30,0,-12.6,0)+L(12.6,0,30,0)+O(-10)+O(10);
    /* 按鈕、限時、斷電延時、閃爍：一根可動片（槓），a 在小圓上面離開、b 在小圓下面貼著；記號畫在槓的外側 */
    if(deco==='pb'||deco==='tm'||deco==='to'||deco==='fr'){const A=base==='a',y=A?-6:2.8,o=A?-1:1;
      s+=`<g class="mv${A?'a':'b'}">`+L(-13,y,13,y,1.9);
      if(deco==='pb')s+=L(0,y,0,y-9,1.4);/* 按鈕的豎桿只比槓高一點（Chang 2026-12-20：太長） */
      /* 限時（通電延時）三角形尖端朝上、斷電延時尖端朝下；三角形底邊貼在槓上（Chang 2026-12-20） */
      else if(deco==='tm')s+=P(`M-4.5 ${y}L0 ${y-7.5}L4.5 ${y}Z`,1.5);
      else if(deco==='to')s+=P(`M-4.5 ${y}L0 ${y+7.5}L4.5 ${y}Z`,1.5);
      else s+=P(`M0 ${y-6}L5.5 ${y}L0 ${y+6}L-5.5 ${y}Z`,1.5);/* 閃爍：菱形中心在槓上（照 Chang 的圖） */
      s+='</g>';}
    else if(deco==='th'){/* 積熱（照 Chang 的圖）：b＝小圓下面一根貼著的槓、中間一個 ×；a＝從左邊小圓斜上去的可動片、上面畫一個 × */
      const X=(x,y,r,h)=>{h=h||r;return L(x-r,y-h,x+r,y+h,1.4)+L(x+r,y-h,x-r,y+h,1.4);};
      if(base==='b')s+=`<g class="mvb">${L(-12,2.8,12,2.8,1.9)+X(0,2.8,3.4)}</g>`;else s+=`<g class="mvt">${L(-10,-2.6,13,-12,1.9)+X(1.5,-7.3,2.4,3.6)}</g>`;/* × 窄一點、站正（Chang 2026-12-20） */}
    else{if(base==='a')s+=`<g class="mvt">${L(-10,-2.6,10,-11,2.2)}</g>`;else s+=L(-10,-2.6,12.5,3.5,2.2);}
  }else if(/coil$/.test(base)){s+=L(-30,0,-13,0)+L(13,0,30,0)+`<circle cx="0" cy="0" r="13" stroke-width="1.6" class="lsf lcf"/>`+T(tag);}
  else if(base==='heat'){/* 主電路的熱元件：線上一個方形凸起（學校主電路的畫法） */s+=P('M-30 0H-7V-9H7V0H30',1.6);}
  else if(base==='lamp'||base==='bz'){s+=L(-30,0,-11,0)+L(11,0,30,0)+`<circle cx="0" cy="0" r="11" stroke-width="1.6" class="lsf llf"/>`;
    s+='<g class="lray">';[45,135,225,315].forEach(a=>{const c=Math.cos(a*Math.PI/180),q=Math.sin(a*Math.PI/180);s+=L((c*13).toFixed(1),(q*13).toFixed(1),(c*18).toFixed(1),(q*18).toFixed(1),1.2);});s+='</g>';
    s+=T(tag||(base==='bz'?'BZ':''));}
  return `<g stroke="currentColor" stroke-linecap="round" fill="none">${s}</g>`;
}
/* 日規的線圈、燈、蜂鳴器：名稱寫在圓圈裡；歐規不寫，寫在下面 */
const LJIN=k=>/coil$|^(lamp|bz)$/.test(k);
function LSYM(kind,tag,std){
  const inside=std==='jis'&&LJIN(kind);
  const t=tag&&!inside?`<text x="0" y="26" text-anchor="middle" class="lst">${tag}</text>`:'';
  return `<svg class="lsym" viewBox="-36 -30 72 62" aria-hidden="true">${std==='jis'?LSYMJ(kind,inside?tag:''):`<g transform="rotate(180)">${LSYMG(kind,std,1)}</g>`/* 歐規橫放＝IEC 直的圖順時針轉 90 度：固定端在左、可動片往右上翹、操作記號在上面（一般課本的畫法，Chang 2026-12-20 指正） */}${t}</svg>`;
}

/* 底座腳位圖：照模擬器裡器具端子的實際位置畫，線圈、共點、a、b 用不同顏色 */
function LPIN(o){const ty=(typeof PLUG!=='undefined'&&PLUG[o.type])||o.type,d=DEF[ty];if(!d)return '';const el={id:0,type:ty,props:defaultProps(ty)};
  const ts=d.terms(el),z=d.size(el),role={};(o.coil||[]).forEach(t=>role[t]='c');(o.g||[]).forEach(([c,a,b])=>{role[c]='m';if(a)role[a]='a';if(b)role[b]='b';});
  let h=`<rect x="2" y="2" width="${z.w-4}" height="${z.h-4}" rx="10" class="lpbase"/><circle cx="${z.w/2}" cy="${z.h/2}" r="${Math.min(z.w,z.h)*.16}" class="lpk"/>`;
  if(o.links){/* 記法（照 Chang 的圖）：共點先延伸一段到分岔點，再分到 b（實線）和 a（虛線）；每一組不同顏色 */const P2={};ts.forEach(t=>P2[t.id]=t);const cx=z.w/2,cy=z.h/2,GC=['#d0453a','#e0b400','#4f8fd6'];
    (o.g||[]).forEach(([c,a2,b2],gi)=>{const C=P2[c];if(!C)return;const col=GC[gi%GC.length],bottom=C.y>cy+z.h*.3,J=bottom?{x:C.x,y:cy+z.h*.08}:{x:cx-z.w*.02,y:cy-z.h*.06},st=`style="stroke:${col}"`;
      h+=`<line x1="${C.x}" y1="${C.y}" x2="${J.x}" y2="${J.y}" class="lplk b" ${st}/>`;
      if(b2&&P2[b2])h+=`<line x1="${J.x}" y1="${J.y}" x2="${P2[b2].x}" y2="${P2[b2].y}" class="lplk b" ${st}/>`;
      if(a2&&P2[a2])h+=`<line x1="${J.x}" y1="${J.y}" x2="${P2[a2].x}" y2="${P2[a2].y}" class="lplk a" ${st}/>`;
      h+=`<circle cx="${J.x}" cy="${J.y}" r="3.5" style="fill:${col}"/>`;});}
  if(o.links&&(o.g||[]).length===2)h+=`<line x1="${z.w/2}" y1="10" x2="${z.w/2}" y2="${z.h-10}" style="stroke:#8a96a3;stroke-width:1.6;stroke-dasharray:5 5"/>`;/* 中間一條虛線，左右兩組分開（Chang 2026-12-20） */
  ts.forEach(t=>{const r=role[t.id]||'n';h+=`<circle cx="${t.x}" cy="${t.y}" r="12" class="lp${r}"/><text x="${t.x}" y="${t.y}" class="lpt">${t.id}</text>`;});
  const lg=[(o.coil?`<span class="lgc">線圈 ${o.coil.join('-')}</span>`:'')].concat((o.g||[]).map(([c,a,b],gi)=>`<span${o.links?` style="border-left:4px solid ${['#d0453a','#e0b400','#4f8fd6'][gi%3]};padding-left:5px"`:''}><i class="lgm">${c} 共點</i>${a?` <i class="lga">${c}-${a} ${o.an||'a'}</i>`:''}${b?` <i class="lgb">${c}-${b} ${o.bn||'b'}</i>`:''}</span>`)).join('');
  return `<div class="lpin${o.links?' big':''}"><svg viewBox="-12 -12 ${z.w+24} ${z.h+24}" aria-hidden="true">${h}</svg><div class="lpl"><b>${o.name||''}</b>${lg}</div></div>`;}

const LCOURSE=[
 {id:'1',title:'符號',secs:[
  {id:'1-1',title:'1-1 認識符號',pages:[
   {title:'a 接點、b 接點',syms:[['a','a 接點'],['b','b 接點']],
    html:`<p><b>a 接點（常開，NO）</b>：平常是<b>斷開</b>的，動作的時候才接通。</p>
<p><b>b 接點（常閉，NC）</b>：平常是<b>接通</b>的，動作的時候才斷開。</p>
<p class="ln">線路圖上畫的都是「還沒動作」的樣子。看到 b 接點畫成接通，是因為它平常就是通的。</p>`},
   {title:'按鈕開關 PB',syms:[['pb-a','ON'],['pb-b','OFF']],
    html:`<p>兩個小圓加一片可動片、中間一根往上；<b>a 的可動片在上面離開小圓，b 的可動片在下面貼著小圓</b>。都代表用手按。</p>
<p>按下去：a 接點接通、b 接點斷開；手放開就彈回來。</p>
<p>一般<b>靠近按鈕面的是 b 接點、遠離的是 a 接點</b>；如果不確定，請用電表量測。</p>
<p class="ln">常見用法：綠色 ON 用 a 接點啟動，紅色 OFF 用 b 接點停止。</p>`},
   {title:'電磁接觸器 MC、電力電驛 X',syms:[['coil','MC'],['a','MC'],['b','MC'],['coil','X'],['a','X'],['b','X']],
    html:`<p><b>線圈</b>畫圓圈，<b>圓圈裡寫器具名稱</b>（MC、X、T…）。實物端子是 <b>A1、A2</b>。線圈通電，MC 就吸合，所有接點一起動作。</p>
<p><b>主接點</b>：三極 a 接點（L1-T1、L2-T2、L3-T3），接在主電路、給馬達用。</p>
<p><b>輔助接點</b>：接在控制電路，常見 <b>13-14 是 a 接點、21-22 是 b 接點</b>。</p>
<p><b>電力電驛</b>（輔助電驛 X、R）的線圈、a 接點、b 接點<b>畫法跟 MC 一樣</b>，只是名稱不同。</p>
<p class="ln">重點：同一顆器具的線圈跟接點在圖上是<b>分開畫</b>的，靠同一個名稱（例如都叫 MC、都叫 X）對起來。</p>`},
   {title:'積熱電驛 TH-RY',syms:[['heat','TH-RY'],['th-b','TH-RY'],['th-a','TH-RY']],
    html:`<p><b>熱元件</b>串在主電路，馬達電流太大、太久就會發熱跳脫。</p>
<p>跳脫時接點動作：<b>95-96（b 接點）斷開</b>、<b>97-98（a 接點）接通</b>。</p>
<p><b>熱元件</b>（主電路）畫成線上一個方形凸起，三相的用虛線連起來。</p>
<p>熱動作的記號是接點上畫一個 <b>×</b>（b 接點是下面一根貼著的槓加 ×，a 接點是斜上去的可動片加 ×）。</p>
<p class="ln">歐規（IEC）：熱元件畫成方框、電線穿過去在框裡折一下；接點就畫<b>一般的 a、b 接點</b>，沒有特別記號，靠名稱 TH-RY 和端子號碼（95-96、97-98）分辨。</p>
<p class="ln">常見用法：95-96 串在控制電路讓它停機，97-98 接過載警報（燈或蜂鳴器）。</p>`},
   {title:'計時器 T',syms:[['coil','T','線圈'],['tm-a','T','通電延時 a'],['tm-b','T','通電延時 b'],['to-a','T','斷電延時 a'],['to-b','T','斷電延時 b']],
    html:`<p>計時器的<b>線圈</b>跟 MC 一樣畫圓圈，圓圈裡寫 T。</p>
<p>計時器的接點多一個記號代表<b>限時</b>：可動片（一根槓）上的<b>三角形</b>：<b>通電延時尖端朝上、斷電延時尖端朝下</b>，b 接點的槓在下面。線圈通電後，要等設定的時間到了才動作。<br>由左而右：線圈、通電延時 a、通電延時 b、斷電延時 a、斷電延時 b。</p>
<p>計時器另外還有<b>瞬時接點</b>，畫法跟一般接點一樣，線圈一通電就馬上動作。</p>`},
   {title:'閃爍電驛 FR',syms:[['frcoil','FR','線圈'],['fr-a','FR','閃爍 a'],['fr-b','FR','閃爍 b']],
    html:`<p><b>線圈</b>畫圓圈，圓圈裡寫 FR。</p>
<p><b>接點</b>：可動片（一根槓）中間一個<b>菱形</b>，a 的槓在上面、b 的槓在下面。</p>
<p>線圈通電後，兩組接點照設定的時間<b>輪流</b>通、斷。</p>
<p class="ln">歐規（IEC）沒有閃爍電驛專用的符號：線圈畫一般的長方形，方框裡寫「FR」標明是閃爍電驛；接點就畫一般的 a、b 接點，靠名稱 FR 分辨。</p>`},
   {title:'指示燈、蜂鳴器',syms:[['lamp','PL'],['bz','BZ']],
    html:`<p><b>指示燈</b>畫圓圈加光芒，<b>圓圈裡寫燈的名稱</b>（RL、GL、PL1…），實物端子是 <b>X1、X2</b>。</p>
<p><b>蜂鳴器</b>跟燈一樣畫圓圈加光芒，裡面寫 BZ。</p>
<p class="ln">常見顏色用法：紅燈運轉、綠燈停止、黃燈過載。以題目圖面為準。</p>`}],
   prac:{
    board:()=>tplPack(build((T,W)=>{T('mc','MC',0,0);T('thr','TH-RY',0,0);
      T('pb','OFF',0,0,{color:'R'});T('pb','ON',0,0,{color:'G'});T('pl','RL',0,0,{color:'R'});T('bz','BZ',0,0);}),[['MC','TH-RY'],['OFF','ON','RL','BZ']]),
    qs:[
     {type:'pick',sym:['pb-b','OFF'],q:'點出 OFF 按鈕這個接點的兩個端子。',ans:[{type:'pb',tag:'OFF',t:['1','2']}],why:'OFF 按鈕的 b 接點是 1-2。',hint:'這是按鈕的 b 接點。'},
     {type:'pick',sym:['coil','MC'],q:'點出這個線圈的兩個端子。',ans:[{type:'mc',t:['A1','A2']}],why:'MC 的線圈是 A1-A2。',hint:'圓圈是線圈，找 MC 上寫 A1、A2 的地方。'},
     {type:'pick',sym:['th-a','TH-RY'],q:'點出這個接點的兩個端子。',ans:[{type:'thr',t:['97','98']}],why:'積熱電驛的 a 接點是 97-98，過載時接通。',hint:'積熱電驛的 a 接點。'},
     {type:'pick',sym:['a','MC'],q:'點出 MC 上這個輔助接點的兩個端子。',ans:[{type:'mc',t:['13','14']}],why:'MC 的輔助 a 接點是 13-14。',hint:'不是主接點（L、T 開頭），是控制電路用的輔助接點。'},
     {type:'pick',sym:['b','MC'],q:'點出 MC 上這個輔助接點的兩個端子。',ans:[{type:'mc',t:['21','22']}],why:'MC 的輔助 b 接點是 21-22。',hint:'MC 的輔助 b 接點。'},
     {type:'pick',sym:['lamp','RL'],q:'點出這個指示燈的兩個端子。',ans:[{type:'pl',t:['X1','X2']}],why:'指示燈的端子是 X1-X2。',hint:'圓圈加光芒是指示燈。'},
     {type:'choice',sym:['b','X'],q:'這是什麼接點？',opts:['電驛 X 的 b 接點','電驛 X 的 a 接點','按鈕的 b 接點','積熱電驛的 b 接點'],ans:0,why:'兩片平行板是電驛／MC 的接點，多一條斜線就是 b。按鈕、積熱電驛是兩個小圓加一根槓。'},
     {type:'choice',sym:['pb-b','OFF'],q:'這是什麼接點？',opts:['按鈕的 b 接點','按鈕的 a 接點','通電延時 b 接點','電驛的 b 接點'],ans:0,why:'中間一根豎桿是按鈕；槓在下面貼著小圓是 b。'},
     {type:'choice',sym:['tm-a','T'],q:'這是計時器的哪一種接點？',opts:['通電延時 a 接點','通電延時 b 接點','斷電延時 a 接點','斷電延時 b 接點'],ans:0,why:'三角形尖端朝上是通電延時；槓在上面離開小圓是 a。'},
     {type:'choice',sym:['tm-b','T'],q:'這是計時器的哪一種接點？',opts:['通電延時 a 接點','通電延時 b 接點','斷電延時 a 接點','斷電延時 b 接點'],ans:1,why:'三角形尖端朝上是通電延時；槓在下面貼著小圓是 b。'},
     {type:'choice',sym:['to-a','T'],q:'這是計時器的哪一種接點？',opts:['通電延時 a 接點','通電延時 b 接點','斷電延時 a 接點','斷電延時 b 接點'],ans:2,why:'三角形尖端朝下是斷電延時；槓在上面離開小圓是 a。'},
     {type:'choice',sym:['to-b','T'],q:'這是計時器的哪一種接點？',opts:['通電延時 a 接點','通電延時 b 接點','斷電延時 a 接點','斷電延時 b 接點'],ans:3,why:'三角形尖端朝下是斷電延時；槓在下面貼著小圓是 b。'},
     {type:'choice',sym:['fr-a','FR'],q:'這是什麼接點？',opts:['閃爍 a 接點','閃爍 b 接點','通電延時 a 接點','斷電延時 a 接點'],ans:0,why:'槓中間菱形是閃爍電驛；槓在上面是 a。'},
     {type:'choice',sym:['fr-b','FR'],q:'這是什麼接點？',opts:['閃爍 a 接點','閃爍 b 接點','通電延時 b 接點','斷電延時 b 接點'],ans:1,why:'槓中間菱形是閃爍電驛；槓在下面貼著是 b。'},
     {type:'choice',sym:['th-a','TH-RY'],q:'這是什麼接點？',opts:['積熱電驛 a 接點（97-98）','積熱電驛 b 接點（95-96）','通電延時 a 接點','按鈕 a 接點'],ans:0,why:'有 × 是積熱電驛；斜上去離開小圓的是 a，97-98，過載時接通。'},
     {type:'choice',sym:['th-b','TH-RY'],q:'這是什麼接點？',opts:['積熱電驛 a 接點（97-98）','積熱電驛 b 接點（95-96）','閃爍 b 接點','按鈕 b 接點'],ans:1,why:'有 × 是積熱電驛；下面貼著的槓是 b，95-96，過載時斷開。'},
     {type:'choice',sym:['tm-b','T'],q:'這個接點在計時器線圈通電後會怎樣？',opts:['馬上打開','時間到才打開','時間到才接通','線圈斷電後時間到才打開'],ans:1,why:'通電延時 b：平常是通的，線圈通電後要等時間到才打開。'},
     {type:'choice',sym:['to-a','T'],q:'這個接點在計時器線圈斷電後會怎樣？',opts:['馬上打開','時間到才打開','馬上接通','時間到才接通'],ans:1,why:'斷電延時 a：通電時馬上接通，斷電後還會保持，等時間到才打開。'},
     {type:'pick',sym:['pb-a','ON','jis'],q:'點出 ON 按鈕這個接點的兩個端子。',ans:[{type:'pb',tag:'ON',t:['3','4']}],why:'ON 按鈕的 a 接點是 3-4。',hint:'中間一根往上的是按鈕；可動片在上面、沒貼著小圓是 a 接點。'},
     {type:'pick',sym:['th-b','TH-RY','jis'],q:'點出這個接點的兩個端子。',ans:[{type:'thr',t:['95','96']}],why:'有 × 的是積熱電驛，槓在下面貼著是 b 接點，95-96。',hint:'有 × 的是積熱電驛。'},
     {type:'choice',sym:['heat','TH-RY'],q:'這個符號要接在哪裡？',opts:['主電路，串在 MC 和馬達之間','控制電路，串在線圈前面','主電路，接在 NFB 前面','控制電路，跟 95-96 串聯'],ans:0,why:'這是積熱電驛的熱元件，要讓馬達電流流過它，所以串在主電路。'}]}},
  {id:'1-2',title:'1-2 8P、11P 底座腳位',pages:[
   {title:'8P 底座怎麼數',pins:[{type:'ry8',name:'8P 底座（正面看）'}],
    html:`<p>8P 底座上排是 <b>6 5 4 3</b>、下排是 <b>7 8 1 2</b>，中間有一個定位缺口，插的時候對準。</p>
<p>電驛、計時器、閃爍電驛都可以插 8P 底座，但<b>每種器具每隻腳的用途不一樣</b>，接之前一定要知道插的是什麼。</p>`},
   {title:'8P 電驛（輔助電驛 X）',pins:[{type:'ry8',name:'8P 電驛',coil:['2','7'],g:[['8','6','5'],['1','3','4']]}],
    html:`<p><b>線圈 2-7</b>。有兩組接點，每組一個共點：</p>
<p>8 共點：<b>8-6 a 接點</b>、<b>8-5 b 接點</b><br>1 共點：<b>1-3 a 接點</b>、<b>1-4 b 接點</b></p>
<p class="ln">線圈通電，兩組一起動作：a 接通、b 斷開。</p>`},
   {title:'8P 的記法',pins:[{type:'ry8',name:'8P 記法',coil:['2','7'],g:[['8','6','5'],['1','3','4']],links:1}],
    html:`<ol class="lsteps"><li>下面<b>左右兩隻（7、2）</b>一定是<b>線圈</b>。</li><li>下面<b>中間兩隻（8、1）</b>是<b>共點</b>。</li>
<li>從中間拆成左右兩半，就是<b>兩組</b>接點。</li><li>共點<b>正上面</b>那隻是 <b>b</b>（8→5、1→4，實線）；<b>旁邊</b>那隻是 <b>a</b>（8→6、1→3，虛線）。每一組用不同顏色。</li></ol>
<p class="ln">這樣就背起來了。計時器的線圈也是 2-7，接點一樣兩組（8、1 共點）。</p>`},
   {title:'限時電驛 T（ON DELAY）',pins:[{type:'tmr',name:'限時電驛（ON DELAY）',coil:['2','7'],g:[['8','6','5'],['1','3','4']],an:'限時 a',bn:'限時 b'}],
    html:`<p><b>線圈 2-7</b>。線圈通電後開始計時，<b>時間到了接點才動作</b>；線圈斷電，接點馬上復歸。</p>
<p>兩組都是限時接點：<br>8 共點：<b>8-6 限時 a</b>、<b>8-5 限時 b</b><br>1 共點：<b>1-3 限時 a</b>、<b>1-4 限時 b</b></p>`},
   {title:'斷電延時電驛（OFF DELAY）',pins:[{type:'tmrf',name:'斷電延時電驛（OFF DELAY）',coil:['2','7'],g:[['8','6','5'],['1','3','4']],an:'延時 a',bn:'延時 b'}],
    html:`<p><b>線圈 2-7</b>，接點一樣兩組：<b>8-6 a、8-5 b</b>，<b>1-3 a、1-4 b</b>。</p>
<p>跟 ON DELAY 相反：<b>線圈一通電，接點馬上動作</b>；線圈斷電後才開始計時，<b>時間到了接點才復歸</b>。</p>
<p class="ln">常用在「停機後要延遲一段時間再停下一台」。</p>`},
   {title:'閃爍電驛 FR',pins:[{type:'fr',name:'閃爍電驛 FR（FOTEK H3-FK-M3）',coil:['2','7'],g:[['8','6','5'],['1','3','4']],an:'閃爍 a',bn:'閃爍 b'}],
    html:`<p><b>線圈 2-7</b>，跟電驛一樣有<b>兩組</b>接點：<b>8 共點</b>（8-6 a、8-5 b）、<b>1 共點</b>（1-3 a、1-4 b）。</p>
<p>線圈通電後，同一組的 <b>a、b 輪流接通</b>：一個通的時候另一個斷，照設定的時間一直交替。</p>
<p class="ln">常用在閃燈、交通號誌、兩台輪流運轉。</p>`},
   {title:'11P 電驛',pins:[{type:'ry11',name:'11P 電驛',coil:['2','10'],g:[['1','4','5'],['3','6','7'],['11','9','8']]}],
    html:`<p><b>線圈 2-10</b>。有三組接點：</p>
<p>1 共點：<b>1-4 a</b>、<b>1-5 b</b><br>3 共點：<b>3-6 a</b>、<b>3-7 b</b><br>11 共點：<b>11-9 a</b>、<b>11-8 b</b></p>
<p class="ln">以上是學校用的器具腳位。有的廠牌、型號會不同，詳見元器件之接線圖。</p>`},
   {title:'11P 的記法',pins:[{type:'ry11',name:'11P 記法',coil:['2','10'],g:[['11','9','8'],['1','4','5'],['3','6','7']],links:2}],
    html:`<p>跟 8P 差不多：</p>
<ol class="lsteps"><li>下面<b>左右兩隻（10、2）</b>是<b>線圈</b>。</li><li>共點有三個：<b>11、1、3</b>，一共三組（圖上每一組不同顏色）。</li>
<li>同一組裡，<b>離共點遠的那隻是 b</b>，另一隻是 <b>a</b>。</li>
<li>哪幾隻是同一組<b>只能用記的</b>：<b>11 → 8、9</b>　<b>1 → 5、4</b>　<b>3 → 7、6</b>。</li></ol>`}],
   prac:{
    board:()=>build((T,W)=>{[['ry8','X'],['tmr','T'],['fr','FR']].forEach(([t,g],i)=>T('sk8',g,i*200,0,{lrnAs:t}));}),
    qs:[
     {type:'choice',sym:['coil','X'],q:'8P 電驛的線圈是哪兩隻腳？',opts:['1-8','2-7','3-6','4-5'],ans:1,why:'8P 電驛、計時器、閃爍電驛的線圈都是 2-7。'},
     {type:'pick',sym:['coil','X'],q:'器具板上是三個 8P 底座，上面標了要插什麼。點出電驛 X 線圈的兩隻腳。',ans:[{type:'ry8',t:['2','7']}],why:'8P 電驛線圈是 2-7。',hint:'線圈在下排，最右邊那隻和最左邊那隻。'},
     {type:'pick',sym:['a','X'],q:'點出電驛 X 的 a 接點（兩組都要點，共 4 隻腳）。',all:1,ans:[{type:'ry8',t:['8','6']},{type:'ry8',t:['1','3']}],why:'8P 電驛的 a 接點有兩組：8-6 和 1-3。',hint:'先找共點 8 或 1。'},
     {type:'pick',sym:['b','X'],q:'點出電驛 X 的 b 接點（兩組都要點，共 4 隻腳）。',all:1,ans:[{type:'ry8',t:['8','5']},{type:'ry8',t:['1','4']}],why:'8P 電驛的 b 接點有兩組：8-5 和 1-4。',hint:'先找共點 8 或 1。'},
     {type:'pick',sym:['tm-a','T'],q:'點出計時器 T 的限時 a 接點（兩組都要點，共 4 隻腳）。',all:1,ans:[{type:'tmr',t:['8','6']},{type:'tmr',t:['1','3']}],why:'限時 a 接點有兩組：8-6 和 1-3。',hint:'共點是 8 或 1，旁邊那隻是 a。'},
     {type:'pick',sym:['tm-b','T'],q:'點出計時器 T 的限時 b 接點（兩組都要點，共 4 隻腳）。',all:1,ans:[{type:'tmr',t:['8','5']},{type:'tmr',t:['1','4']}],why:'限時 b 接點有兩組：8-5 和 1-4。',hint:'共點是 8 或 1，正上面那隻是 b。'},
     {type:'pick',sym:['coil','FR'],q:'點出閃爍電驛 FR 線圈的兩隻腳。',ans:[{type:'fr',t:['2','7']}],why:'閃爍電驛的線圈也是 2-7。',hint:'跟 8P 電驛一樣。'},
     {type:'pick',sym:['fr-a','FR'],q:'點出閃爍電驛 FR 的閃爍 a 接點（兩組都要點，共 4 隻腳）。',all:1,ans:[{type:'fr',t:['8','6']},{type:'fr',t:['1','3']}],why:'閃爍電驛也有兩組：8-6 和 1-3 是 a，跟 8-5、1-4 輪流通。',hint:'跟 8P 電驛一樣，共點是 8 和 1。'},
     {type:'choice',sym:['',''],q:'閃爍電驛通電後，同一組的 a、b（例如 8-6 和 8-5）怎麼動作？',opts:['一起通、一起斷','輪流通：一個通的時候另一個斷','只有通電那一下動一次','一直都是通的'],ans:1,why:'同一組的 a、b 照設定時間輪流接通（8-6／8-5、1-3／1-4），所以接兩組燈會一亮一暗交替。'},
     {type:'choice',sym:['',''],q:'斷電延時電驛（OFF DELAY）的接點怎麼動作？',opts:['通電後等時間到才動作','通電馬上動作，斷電後等時間到才復歸','跟一般電驛一樣，沒有延時','通電後一直閃'],ans:1,why:'OFF DELAY 是「斷電」才開始計時，所以接點會延後復歸。'},
     {type:'choice',sym:['',''],q:'學校的 11P 電驛，線圈是哪兩隻腳？',opts:['2-7','2-10','1-11','10-11'],ans:1,why:'11P 電驛線圈是 2-10（下面最左、最右）。'},
     {type:'choice',sym:['',''],q:'8P 電驛 8 共點的 b 接點是？',opts:['8-5','8-6','8-4','8-7'],ans:0,why:'8 往上直直是 5，是 b；旁邊的 6 是 a。'},
     {type:'choice',sym:['',''],q:'8P 電驛 1 共點的 a 接點是？',opts:['1-3','1-4','1-2','1-5'],ans:0,why:'1 往上直直是 4，是 b；旁邊的 3 是 a。'},
     {type:'choice',sym:['',''],q:'學校的 11P 電驛，3 共點的 b 接點是？',opts:['3-7','3-6','3-4','3-5'],ans:0,why:'3 那組是 6、7，離共點遠的 7 是 b。'},
     {type:'choice',sym:['',''],q:'學校的 11P 電驛，11 共點的 a 接點是？',opts:['11-9','11-8','11-10','11-7'],ans:0,why:'11 那組是 8、9，離共點遠的 8 是 b，9 是 a。'},
     {type:'choice',sym:['',''],q:'學校的 11P 電驛，1 共點的 b 接點是？',opts:['1-5','1-4','1-3','1-2'],ans:0,why:'1 那組是 4、5，離共點遠的 5 是 b。'},
     {type:'choice',sym:['',''],q:'拿到一顆沒用過的 8P 器具，要怎麼知道每隻腳是什麼？',opts:['8P 都一樣，直接照電驛接','看器具本體或型錄上的接線圖','照 11P 的腳位接','先送電試試看'],ans:1,why:'8P 只是底座形狀一樣，不同器具、不同廠牌的腳位可能不同，要看該器具的接線圖。'}]}}]}
];
