// 基準測試情境：每個情境回傳一份「狀態快照」，搬家前後必須完全一樣。
// page 參數是 Playwright 的頁面；q(js) 會在頁面裡執行程式並回傳結果。

const steps = (n, dt = 0.1) => `for(let i=0;i<${n};i++)solve(${dt});`;

// 配線模式：只取穩定、和時間無關的狀態欄位
const wireState = `(()=>M.els.map(e=>{const s=S(e.id);return [e.props.tag,e.type,
  !!s.act,!!s.on,!!s.out,!!s.en,s.run||0,s.dir||0,!!s.tripped,!!s.tog,!!s.pressed,!!s.blown,!!s.burnt];}))()`;
const wireLayout = `(()=>M.els.map(e=>[e.props.tag,e.type,e.x,e.y,sizeOf(e).w,sizeOf(e).h,
  termsOf(e).map(t=>t.id+'@'+Math.round(t.x)+','+Math.round(t.y)).join(' '),
  e.props.host??null,e.props.rail??null,e.props.panel??null]))()`;

import { readFileSync } from 'node:fs';
const chang = readFileSync(new URL('./fixtures/chang-j-circuit.json', import.meta.url), 'utf8');

export const scenarios = [
  // ───────── 配線模式 ─────────
  {
    name: 'wire-hold-template', page: 'wire',
    async run(q) {
      await q(`loadModel(TPL.hold());setMode('edit');`);
      const layout = await q(wireLayout);
      await q(`setMode('run');${steps(5)}`);
      const idle = await q(wireState);
      // 送電後依序：NFB 投入 → 按 ON → 放開 → 按 OFF
      await q(`M.els.filter(e=>/^nfb/.test(e.type)).forEach(e=>{S(e.id).on=true;});${steps(5)}`);
      const nfbOn = await q(wireState);
      await q(`(()=>{const e=M.els.find(e=>e.props.tag==='ON');S(e.id).pressed=true;})();${steps(5)}`);
      const pressOn = await q(wireState);
      await q(`(()=>{const e=M.els.find(e=>e.props.tag==='ON');S(e.id).pressed=false;})();${steps(5)}`);
      const released = await q(wireState);
      await q(`(()=>{const e=M.els.find(e=>e.props.tag==='OFF');S(e.id).pressed=true;})();${steps(5)}`);
      const pressOff = await q(wireState);
      await q(`setMode('edit')`);
      return { layout, idle, nfbOn, pressOn, released, pressOff };
    },
  },
  {
    name: 'wire-j19-template', page: 'wire',
    async run(q) {
      await q(`loadModel(TPL.j19());setMode('edit');`);
      const layout = await q(wireLayout);
      await q(`setMode('run');M.els.filter(e=>/^(nfb|elb)/.test(e.type)).forEach(e=>{S(e.id).on=true;});${steps(10)}`);
      const on = await q(wireState);
      const seq = {};
      for (const tg of ['ON-1', 'ON-2', 'ON-3', 'OFF-1', 'OFF-2', 'OFF-3']) {
        await q(`(()=>{const e=M.els.find(e=>e.props.tag==='${tg}');S(e.id).pressed=true;})();${steps(5)}`);
        await q(`(()=>{const e=M.els.find(e=>e.props.tag==='${tg}');S(e.id).pressed=false;})();${steps(5)}`);
        seq[tg] = await q(wireState);
      }
      await q(`setMode('edit')`);
      return { layout, on, seq, wires: await q(`M.wires.length`) };
    },
  },
  {
    name: 'wire-brands-mc-thr', page: 'wire',
    async run(q) {
      return await q(`(()=>{const out={};Object.keys(MCM).forEach(br=>{
        loadModel(build((T,W)=>{const m=T('mc','MC1',0,0);m.props.brand=br;const t=T('thr','TH1',0,400);t.props.brand=br;}));
        const th=M.els[1];th.props.host=M.els[0].id;syncMounts();
        out[br]=M.els.map(e=>[e.type,e.x,e.y,sizeOf(e).w,sizeOf(e).h,termsOf(e).map(t=>t.id+'@'+Math.round(t.x)+','+Math.round(t.y)).join(' ')]);});return out;})()`);
    },
  },
  {
    name: 'wire-plug-relay', page: 'wire',
    async run(q) {
      await q(`loadModel(build((T,W)=>{const s=T('src1','S',0,0),k=T('sk8','SK1',0,150),r=T('ry8','R1',7,163);
        W(s,'L',k,'2');W(s,'N',k,'7');}));M.els[2].props.host=M.els[1].id;syncMounts();setMode('edit');`);
      const layout = await q(wireLayout);
      await q(`setMode('run');${steps(5)}`);
      const st = await q(wireState);
      await q(`setMode('edit')`);
      return { layout, st };
    },
  },
  {
    name: 'wire-meter-ohm', page: 'wire',
    async run(q) {
      return await q(`(()=>{loadModel(build((T,W)=>{T('mc','MC1',0,0);const k=T('sk8','SK1',300,0);T('ry8','R1',307,13,{host:k.id});T('thr','TH1',0,400);}));syncMounts();setMode('edit');
        const r=[];[[1,'A1',1,'A2'],[1,'13',1,'14'],[1,'21',1,'22'],[1,'L1',1,'T1'],[2,'2',2,'7'],[2,'1',2,'3'],[2,'1',2,'4'],[4,'95',4,'96'],[4,'97',4,'98']].forEach(([i,a,j,b])=>{
          rt.probes=[[i,a],[j,b]];const m=meterReading();r.push([i+':'+a+'-'+j+':'+b,m?m.join(' '):'—']);});rt.probes=[null,null];return r;})()`);
    },
  },
  {
    name: 'wire-board-rail-panel', page: 'wire',
    async run(q) {
      return await q(`(()=>{loadModel(build((T,W)=>{T('board','BD1',0,0);const o=T('opanel','OP1',1720,0,{holes:[{x:350,y:200,d:22}]});
        T('rail','RL1',60,120,{len:1560,locked:true});T('srail','SR1',60,620,{len:1560});
        T('sk8','SK1',300,60);T('nfb3','NFB1',700,40);T('pb','PB1',0,0);}));
        M.els.filter(e=>e.type==='sk8'||e.type==='nfb3').forEach(e=>railSnap(e));
        const pb=M.els.find(e=>e.type==='pb'),P=M.els.find(e=>e.type==='opanel'),a=actC(pb);pb.x=P.x+350-a.x;pb.y=P.y+200-a.y;panelSnap(pb);
        M.wires.push({id:nextId++,a:[M.els.find(e=>e.type==='nfb3').id,'T1'],b:[pb.id,'3'],c:'k',sz:'1.25',pts:[{x:740,y:900},{x:1900,y:900}]});
        return {els:M.els.map(e=>[e.props.tag,e.x,e.y,e.props.rail??null,e.props.panel??null,e.props.hole??null]),cross:[...railCross()].length};})()`);
    },
  },
  {
    name: 'wire-compressor-scenario', page: 'wire',
    async run(q) {
      await q(`loadModel(build((T,W)=>{T('src1','S',0,0);T('src3','S3',260,0);T('mc','MC1',0,200);T('psw','PS1',300,220);}));
        addEl('comp');const ac=M.els[M.els.length-1];ac.props.prate=3;const [s,q3,m,ps]=M.els;
        const W=(a,x,b,y)=>M.wires.push({id:nextId++,a:[a.id,x],b:[b.id,y],c:'k',sz:'1.25'});
        W(s,'L',ps,'C');W(ps,'NC',m,'A1');W(s,'N',m,'A2');W(q3,'R',m,'L1');W(q3,'S',m,'L2');W(q3,'T',m,'L3');W(m,'T1',ac,'U');W(m,'T2',ac,'V');W(m,'T3',ac,'W');
        M.script=[{id:'a',on:true,when:{t:'cond',c:{k:'var',v:ac.id+':p',op:'>=',n:7}},acts:[{t:'set',el:ps.id,v:'1'}]},
                  {id:'b',on:true,when:{t:'cond',c:{k:'var',v:ac.id+':p',op:'<=',n:5}},acts:[{t:'set',el:ps.id,v:'0'}]}];setMode('edit');`);
      const trace = [];
      await q(`setMode('run')`);
      for (let i = 0; i < 8; i++) {
        trace.push(await q(`(()=>{${steps(5)}const ac=M.els.find(isComp),m=M.els.find(e=>e.type==='mc'),ps=M.els.find(e=>e.type==='psw');
          return [S(m.id).act,S(ps.id).tog,S(ac.id).run]})()`));
      }
      await q(`setMode('edit')`);
      return trace;
    },
  },
  {
    name: 'wire-save-format', page: 'wire',
    async run(q) {
      return await q(`(()=>{loadModel(TPL.hold());const j=JSON.parse(snap());return {keys:Object.keys(j),els:j.els.length,wires:j.wires.length};})()`);
    },
  },
  {
    name: 'wire-palette', page: 'wire',
    async run(q) {
      return await q(`PAL.map(g=>[g[0],g[1].length])`);
    },
  },

  {
    // Chang 實際的電路：線號位置（每次改線號擺放規則都要看這個有沒有變）
    name: 'wire-chang-circuit-labels', page: 'wire',
    async run(q) {
      await q(`loadModel(JSON.parse(${JSON.stringify(chang)}));setMode('edit');`);
      return await q(`[...document.querySelectorAll('#gOver g[pointer-events=none] rect+text')].map(t=>t.textContent+'@'+Math.round(+t.getAttribute('x'))+','+Math.round(+t.getAttribute('y')))`);
    },
  },

  {
    name: 'wire-tidy', page: 'wire',
    async run(q) {
      /* 整線：線束照轉出去的位置排，畫出來的線互相交叉要變少；存檔再讀回來還是整線 */
      const cross = `(()=>{BUNC=null;const S=[];M.wires.forEach(w=>{const P=dispPts(w);if(!P)return;for(let i=0;i<P.length-1;i++)S.push([w.id,P[i],P[i+1]]);});let n=0;
        for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const [wa,a,b]=S[i],[wb,c,d]=S[j];if(wa===wb)continue;const h1=Math.abs(a.y-b.y)<.01,h2=Math.abs(c.y-d.y)<.01;if(h1===h2)continue;const H=h1?[a,b]:[c,d],V=h1?[c,d]:[a,b],y=H[0].y,x=V[0].x;
        if(x>Math.min(H[0].x,H[1].x)+.5&&x<Math.max(H[0].x,H[1].x)-.5&&y>Math.min(V[0].y,V[1].y)+.5&&y<Math.max(V[0].y,V[1].y)-.5)n++;}return n;})()`;
      await q(`loadModel(${chang});setMode('edit');`);
      const off = await q(cross);
      await q(`M.tidy=true;`);
      const on = await q(cross);
      const kept = await q(`(()=>{const s=snap();loadModel(JSON.parse(s));return !!M.tidy;})()`);
      return { off, on, fewer: on < off, kept };
    },
  },
  {
    name: 'wire-fold-jumper', page: 'wire',
    async run(q) {
      /* 同一行上下兩層的跳線：直下、對折、直上；每種有上下層的器具都要一樣（不是只有 95/97） */
      const C = [['mc','21','13',{}],['mc','22','14',{}],['mc','13','A2',{brand:'teco'}],['sk11','4','5',{}],['sk11','10','9',{}],['sk11','2','3',{}],['thr2','95','97',{}],['thr2','96','98',{}],['thr','97','T3',{}]];
      const out = {};
      for (const [t, x, y, pr] of C) {
        out[`${t}:${x}-${y}`] = await q(`(()=>{loadModel({els:[{id:1,type:'${t}',x:0,y:0,props:${JSON.stringify(pr)}}],wires:[{id:1,a:[1,'${x}'],b:[1,'${y}'],c:'y',sz:'1.25',lug:{a:{std:'jp',sh:'Y',m:'3.5'},b:{std:'jp',sh:'Y',m:'3.5'}}}]});setMode('edit');const w=M.wires[0],P=wirePts(w),d=startSegDrag(w,P[1]);
          return {P:P.map(p=>Math.round(p.x)+','+Math.round(p.y)).join(' '),body:bodyCross(w,P),exit:exitBad(w).length,bend:bendBad(w).length,foldDrag:!!(d&&d.a0.x===d.b0.x&&d.a0.y===d.b0.y)};})()`);
      }
      return out;
    },
  },
  {
    // 自動走線：沿器具邊緣固定距離轉彎、多條一條一條往外排；墊高端子（21/22、東元 13）的線繞在下面那顆的線外面
    name: 'wire-auto-route-lanes', page: 'wire',
    async run(q) {
      const pts = `M.wires.map(w=>[w.a[1],w.b[1],(wirePts(w)||[]).map(p=>Math.round(p.x)+','+Math.round(p.y)).join(' '),bodyCross(w)])`;
      const out = {};
      const cases = {
        aux: `build((T,W)=>{const m=T('mc','MC1',300,300);W(m,'13',m,'14');W(m,'21',m,'22');})`,
        auxTeco: `build((T,W)=>{const m=T('mc','MC1',300,300,{brand:'teco'});W(m,'13',m,'14');W(m,'21',m,'22');})`,
        tecoToTb: `build((T,W)=>{const m=T('mc','MC1',300,300,{brand:'teco'});const t=T('tb','TB1',560,-60);W(m,'13',t,'1b');W(m,'21',t,'2b');W(m,'A2',t,'3b');})`,
        hold: `TPL.hold()`,
      };
      for (const [k, m] of Object.entries(cases)) { await q(`loadModel(${m});setMode('edit');`); out[k] = await q(pts); }
      return out;
    },
  },
  // ───────── 畫圖模式 ─────────
  ...['hold', 'fr', 'yd'].map(t => ({
    name: `draw-${t}-template`, page: 'draw',
    async run(q) {
      await q(`loadModel(TEMPLATES.${t}());setMode('edit');`);
      const layout = await q(`M.els.map(e=>[e.type,e.x,e.y,e.props.tag||''])`);
      await q(`setMode('run');${steps(5)}`);
      const idle = await q(`JSON.parse(JSON.stringify({dev:rt.dev,trip:rt.trip,killed:rt.killed}))`);
      const tags = await q(`M.els.filter(e=>e.type==='pb'||/^pb/.test(e.type)).map(e=>e.props.tag)`);
      const presses = {};
      for (const tg of tags) {
        await q(`rt.pressed[${JSON.stringify(tg)}]=true;${steps(3)}`);
        const down = await q(`JSON.parse(JSON.stringify(rt.dev))`);
        await q(`rt.pressed[${JSON.stringify(tg)}]=false;${steps(3)}`);
        presses[tg] = { down, up: await q(`JSON.parse(JSON.stringify(rt.dev))`) };
      }
      await q(`setMode('edit')`);
      return { layout, idle, presses };
    },
  })),
];
