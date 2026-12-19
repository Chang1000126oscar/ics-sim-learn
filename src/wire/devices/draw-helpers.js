function cSw(name,tag,mom,icon,txt){return {name,tag,mom:!!mom,size:()=>({w:112,h:108}),terms:()=>colTerms([],['C','NO','NC'],28,0,94,28),
  sw:(el,s)=>{const a=mom?!!s.pressed:!!s.tog;return [['C','NO',a],['C','NC',!a]];},
  draw(el,s){const a=mom?!!s.pressed:!!s.tog;return opBase(112)+icon(el,a)+TX(104,24,esc(el.props.tag),'tg',' font-size="10" text-anchor="end"')+TX(56,69,txt(a),a?'nt ont':'nt')+tlabels(el);}};}
/* 旋鈕：上排端子字到 y34、下排端子字從 y97 起，旋鈕和檔位字放在中間；器具代號放左下角（目前檔位已經用顏色標出來） */
function knobDraw(el,s,cx,cy,names){const p=s.pos||0,ang=[180,-125,-55,0][p]*Math.PI/180;const lp=[[cx-34,cy+3],[cx-24,cy-20],[cx+24,cy-20],[cx+34,cy+3]];
  return R(1,1,(cx*2)-2,130,6)+`<circle class="bl" cx="${cx}" cy="${cy}" r="16"/>`+L(`M${cx} ${cy}L${cx+13*Math.cos(ang)} ${cy+13*Math.sin(ang)}`,p?'onl':'bl')+`<circle class="inkf" cx="${cx}" cy="${cy}" r="3"/>`
   +names.map((n,i)=>TX(lp[i][0],lp[i][1],n,i===p?'nt ont':'nt')).join('')+TX(8,123,esc(el.props.tag),'nt',' text-anchor="start"');}
function pfDraw(el,s){const W=150,cx=75,cy=74,run=rt.mode==='run',pf=s.pf,ok=run&&pf!=null&&!s.bad;
  /* 指針：LAG 0.5（左）→ 1（中）→ LEAD 0.5（右）；照角度排，cos 0.5 = 60° */
  const deg=ok?Math.acos(Math.min(1,pf))*180/Math.PI*(s.lead?1:-1):s.bad&&run?-75:-60;const a=(-90+deg)*Math.PI/180;let tk='';
  [-60,-45.6,-31.8,-18.2,0,18.2,31.8,45.6,60].forEach(d=>{const b=(-90+d)*Math.PI/180;tk+=`M${cx+40*Math.cos(b)} ${cy+40*Math.sin(b)}L${cx+46*Math.cos(b)} ${cy+46*Math.sin(b)}`;});
  const lab=(d,t)=>{const b=(-90+d)*Math.PI/180;return TX(cx+54*Math.cos(b),cy+54*Math.sin(b)+3,t,'nt',' font-size="7"');};
  const arc=`M${cx+44*Math.cos(-150*Math.PI/180)} ${cy+44*Math.sin(-150*Math.PI/180)}A44 44 0 0 1 ${cx+44*Math.cos(-30*Math.PI/180)} ${cy+44*Math.sin(-30*Math.PI/180)}`;
  const txt=!run||pf==null?'— cosφ':s.bad?'相位不對':pf.toFixed(2)+(pf>0.995?'':s.lead?' LEAD':' LAG');
  return R(1,1,W-2,144,6)+R(8,8,W-16,80,4,'fc')+`<g class="face"><path class="bm" d="${arc}"/>`+L(tk,'bm')+lab(-60,'0.5')+lab(0,'1')+lab(60,'0.5')
   +TX(cx-34,cy+4,'LAG','nt',' font-size="7"')+TX(cx+34,cy+4,'LEAD','nt',' font-size="7"')
   +L(`M${cx} ${cy}L${cx+40*Math.cos(a)} ${cy+40*Math.sin(a)}`,ok?'onl':'bl')+TX(cx,cy-8,'cosφ','tg',' font-size="11"')+TX(16,24,esc(el.props.tag),'tg',' font-size="8.5" text-anchor="start"')+'</g>'
   +TX(cx,100,txt,s.bad&&run?'tg redt':ok?'tg ont':'tg',' font-size="10"')+tlabels(el);}
function meterDraw(el,val,fs,unit,dp){const fr=Math.max(0,Math.min(1,val/fs)),a=(-150+120*fr)*Math.PI/180,cx=55,cy=74;let tk='';
  for(let i=0;i<=5;i++){const b=(-150+24*i)*Math.PI/180;tk+=`M${cx+40*Math.cos(b)} ${cy+40*Math.sin(b)}L${cx+46*Math.cos(b)} ${cy+46*Math.sin(b)}`;}
  return R(1,1,108,130,6)+R(8,8,94,76,4,'fc')+`<g class="face"><path class="bm" d="M${cx+44*Math.cos(-150*Math.PI/180)} ${cy+44*Math.sin(-150*Math.PI/180)}A44 44 0 0 1 ${cx+44*Math.cos(-30*Math.PI/180)} ${cy+44*Math.sin(-30*Math.PI/180)}"/>`+L(tk,'bm')
   +L(`M${cx} ${cy}L${cx+40*Math.cos(a)} ${cy+40*Math.sin(a)}`,val>0?'onl':'bl')+TX(cx,60,unit,'tg',' font-size="13"')+TX(16,24,esc(el.props.tag),'tg',' font-size="8.5" text-anchor="start"')+'</g>'
   +TX(cx,99,val.toFixed(dp)+' '+unit,val>0?'tg ont':'tg',' font-size="11"')+tlabels(el);}
