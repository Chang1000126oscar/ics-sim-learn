/* ---------- 配線教學：第 2 章 電路組合、第 3 章 接線技巧（草稿，Chang 要改說明文字就改這個檔） ----------
   電路圖寫法見 ladder.js；動作測試寫法見 check.js */
const lc=(k,t,p)=>({k,t,p}),lpar=(...b)=>({par:b});
const LTHB={k:'th-b',t:'TH-RY',p:'95-96'},LTHA={k:'th-a',t:'TH-RY',p:'97-98'};

/* 上課的六個電路（照 Chang 的白板，docs/配線教學.txt 第四節） */
const LDC={
 lock:{title:'互鎖電路',rungs:[
   [lc('pb-b','PB1'),lpar([lpar([lc('a','MC1')],[lc('pb-a','PB2')]),lc('b','MC2'),lc('coil','MC1')],[lpar([lc('a','MC2')],[lc('pb-a','PB3')]),lc('b','MC1'),lc('coil','MC2')])],
   [lc('b','MC1'),lc('b','MC2'),lc('lamp','PL1')],[lc('a','MC1'),lc('lamp','PL2')],[lc('a','MC2'),lc('lamp','PL3')]],
   via:[{r:[0,1,2,3],c:{k:'th-b',t:'O.L',p:'95-96'}}]},
 seq:{title:'順序電路（追次控制）',rungs:[
   [lpar([lc('a','MC2')],[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')])]),lpar([lc('lamp','PL2')],[lc('coil','MC1')])],
   [lc('pb-b','PB3'),lpar([lc('pb-a','PB4'),lc('a','MC1')],[lc('a','MC2')]),lpar([lc('lamp','PL3')],[lc('coil','MC2')])],
   [lc('b','MC1'),lc('lamp','PL1')]]},
 alarm:{title:'故障警報電路',rungs:[
   [lc('coil','X1')],
   [lc('pb-b','PB1'),lpar([lc('a','MC1')],[lc('pb-a','PB2')]),lpar([lc('lamp','PL2')],[lc('coil','MC1')])],
   [lc('a','X1','1-3'),lc('a','X2','8-6'),lc('bz','BZ')],
   [lpar([lc('a','X2','1-3')],[lc('a','MC1')]),lc('pb-b','PB3'),lc('coil','X2')],
   [lc('b','X2','1-4'),lc('a','X1','8-6'),lc('lamp','PL3')],
   [lc('b','MC1'),lc('lamp','PL1')]],
   via:[{r:[0],c:LTHA},{r:[1],c:LTHB}]},
 order:{title:'依序動作、依序停止',rungs:[
   [lc('bz','BZ')],
   [lc('pb-b','PB1'),lpar([lc('a','MC1')],[lc('pb-a','PB2')]),lpar([lc('oncoil','T1')],[lc('coil','MC1')],[lc('offcoil','T2')])],
   [lc('to-a','T2','8-6'),lpar([lc('tm-a','T1','8-6')],[lc('a','MC2')]),lc('coil','MC2')],
   [lc('b','MC1'),lc('b','MC2'),lc('lamp','PL1')],[lc('a','MC1'),lc('lamp','PL2')],[lc('a','MC2'),lc('lamp','PL3')]],
   via:[{r:[0],c:{k:'th-a',t:'TH-RY',p:'97'}},{r:[1,2],c:{k:'th-b',t:'TH-RY',p:'96'}}]},
 flick:{title:'閃爍電驛電路',rungs:[
   [lc('bz','BZ')],
   [lc('pb-b','PB1'),lpar([lc('a','X','1-3')],[lc('pb-a','PB2')]),lpar([lc('frcoil','FR')],[lc('coil','X')],[lc('lamp','PL2')])],
   [lc('a','X','8-6'),lpar([lc('fr-b','FR','8-5'),lpar([lc('coil','MC1')],[lc('lamp','PL3')])],[lc('fr-a','FR','8-6'),lpar([lc('coil','MC2')],[lc('lamp','PL4')])])],
   [lc('b','X','8-5'),lc('lamp','PL1')]],
   via:[{r:[0],c:LTHA},{r:[1,2],c:LTHB}]},
 traffic:{sim:{FR:6},title:'交通號誌燈號控制',rungs:[
   [lc('pb-b','PB1'),lpar([lc('a','X','1-3')],[lc('pb-a','PB2')]),lpar([lc('frcoil','FR')],[lc('coil','X')])],
   [lc('a','X','8-6'),lpar(
     [lc('fr-b','FR','8-5'),lpar([lc('oncoil','T1')],[lc('coil','MC1')],[lc('tm-b','T1','8-5'),lc('lamp','PL1')],[lc('tm-a','T1','8-6'),lc('lamp','PL2')])],
     [lc('fr-a','FR','8-6'),lpar([lc('oncoil','T2')],[lc('coil','MC2')],[lc('tm-b','T2','8-5'),lc('lamp','PL3')],[lc('tm-a','T2','8-6'),lc('lamp','PL4')])])]],
   via:[{r:[0,1],c:LTHB}]}
};
/* 第 2 章規則用的小電路 */
const LDR={
 jog:{rungs:[[lc('pb-a','PB2'),lc('coil','MC1')]]},
 hold:{rungs:[[lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lc('coil','MC1')]]},
 stop:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lc('coil','MC1')]]},
 ol:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lc('coil','MC1')]],via:[{r:[0],c:LTHB}]},
 multi:{rungs:[[lc('pb-b','PB1'),lc('pb-b','PB2'),lpar([lc('pb-a','PB3')],[lc('pb-a','PB4')],[lc('a','MC1')]),lc('coil','MC1')]]},
 lamp:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lpar([lc('coil','MC1')],[lc('lamp','RL')])],[lc('b','MC1'),lc('lamp','GL')]]},
 inter:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lc('b','MC2'),lc('coil','MC1')],[lc('pb-b','PB3'),lpar([lc('pb-a','PB4')],[lc('a','MC2')]),lc('b','MC1'),lc('coil','MC2')]]},
 chain:{rungs:[[lpar([lc('a','MC2')],[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')])]),lc('coil','MC1')],/* MC2 a 從 F1 並到 MC1 線圈上面（反序停止，跟 2-3 同接法，Chang 2026-12-20） */[lc('pb-b','PB3'),lc('a','MC1'),lpar([lc('pb-a','PB4')],[lc('a','MC2')]),lc('coil','MC2')]]},
 timer:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','X','1-3')]),lpar([lc('coil','X')],[lc('oncoil','T')])],[lc('tm-a','T','8-6'),lc('coil','MC1')]]}
};

/* 第 3 章自己接：器具板（電源、保險絲先接好） */
function lrnBoardB(list){return build((T,W)=>{const s=T('src1','AC220',0,0),f1=T('fuse','F1',170,0),f2=T('fuse','F2',300,0);W(s,'L',f1,'1');W(s,'N',f2,'1');
  let x=0,y=260,rowH=0;list.forEach(([t,g,p],i)=>{if(PLUG[t]){const k=T(PLUG[t],g,x,y);const z1=sizeOf(k);T(t,g,x+z1.w+20,y,p);x+=z1.w+20+150;rowH=Math.max(rowH,200);}
    else{const e=T(t,g,x,y,p);const z=sizeOf(e);x+=z.w+40;rowH=Math.max(rowH,z.h);}
    if(x>760){x=0;y+=rowH+60;rowH=0;}});});}

/* 第 3 章自己接：用 3-3 動畫同一個學校盤面（Chang 2026-12-20）。門上的按鈕、燈已經接到 TB3，電源接到 TB1；
   再先接好 R → TB1 → F3（圖上的 F1）、F2 → TB1 → T 兩條，學生從保險絲下面開始接。
   要插底座的器具（plug:[[類型, 名稱, 要插的底座, props]]）先放在那個底座正下方、盤面外面，接完底座的線再拖上去插 */
const LRN_SCH_NOTE=`<p class="ln">用的是 3-3 動畫同一個學校盤面：門上的按鈕、燈已經接到門邊的端子台 TB3，盤內要接 TB3 的內側；電源已經接到 F3（圖上的 F1）、F2，從保險絲下面開始接。</p>`;
function lrnSchoolB(plug){const m=JSON.parse(JSON.stringify(LSCH_BASE));let nid=Math.max(...m.els.map(e=>e.id),...m.wires.map(w=>w.id))+1;
  const tag=t=>m.els.find(e=>e.props&&e.props.tag===t),bd=m.els.find(e=>e.type==='board'),by=bd.y+bd.props.h+40;
  (plug||[]).forEach(([type,tg,sk,pr])=>{const h=tag(sk);m.els.push({id:nid++,type,x:h.x,y:by,props:Object.assign(defaultProps(type),{tag:tg,host:null},pr||{})});});
  const base=m.wires.length,res=lrnSchRes(m),lug=id=>{const e=m.els.find(q=>q.id===id);return (e.type==='tb'||e.type==='tbd')?{std:'jp',sh:'Y',m:'4'}:{std:'jp',sh:'Y',m:'3.5'};};
  [[1,'TB1.3b','F3.1'],[2,'F2.1','TB1.1b']].forEach(([no,x,y])=>{const a=res(x),b=res(y);m.wires.push({id:nid++,a,b,c:'y',sz:'1.25',lug:{a:lug(a[0]),b:lug(b[0])},no:String(no)});});
  lrnSchRoute(m,base);return {els:m.els,wires:m.wires};}
/* 門上器具接到 TB3 的哪一格（自己接的頁面列出來，盤內要接 TB3 內側同一號） */
function lrnDoorMap(tags){const T=M.els.find(e=>e.type==='tbd'&&e.props.tag==='TB3');if(!T||!tags||!tags.length)return '';
  const rows=tags.map(tg=>{const e=M.els.find(x=>x.props&&x.props.tag===tg);if(!e)return '';const L=[];M.wires.forEach(w=>{const o=w.a[0]===e.id&&w.b[0]===T.id?[w.a[1],w.b[1]]:w.b[0]===e.id&&w.a[0]===T.id?[w.b[1],w.a[1]]:null;if(o)L.push(o);});
    if(!L.length)return '';L.sort((p,q)=>parseInt(p[1])-parseInt(q[1]));return `<li><b>${lrnEsc(tg)}</b>　${L.map(([t,k])=>`${lrnEsc(t)} → TB3-${parseInt(k)}`).join('、')}</li>`;}).join('');
  return rows?`<details class="ldoor"${LRN.doorOpen?' open':''}><summary>門上器具接到 TB3 的哪一格（點一下展開／收起）</summary><ul class="lul">${rows}</ul></details>`:'';}

LCOURSE.push(
 {id:'2',title:'電路組合',secs:[
  {id:'2-1',title:'2-1 電路是組合出來的',pages:[
   {title:'串聯、並聯',html:`<p>控制電路其實都是 <b>a 接點、b 接點</b>組合出來的，只要記住兩件事：</p>
<p><b>串聯＝每個條件都要成立</b>才會通。<br><b>並聯＝其中一個成立</b>就會通。</p>
<p>所以：<b>串 a 接點＝啟動條件</b>（要它動作才通）；<b>串 b 接點＝停止條件</b>（它一動作就斷）。</p>
<p>反過來：<b>並 a 接點＝多一條路</b>（其中一個動作就通，例如多處啟動、自保持）；<b>並 b 接點＝要全部都動作才會斷</b>（只動作其中一個，電還是從另一個走過去，停不了）。</p>`},
   {title:'寸動 → 自保持',dia:LDR.jog,sim:true,html:`<p>按鈕 a 接點串線圈：按著才動，手一放就停，這叫<b>寸動</b>。</p>`},
   {title:'自保持',dia:LDR.hold,sim:true,html:`<p>在啟動按鈕旁邊<b>並聯自己的 a 接點</b>：MC1 一吸合，自己的 a 接點接通，手放開也會一直吸著。這就是<b>自保持</b>。</p>
<p class="ln">口訣：線圈上面串啟動的 a 接點，再並聯一個自己的 a 接點。</p>`},
   {title:'停止、過載',dia:LDR.ol,sim:true,html:`<p>要停下來，就在最上面<b>串一個 b 接點</b>（停止按鈕）：按下去電路斷開，自保持跟著解除。</p>
<p>TH-RY 的 <b>95-96（b 接點）</b>也串在回路上，過載跳脫時一樣會停。</p>`},
   {title:'多處啟動、多處停止',dia:LDR.multi,sim:true,html:`<p>停止按鈕<b>串聯</b>：任何一個按下去都會停。<br>啟動按鈕<b>並聯</b>：任何一個按下去都會啟動。</p>`},
   {title:'指示燈',dia:LDR.lamp,sim:true,html:`<p><b>運轉燈</b>：並在線圈旁邊，或串 MC 的 a 接點。<br><b>停止燈</b>：串 MC 的 b 接點，MC 沒動作時亮。</p>`},
   {title:'互鎖',dia:LDR.inter,sim:true,html:`<p><b>互鎖</b>：在對方線圈前面串<b>自己的 b 接點</b>。</p>
<ol class="lsteps"><li>按 PB2：MC1 動作並自保持，<b>MC1 的 b 打開</b>。</li><li>這時按 PB4：MC2 那條被 MC1 b 擋住，<b>MC2 不會動</b>。</li><li>按 PB1 停 MC1，MC1 b 接回來，再按 PB4，MC2 才會動作；換成 MC2 b 擋住 MC1。</li></ol>`},
   {title:'順序',dia:LDR.chain,sim:true,html:`<p><b>順序啟動</b>：在後面那台的回路<b>串前一台的 a 接點</b>。<br><b>反序停止</b>：後面那台的 a 接點<b>並在前一台的停止按鈕外面</b>（從 F1 直接接到 MC1 線圈上面）。</p>
<ol class="lsteps"><li>先按 PB4：MC2 那條串了 MC1 a，MC1 沒動作是斷的，<b>MC2 不會動</b>。</li><li>按 PB2：MC1 動作並自保持，MC1 a 接通。</li><li>再按 PB4：<b>MC2 才會動作</b>，並在 PB1 外面的 MC2 a 也接通。</li><li>這時按 PB1：電從 MC2 a 繞過去，<b>MC1 停不了</b>。</li><li>要先按 PB3 停 MC2，再按 PB1 才停得了 MC1。</li></ol>`},
   {title:'計時器當條件',dia:LDR.timer,sim:true,html:`<p>計時器的接點也只是 a、b 接點，只是會<b>晚一點才動作</b>。</p>
<p>例如：X 自保持的同時讓 T 通電，時間到 T 的 8-6 接通，MC1 才動作＝<b>延時啟動</b>。</p>`}],
   prac:{qs:[
    {type:'choice',q:'兩個 a 接點串聯，線圈什麼時候會通電？',opts:['其中一個動作就會','兩個都動作才會','兩個都不動作才會','永遠不會'],ans:1,why:'串聯＝每個條件都要成立。'},
    {type:'choice',q:'自保持要怎麼接？',opts:['啟動按鈕串自己的 b 接點','啟動按鈕並聯自己的 a 接點','啟動按鈕並聯自己的 b 接點','停止按鈕並聯自己的 a 接點'],ans:1,why:'並聯自己的 a 接點，吸合後手放開也能一直通電。'},
    {type:'choice',q:'停止按鈕要用什麼接點、怎麼接？',opts:['a 接點，並聯','a 接點，串聯','b 接點，串聯','b 接點，並聯'],ans:2,why:'b 接點平常是通的，按下去才斷開，所以串在回路上當停止條件。'},
    {type:'choice',q:'有兩個停止按鈕，任何一個都要能停，要怎麼接？',opts:['兩個 b 接點串聯','兩個 b 接點並聯','兩個 a 接點串聯','兩個 a 接點並聯'],ans:0,why:'串聯時，任何一個斷開整條就斷了。'},
    {type:'choice',q:'MC1 和 MC2 要互鎖（不能同時動作），MC1 線圈前面要串什麼？',opts:['MC1 的 a 接點','MC1 的 b 接點','MC2 的 a 接點','MC2 的 b 接點'],ans:3,why:'串對方的 b 接點：MC2 一動作，MC2 的 b 打開，MC1 就進不來。'},
    {type:'choice',q:'要 MC1 動作後才能啟動 MC2，MC2 的回路要串什麼？',opts:['MC1 的 a 接點','MC1 的 b 接點','MC2 的 b 接點','TH-RY 的 97-98'],ans:0,why:'串前一台的 a 接點，前一台有動作才接通。'}]}},
  {id:'2-2',title:'2-2 互鎖電路',pages:[
   {title:'互鎖電路',dia:LDC.lock,html:`<p>拆開來看，每一塊都是 2-1 學過的規則組起來的：</p><ul class="lul lblk"><li><b>最上面的 PB1</b>：PB1（b）串在最上面，兩台的回路都從它下面分出去<br><span class="ln">用到：停止。按一下兩台都停</span></li><li><b>MC1 那條</b>：PB2（a）並 MC1 的 a，再串 <b>MC2 的 b</b>，接到 MC1 線圈<br><span class="ln">用到：自保持＋互鎖。PB2 放開後靠自己的 a 繼續吸著；MC2 動作時 MC2 b 打開，MC1 就啟動不了</span></li><li><b>MC2 那條</b>：PB3（a）並 MC2 的 a，再串 <b>MC1 的 b</b>，接到 MC2 線圈<br><span class="ln">用到：自保持＋互鎖。跟 MC1 那條一樣，只是條件對調：MC1 在跑，MC2 就上不來</span></li><li><b>PL1</b>：MC1 b 串 MC2 b<br><span class="ln">用到：指示燈（停止燈）＋串聯。兩個 b 都要是通的＝兩台都沒動作才亮</span></li><li><b>PL2、PL3</b>：PL2 串 MC1 a；PL3 串 MC2 a<br><span class="ln">用到：指示燈（運轉燈）。哪一台在跑，哪一顆就亮</span></li><li><b>O.L 95-96</b>：每一條的回線都經過積熱電驛的 b 接點再回 F2<br><span class="ln">用到：過載。過載跳脫時 95-96 打開，整個控制電路都斷電</span></li></ul>`},
   {title:'動作說明（自己按按看）',dia:LDC.lock,sim:true,html:`<p>上面的按鈕按住就是按下去。照下面的順序按一遍，看圖上哪裡有電（紅色是進線、藍色是回線）、哪些線圈通電。</p><ol class="lsteps"><li><b>送電</b>：MC1、MC2 都沒動作，它們的 b 接點都是通的，PL1（串 MC1 b、MC2 b）亮。</li>
<li><b>按 PB2</b>：電經過 PB1（b）→ PB2（a）→ MC2（b）→ MC1 線圈 → O.L 95-96，MC1 通電。</li>
<li>MC1 動作後：並在 PB2 旁邊的 <b>MC1 a 接通＝自保持</b>，放開 PB2 還是吸著；另一個 MC1 a 接通，PL2 亮；MC1 b 打開，PL1 滅。</li>
<li>MC2 那條也串了 <b>MC1 b</b>，現在是打開的＝<b>互鎖</b>：這時按 PB3，MC2 不會動作。</li>
<li><b>按 PB1</b>：b 接點打開，整條斷電，MC1 復歸，自保持解除，PL2 滅、PL1 亮。</li>
<li><b>按 PB3</b>：MC2 動作並自保持，PL3 亮；換成 MC2 b 打開，MC1 啟動不了。</li>
<li><b>過載</b>：O.L 95-96 打開，兩台都停。</li></ol>`}],
   prac:{qs:[
    {type:'choice',dia:LDC.lock,q:'為什麼 MC1 動作時，按 PB3 MC2 不會動？',opts:['PB3 是 b 接點','MC2 的線圈前面串了 MC1 的 b 接點','PL1 滅了','PB1 被按住'],ans:1,why:'MC1 動作，它的 b 接點打開，MC2 的回路就斷了。'},
    {type:'choice',q:'PL1 什麼時候會亮？',opts:['MC1 動作時','MC2 動作時','MC1、MC2 都沒動作時','過載時'],ans:2,why:'PL1 串 MC1 b 和 MC2 b，兩台都沒動作才通。'}]}},
  {id:'2-3',title:'2-3 順序電路（追次控制）',pages:[
   {title:'順序電路',dia:LDC.seq,html:`<p>拆開來看（這題沒有積熱電驛，回線直接回 F2）：</p><ul class="lul lblk"><li><b>MC1 那條</b>：PB1（b）串（PB2 並 MC1 a），接到 MC1 線圈；PL2 並在線圈旁邊<br><span class="ln">用到：停止＋自保持＋指示燈。跟 2-1 的自保持一樣，PL2 跟著線圈一起亮</span></li><li><b>MC2 的 a 並在 MC1 最外面</b>：從 F1 直接接 MC2 a 到 MC1 線圈上面，把 PB1、PB2 那段整個並起來<br><span class="ln">用到：並聯（多一條路）。MC2 在跑時，電從 MC2 a 繞過去，按 PB1 也停不了 MC1＝<b>反序停止</b></span></li><li><b>MC2 那條</b>：PB3（b）串（PB4 串 MC1 a，再並 MC2 a），接到 MC2 線圈；PL3 並在線圈旁邊<br><span class="ln">用到：順序＋自保持。PB4 後面串 MC1 a：MC1 沒動作，按 PB4 也沒用＝<b>順序啟動</b>；MC2 起來後靠自己的 a 保持</span></li><li><b>PL1</b>：MC1 b 串 PL1<br><span class="ln">用到：指示燈（停止燈）。MC1 沒動作時亮</span></li></ul>`},
   {title:'動作說明（自己按按看）',dia:LDC.seq,sim:true,html:`<p>上面的按鈕按住就是按下去。照下面的順序按一遍，看圖上哪裡有電（紅色是進線、藍色是回線）、哪些線圈通電。</p><ol class="lsteps"><li><b>送電</b>：MC1 沒動作，MC1 b 通，PL1 亮。</li>
<li><b>先按 PB4 試試看</b>：PB4 後面串了 MC1 a，MC1 沒動作是斷的，MC2 不會動作——一定要先啟動 MC1。</li>
<li><b>按 PB2</b>：PB1（b）→ PB2（a）→ MC1 線圈，MC1 動作；MC1 a 自保持；PL2（並在 MC1 線圈旁）亮；MC1 b 打開，PL1 滅。</li>
<li><b>按 PB4</b>：PB3（b）→ PB4（a）→ MC1 a（已經通了）→ MC2 線圈，MC2 動作；並在旁邊的 MC2 a 自保持；PL3 亮。</li>
<li>MC2 另一個 a 並在 PB1、PB2 外面：這時<b>按 PB1</b>，電從 MC2 a 繞過去，<b>MC1 停不了</b>。</li>
<li>所以要<b>先按 PB3</b>：MC2 復歸、PL3 滅，MC2 a 打開。</li>
<li><b>再按 PB1</b>：MC1 復歸，PL2 滅、PL1 亮。</li></ol>`}],
   prac:{qs:[
    {type:'choice',dia:LDC.seq,q:'MC1 沒動作時按 PB4，MC2 為什麼不會動？',opts:['PB4 壞了','PB4 後面串了 MC1 的 a 接點','PB3 是 b 接點','PL1 亮著'],ans:1,why:'MC1 沒動作，它的 a 接點是斷開的。'},
    {type:'choice',q:'MC2 運轉中按 PB1，MC1 為什麼不會停？',opts:['MC2 的 a 接點並聯在 PB1 外面','PB1 是 a 接點','MC1 自保持','PL2 亮著'],ans:0,why:'MC2 的 a 接通，電從旁邊繞過 PB1，所以要先停 MC2。'}]}},
  {id:'2-4',title:'2-4 故障警報電路',pages:[
   {title:'故障警報電路',dia:LDC.alarm,html:`<p>拆開來看，每一塊都是 2-1 學過的規則組起來的：</p><ul class="lul lblk"><li><b>MC1 那條</b>：PB1（b）串（PB2 並 MC1 a），接到 MC1 線圈，PL2 並在旁邊；回線經過 TH-RY <b>95-96</b><br><span class="ln">用到：停止＋自保持＋過載。平常就是一般的自保持；過載時 95-96 打開，MC1 停下來</span></li><li><b>X1 那條</b>：X1 線圈直接接，回線經過 TH-RY <b>97-98</b><br><span class="ln">用到：過載（反過來用 a 接點）。97-98 平常是開的，<b>過載時才接通</b>，所以 X1 動作＝發生過載</span></li><li><b>X2 那條</b>：（MC1 a 並 X2 1-3）串 PB3（b），接到 X2 線圈<br><span class="ln">用到：自保持＋停止。MC1 一啟動就讓 X2 動作；之後就算 MC1 因為過載停了，X2 靠自己的 1-3 還在。PB3 是讓 X2 復歸的按鈕</span></li><li><b>BZ</b>：X1 1-3 串 X2 8-6，兩個都是 a<br><span class="ln">用到：串聯。過載（X1）<b>而且</b> X2 還在才響；按 PB3 讓 X2 復歸，蜂鳴器就停</span></li><li><b>PL3</b>：X2 1-4（b）串 X1 8-6（a）<br><span class="ln">用到：串聯（a、b 混用）。過載還沒排除（X1 還在）<b>而且</b>已經按過 PB3（X2 復歸）才亮＝告訴你「知道過載了，還沒修好」</span></li><li><b>PL1</b>：MC1 b 串 PL1<br><span class="ln">用到：指示燈（停止燈）。MC1 沒動作時亮</span></li></ul>`},
   {title:'動作說明（自己按按看）',dia:LDC.alarm,sim:true,html:`<p>上面的按鈕按住就是按下去。照下面的順序按一遍，看圖上哪裡有電（紅色是進線、藍色是回線）、哪些線圈通電。</p><ol class="lsteps"><li><b>送電</b>：MC1 b 通，PL1 亮。X1 那條經過 TH-RY 97-98（a），沒過載是斷的。</li>
<li><b>按 PB2</b>：PB1（b）→ PB2（a）→ MC1 線圈 → 95-96，MC1 動作；MC1 a 自保持；PL2 亮；MC1 b 打開，PL1 滅。</li>
<li>同時 X2 那條的 <b>MC1 a 接通</b> → PB3（b）→ X2 線圈，X2 動作；<b>X2 1-3 自保持</b>（之後 MC1 停了 X2 還在）；X2 1-4（b）打開。</li>
<li><b>過載（TH-RY 跳脫）</b>：95-96 打開，MC1 復歸、PL2 滅、PL1 亮；97-98 接通，<b>X1 動作</b>。</li>
<li>X1 1-3 接通，加上 X2 8-6 還通著 → <b>BZ 響</b>。</li>
<li><b>按 PB3</b>：X2 失去自保持復歸；X2 8-6 打開，BZ 停；X2 1-4（b）接通＋X1 8-6 接通 → <b>PL3 亮</b>（表示過載還沒排除）。</li>
<li><b>TH-RY 復歸</b>：97-98 打開，X1 復歸，PL3 滅，回到送電時的樣子，可以重新啟動。</li>
<li>平常運轉中按 PB1：MC1 復歸、PL1 亮；X2 還自保持著，要按 PB3 才會復歸。</li></ol>`}],
   prac:{qs:[
    {type:'choice',dia:LDC.alarm,q:'按 PB3 之後，BZ 為什麼會停？',opts:['X1 復歸了','X2 復歸，X2 的 8-6 打開','TH-RY 復歸了','MC1 停了'],ans:1,why:'PB3 是 b 接點，按下去 X2 失去自保持，BZ 那條的 X2 8-6 就斷了。'},
    {type:'choice',q:'X1 什麼時候會動作？',opts:['按 PB2 時','MC1 動作時','TH-RY 過載跳脫時','按 PB3 時'],ans:2,why:'X1 經過 TH-RY 的 97-98（a 接點），跳脫時才接通。'}]}},
  {id:'2-5',title:'2-5 依序動作、依序停止',pages:[
   {title:'依序動作、依序停止',dia:LDC.order,html:`<p>拆開來看，每一塊都是 2-1 學過的規則組起來的：</p><ul class="lul lblk"><li><b>MC1 那條</b>：PB1（b）串（PB2 並 MC1 a），下面並三個線圈：T1（通電延時）、MC1、T2（斷電延時）<br><span class="ln">用到：停止＋自保持。三個一起通電、一起斷電，計時器就跟著 MC1 開始算</span></li><li><b>MC2 那條最上面的 T2 8-6</b>：斷電延時 a，串在 MC2 那條最上面<br><span class="ln">用到：計時器當條件（斷電延時）。MC1 一通電它馬上接通；按 PB1 後要等時間到才打開，MC2 才停＝<b>依序停止</b></span></li><li><b>MC2 的啟動</b>：T1 8-6（通電延時 a）並 MC2 a，接到 MC2 線圈<br><span class="ln">用到：計時器當條件（通電延時）＋自保持。T1 時間到才接通，MC2 晚一點才動作＝<b>依序動作</b>；起來後靠自己的 a 保持</span></li><li><b>PL1</b>：MC1 b 串 MC2 b<br><span class="ln">用到：指示燈（停止燈）＋串聯。兩台都沒動作才亮</span></li><li><b>PL2、PL3</b>：PL2 串 MC1 a；PL3 串 MC2 a<br><span class="ln">用到：指示燈（運轉燈）。哪一台在跑，哪一顆就亮</span></li><li><b>TH-RY</b>：MC1、MC2 兩條的回線經過 <b>96</b>（95-96 b），BZ 經過 <b>97</b>（97-98 a）；95、98 接在一起當共點<br><span class="ln">用到：過載。過載時兩台都停、蜂鳴器響</span></li></ul>`},
   {title:'動作說明（自己按按看）',dia:LDC.order,sim:true,html:`<p>上面的按鈕按住就是按下去。照下面的順序按一遍，看圖上哪裡有電（紅色是進線、藍色是回線）、哪些線圈通電。</p><ol class="lsteps"><li><b>送電</b>：MC1 b、MC2 b 都通，PL1 亮。</li>
<li><b>按 PB2</b>：MC1、T1、T2 一起通電；MC1 a 自保持；PL2 亮；MC1 b 打開，PL1 滅。</li>
<li>T2 是<b>斷電延時</b>：一通電 8-6 就馬上接通。MC2 那條 T2 8-6 通了，但 <b>T1 8-6（通電延時）還沒到時間</b>，MC2 還不會動。</li>
<li><b>T1 3 秒到</b>：T1 8-6 接通 → MC2 動作；並在旁邊的 MC2 a 自保持；PL3 亮。＝<b>依序動作</b>。</li>
<li><b>按 PB1</b>：MC1、T1、T2 斷電，MC1 復歸、PL2 滅；T1 8-6 馬上打開，但 MC2 有自保持，還在轉。</li>
<li>T2 斷電後開始計時，<b>3 秒到 8-6 打開</b> → MC2 復歸、PL3 滅；MC1 b、MC2 b 都通，PL1 亮。＝<b>依序停止</b>。</li>
<li><b>過載</b>：95-96 打開，全部停；97-98 接通，BZ 響。</li></ol>`}],
   prac:{qs:[
    {type:'choice',dia:LDC.order,q:'按 PB1 之後，MC2 為什麼不會馬上停？',opts:['MC2 有自保持','T2 是斷電延時，8-6 要等時間到才打開','T1 還在計時','PB1 沒有串在 MC2 回路'],ans:1,why:'T2 斷電後才開始計時，時間到 8-6 才打開，MC2 才停。'},
    {type:'choice',q:'MC2 為什麼要等一下才動作？',opts:['T1 是通電延時，8-6 時間到才接通','T2 還沒通電','MC1 的 a 還沒接通','PB2 要按很久'],ans:0,why:'T1 通電後開始計時，時間到 8-6 才接通。'}]}},
  {id:'2-6',title:'2-6 閃爍電驛電路',pages:[
   {title:'閃爍電驛電路',dia:LDC.flick,html:`<p>拆開來看，每一塊都是 2-1 學過的規則組起來的：</p><ul class="lul lblk"><li><b>X 那條</b>：PB1（b）串（PB2 並 X 1-3），下面並三個：FR 線圈、X 線圈、PL2<br><span class="ln">用到：停止＋自保持。X 用自己的 1-3 自保持；FR 跟著 X 一起通電，開始閃</span></li><li><b>X 8-6 → FR</b>：X 8-6（a）串在最上面，下面接 FR 的兩組接點<br><span class="ln">用到：順序。X 有動作，後面才有電</span></li><li><b>FR 8-5 → MC1、PL3</b>：閃爍 b 接 MC1 線圈，PL3 並在旁邊<br><span class="ln">用到：閃爍接點。FR 通電後 a、b 照設定時間輪流換</span></li><li><b>FR 8-6 → MC2、PL4</b>：閃爍 a 接 MC2 線圈，PL4 並在旁邊<br><span class="ln">用到：閃爍接點。跟 8-5 剛好相反，所以 MC1、MC2 一台換一台</span></li><li><b>PL1</b>：X 8-5（b）串 PL1<br><span class="ln">用到：指示燈（停止燈）。X 沒動作時亮</span></li><li><b>TH-RY</b>：X、MC 那兩條回線經過 95-96；BZ 經過 97-98<br><span class="ln">用到：過載。過載時全部停、蜂鳴器響</span></li></ul>`},
   {title:'動作說明（自己按按看）',dia:LDC.flick,sim:true,html:`<p>上面的按鈕按住就是按下去。照下面的順序按一遍，看圖上哪裡有電（紅色是進線、藍色是回線）、哪些線圈通電。</p><ol class="lsteps"><li><b>送電</b>：X 沒動作，X 8-5（b）通，PL1 亮。</li>
<li><b>按 PB2</b>：X、FR 通電，PL2 亮；X 1-3 自保持；X 8-5 打開，PL1 滅；<b>X 8-6 接通</b>，下面 FR 的接點才有電。</li>
<li>FR 通電後 <b>8-6（a）先接通</b> → MC2 動作、PL4 亮；FR 8-5（b）打開，MC1 不動。</li>
<li><b>1 秒後 FR 換邊</b>：8-6 打開、8-5 接通 → MC2 復歸、PL4 滅，MC1 動作、PL3 亮。之後照 FR 的時間一直輪流。</li>
<li><b>按 PB1</b>：X、FR 斷電，X 8-6 打開，MC1、MC2 都停；X 8-5 接通，PL1 亮。</li>
<li><b>過載</b>：95-96 打開，全部停；97-98 接通，BZ 響。</li></ol>`}],
   prac:{qs:[
    {type:'choice',dia:LDC.flick,q:'MC1 和 MC2 為什麼會輪流動作？',opts:['X 一直在吸放','FR 的 8-5、8-6 輪流接通','TH-RY 一直跳脫','PB2 被按住'],ans:1,why:'FR 通電後 8-5、8-6 照設定時間輪流導通。'}]}},
  {id:'2-7',title:'2-7 交通號誌燈號控制',pages:[
   {title:'交通號誌燈號控制',dia:LDC.traffic,html:`<p>拆開來看（FR 設 6 秒、T1、T2 設 3 秒）：</p><ul class="lul lblk"><li><b>X 那條</b>：PB1（b）串（PB2 並 X 1-3），下面並 FR 線圈和 X 線圈<br><span class="ln">用到：停止＋自保持。X 自保持，FR 跟著一起通電</span></li><li><b>X 8-6 → FR 兩組接點</b>：X 8-6（a）串在最上面，FR 8-5、8-6 輪流給左右兩邊供電<br><span class="ln">用到：順序＋閃爍接點。左右兩邊一次只有一邊有電</span></li><li><b>左邊（FR 8-5）</b>：T1 線圈、MC1 線圈並在一起；T1 8-5（b）→ PL1，T1 8-6（a）→ PL2<br><span class="ln">用到：計時器當條件（通電延時）。這邊一有電，PL1 先亮；T1 時間到，換 PL2 亮</span></li><li><b>右邊（FR 8-6）</b>：T2、MC2 並在一起；T2 8-5 → PL3，T2 8-6 → PL4<br><span class="ln">用到：計時器當條件（通電延時）。跟左邊一樣，輪到右邊有電時換 PL3、PL4</span></li><li><b>TH-RY 95-96</b>：兩條回線都經過積熱電驛的 b 接點<br><span class="ln">用到：過載。過載時全部停</span></li></ul>`},
   {title:'動作說明（自己按按看）',dia:LDC.traffic,sim:true,html:`<p>上面的按鈕按住就是按下去。照下面的順序按一遍，看圖上哪裡有電（紅色是進線、藍色是回線）、哪些線圈通電。</p><ol class="lsteps"><li><b>按 PB2</b>：X、FR 通電；X 1-3 自保持；<b>X 8-6 接通</b>，下面 FR 的接點才有電。</li>
<li>FR <b>8-6 先接通</b>：T2、MC2 通電；T2 還沒到時間，<b>T2 8-5（b）通 → PL3 亮</b>。</li>
<li><b>T2 3 秒到</b>：T2 8-5 打開，PL3 滅；T2 8-6 接通，<b>PL4 亮</b>。</li>
<li><b>FR 6 秒換邊</b>：8-6 打開 → T2、MC2 斷電，PL4 滅（T2 復歸）；8-5 接通 → T1、MC1 通電，<b>PL1 亮</b>。</li>
<li><b>T1 3 秒到</b>：PL1 滅、<b>PL2 亮</b>。</li>
<li>再 6 秒 FR 又換回去，一直輪流。<b>FR 的時間要比 T1、T2 長</b>，PL2、PL4 才有機會亮。</li>
<li><b>按 PB1</b>（或過載 95-96 打開）：X、FR 斷電，全部停。</li></ol>`}],
   prac:{qs:[
    {type:'choice',dia:LDC.traffic,q:'PL1 和 PL2 為什麼不會同時亮？',opts:['T1 的 8-5、8-6 一個是 b、一個是 a，同一個共點','FR 輪流','MC1 互鎖','X 自保持'],ans:0,why:'T1 時間到之前 8-5 通（PL1 亮），時間到 8-5 斷、8-6 通（PL2 亮）。'},
    {type:'choice',q:'如果 FR 的時間比 T1 短，會發生什麼事？',opts:['PL2 永遠不會亮','PL1 不會亮','MC1 不會動','沒有影響'],ans:0,why:'T1 還沒計時到，FR 就換邊了，T1 斷電復歸，PL2 沒機會亮。'}]}}]},
 {id:'3',title:'接線技巧',secs:[
  {id:'3-1',title:'3-1 接線技巧',pages:[
   {title:'一個電位一個電位接',html:`<p>照線路圖<b>由左而右、由上而下</b>，<b>一次只接一個電位</b>，接完再換下一個。</p>
<p><b>電位</b>＝用導線連在一起的點，電壓都一樣。線路圖上同一個電位會編<b>同一個線號</b>，所以「一個電位一個電位接」也就是<b>照線號順序接</b>：4 → 5 → 6 → …。</p>
<ol class="lsteps"><li>電源 R 先接 F1（學校盤面上是 F3）。</li><li>看 F1 出來這個電位要接到哪些器具。</li><li>先分出<b>哪些要過端子台</b>（門上的按鈕、燈）。</li><li>從<b>離上一個點最近</b>的器具開始，<b>一路並過去</b>，最後到端子台出去門上。</li><li>這個電位接完，再換下一個線號。<b>回線最後做</b>。</li></ol>
<p class="ln">這樣一條線接過去就不會漏，也不會繞來繞去；接到一半被打斷，看線號就知道接到哪了。</p>`},
   {title:'先分：要不要過端子台',html:`<p>接每一個電位之前，先看它要接的器具<b>裝在哪裡</b>：</p>
<ul class="lul"><li><b>門上（操作板）</b>：按鈕 PB、指示燈 PL、蜂鳴器 BZ → 要<b>過端子台</b>。</li><li><b>盤內（器具板）</b>：MC、TH-RY、電驛、計時器、閃爍電驛 → 盤內直接接。</li></ul>
<p>例：互鎖電路 F1 出來的電位要接 PB1、MC1 b、MC1 a、MC2 a，<b>只有 PB1 在門上</b>，所以這個電位只要過一次端子台。</p>
<p class="ln">先分好，才知道最後一段要往端子台走，盤內的就順路接完。</p>`},
   {title:'從最近的開始，一路並過去',html:`<p>同一個電位要接好幾個器具時，<b>從離上一個點最近的器具開始</b>，一個接到下一個，像串珠子一樣<b>一路並過去</b>，最後才到端子台出去門上。</p>
<p>例：互鎖電路的線號 4（F1 出來那條）：</p>
<ol class="lsteps"><li>F1 → MC1 的 53（a）</li><li>MC1 53 → MC1 61（b，同一顆 MC 上，最近）</li><li>MC1 61 → MC2 53</li><li>MC2 53 → 端子台 TB2-1，再出去門上的 PB1</li></ol>
<p class="ln">不要每個點都從 F1 拉一條：線會變多、端子會塞爆，也比較難檢查。</p>`},
   {title:'輔助接點怎麼選',html:`<p>MC 上的輔助接點有好幾組，<b>固定用哪一組做什麼</b>，接的時候不用想、檢查的時候也好找：</p>
<ul class="lul"><li><b>自保持</b>：用 <b>83-84（a）</b>，並在啟動按鈕外面。</li><li><b>互鎖</b>：用對方的 <b>71-72（b）</b>。</li><li><b>燈</b>：運轉燈用 <b>53-54（a）</b>，停止燈用 <b>61-62（b）</b>。</li></ul>
<p class="ln">這是 Chang 互鎖電路的配法；不同廠牌、不同型號的 MC 輔助接點號碼可能不一樣，接之前看器具上的標示。</p>`},
   {title:'過門的那段怎麼接',html:`<p>盤內和門上的線一律經過端子台：<b>盤內先到 TB2，再從 TB2 到門上的 TB3</b>，門上的器具都接在 TB3。</p>
<ol class="lsteps"><li>TB2 的端子<b>照線號順序用</b>：第 1 個給線號 4、第 2 個給線號 5……，一看就知道哪一格是哪個電位。</li><li>按鈕另一端回到端子台的<b>下一個端子</b>。</li><li>門上有<b>同電位</b>的（例如 PB1 下面接 PB2、PB3），<b>在門上 TB3 那側先跨好</b>，不要每個都拉回盤內。</li><li>再從端子台接回盤內，一樣<b>先接最近的</b>，再並下一個。</li></ol>
<p>例：互鎖電路 PB1 另一端回端子台，門上先跨 PB2、PB3，端子台再接回盤內：MC2 比較近先接，再並 MC1。</p>`},
   {title:'線圈、燈、回線',html:`<ol class="lsteps"><li>接到線圈的時候，<b>線圈下面那端是回線，先不接</b>，繼續做下一個迴路。</li><li><b>燈最簡單</b>：接點串好後，燈全部一起過端子台；燈的回線也在門上先跨好，再一起過端子台。</li><li><b>回線最後做</b>：線圈、燈的回線並在一起接到 TH-RY 的 95，TH-RY 的 96 接 F2，F2 再接電源 T。</li></ol>
<p class="ln">回線放最後，前面的每個電位都不用管它，接起來比較不會亂。</p>`},
   {title:'完整走一遍：互鎖電路',html:`<p>把前面的技巧套在互鎖電路上，Chang 的接法是：</p>
<ol class="lsteps"><li>電源 R 先接 F1。</li><li>看 F1 出來的電位要接 PB1、MC1 b、MC1 a、MC2 a，<b>只有 PB1 要過端子台</b>。</li><li>從離 F1 最近的器具開始一路並過去，最後到端子台出去門上的 PB1。</li><li>PB1 另一端回到端子台的下一格。門上同電位的 PB2、PB3 先在門那側跨好，再從端子台接回盤內：先接最近的 MC2，再並 MC1。</li><li>接著下一格端子台，然後 MC2 b，然後 MC1 線圈。<b>線圈下面那端是回線，先不接</b>。</li><li>再做 MC2 線圈的迴路（跟 MC1 對稱）。</li><li>燈：MC1 b 串 MC2 b 接 PL1，PL2、PL3 接 MC 的 a，燈全部一起過端子台。</li><li>最後做回線：回線接到 TH-RY，TH-RY 接 F2，F2 接 T。</li></ol>
<p class="ln">3-3 的動畫就是照這個順序接的，可以邊看邊對。</p>`}]},
  {id:'3-2',title:'3-2 過門配線',pages:[
   {title:'器具板、端子台、操作板',html:`<p>按鈕、指示燈裝在<b>操作板</b>（門上），MC、電驛裝在<b>器具板</b>。兩邊的線不能直接拉，要經過<b>端子台 TB</b>「過門」。</p>
<p>做法：先決定端子台每一格接什麼（例如 TB-1 接 PB1 上面、TB-2 接 PB1 下面……），器具板這邊接到端子台，操作板那邊再從端子台接到按鈕、燈。</p>
<p class="ln">草稿，等 Chang 補上課的接法與圖。</p>`}]},
  {id:'3-3',title:'3-3 接線動畫',pages:[
   {title:'互鎖電路（Chang 配的）',dia:LDC.lock,anim:{model:()=>lrnSchool('lock')},html:`<p>學校盤面。照 3-1 的步驟：一個電位一個電位接，先分哪些要過端子台，從最近的器具一路並過去，回線最後。</p>`},
   {title:'順序電路（追次控制）',dia:LDC.seq,anim:{model:()=>lrnSchool('seq')},html:`<p>這題沒有積熱電驛，回線直接回 F2。</p>`},
   {title:'故障警報電路',dia:LDC.alarm,anim:{model:()=>lrnSchool('alarm')},html:`<p>X1 插 SK1、X2 插 SK2。X1 線圈經過 TH-RY 97-98，過載才動作。</p>`},
   {title:'依序動作、依序停止',dia:LDC.order,anim:{model:()=>lrnSchool('order')},html:`<p>T1（通電延時）插 SK1、T2（斷電延時）插 SK2。</p>`},
   {title:'閃爍電驛電路',dia:LDC.flick,anim:{model:()=>lrnSchool('flick')},html:`<p>FR 插 SK1、X 插 SK2。</p>`},
   {title:'交通號誌燈號控制',dia:LDC.traffic,anim:{model:()=>lrnSchool('traffic')},html:`<p>X 插 SK1、FR 插 SK2、T1 插 SK5、T2 插 SK6。</p>`}]},
  {id:'3-4',title:'3-4 自己接接看',pages:[
   {title:'第 1 題　兩處控制',dia:{rungs:[[lc('pb-b','PB1'),lc('pb-b','PB4'),lpar([lc('pb-a','PB2')],[lc('pb-a','PB5')],[lc('a','MC1')]),lc('coil','MC1')],[lc('a','MC1'),lc('lamp','PL1')],[lc('b','MC1'),lc('lamp','PL3')]]},
    html:`<p>兩個地方都能啟動、都能停止：紅色 PB1、PB4 停止，綠色 PB2、PB5 啟動。</p>${LRN_SCH_NOTE}`,
    build:{door:['PB1','PB4','PB2','PB5','PL1','PL3'],board:()=>lrnSchoolB([]),
     steps:[{say:'送電',note:'PL3 亮',exp:{MC1:0,PL1:0,PL3:1}},{say:'按 PB2',note:'MC1 動作、PL1 亮、PL3 滅',do:[['tap','PB2']],exp:{MC1:1,PL1:1,PL3:0}},{say:'按 PB1',note:'MC1 停止、PL3 亮',do:[['tap','PB1']],exp:{MC1:0,PL3:1}},
      {say:'按 PB5',note:'MC1 動作',do:[['tap','PB5']],exp:{MC1:1,PL1:1}},{say:'按 PB4',note:'MC1 停止',do:[['tap','PB4']],exp:{MC1:0,PL3:1}}]}},
   {title:'第 2 題　延時啟動',dia:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','X','1-3')]),lpar([lc('coil','X')],[lc('oncoil','T')])],[lc('tm-a','T','8-6'),lc('coil','MC1')],[lc('a','MC1'),lc('lamp','PL1')],[lc('b','MC1'),lc('lamp','PL3')]]},
    html:`<p>按 PB2 之後，等 T 設定的時間（3 秒）MC1 才動作。X 用 SK1、T 用 SK2：先接底座的線，接完把盤面下方的 X、T 拖到底座上插好。</p>${LRN_SCH_NOTE}`,
    build:{door:['PB1','PB2','PL1','PL3'],board:()=>lrnSchoolB([['ry8','X','SK1'],['tmr','T','SK2',{sec:3,mode:'on'}]]),
     steps:[{say:'送電',note:'PL3 亮',exp:{MC1:0,PL3:1}},{say:'按 PB2',note:'X、T 通電，MC1 還不會動',do:[['tap','PB2']],exp:{X:1,T:1,MC1:0}},{say:'等 1 秒',note:'MC1 還沒動',do:[['wait',1]],exp:{MC1:0}},
      {say:'再等 2.5 秒',note:'時間到，MC1 動作、PL1 亮、PL3 滅',do:[['wait',2.5]],exp:{MC1:1,PL1:1,PL3:0}},{say:'按 PB1',note:'全部停止、PL3 亮',do:[['tap','PB1']],exp:{X:0,MC1:0,PL3:1}}]}},
   {title:'第 3 題　定時運轉＋過載警報',dia:{rungs:[[lc('pb-b','PB1'),lc('tm-b','T','8-5'),lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lpar([lc('coil','MC1')],[lc('oncoil','T')],[lc('lamp','PL1')])],[lc('bz','BZ1')]],via:[{r:[0],c:LTHB},{r:[1],c:LTHA}]},
    html:`<p>按 PB2 啟動，運轉 3 秒後自動停止。過載時停止並且 BZ1 響。TH-RY 是裝在 MC1 下面那顆。T 用 SK1，接完把盤面下方的 T 拖到底座上插好。</p>${LRN_SCH_NOTE}`,
    build:{door:['PB1','PB2','PL1','BZ1'],board:()=>lrnSchoolB([['tmr','T','SK1',{sec:3,mode:'on'}]]),
     steps:[{say:'送電',exp:{MC1:0,BZ1:0}},{say:'按 PB2',note:'MC1 動作、PL1 亮',do:[['tap','PB2']],exp:{MC1:1,PL1:1}},{say:'等 3.5 秒',note:'時間到 MC1 自動停止',do:[['wait',3.5]],exp:{MC1:0,PL1:0}},
      {say:'再按 PB2',note:'MC1 又動作',do:[['tap','PB2']],exp:{MC1:1}},{say:'TH-RY 過載',note:'MC1 停止、BZ1 響',do:[['trip','TH-RY']],exp:{MC1:0,BZ1:1}},{say:'TH-RY 復歸',note:'BZ1 停',do:[['reset','TH-RY']],exp:{BZ1:0}},
      {say:'按 PB2 再按 PB1',note:'可以正常啟動、停止',do:[['tap','PB2'],['tap','PB1']],exp:{MC1:0}}]}},
   {title:'第 4 題　運轉閃爍燈',dia:{rungs:[[lc('pb-b','PB1'),lpar([lc('pb-a','PB2')],[lc('a','MC1')]),lpar([lc('coil','MC1')],[lc('frcoil','FR')])],[lc('fr-a','FR','8-6'),lc('lamp','PL1')],[lc('b','MC1'),lc('lamp','PL3')]]},
    html:`<p>MC1 運轉時 PL1 一亮一暗，停止時 PL3 亮。FR 用 SK1，接完把盤面下方的 FR 拖到底座上插好。</p>${LRN_SCH_NOTE}`,
    build:{door:['PB1','PB2','PL1','PL3'],board:()=>lrnSchoolB([['fr','FR','SK1']]),
     steps:[{say:'送電',note:'PL3 亮、PL1 不亮',exp:{MC1:0,PL1:0,PL3:1}},{say:'按 PB2',note:'MC1 動作、PL3 滅',do:[['tap','PB2']],exp:{MC1:1,PL3:0}},{say:'運轉中',note:'PL1 一亮一暗',blink:['PL1']},
      {say:'按 PB1',note:'MC1 停止、PL1 不亮、PL3 亮',do:[['tap','PB1']],exp:{MC1:0,PL1:0,PL3:1}}]}}]},
  {id:'3-5',title:'3-5 自由練習',pages:[
   {title:'自由練習',free:{board:()=>lrnSchoolB([])},html:`<p>同一個學校盤面，<b>想接什麼就接什麼</b>，接完可以按上面的「送電」自己試。這裡不檢查對錯。</p>
<p>需要電力電驛、計時器、閃爍電驛的話，按下面的按鈕多拿一顆，拖到盤面上的底座插好。</p>
<p class="ln">計時器設定 3 秒。</p>`}]}]}
);