/* 送電／電表測試時可以操作的範圍（器具本身的座標，未旋轉） */
function OPR(el,mode){const k=GSC[el.type];if(!k||SCOFF)return OPR0(el,mode);SCOFF++;let r;try{r=OPR0(el,mode);}finally{SCOFF--;}return r.map(q=>[q[0]*k,q[1]*k,q[2]*k,q[3]*k].concat(q.slice(4)));}
function OPR0(el,mode){if(STRUCT.has(el.type))return [];if(el.type==='auxs')return [];if(el.type==='aux'){const z=baseSize(el);return auxHost(el)?[[z.w/2-22,32,44,22]]:[];}if(el.props&&el.props.plug)return [];if(mode==='edit'&&/^src/.test(el.type))return [];const t=el.type,z=baseSize(el),W=z.w,H=z.h,cx=W/2,band=[[1,38,W-2,Math.min(48,H-76)]];
  const nfb=(()=>{const R0=BRK(el.type)&&el.props?brModel(el):null;if(!R0)return [[cx-15,96,30,84]];const K=BU(el.type),w=R0.g.mm[0]*K,h=R0.g.mm[1]*K,hc=R0.g.hx?R0.g.hx*K:w/2,hw=Math.min(30,(R0.g.vx||(R0.g.din?R0.g.mm[0]:0))*K*0.26||w*0.26);return [[hc-hw/2-4,h*0.37,hw+8,h*0.33]];})();
  const T={src3:[[1,1,W-2,44]],src1:[[1,1,W-2,44]],src4:[[1,1,W-2,44]],nfb3:nfb,nfb2:nfb,nfb1:nfb,nfb4:nfb,elb:nfb,elb2:nfb,mpcb:(()=>{const R0=el.props?brModel(el):null;if(!R0)return [[26,62,44,44]];const K=BU(el.type),w=R0.g.mm[0]*K,h=R0.g.mm[1]*K;return [[w/2-22,h*0.6-26,44,52]];})(),ks:[[16,40,78,88]],iso:[[27,56,56,56]],
   dt:[[57,62,52,52]],cam:[[29,60,52,52]],vs:[[48,46,44,44]],as:[[60,46,44,44]],fuse:[[10,32,32,62]],fuse3:[[20,34,70,60]],
   thr:[[152,36,20,20]],e3:[[84,50,48,26]],eocr:[[8,42,148,40]],elr:[[112,56,48,26]],vfd:[[16,50,120,46]],
   pb:[[14,2,52,52]],ems:[[12,0,56,56]],cs:[[17,9,46,46]],ls:[[36,0,40,48]],key:[[18,8,44,44]],pull:[[2,12,82,36]],door:[[18,14,80,34]],mcs:[[22,8,58,42]],fts:[[12,6,76,46]],
   fs:[[40,8,40,48]],psw:[[20,10,40,40]],tsw:[[30,2,26,52]],flow:[[8,18,64,32]],ps:[[12,12,104,34]],px3:[[14,14,98,30]],px2:[[18,14,80,30]],reed:[[16,16,86,28]],pir:[[30,2,60,46]],cds:[[40,8,40,40]],tsw24:[[40,6,56,56]],
   tank:[[8,44,104,128]],
   pb2:[[32,8,48,26,'on'],[32,50,48,26,'off']],pbs:[[14,14,36,36,'f'],[62,14,36,36,'s'],[110,14,36,36,'r']],pend:[[80,12,40,24,'u'],[80,72,40,24,'d'],[56,42,40,24,'l'],[104,42,40,24,'r']]};
  if(t==='thr'){const k=scOf(el);if(thSt(el)==='teco')return [[8*k,26*k,28*k,30*k,'reset'],[40*k,30*k,28*k,22*k,'trip']];if(thSt(el)==='iec')return [[14*k,26*k,30*k,28*k,'reset'],[48*k,32*k,20*k,20*k,'trip']];return [[36*k,26*k,28*k,34*k,'reset'],[124*k,28*k,32*k,20*k,'trip']];}if(t==='thr2'){const k=scOf(el);return [[151*k,11*k,22*k,30*k,'trip'],[152*k,44*k,20*k,20*k,'reset']];}
  if(PBT.has(t)&&pbBr(el)==='idec')return ['pl','bz'].includes(t)?[]:ywOPR(el);
  if(T[t])return T[t];
  {if(t==='mc'){const k=scOf(el),G=mcTab(el);if(G)return [[(G.cx-16)*k,G.fy0*k,32*k,G.fh*k]];if(mcModel(el).st==='teco')return [[36*k,98*k,40*k,56*k]];if(mcModel(el).st==='iec'){const g=iecGeo(el);return [[(g.cx-16)*k,g.fy0*k,32*k,g.fh*k]];}const o=mcOff(el),[kx,ky]=scXY(el);return [[(42+o)*kx,100*ky,40*kx,52*ky]];}if(t==='ms')return [[72,72,44,22,'coil'],[112,100,56,26]];}
  return [];}
function nfbDraw(el,s,w,poles,kind){const cx=w/2;const y=s.tripped?128:s.on?104:152;
  return R(1,1,w-2,248,6)+L(`M1 40H${w-1}M1 210H${w-1}`,'bm')+TX(cx,62,esc(el.props.tag),'tg',' font-size="11"')+TX(cx,76,(kind||'NFB')+' '+poles,'nt')+R(cx-13,98,26,80,4,'bl')+R(cx-11,y,22,24,2,s.on&&!s.tripped?'onf':'bl')+TX(cx,y+15.5,s.tripped?'TRIP':s.on?'ON':'OFF',s.tripped?'nt redt':s.on?'nt ont':'nt',' font-size="7.5"')
  +tlabels(el);}
