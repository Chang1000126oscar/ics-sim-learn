/* 端子數上限：組合式／歐規／軌道式小型是一片一片接的，沒有實際上限（給 200）；一體式、接地排照原本 40（Chang 2026-12-19 問為什麼只能 40） */
function tbMax(el){return el&&/^tb[rd]$/.test(el.type)?200:40;}
/* ---------- panel ---------- */
const insp=document.getElementById('insp'),meterSec=document.getElementById('meterSec'),statSec=document.getElementById('statSec'),hud=document.getElementById('hud');
function mapText(el){switch(el.type){
  case 'mc':return '線圈 A1、A2 在最上面一排（3/L2、5/L3 上方）\n主接點 1/L1-2/T1　3/L2-4/T2　5/L3-6/T3\n輔助接點在右側，外側一組在上下兩端、內側一組在中間\n'+(()=>{const c=mcCC(el),n=x=>x==='a'?'a':'b';return '外側 '+mcL(el,'13')+'-'+mcL(el,'14')+' '+n(c[0])+' 接點　內側 '+mcL(el,'21')+'-'+mcL(el,'22')+' '+n(c[1])+' 接點';})()+'\n（照士林 S-P21 排列，接點型式可在上面改）';
  case 'thb':return 'TH-RY 安裝底座：把直插式 TH-RY（士林 TH-P12）拖到底座下半部就會插上去\n插上去以後 L 側從底座上面的 1/L1 3/L2 5/L3 接線，底座可以卡軌，也可以用 M4 螺絲鎖在器具板上（型錄 TH-P12(PP)R：固定孔 34×52 mm）';
  case 'thr':return '直插式：上面三片端子直接插進 MC 的 2/T1 4/T2 6/T3（拖到 MC 下面就會裝上），也可以插在 TH-RY 安裝底座上\n負載側 2/T1 4/T2 6/T3 在最下排\n輔助接點 95-96 b（過載時打開）、97-98 a（過載時閉合）\n按白色 TRIP 片＝手動跳脫，按藍色 RESET 復歸\nH／A 在屬性欄切換：H＝手動復歸、A＝跳脫約 5 秒後自動復歸\n電流超過設定約 4 秒跳脫';
  case 'thr2':return '分離式：主電路 1/L1-2/T1　3/L2-4/T2　5/L3-6/T3（直通）\n每柱上面是 L、下面是 T\n輔助接點：95-96 b（過載時打開）、97-98 a（過載時閉合）\n右上白色小撥片＝TRIP（手動跳脫）\n藍色鈕：按下＝RESET 復歸；左右旋切 H（手動復歸）／A（跳脫約 5 秒後自動復歸）\n電流超過設定約 4 秒跳脫';
  case 'ry8':case 'ry11':case 'ry14':{const q=ryTxt(el),R=RYDEF[el.type],d=ryDef(el);return `${q.coil}\n${q.com}\na 接點 ${q.a}\nb 接點 ${q.b}\n（${el.props.pset==='custom'&&d===el.props.pdef?'自訂':R.pre[el.props.pset]?R.pre[el.props.pset].n:R.pre.omron.n}）`;}
  case 'tmr':return '陽明 H3（ON DELAY）・'+rngOf(el)+'\n線圈 2-7\n'+(el.props.inst?'瞬時 a 1-3　瞬時 b 1-4\n限時 a 8-6　限時 b 8-5':'限時 a 1-3　8-6\n限時 b 1-4　8-5')+'\n（1、8 是共點）';
  case 'ls':return 'b 接點 1-2\na 接點 3-4';
  case 'cs':return `切到${csL(el,'l')?'「'+csL(el,'l')+'」':'左邊'}：1-2 通\n`+(el.props.p3?`切到「${el.props.m||'停'}」：都不通\n`:'')+`切到${csL(el,'r')?'「'+csL(el,'r')+'」':'右邊'}：3-4 通`;
  case 'auxs':case 'aux':{const h=auxHost(el);return (h?`裝在 ${h.props.tag} 上，跟著它一起動作（拖它會整組一起搬；要拆下按屬性面板的「拆下」）\n`:'還沒裝到 MC：拖到 MC 上放開就裝上去\n')+auxPairs(el).map(q=>`${q[2]} 接點 ${q[0]}-${q[1]}`).join('\n');}
  case 'mtr6':return '繞組 U1-U2　V1-V2　W1-W2\nY 接：U2 V2 W2 短接，U1 V1 W1 接電源\nΔ 接：U1-W2　V1-U2　W1-V2 接在一起\n再接電源';
  case 'pl':return '燈座 X1-X2';case 'bz':return '1-2';case 'mtr':return 'U V W（內部 Y 接）\n任兩條對調就反轉';
  case 'pb':return 'b 接點 1-2\na 接點 3-4'+(el.props.lamp?'\n指示燈 X1-X2':'');
  case 'ems':return 'b 接點 1-2（按下打開、旋轉復歸）'+(emsB(el)?'':'\na 接點 3-4')+(el.props.lamp?'\n指示燈 X1-X2':'');
  case 'src1':return 'L（火線）N（中性線），AC '+(+el.props.v||220)+'V';
  case 'elb':return '電源側 L，負載側 T\n送電時點「TEST 測試跳脫」可模擬漏電跳脫';
  case 'eocr':return '主電路 L1-T1 L2-T2 L3-T3（直通，實物是線穿過孔）\n電源 A1-A2（要供電才會監視）\nb 接點 95-96（跳脫時打開）\na 接點 97-98（跳脫時閉合）\n液晶顯示負載電流';
  case 'e3':return '主電路 L1-T1 L2-T2 L3-T3（直通）\nb 接點 95-96　a 接點 97-98\n欠相、逆相（L1 L2 L3 不是 R S T 順序）會自動跳脫\n點一下模擬過載；接在正反轉 MC 後面會被逆相跳脫，要接在電源側';
  case 'xf':return '一次側 P1-P2：AC 220V\n二次側 S1-S2：AC '+(+el.props.vs||110)+'V\n二次側和一次側隔離，要自己接保險絲保護';
  case 'ydt':return '電源 2-7\nY 接點 8-5：通電立刻閉合，計時到打開\nΔ 接點 8-6：Y 打開後約 0.1 秒閉合\n瞬時接點 1-3：通電就閉合\n（依 Omron H3CR-G8EL 型錄，4 腳不用）';
  case 'cnt':return '電源 A1-A2\n計數輸入 CP-A2：每通電一次計 1\n復歸 RST-A2：通電就歸零\n輸出 C-NO（計數到閉合）　C-NC（計數到打開）\n端子名稱用功能標示，實際腳號依型號';
  case 'ar':return '電源 A1-A2\n通電時 COM-1 或 COM-2 其中一組閉合\n每次斷電後換下一組（兩台交替運轉）\n端子名稱用功能標示，實際腳號依型號';
  case 'fls':return '電源 A1-A2\n電極 E1 高水位、E2 低水位、E3 共同（最長）\n給水：水位低於 E2 動作，到 E1 復歸\n排水：水位到 E1 動作，低於 E2 復歸\n輸出 Tc-Ta（動作閉合）　Tc-Tb（動作打開）\n（端子名稱依 Omron 61F 型錄）';
  case 'tank':return '電極 E1（短）E2（中）E3（最長）\n水淹過電極時，該電極和 E3 導通\n送電或電表測試時點一下換水位';
  case 'fs':return '液位高：C-NO 通\n液位低：C-NC 通\n點一下切換液位';
  case 'ps':return '電源 1-2（褐、藍）\n偵測到：C-NO 通；沒偵測到：C-NC 通\n沒供電時輸出不會動作\n點一下模擬物體靠近／遮光';
  case 'vs':return '輸入 R S T，輸出 V1 V2 接電壓表\nRS：R-V1 S-V2\nST：S-V1 T-V2\nTR：T-V1 R-V2\n點一下換檔';
  case 'as':return '1 2 3 接 R S T 相 CT 的 k，0 接各 CT 的 l\nA1 A2 接電流表\n選到的 CT 接電流表，沒選到的自動短路\n點一下換檔';
  case 'vm':return '1-2 並聯在要量的兩點，量程 0-300V';
  case 'am':return '1-2 接 CT 的 k-l（或經過電流切換開關）\n顯示的是一次側電流';
  case 'ct':return '一次側 P1-P2：串在主線上（實物是線穿過）\n二次側 k-l：接電流表\n二次側不可開路';
  case 'bell':return '1-2';
  case 'nfb1':case 'nfb4':case 'elb2':return '電源側 L，負載側 T'+(el.type==='nfb4'?'\n第 4 極是中性線 N':'')+(el.type==='elb2'?'\n送電時可按「TEST 測試跳脫」':'');
  case 'iso':return '電源側 L，負載側 T\n點一下轉 ON／OFF，本身沒有保護';
  case 'dt':return '電源 1：上排左邊 L1 L2 L3\n電源 2：上排右邊 L1 L2 L3\n負載 T1 T2 T3\n點一下換段（電源 1-OFF-電源 2）';
  case 'spd':return 'L1 L2 L3 N 接電源，E 接地\n平常不導通，只做外觀與接線練習';
  case 'uvr':return 'R S T 接三相電源\n三相電壓都正常：C-NO 通\n欠電壓（少一相）：C-NC 通';
  case 'cap':return 'U V W 接三相（通常經 MC 投入）\n裡面有放電電阻：斷電後把電容的電放掉\n三用電表量任兩端約 333 kΩ（推的）';
  case 'pt':return '一次側 P1-P2：220V\n二次側 S1-S2：110V\n接電壓表、保護電驛用';
  case 'tmrf':return '陽明 H3-TF 斷電延時（OFF DELAY）\n電源 2-7\na 1-3　8-6　b 1-4　8-5（全部是延時接點）\n通電時接點立即動作，斷電後計時，時間到才復歸\n最長 3 分鐘';
  case 'tmrs':return '斷電延時（訊號型，可以設很久）\n電源 2-10（要一直有電）\n啟動訊號：6-7 之間接一個接點\na 1-4　11-8　b 1-5　11-9\n6-7 閉合 → 接點立即動作；6-7 打開 → 開始計時，時間到復歸';
  case 'tmr11':return '線圈 2-10\n'+(el.props.inst?'瞬時：a 1-4　b 1-5\n':'')+'限時：a '+(el.props.inst?'':'1-4 ')+'3-6 11-8　b '+(el.props.inst?'':'1-5 ')+'3-7 11-9\n（腳位照 11P 電驛）';
  case 'twin':return '線圈 2-7\nON 時間、OFF 時間分別設定，循環動作\na 1-3 8-6　b 1-4 8-5';
  case 'ratchet':return '電源 A1-A2\n每通電一次，接點切換一次並保持\nC-NO　C-NC';
  case 'pbs':return '正轉：a 1-2\n停止：b 3-4\n反轉：a 5-6\n三顆分開按';
  case 'pend':return '上 1-2　下 3-4　左 5-6　右 7-8（都是 a 接點）\n按住才動作';
  case 'pull':return 'b 1-2　a 3-4\n拉下去會卡住，再點一次復歸';
  case 'door':return '1-2 是 b 接點：門關閉時通\n3-4 是 a 接點：門打開時通\n點一下開／關門';
  case 'pot':return '1-3 固定 10kΩ，2 是滑動端\n常接變頻器頻率設定';
  case 'px2':return '1-2 串在負載迴路上（AC 二線式）\n偵測到時導通，點一下模擬物體靠近';
  case 'reed':return '1-2 a 接點，磁鐵靠近時導通';
  case 'flow':return 'C-NO 有流量時通，C-NC 平常通';
  case 'pir':case 'cds':return "L 接火線、N 接中性線、L' 接燈\n"+(el.type==='pir'?'有人時':'天黑時')+" L-L' 導通\n點一下切換";
  case 'tsw24':return '電源 1-2\n時段內接點 3-4 閉合\n點一下切換時段內／外';
  case 'lamp':case 'fan':case 'rot':return '1-2 接電源';
  case 'brake':return '線圈 1-2：通電時釋放，斷電時煞車';
  case 'sol':return '線圈 1-2：通電時吸合';
  case 'outlet':return 'L 火線、N 中性線、E 接地';
  case 'dcm':return '+、- 接 DC 電源，極性對調會反轉\n三用電表量 +、- 約 5 Ω（電樞繞組，推的）';
  case 'pfm':return '三相三線用，R 相裝一個 CT\nR S T 接三相電壓（照 R S T 順序）\nk ℓ 接 R 相 CT 的 k ℓ\n馬達運轉約 0.85 LAG，進相電容器投入後接近 1（推的數值）\nCT 裝錯相或 R S T 順序錯：顯示相位不對\nk ℓ 接反：讀成 LEAD';
  case 'dmm':return '電壓 V1-V2 並聯在電源\n電流 k-l 接 CT 二次側\n顯示電壓、電流、頻率';
  case 'tbs':return '卡在 TS35 軌道上，放在組合式端子台兩端夾住，整排就不會滑\n沒有端子、不導電\n鎖緊螺絲後，固定座和夾住的那組端子台都不能移動；拖端子台時兩端的固定座會一起動';
  case 'pe':return '整排端子互相導通\n接地線或中性線分接用';
  case 'sps':return 'AC 輸入 L-N\nDC 輸出 +V（24V）、0V\n可供電給近接開關、SSR 等 DC 器具';
  case 'mpcb':return '電源側 L，負載側 T\n點一下 ON／OFF，送電時可按「模擬過載跳脫」\n短路時也會跳脫';
  case 'pfr':return 'R S T 接三相電源（本身由這三相供電）\n相序正確：C-NO 通\n欠相或逆相：C-NC 通';
  case 'elr':return '電源 A1-A2\nk、l 接零相比流器 ZCT 的 k、l\n漏電（或按 TEST）時 C-NO 通、C-NC 開\n點一下＝TEST／復歸';
  case 'zct':return '主線 L1-T1 L2-T2 L3-T3 穿過（直通）\nk、l 接漏電電驛';
  case 'kp':return 'SET-A2 通電一下：接點動作並保持\nRST-A2 通電一下：復歸\n斷電後狀態不會變（兩邊同時有電以復歸優先）\nC1-NO1 C1-NC1　C2-NO2 C2-NC2';
  case 'ssr':return '輸入 3（+）4（−）：DC 電壓，極性接反不動作\n輸出 1-2：AC 負載側';
  case 'pb2':return '上面 ON：a 接點 3-4\n下面 OFF：b 接點 1-2\n中間指示燈 X1-X2\n分別按上下兩顆';
  case 'key':return 'OFF：1-2 通\nON：3-4 通\n點一下轉鑰匙';
  case 'cam':return '0：全部不通\n正：L1-T1 L2-T2 L3-T3\n反：L1-T1 L2-T3 L3-T2（兩相對調）\n點一下換段（反-0-正）';
  case 'px3':return '褐 BN 接 +24V，藍 BU 接 0V\n黑 BK 輸出：PNP 偵測到時輸出 +V，NPN 偵測到時接 0V\n要用 DC 電源，點一下模擬物體靠近';
  case 'mtr2':return '低速：1U 1V 1W 接電源，2U 2V 2W 開路\n高速：2U 2V 2W 接電源，1U 1V 1W 三個短接\n高低速不可同時送電';
  case 'wm':return '1 電源 L　2 負載 L\n3 電源 N　4 負載 N\n電流線圈 1-2，電壓線圈 1-3（三用電表量 1-3 約 10 kΩ，推的）\n滿刻度 3000W';
  case 'src4':return 'R S T N，'+(el.props.v||'380/220')+'V\n線電壓（R-S、S-T、T-R）'+lineV()+'V\n相電壓（R-N 等）'+Math.round(lineV()/1.732)+'V';
  case 'ks':return '電源側 L，負載側 T\n點一下投入／拉開；本身不會跳脫，要搭配保險絲';
  case 'fuse3':return 'L1-T1　L2-T2　L3-T3\n短路時三相一起熔斷；電流超過額定也會熔斷（越大越快）\n點一下換新';
  case 'ms':return '線圈 A1-A2\n主接點 L1-T1 L2-T2 L3-T3\na 接點 13-14\nTH b 接點 95-96　TH a 接點 97-98\n送電時點一下模擬過載，電表測試時點一下＝手壓';
  case 'fr':return '陽明 H3-FK-M3 閃爍電驛（亮暗時間相同）\n範圍 3S/30S/3M/30M\n線圈 2-7\n通電後 a 接點 1-3、8-6 依設定時間一亮一暗\nb 接點 1-4、8-5 動作相反\n（1、8 是共點）';
  case 'tc':return '電源 A1-A2\n感溫輸入 A、B、B（接 PT100，A 對 A、兩個 B 對 B）\n少接一條 B 會顯示 oPEn，A、B 接反顯示 -Er-\n輸出 C-NO（動作閉合）　C-NC（動作打開）\n加熱：低於 SV−遲滯 動作，到 SV 復歸\n冷卻：高於 SV＋遲滯 動作，降到 SV 復歸';
  case 'tsen':return 'PT100 三線式：A 一條（紅）、B 兩條（白，同色）\nA 接溫控器 A，兩條 B 接溫控器的兩個 B\n電表量 A-B 約 109.6Ω（25°C），B-B 約 0Ω\n電熱器通電時溫度會上升，斷電慢慢降回室溫\n右邊可以手動加溫、降溫';
  case 'psw':case 'tsw':return 'C-NO：動作時通\nC-NC：平常通\n點一下切換';
  case 'mcs':case 'fts':return 'C-NO：按住（踩住）時通\nC-NC：平常通\n按住才動作，放開彈回';
  case 'mtr1':return 'COM-CW 通電：正轉\nCOM-CCW 通電：反轉\n（電容已內藏在接線盒）\n兩邊同時通電會異常';
  case 'sv':return '線圈 1-2，通電開啟';
  case 'heater':return '1-2，約 1 kW\n通電時會讓溫度感測器升溫';
  case 'tower':return 'R、Y、G 各接一層燈，COM 是共同端';
  case 'vfd':return '電源輸入 R S T，輸出 U V W 接電動機（不可接反）\nFWD-COM 短接：正轉　REV-COM 短接：反轉\n異常輸出 30A-30C 異常時閉合、30B-30C 平常閉合\n送電時點一下模擬異常跳脫';
  case 'kwh':return '1 電源 L　2 負載 L\n3 電源 N　4 負載 N\n電流線圈 1-2，電壓線圈 1-3（三用電表量 1-3 約 1 kΩ，推的）\n（實際端子排列依型號）\n顯示的度數有加速，方便看到在轉';
  case 'hz':return '1-2 並聯在電源兩點，顯示頻率';
  case 'psi':return 'R S T 接三相電源\n顯示正相序、逆相序或欠相\n三用電表量 R-S、S-T 約 8 kΩ（推的）';
  case 'hm':return '1-2 通電時累計運轉時數（有加速）';
  case 'sk8':case 'sk11':{const c=mountedOn(el);return (el.type==='sk8'?(el.props.m==='p2cf'?'8P 底座（P2CF-08 型，50×74 mm）':'8P'):'11P')+' 底座：配線都接在這裡\n'+(c?`已插上：${c.props.tag}（${PKIND[c.type]}）\n腳位對應看插件的屬性`:'目前沒有插東西，端子之間都不通\n從器具庫拉電驛、計時器到底座上放開就插上');}
  case 'nfb3':case 'nfb2':return '電源側 L，負載側 T';case 'fuse':return '1-2\n短路或電流超過額定會熔斷，點一下換新';case 'tb':return '左右同一列互通（A 左 ↔ A 右）\n編號可以選英文或數字'
  case 'tbd':return (tbdUK(el)?'歐規端子台（UK 型）：箱型端子，線從側面插進去，只能插管型端子或裸線\n':'')+'上下同一片互通（每片上面一顆、下面一顆螺絲）\n卡 TS35 軌道（標準或深型）\n兩端要自己放固定座夾住（中間可以插黃綠接地端子）\n可以選線徑大小、顏色（黑／灰／米色／藍色 N／黃綠 PE）';
  case 'tbr':return '上下同一片互通（每片上面一顆、下面一顆螺絲）\n只能卡 TS15 小軌道\n片數可以在右邊調整';case 'src3':return 'R S T 三相，線間 220V';}return '';}
let pinOpen=false;
function physOf(el,f){const m=el.props.pmap;return m&&m[f]||f;}
function funcAt(el,T){const m=el.props.pmap||{};for(const f in m)if(m[f]===T)return f;return Object.values(m).includes(T)?null:T;}
function dLbl(el,f){const t=termsOf(el).find(x=>x.id===f);return t?(t.lbl!=null&&t.lbl!==''?t.lbl:t.id):f;}
function pLbl(el,f){const id=physOf(el,f),t=termsOf(el).find(x=>x.id===id);return t?tLbl(el,t):id;}
function roles(el,lab){const d=DEF[el.type],r={},add=(id,x)=>{(r[id]=r[id]||[]).push(x);};
  (d.loads?d.loads(el):[]).forEach(([a,b,R,k])=>{const n=k==='coil'?'線圈':k==='lamp'?'燈':'負載';add(a,n+' '+lab(el,a)+'-'+lab(el,b));add(b,n+' '+lab(el,a)+'-'+lab(el,b));});
  if(d.sw){let pr=[];try{pr=d.sw(el,freshS(),{});}catch(e){}pr.forEach(([a,b,c])=>{const x=(typeof c==='number'?'直通':c?'b':'a')+' '+lab(el,a)+'-'+lab(el,b);add(a,x);add(b,x);});}
  return r;}
function mapAuto(el){const d=DEF[el.type],out=[];(d.loads?d.loads(el):[]).forEach(([a,b,R,k])=>{if(termsOf(el).some(t=>t.id===a)&&termsOf(el).some(t=>t.id===b))out.push((k==='coil'?'線圈':k==='lamp'?'燈':'負載')+' '+pLbl(el,a)+'-'+pLbl(el,b));});
  if(d.sw){let pr=[];try{pr=d.sw(el,freshS(),{});}catch(e){}const g={a:[],b:[],t:[]};pr.forEach(([a,b,c])=>g[typeof c==='number'?'t':c?'b':'a'].push(pLbl(el,a)+'-'+pLbl(el,b)));
    if(g.t.length)out.push('直通 '+g.t.join('　'));if(g.a.length)out.push('a 接點（平常開）'+g.a.join('　'));if(g.b.length)out.push('b 接點（平常閉）'+g.b.join('　'));}
  return out.join('\n');}
const FNX={tc:{A1:'電源 A1',A2:'電源 A2',A:'感溫 A',B:'感溫 B',B2:'感溫 B（另一條）'},cnt:{A1:'電源 A1',A2:'電源 A2',CP:'計數輸入 CP',RS:'復歸 RST'},
  fls:{A1:'電源 A1',A2:'電源 A2',E1:'電極 E1（高）',E2:'電極 E2（低）',E3:'電極 E3（共同）'},ar:{A1:'線圈 A1',A2:'線圈 A2'}};
function funcNames(el){const d=DEF[el.type],ts=termsOf(el),has=x=>ts.some(t=>t.id===x),nm=Object.assign({},FNX[el.type]||{});
  const L=d.loads?d.loads(el).filter(x=>has(x[0])&&has(x[1])):[];
  L.forEach(([a,b,R,k],i)=>{const base=k==='coil'?'線圈':k==='lamp'?'指示燈':'負載',same=L.filter(x=>x[3]===k).length>1,n=same?base+(L.filter(x=>x[3]===k).indexOf(L[i])+1):base;if(!nm[a])nm[a]=n+' 端1';if(!nm[b])nm[b]=n+' 端2';});
  let pr=[];try{pr=d.sw?d.sw(el,freshS(),{}):[];}catch(e){}pr=pr.filter(x=>has(x[0])&&has(x[1]));
  const ty=c=>typeof c==='number'?'t':c?'b':'a',kind={};pr.forEach(([a,b,c])=>[a,b].forEach(x=>(kind[x]=kind[x]||new Set()).add(ty(c))));
  let ci=0,ai=0,bi=0,ti=0;const cidx={};
  pr.forEach(([a,b,c])=>{const k=ty(c),com=[a,b].find(x=>kind[x].has('a')&&kind[x].has('b'));
    if(com){if(!cidx[com]){cidx[com]=++ci;if(!nm[com])nm[com]='c 接點'+ci+' 共點';}const o=com===a?b:a;if(!nm[o])nm[o]='c 接點'+cidx[com]+(k==='a'?' a 端（平常開）':' b 端（平常閉）');}
    else if(k==='t'){ti++;if(!nm[a])nm[a]='直通'+ti+' 進';if(!nm[b])nm[b]='直通'+ti+' 出';}
    else{const n=k==='a'?++ai:++bi;if(!nm[a])nm[a]=k+' 接點'+n+' 端1';if(!nm[b])nm[b]=k+' 接點'+n+' 端2';}});
  ts.forEach(t=>{if(!nm[t.id])nm[t.id]='訊號 '+dLbl(el,t.id);});return nm;}
function plugFake(el){return Object.assign({},el,{props:Object.assign({},el.props,{plug:false})});}
function plugPin(el,f){return (el.props.pmap&&el.props.pmap[f])||(DEFPIN[el.type]||{})[f]||f;}
function plugMap(el){const h=hostOf(el),fk=plugFake(el),fn=funcNames(fk),ts=ORIGT[el.type](fk);const sz=PLUG[el.type]==='sk8'?'8P':'11P';
  return (h?`插在 ${h.props.tag}（${sz} 底座）上：底座被蓋住，不能接線也不能量測\n要接線或量底座，先把插件拖走\n`:`還沒插到底座：拖到 ${sz} 底座上放開就會插上\n`)+ts.map(t=>`${fn[t.id]} → ${plugPin(el,t.id)}`).join('\n');}
function plugPinEditor(el){const fk=plugFake(el),fn=funcNames(fk),ts=ORIGT[el.type](fk),n=PLUG[el.type]==='sk8'?8:11,pins=Array.from({length:n},(_,i)=>String(i+1));
  const rows=ts.map(t=>{const cur=plugPin(el,t.id);return `<div class="pinrow pinrow2"><span class="pinpos" title="${esc(fn[t.id])}">${esc(fn[t.id])}</span><select data-pp="${esc(t.id)}" aria-label="${esc(fn[t.id])} 接到底座第幾腳">${pins.map(x=>`<option value="${x}"${x===cur?' selected':''}>第 ${x} 腳</option>`).join('')}</select></div>`;}).join('');
  return `<details class="pins" id="pinBox"${pinOpen?' open':''}><summary>腳位對應（插在底座的第幾腳）${hasCustom(el)?' <b>已自訂</b>':''}</summary>
   <p class="sub">每個功能接到底座的哪一腳。改了會和原本用那一腳的功能對調。</p>${rows}
   <div class="row"><button class="btn" id="pinReset"${hasCustom(el)?'':' disabled'}>恢復預設腳位</button></div></details>`;}
let pinSelT=null,pinSelEl=null;
function fnGroup(n){return /^(線圈|電源|指示燈|負載)/.test(n)?'線圈・電源':/^a 接點/.test(n)?'a 接點':/^b 接點/.test(n)?'b 接點':/^c 接點/.test(n)?'c 接點':/^直通/.test(n)?'直通':'其他';}
const EDITOP=/^(mc|aux|ms|thr|thr2)$/;
const MOMENT=new Set(['pb','mcs','fts','pb2','pbs','pend']);
const SUBN={on:'ON 鈕',off:'OFF 鈕',coil:'手壓吸合',f:'正轉',s:'停止',u:'上',d:'下',l:'左'};
const FORCEABLE=/^(mc|ms|ry8|ry11|ry14|tmr|tmrf|tmrs|tmr11|fr|twin|ydt|ar|cnt|fls|tc|ssr|kp|ratchet|aux|auxs)$/;
function manualList(el){const r=OPR(el,'run').slice();if(!r.length&&FORCEABLE.test(el.type))r.push([0,0,0,0,'force']);return r;}
function manualCtl(el){const regs=manualList(el);if(!regs.length)return '';if(rt.mode==='run'&&OPR(el,'run').length)return '';const s=S(el.id),t=el.type;
  const nm=(r,i)=>{const sb=r[4];if(sb==='force'){if(t==='auxs'||t==='aux'){const h=auxHost(el);return h&&S(h.id).forced?'放開手壓':'手壓 MC';}if(t==='ydt'||t==='ar')return ['手動：無','手動：'+(t==='ydt'?'Y':'1'),'手動：'+(t==='ydt'?'Δ':'2')][((+s.forced||0)+1)%3].replace('手動：無','放開手動');return t==='kp'||t==='ratchet'?'手動切換':s.forced?'放開手壓':'手壓（強制動作）';}if(sb)return sb==='r'?(t==='pbs'?'反轉':'右'):SUBN[sb]||sb;if(MOMENT.has(t))return s.pressed?'放開':'按下';
    if(/^(mc|ry|tmr|fr|twin|ydt|ar|cnt|fls|tc|ssr|kp|ratchet)/.test(t)||t==='aux'||t==='auxs'||el.props.plug)return (t==='aux'||t==='auxs')?'手壓 MC':s.forced?'放開手壓':'手壓（強制動作）';
    if(/^(nfb|elb|mpcb|ks|iso)/.test(t))return s.on&&!s.tripped?'切到 OFF':'切到 ON';if(t==='thr'||t==='thr2'){const sb=r[4];return sb==='trip'?(t==='thr'?'按 TRIP（跳脫）':'撥 TRIP 片（跳脫）'):sb==='ha'?'切換 H／A':t==='thr'?'按 RESET（復歸）':'按下藍色鈕（RESET）';}if(/^(eocr|e3|elr)$/.test(t))return s.tripped?'復歸':'模擬過載';return '操作';};
  return `<div class="row"><label>手動操作</label>${regs.map((r,i)=>`<button class="btn" data-man="${i}">${esc(nm(r,i))}</button>`).join('')}</div><p class="sub">${OPR(el,'run').length?'送電時也可以直接點器具上的動作位置。':'這個器具沒有外露的動作片，只能在這裡手動操作。'}</p>`;}
function pinEditor(el){if(el.props.plug)return plugPinEditor(el);const ts=termsOf(el);if(ts.length<2||/^src/.test(el.type)||/^tb[rd]?$/.test(el.type)||el.type==='pe')return '';const fn=funcNames(el);
  if(pinSelEl!==el.id){pinSelEl=el.id;pinSelT=null;}if(pinSelT&&!ts.some(t=>t.id===pinSelT))pinSelT=null;
  const z=baseSize(el),dots=ts.map(t=>{const on=t.id===pinSelT,cust=(el.props.lbl&&el.props.lbl[t.id])||(el.props.pmap&&Object.values(el.props.pmap).includes(t.id));
    return `<g data-pick="${esc(t.id)}" style="cursor:pointer"><circle cx="${t.x}" cy="${t.y}" r="11" fill="${on?'var(--steel)':'var(--brass)'}" stroke="${cust?'var(--on)':'var(--brassd)'}" stroke-width="${cust?3:1.4}"/><text x="${t.x}" y="${t.y+3}" text-anchor="middle" style="font:700 ${String(tLbl(el,t)).length>3?6:String(tLbl(el,t)).length>2?7.5:9}px var(--font-mono);fill:${on?'#fff':'#2a2410'};pointer-events:none">${esc(tLbl(el,t))}</text></g>`;}).join('');
  let ed='<p class="sub">點圖上的端子，就可以改它的編號和功能。橘色外框是改過的端子。</p>';
  if(pinSelT){const t=ts.find(x=>x.id===pinSelT),cur=funcAt(el,t.id)||t.id,cl=el.props.lbl&&el.props.lbl[t.id]||'',df=t.lbl!=null&&t.lbl!==''?t.lbl:t.id;
    const groups={};ts.forEach(f=>{const g=fnGroup(fn[f.id]);(groups[g]=groups[g]||[]).push(f);});
    ed=`<div class="pined"><div class="row"><label for="pinNo">編號</label><input id="pinNo" data-pl="${esc(t.id)}" value="${esc(cl)}" placeholder="${esc(df)}（原本）" maxlength="6"></div>
     <div class="row"><label for="pinFn">功能</label><select id="pinFn" data-pf="${esc(t.id)}">${Object.entries(groups).map(([g,list])=>`<optgroup label="${g}">${list.map(f=>`<option value="${esc(f.id)}"${f.id===cur?' selected':''}>${esc(fn[f.id])}</option>`).join('')}</optgroup>`).join('')}</select></div>
     <p class="sub">換功能會和原本有這個功能的端子對調。</p></div>`;}
  const same=M.els.filter(e=>e.type===el.type&&e.id!==el.id&&!!e.props.plug===!!el.props.plug).length;
  return `<details class="pins" id="pinBox"${pinOpen?' open':''}><summary>腳位設定${hasCustom(el)?' <b>已自訂</b>':''}</summary>
   <svg class="pinmap" viewBox="-14 -14 ${z.w+28} ${z.h+28}" role="group" aria-label="端子位置圖"><rect x="0" y="0" width="${z.w}" height="${z.h}" rx="6" fill="var(--case)" stroke="var(--caseEdge)"/>${dots}</svg>${ed}
   <div class="row"><button class="btn" id="pinReset"${hasCustom(el)?'':' disabled'}>恢復預設腳位</button>${same?`<button class="btn" id="pinApply"${hasCustom(el)?'':' disabled'}>套用到其他 ${same} 個同類型</button>`:''}</div></details>`;}
function renderInsp(){
  if(sel&&sel.wire){const w=M.wires.find(x=>x.id===sel.wire);if(!w){sel=null;return renderInsp();}
    const A=byId[w.a[0]],B=byId[w.b[0]];
    const amp=`約可過 ${WAMP[w.sz||'1.25']}A${rt.mode==='run'?`${(rt.wi||{})[w.id]?`｜現在 ${rt.wi[w.id].toFixed(1)}A`:''}${rt.wburn&&rt.wburn.has(w.id)?'（已燒斷）':rt.whot&&rt.whot.has(w.id)?'（過熱）':''}`:''}`;
    const lugCard=e=>{const q=w[e],E=byId[q[0]],L=lugE(w,e),S=lugSt(w,e),mx=lugMix(w,e),cls=(S.st==='bare'||S.st==='ok')&&!mx?'':' bad',
        msg={bare:'沒壓端子，線頭直接鎖',ok:L&&L.std==='eu'?`管型端子直接插到墊片下鎖緊，不用選形狀和孔徑。套管色照 DIN 46228：${FERCN[lugN(w.sz)]||''}色`:'孔徑跟螺絲相符',big:`孔比螺絲大（M${S.sm}），接觸面小、容易鬆脫發熱，不能這樣鎖`,small:`孔比螺絲小（M${S.sm}），螺絲穿不過去`,nospec:`${w.sz}mm² 沒有這種孔徑的 ${L&&L.sh} 型端子`,cover:`這個器具有端子蓋板，螺絲拿不起來，只能從中間插 Y 型端子`,box:`軌道式斷路器的端子在殼裡面（箱型端子），只能插裸線或管型端子，O 型、Y 型塞不進去`,clamp:`這個器具是壓板式端子，螺絲轉鬆也拿不出來，O 型套不進去；要用 Y 型或管型`}[S.st]+(()=>{if(mx||!L||L.std!=='jp')return '';const q=w[e],O=lugOrder().filter(x=>['a','b'].some(f=>x[f][0]===q[0]&&x[f][1]===q[1]&&lugE(x,f)&&lugE(x,f).std==='jp'));if(O.length<2)return '';const k=O.indexOf(w);return `。這顆螺絲壓 ${O.length} 個日規端子，主電路壓下面、控制電路疊上面：這條是${wireMain(w)?'主電路':'控制電路'}，在${k===0?'最下面':k===O.length-1?'最上面':'中間'}`;})()+(mx?'。這顆螺絲上另一條線用的是'+(L.std==='eu'?'日規':'歐規')+'，同一顆螺絲不能歐規日規混壓（夾不平、會鬆），要改成一樣':''),
        ops=L?LUGM.filter(v=>lugHas(L.sh,w.sz,v)||v===L.m):[];
      return `<div class="lugc${cls}"><div class="lugh"><b>${esc(E?E.props.tag:'')} ${esc(q[1])}</b><span class="chip">螺絲 M${S.sm}</span>${L?`<span class="chip nm">${esc(lugName2(w,L))}</span>`:''}</div>
        <div class="lugg"><select data-le="${e}" data-lf="std" aria-label="端子種類"><option value="jp"${L&&L.std==='jp'?' selected':''}>日規</option><option value="eu"${L&&L.std==='eu'?' selected':''}>歐規</option></select>${L&&L.std!=='eu'?`<select data-le="${e}" data-lf="sh" aria-label="形狀"><option value="Y"${L.sh==='Y'?' selected':''}>Y 型</option><option value="O"${L.sh==='O'?' selected':''}>O 型</option></select><select data-le="${e}" data-lf="m" aria-label="孔徑">${ops.map(v=>`<option value="${v}"${L.m===v?' selected':''}>M${v} 孔${lugHas(L.sh,w.sz,v)?'':'（沒這規格）'}</option>`).join('')}</select>`:''}</div>${L&&L.std==='jp'?`<div class="row" style="margin:6px 0 0"><label style="min-width:auto">${L.std==='eu'?'套管顏色':'絕緣套'}</label><select data-le="${e}" data-lf="cov" style="flex:1;min-height:32px"><option value=""${!L.cov?' selected':''}>${L.std==='eu'?'依線徑標準色':'不套'}</option>${Object.entries(COVC).filter(([k])=>L.std!=='eu'||k!=='clear').map(([k,v])=>`<option value="${k}"${L.cov===k?' selected':''}>${v[2]}</option>`).join('')}</select></div>`:''}
        <p class="lugm">${msg}</p></div>`;};
    insp.innerHTML=`<h2>導線</h2><p class="big">${esc(A.props.tag)} ${esc(w.a[1])} ↔ ${esc(B.props.tag)} ${esc(w.b[1])}</p>
      <div class="card"><div class="row"><label>外皮顏色</label>${swatches(w.c||'k','data-wc')}</div><div class="row"><label for="wNo">線號</label><input type="text" id="wNo" value="${esc(w.no||'')}" maxlength="8" placeholder="例如 3、R1"></div><div class="row"><label for="wSz">線徑</label><select id="wSz">${SZL.map(z=>`<option value="${z}"${(w.sz||'1.25')===z?' selected':''}>${z} mm²</option>`).join('')}</select></div><p class="sub" style="margin:-2px 0 0 72px">${amp}</p></div>
      <div class="card"><div class="cardh">壓接端子<button class="btn sm" id="lugSame" title="把左邊這端的設定套到另一端">兩端一樣</button></div>${lugCard('a')}${lugCard('b')}</div>
      <p class="sub">兩端的圓點拖到別的螺絲，就能改接。拖曳線段可以移動位置：橫的上下移、直的左右移，拖靠近螺絲的那一段會自動多一個轉彎。在線上按右鍵也能直接刪除。</p><div class="row">${w.pts?'<button class="btn" id="autoRoute">改回自動走線</button>':''}<button class="btn danger" id="delSel">刪除這條線</button></div>`;return;}
  if(multi.size||multiW.size){insp.innerHTML=`<h2>多選</h2><p class="big">已選 ${[multi.size?multi.size+' 個器具':'',multiW.size?multiW.size+' 條線':''].filter(Boolean).join('、')}</p><p class="sub">拖曳其中一個就會一起移動，方向鍵可以微調。複製時，它們之間的導線也會一起複製。</p><div class="row"><button class="btn" id="dupSel">複製（Ctrl+D）</button><button class="btn" id="clrMulti">取消選取</button><button class="btn danger" id="delSel">全部刪除</button></div>`;return;}
  if(sel&&sel.el){const el=byId[sel.el];if(!el){sel=null;return renderInsp();}const p=el.props,d=DEF[el.type];let f='';
    if(!/^src/.test(el.type))f+=`<div class="row"><label for="pTag">名稱</label><input type="text" id="pTag" value="${esc(p.tag)}" maxlength="10"></div>`;
    if(el.type==='mc'){const au=M.els.filter(e=>e.type==='aux'&&e.props.host===el.id);f+=`<p class="sub">本體接點 1a1b。${au.length?'外掛：'+au.map(e=>esc(e.props.tag)+'（'+esc(e.props.type)+'）').join('、'):'要更多接點，從左邊加「輔助接點（外掛）」並裝到這顆 MC。'}</p>`;
}
    if(el.type==='aux'||el.type==='auxs'){const mcs=M.els.filter(e=>e.type==='mc');const AT=el.type==='auxs'?AUXS:AUXT;f+=`<div class="row"><label for="pHost">裝在</label><select id="pHost"><option value="">（還沒裝）</option>${mcs.map(m=>`<option value="${m.id}"${p.host===m.id?' selected':''}>${esc(m.props.tag)}</option>`).join('')}</select></div>
      <div class="row"><label for="pType">接點組合</label><select id="pType">${(el.type==='auxs'?['1a1b'].concat(p.type!=='1a1b'?[p.type]:[]):['2a','1a1b','2b','4a','3a1b','2a2b']).map(k=>`<option value="${k}"${p.type===k?' selected':''}>${el.type==='auxs'?'APS-11':AUXNM[k]}（${k}）</option>`).join('')}</select></div>`;}
    if(RNGS[el.type]){const mx=rngMax(el);f+=`<div class="row"><label for="pRng">時間範圍</label><select id="pRng">${RNGS[el.type].map(r=>`<option value="${r}"${rngOf(el)===r?' selected':''}>${r}${r===RNGD[el.type]?'（預設）':''}</option>`).join('')}</select></div>`;
      if(el.type==='fr')f+=`<div class="row"><label for="pFk">閃爍時間（秒）</label><input type="number" id="pFk" min="0.1" max="${mx}" step="0.1" value="${p.ton}"></div><p class="sub">亮、暗時間相同（${fmtSec(+p.ton||1)}）</p>`;
      else f+=`<div class="row"><label for="pSec">設定時間（秒）</label><input type="number" id="pSec" min="0" max="${mx}" step="${mx>60?1:0.1}" value="${p.sec}"></div><p class="sub">= ${fmtSec(p.sec)}，最多 ${fmtSec(mx)}</p>`;}
    if(el.type==='tmr11'||(el.type==='tmr'&&p.mode!=='on'))f+=`<div class="row"><label for="pMode">動作</label><select id="pMode"><option value="on"${p.mode==='on'?' selected':''}>ON-DELAY 通電延遲</option><option value="off"${p.mode==='off'?' selected':''}>OFF-DELAY 斷電延遲</option><option value="flk"${p.mode==='flk'?' selected':''}>閃爍（先暗後亮）</option></select></div>`;
    if(el.type==='tmr'||el.type==='tmr11')f+=`<div class="row"><label for="pInst">接點型式</label><select id="pInst"><option value="0"${p.inst?'':' selected'}>B 模式：2 組都是限時</option><option value="1"${p.inst?' selected':''}>A 模式：${el.type==='tmr'?'1-3、1-4 瞬時＋8-6、8-5 限時':'1-4、1-5 瞬時'}</option></select></div>`;
    if(el.type==='tmrf')f+=`<p class="sub">斷電後才開始計時，靠內部電容維持，所以最長只到 3 分鐘。要更久請用「斷電延時電驛 訊號型」。</p>`;
    if(el.type==='tmrs')f+=`<p class="sub">2-10 要一直有電；6-7 閉合時接點立即動作，6-7 打開後開始計時，時間到才復歸。</p>`;
    if(el.type==='pb'||el.type==='pl'){const cols=el.type==='pb'?[['G','綠'],['R','紅'],['Y','黃'],['K','黑']]:[['R','紅'],['G','綠'],['Y','黃'],['O','橘'],['W','白']];
      f+=`<div class="row"><label for="pCol">顏色</label><select id="pCol">${cols.map(([v,n])=>`<option value="${v}"${p.color===v?' selected':''}>${n}</option>`).join('')}</select></div>`;}
    if(el.type==='cs')f+=`<div class="row"><label for="pP3">段數</label><select id="pP3"><option value="0"${p.p3?'':' selected'}>2 段</option><option value="1"${p.p3?' selected':''}>3 段（中間停）</option></select></div>`+(p.p3?`<div class="row"><label for="pM">中間</label><input type="text" id="pM" value="${esc(p.m||'停')}" maxlength="4"></div>`:'')+`<div class="row"><label for="pL">左邊</label><input type="text" id="pL" value="${esc(p.l)}" maxlength="4"></div><div class="row"><label for="pR">右邊</label><input type="text" id="pR" value="${esc(p.r)}" maxlength="4"></div>`;
    if(el.type==='tb')f+=`<div class="row"><label for="pTbs">大小</label><select id="pTbs">${Object.keys(TBS).map(k=>`<option value="${k}"${tbK(el)===k?' selected':''}>${k}A（極距 ${TBS[k].p} mm、M${TBS[k].m} 螺絲）</option>`).join('')}</select></div>`;
    if(/^tb[rd]?$/.test(el.type))f+=`<div class="row"><label for="pN">端子數</label><button class="btn" id="tbMinus" aria-label="少一個">−</button><input type="number" id="pN" min="1" max="${tbMax(el)}" value="${p.n}" style="max-width:70px"><button class="btn" id="tbPlus" aria-label="多一個">＋</button></div><div class="row"><label for="pLab">編號方式</label><select id="pLab"><option value="abc"${p.lab!=='num'?' selected':''}>英文 A B C</option><option value="num"${p.lab==='num'?' selected':''}>數字 1 2 3</option></select></div><div class="row"><label for="pStart">起始編號</label><input type="number" id="pStart" min="0" max="999" value="${+p.start||1}"></div>`;
    if(el.type==='tbd')f+=`<div class="row"><label for="pTsz">規格</label><select id="pTsz">${Object.keys(tbdT(el)).map(k=>`<option value="${k}"${tbdK(el)===k?' selected':''}>${tbdT(el)[k].n}</option>`).join('')}</select></div><div class="row"><label for="pTcol">顏色</label><select id="pTcol">${Object.keys(TBDC).map(k=>`<option value="${k}"${tbdC(el)===k?' selected':''}>${TBDC[k].n}</option>`).join('')}</select></div>${tbdC(el)==='yg'?'<p class="sub">黃綠色接地端子：底座的金屬腳直接咬在軌道上，軌道要另外接地線。</p>':''}`;
    if(PBT.has(el.type))f+=`<div class="row"><label for="pPbBr">品牌</label><select id="pPbBr">${Object.keys(PBBR).map(k=>`<option value="${k}"${pbBr(el)===k?' selected':''}>${PBBR[k]}</option>`).join('')}</select></div>`;
    if(el.type==='ems')f+=`<div class="row"><label for="pEct">接點</label><select id="pEct"><option value=""${emsB(el)?'':' selected'}>四腳（1b＋1a）</option><option value="1b"${emsB(el)?' selected':''}>兩腳（只有 1b）</option></select></div>`;
    if(el.type==='pb'||el.type==='ems')f+=`<div class="row"><label for="pLamp">附燈</label><select id="pLamp"><option value="0"${p.lamp?'':' selected'}>沒有</option><option value="1"${p.lamp?' selected':''}>有（X1-X2）</option></select></div>`;
    if(el.type==='src1')f+=`<div class="row"><label for="pV">電壓</label><select id="pV">${[110,220].map(v=>`<option value="${v}"${+p.v===v?' selected':''}>${v}V</option>`).join('')}</select></div>`;
    if(el.type==='pe')f+=`<div class="row"><label for="pN">端子數</label><input type="number" id="pN" min="2" max="40" value="${p.n}" style="max-width:70px"></div>`;
    if(el.type==='xf')f+=`<div class="row"><label for="pVs">二次側</label><select id="pVs">${[110,220,24].map(v=>`<option value="${v}"${+p.vs===v?' selected':''}>${v}V</option>`).join('')}</select></div>`;
    if(el.type==='ydt')f+=`<div class="row"><label for="pSec">時間（秒）</label><input type="number" id="pSec" min="0" max="60" step="0.5" value="${p.sec}"></div>`;
    if(el.type==='cnt')f+=`<div class="row"><label for="pN2">設定值</label><input type="number" id="pN2" min="1" max="999" value="${p.n}"></div>${rt.mode==='run'?'<div class="row"><button class="btn" id="cntRst">手動歸零</button><span class="sub">目前 '+(S(el.id).cnt||0)+'</span></div>':''}`;
    if(el.type==='fls')f+=`<div class="row"><label for="pFm">用途</label><select id="pFm"><option value="fill"${p.mode!=='drain'?' selected':''}>給水控制</option><option value="drain"${p.mode==='drain'?' selected':''}>排水控制</option></select></div>`;
    if(el.type==='am')f+=`<div class="row"><label for="pFs">滿刻度</label><select id="pFs">${[5,10,20,30,50].map(v=>`<option value="${v}"${+p.fs===v?' selected':''}>${v}A</option>`).join('')}</select></div>`;
    if(el.type==='ct')f+=`<div class="row"><label for="pRatio">比流比</label><input type="text" id="pRatio" value="${esc(p.ratio||'50/5A')}" maxlength="10"></div>`;
    if(COILV.includes(el.type))f+=`<div class="row"><label for="pVr">${el.type==='pl'?'燈泡額定':'線圈額定'}</label><select id="pVr">${['AC220','AC110','AC24','DC24'].map(v=>`<option value="${v}"${(p.vr||'AC220')===v?' selected':''}>${v.slice(0,2)} ${v.slice(2)}V</option>`).join('')}</select></div>`;
    if(/^mtr[612]?$/.test(el.type)){const sm=S(el.id);if(el.type==='mtr'||el.type==='mtr6')f+=`<div class="row"><label for="pHp">馬力</label><select id="pHp">${Object.keys(HPA).map(h=>`<option value="${h}"${+(p.hp||1)===+h?' selected':''}>${h}HP（${HPA[h]}A）${+h===1?'・預設':''}</option>`).join('')}</select></div>`;
      f+=`<div class="row"><label for="pLoad">機械負載</label><select id="pLoad">${[[30,'輕載 30%'],[100,'正常 100%'],[130,'過載 130%'],[160,'嚴重過載 160%'],[600,'轉子卡死（堵轉）']].map(([v,n])=>`<option value="${v}"${+(p.load||100)===v?' selected':''}>${n}</option>`).join('')}</select></div>`;
      if(rt.mode==='run')f+=`<p class="sub">目前電流 ${motorAmp(el).toFixed(1)}A${sm.burnt?'・<b style="color:var(--bad,#d93a30)">已燒毀</b>':''}</p>`+(sm.burnt?'<div class="row"><button class="btn" id="mtrFix">換一顆新馬達</button></div>':'');}
    if(el.type==='fuse'||el.type==='fuse3')f+=`<div class="row"><label for="pFa">額定電流</label><select id="pFa">${[0.5,1,2,3,5,10,15,20,30].map(v=>`<option value="${v}"${+(p.amp||(el.type==='fuse'?2:15))===v?' selected':''}>${v}A${v===(el.type==='fuse'?2:15)?'（預設）':''}</option>`).join('')}</select></div>`+(rt.mode==='run'?`<p class="sub">目前電流 ${(S(el.id).i||0).toFixed(2)}A（控制回路 ${(S(el.id).ic||0).toFixed(2)}A），超過 1.5 倍約 10 秒、2.5 倍約 1.5 秒熔斷，5 倍以上瞬間熔斷</p>`:'');
    if(canMount(el)&&hostOf(el))f+=`<div class="row"><button class="btn" id="unmount">${/^aux|thr/.test(el.type)?'從 '+esc(hostOf(el).props.tag)+' 拆下':'從 '+esc(hostOf(el).props.tag)+' 拔出'}</button><span class="sub">拖它會整組一起搬</span></div>`;
    if(RYDEF[el.type]){const R=RYDEF[el.type],ps=el.props.pset==='custom'?'custom':(R.pre[el.props.pset]?el.props.pset:'omron');let d=ryDef(el),pins=Array.from({length:R.pins},(_,i)=>String(i+1));
      const sel=(id,v)=>`<select id="${id}" style="width:auto"><option value="">—</option>${pins.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('')}</select>`;
      f+=`<div class="row"><label for="pSet">接點定義</label><select id="pSet">${Object.keys(R.pre).map(k=>`<option value="${k}"${ps===k?' selected':''}>${R.pre[k].n}</option>`).join('')}<option value="custom"${ps==='custom'?' selected':''}>自訂</option></select></div>`;
      const dr=rt.ryDraft&&rt.ryDraft.id===el.id?rt.ryDraft:null;if(dr)d=dr.d;
      if(ps==='custom'){f+=`<div class="row"><label>線圈</label>${sel('pCo0',d.coil[0])} － ${sel('pCo1',d.coil[1])}</div>`;
        for(let i=0;i<R.poles;i++){const q=d.p[i]||['','',''];f+=`<div class="row"><label>第 ${i+1} 極</label>共${sel('pPc'+i,q[0])} a${sel('pPa'+i,q[1])} b${sel('pPb'+i,q[2])}</div>`;}
        f+=(dr?`<p class="sub" style="color:var(--bad,#e5534b)">⚠ ${esc(dr.er)}：還沒套用，目前照上一次正確的設定動作</p>`:'')+`<p class="sub">${R.pins}P 最多 ${R.poles} 極；每隻腳只能用一次。</p>`;}}
    if(BRK(el.type)){const bs=brBrands(el.type),R0=brModel(el);f+=`<div class="row"><label for="pBr2">品牌</label><select id="pBr2">${bs.map(b=>`<option value="${b}"${R0&&R0.b===b?' selected':''}>${BRN[b]}</option>`).join('')}</select></div>`
      +(R0?`<div class="row"><label for="pMd2">型號</label><select id="pMd2">${brModels(el).map(r=>`<option value="${r[0]}"${R0.m===r[0]?' selected':''}>${r[0]}（${r[1].af}AF）${r[0]===R0.B.d?'・常用':''}</option>`).join('')}</select></div><p class="sub">尺寸依據：${R0.B.src}</p>`:'');}
    if(/^(nfb|elb)/.test(el.type))f+=`<div class="row"><label for="pAt">跳脫電流 AT</label><select id="pAt">${(brModel(el)?brModel(el).d.at:[10,15,20,30,50,75,100]).map(v=>`<option value="${v}"${+(p.at||30)===v?' selected':''}>${v}AT${v===30?'（預設）':''}</option>`).join('')}</select></div>`+(rt.mode==='run'?`<p class="sub">目前電流 ${(S(el.id).i||0).toFixed(1)}A，超過 1.25 倍約 8 秒、3 倍約 2 秒跳脫，8 倍以上瞬間跳脫</p>`:'');
    if(el.type==='mc'&&rt.mode==='run')f+=`<p class="sub">主接點電流 ${(S(el.id).i||0).toFixed(1)}A／額定 ${p.amp||24}A</p>`+(S(el.id).weld?'<div class="row"><button class="btn" id="mcFix">更換主接點（解除熔著）</button></div>':'');
    if(el.type==='mc'){const M2=mcModel(el),c=mcCC(el),opts=M2.n===1?['a','b']:M2.n===2?['ab','aa','bb','ba']:['abba','aaaa','bbbb','abab'];const desc=v=>v.split('').map((x,i)=>{const q=MCSET[i];return `${String(i+1)+(x==='a'?'3':'1')}-${String(i+1)+(x==='a'?'4':'2')} ${x}`;}).join('、');
      f+=`<div class="row"><label for="pBr">品牌</label><select id="pBr">${Object.keys(MCM).map(b=>`<option value="${b}"${M2.b===b?' selected':''}>${BRN[b]}</option>`).join('')}</select></div>`
       +`<div class="row"><label for="pMd">型號</label><select id="pMd">${MCM[M2.b].m.map(r=>`<option value="${r[0]}"${M2.m===r[0]?' selected':''}>${r[0]}（AC-3 ${r[1]}A，本體 ${r[3].split('').filter(x=>x==='a').length?r[3].split('').filter(x=>x==='a').length+'a':''}${r[3].split('').filter(x=>x==='b').length?r[3].split('').filter(x=>x==='b').length+'b':''}）${r[0]===MCM[M2.b].d?'・常用':''}</option>`).join('')}</select></div>`
       +`<div class="row"><label for="pCc">本體輔助接點</label><select id="pCc">${opts.map(v=>`<option value="${v}"${c===v?' selected':''}>${desc(v)}${v===M2.aux?'（原廠）':''}</option>`).join('')}</select></div><p class="sub">a 接點尾數 3-4，b 接點尾數 1-2，編號跟著變。</p>`;}
    if(el.type==='mc'){const others=M.els.filter(e=>e.type==='mc'&&e.id!==el.id);f+=`      <div class="row"><label for="pMi">機械互鎖（MPU）</label><select id="pMi"><option value="">（沒有）</option>${others.map(m=>`<option value="${m.id}"${p.mi===m.id?' selected':''}>和 ${esc(m.props.tag)} 互鎖</option>`).join('')}</select></div>`;}
    if(el.type==='thr')f+=`<div class="row"><label for="pHa">H／A 切換</label><select id="pHa"><option value="H"${el.props.ha!=='A'?' selected':''}>H：手動復歸（要按 RESET）</option><option value="A"${el.props.ha==='A'?' selected':''}>A：自動復歸（冷卻約 5 秒自己復歸）</option></select></div><p class="sub">左上白色 H／A 片會跟著顯示目前位置。</p>`;
    if(el.type==='thr2')f+=`<div class="row"><label for="pHa">藍色鈕旋到</label><select id="pHa"><option value="H"${el.props.ha!=='A'?' selected':''}>H：手動復歸（要按下藍色鈕）</option><option value="A"${el.props.ha==='A'?' selected':''}>A：自動復歸（冷卻約 5 秒自己復歸）</option></select></div><p class="sub">藍色鈕：按下＝RESET，左右旋＝切 H／A。白色小撥片＝TRIP（手動跳脫）。</p>`;
    if(el.type==='thr2')f+=`<div class="row"><label for="pTb">品牌</label><select id="pTb">${Object.keys(THB).map(x=>`<option value="${x}"${thBrand(el)===x?' selected':''}>${BRN[x]}</option>`).join('')}</select></div>`;
    if(el.type==='thr2'&&!th2Std(el))f+=`<div class="row"><label for="pThm">型號</label><select id="pThm">${Object.keys(THB[thBrand(el)].m).map(m=>`<option value="${m}"${thModel(el)===m?' selected':''}>${m}（獨立安裝座，配 ${THB[thBrand(el)].m[m].fit.join('／')} 的馬達電流）</option>`).join('')}</select></div>`;
    if(th2Std(el))f+=`<div class="row"><label for="pThm">型號</label><select id="pThm">${Object.keys(THK2).map(m=>`<option value="${m}"${(p.model||'TH-P18')===m?' selected':''}>${m}（${THDESC[m]}）</option>`).join('')}</select></div>`;
    if(el.type==='thr'){const b=thBrand(el),B=THB[b].m;f+=`<div class="row"><label for="pTb">品牌</label><select id="pTb">${Object.keys(THB).map(x=>`<option value="${x}"${b===x?' selected':''}>${BRN[x]}</option>`).join('')}</select></div><div class="row"><label for="pThm">型號</label><select id="pThm">${Object.keys(B).map(m=>`<option value="${m}"${thModel(el)===m?' selected':''}>${m}（配 ${B[m].fit.join('／')}）</option>`).join('')}</select></div>`;}
    if(el.type==='thr'||el.type==='thr2')f+=`<div class="row"><label for="pHt">加熱子</label><select id="pHt">${((el.type==='thr'||!th2Std(el))?THB[thBrand(el)].m[thModel(el)].h:(HEAT[p.model||'TH-P18']||[])).map(h=>`<option value="${h[0]}"${thHeat(el)[0]===h[0]?' selected':''}>${thBrand(el)==='shihlin'?h[0]+'A（可調 '+h[1]+'～'+h[2]+'A）':h[1]+'～'+h[2]+'A'}</option>`).join('')}</select></div>`;
    if(el.type==='thr'||el.type==='thr2'||el.type==='ms'||el.type==='eocr')f+=`<div class="row"><label for="pSet">設定電流</label><input type="number" id="pSet" min="${/^thr/.test(el.type)?thRng(el)[0]:0.5}" max="${/^thr/.test(el.type)?thRng(el)[1]:50}" step="0.1" value="${p.set||5}"><span class="sub">A${rt.mode==='run'?'　目前 '+(S(el.id).i||0).toFixed(1)+'A':''}</span></div>`+(/^thr/.test(el.type)?(()=>{const r=thRng(el),m=thMotorAmp(el),st=+p.set||5;let w='';if(m){if(st>m*1.25)w=`<b style="color:var(--red)">設定 ${st}A 比馬達額定 ${m.toFixed(1)}A 大太多，過載時保護不到</b>`;else if(st<m*0.95)w=`<b style="color:var(--red)">設定 ${st}A 比馬達額定 ${m.toFixed(1)}A 小，正常運轉就會誤跳</b>`;else w=`馬達額定 ${m.toFixed(1)}A，設定合適`;}return `<p class="sub">${thHeat(el)[0]}A 加熱子可調 ${r[0]}～${r[1]}A。${w}</p>`;})():'')+``;
    if(el.type==='src4')f+=`<div class="row"><label for="pV4">電壓</label><select id="pV4">${['380/220','220/127'].map(v=>`<option value="${v}"${p.v===v?' selected':''}>${v}V</option>`).join('')}</select></div>`;
    if(el.type==='twin')f+=`<div class="row"><label for="pTon">亮（秒）</label><input type="number" id="pTon" min="0.1" max="30" step="0.1" value="${p.ton}"></div><div class="row"><label for="pToff">暗（秒）</label><input type="number" id="pToff" min="0.1" max="30" step="0.1" value="${p.toff}"></div>`;
    if(el.type==='tc')f+=`<div class="row"><label for="pSv">設定 SV</label><input type="number" id="pSv" min="0" max="400" value="${p.sv}"></div><div class="row"><label for="pHy">遲滯</label><input type="number" id="pHy" min="0" max="50" value="${p.hyst}"></div><div class="row"><label for="pTm">動作</label><select id="pTm"><option value="heat"${p.mode!=='cool'?' selected':''}>加熱</option><option value="cool"${p.mode==='cool'?' selected':''}>冷卻</option></select></div>`;
    if(el.type==='tsen')f+=`<div class="row"><label>溫度</label><span class="sub">${Math.round(S(el.id).temp??25)}°C</span><button class="btn" id="tUp">＋10°C</button><button class="btn" id="tDn">−10°C</button></div>`;
    if(el.type==='vfd')f+=`<div class="row"><label for="pHz">頻率（Hz）</label><input type="number" id="pHz" min="1" max="120" value="${p.hz}"></div>`;
    if(el.type==='px3')f+=`<div class="row"><label for="pOut">輸出</label><select id="pOut"><option value="pnp"${p.out!=='npn'?' selected':''}>PNP</option><option value="npn"${p.out==='npn'?' selected':''}>NPN</option></select></div>`;
    if(el.type==='mpcb'&&brModel(el)){const R0=brModel(el),r=mpRg(el),ir=mpIr(el),st=[];for(let k=0;k<=4;k++)st.push(+(r[0]+(r[1]-r[0])*k/4).toFixed(2));
      f+=`<div class="row"><label for="pRg">電流檔位</label><select id="pRg">${R0.d.rg.map((q,i)=>`<option value="${i}"${q===r?' selected':''}>${q[0]}–${q[1]} A</option>`).join('')}</select></div>`
       +`<div class="row"><label for="pIr">設定電流 Ir</label><select id="pIr">${st.map(v=>`<option value="${v}"${Math.abs(v-ir)<1e-6?' selected':''}>${v} A</option>`).join('')}</select></div>`
       +`<p class="sub">Ir 照馬達銘牌額定電流設。${rt.mode==='run'?`目前電流 ${(S(el.id).i||0).toFixed(1)}A。`:''}超過 1.2 倍約 8 秒、3 倍約 3 秒、7.2 倍約 1 秒跳脫；13 倍以上瞬時跳脫</p>`;}
    if(el.type==='mpcb'&&rt.mode==='run')f+=`<div class="row"><button class="btn" id="mpcbTrip">模擬過載跳脫</button></div>`;
    if((el.type==='elb'||el.type==='elb2')&&rt.mode==='run')f+=`<div class="row"><button class="btn" id="elbTest">TEST 測試跳脫</button></div>`;
    if(isComp(el))f+=`<p class="sub">空壓機用三相電動機的接法（U、V、W）。運轉時壓力和溫度會上升，停止時慢慢下降。</p>`+[['pmax','最高壓力 kg/cm²',1,0.5],['prate','升壓 kg/cm²／秒',0.1,0.05],['leak','停機洩壓 kg/cm²／秒',0.05,0.01],['trate','升溫 °C／秒',0.5,0.1],['p0','送電時起始壓力',0.5,0]].map(([k,l,st,mn])=>`<div class="row"><label for="pc_${k}" style="min-width:9em">${l}</label><input type="number" id="pc_${k}" data-pc="${k}" step="${st}" min="${mn}" value="${p[k]??''}" style="max-width:80px"></div>`).join('');
    if(isBoard(el))f+=`<div class="row"><label for="pBc">顏色</label><select id="pBc">${Object.keys(BDC).map(k=>`<option value="${k}"${(p.bc||'white')===k?' selected':''}>${BDC[k][0]}</option>`).join('')}</select></div>`;
    if(isBoard(el))f+=`<div class="row"><label for="pBw">寬</label><input type="number" id="pBw" min="200" max="3000" step="10" value="${baseSize(el).w}" style="max-width:90px"><label for="pBh" style="min-width:auto">高</label><input type="number" id="pBh" min="200" max="3000" step="10" value="${baseSize(el).h}" style="max-width:90px"></div><p class="sub">選到板子時，拖板子任何地方都能移動；沒選到時拖上方那條也可以。板子上的器具會一起移動。</p>`;
    if(el.type==='tb')f+=`<div class="row"><button class="btn" id="tbsLock" aria-pressed="${!!p.locked}">${p.locked?'鬆開螺絲':'鎖上螺絲'}</button><span class="sub">${p.locked?'兩端螺絲已鎖在板子上，不能移動、旋轉':'兩端的固定孔鎖上螺絲後就固定在板子上'}</span></div>`;
    if(el.type==='tbs')f+=`<div class="row"><button class="btn" id="tbsLock" aria-pressed="${!!p.locked}">${p.locked?'鬆開螺絲':'鎖緊螺絲'}</button><span class="sub">${p.locked?'已鎖緊：固定座和夾住的端子台都不能移動':'鎖緊後固定座和夾住的端子台就固定在軌道上'}</span></div>`;
    if(isBoard(el))f+=`<div class="row"><button class="btn" id="boardLock" aria-pressed="${!!p.locked}">${p.locked?'解除鎖定':'鎖定'}</button><span class="sub">${p.locked?'已鎖定：板子和上面所有器具都不能移動、旋轉（按鈕照樣可以按、可以接線）':'鎖定後板子和上面的器具都固定住'}</span></div>`;
    if(el.type==='opanel'){const H=el.props.holes||[],used=H.filter((q,i)=>M.els.some(o=>o.props&&o.props.panel===el.id&&o.props.hole===i)).length,NI='style="width:60px;flex:none"',HB='flex:1 1 0;min-width:0;padding-left:6px;padding-right:6px;white-space:nowrap';f+=`<div class="row"><label for="pHd">孔徑</label><select id="pHd">${[22,25,30].map(v=>`<option value="${v}"${+(p.hd||22)===v?' selected':''}>φ${v} mm</option>`).join('')}</select></div><div class="row"><label>排列</label><input type="number" id="gR" min="1" max="12" value="${p.gr||4}" ${NI} aria-label="列數"><span>列 ×</span><input type="number" id="gC" min="1" max="8" value="${p.gc||2}" ${NI} aria-label="行數"><span>行</span></div><div class="row"><label for="gSx">間距</label><span>左右</span><input type="number" id="gSx" min="35" max="300" step="5" value="${p.gsx||p.gs||70}" ${NI}><span>上下</span><input type="number" id="gSy" min="35" max="300" step="5" value="${p.gsy||p.gs||70}" ${NI}><span>mm</span></div><div class="row"><label>開洞</label><button class="btn" id="gridBtn" style="${HB}">依排列開洞</button><button class="btn" id="holeBtn" style="${HB}" aria-pressed="${holeMode===el.id}">${holeMode===el.id?'完成':'手動開／補'}</button></div><div class="row"><label>洞整組移動</label><button class="btn" data-hsh="-5,0" aria-label="洞往左 5 mm">←</button><button class="btn" data-hsh="5,0" aria-label="洞往右 5 mm">→</button><button class="btn" data-hsh="0,-5" aria-label="洞往上 5 mm">↑</button><button class="btn" data-hsh="0,5" aria-label="洞往下 5 mm">↓</button><span class="sub">${(+p.gox||0)||(+p.goy||0)?`偏移 ${+p.gox||0}, ${+p.goy||0} mm`:'置中'}</span></div><p class="sub">洞 ${H.length} 個，已裝 ${used} 個。${holeMode===el.id?'點空白處開一個洞；點一個沒裝東西的洞，就只補那一個。':'「依排列開洞」會重新開成整齊的矩形排列，位置照上面的偏移（沒偏移就置中；洞上要先沒有器具）；「洞整組移動」每按一次移 5 mm，裝好的器具會跟著走；「手動開／補」用在特殊排列，一次只開或補一個洞。'}</p><p class="sub">按鈕、指示燈、切換開關拖到孔徑相同的洞上就會裝進去，之後跟著操作板一起移動。</p>`;}
    if(!STRUCT.has(el.type)){const TS=termsOf(el),km=TS.some(t=>scrKind(el,t.id)==='m'),kc=TS.some(t=>scrKind(el,t.id)==='c');if(TS.length){const sel2=(id,lb,k)=>`<div class="row"><label for="${id}">${lb}</label><select id="${id}">${LUGM.map(v=>`<option value="${v}"${scrM(el,TS.find(t=>scrKind(el,t.id)===k).id)===v?' selected':''}>M${v}</option>`).join('')}</select></div>`;
      f+=(km?sel2('pMs',kc?'主回路螺絲':'端子螺絲','m'):'')+(kc?sel2('pCs',km?'控制端子螺絲':'端子螺絲','c'):'');const nb=M.wires.filter(w=>(w.a[0]===el.id||w.b[0]===el.id)&&lugBad(w).length).length;if(nb)f+=`<p class="sub" style="color:var(--red)">有 ${nb} 條線的端子孔徑跟這裡的螺絲不合，鎖不上。</p>`;}}
    if(PANELDEV.has(el.type)){f+=`<div class="row"><label for="pDh">安裝孔徑</label><select id="pDh">${[22,25,30].map(v=>`<option value="${v}"${+(p.hd||22)===v?' selected':''}>φ${v} mm</option>`).join('')}</select></div>`;}
    if(el.type==='fuse'||el.type==='fuse3')f+=`<div class="row"><label for="pFk">種類</label><select id="pFk">${Object.entries(FUSEK).map(([k,v])=>`<option value="${k}"${(p.fk||(el.type==='fuse'?'plug':''))===k?' selected':''}>${v}</option>`).join('')}${el.type==='fuse3'?`<option value=""${!p.fk?' selected':''}>一般保險絲座</option>`:''}</select></div>`;
    if(el.type==='duct')f+=`<div class="row"><button class="btn" id="ductCover" aria-pressed="${!!p.cover}">${p.cover?'打開蓋子':'蓋上蓋子'}</button><span class="sub">${p.cover?'蓋子蓋著，裡面的線看不到':'蓋子打開，可以看到裡面的線'}</span></div><div class="row"><label for="pLen">長度</label><input type="number" id="pLen" min="80" max="3000" step="10" value="${baseSize(el).w}" style="max-width:90px"><label for="pWd">規格</label><select id="pWd">${DUCTS.map(([a,b])=>`<option value="${a}x${b}"${(+p.wd||40)===a&&(+p.dh||ductH(+p.wd||40))===b?' selected':''}>寬 ${a} × 高 ${b} mm</option>`).join('')}</select></div><div class="row"><label for="pSl">側邊</label><select id="pSl">${Object.keys(DUCTSL).map(k=>`<option value="${k}"${ductSl(el)===DUCTSL[k]?' selected':''}>${DUCTSL[k].n}</option>`).join('')}</select></div><p class="sub">要直的線槽就按旋轉。線照樣可以從線槽上面拉過去，整理好再蓋上蓋子。</p>`;
    if(isRail(el)){const n=M.els.filter(o=>o.props&&o.props.rail===el.id).length;f+=`<div class="row"><button class="btn" id="railLock" aria-pressed="${!!p.locked}">${p.locked?'鬆開螺絲':'鎖上螺絲'}</button><span class="sub">${p.locked?'已鎖在器具板上，不能移動':'還沒鎖，可以拖動、改長度'}</span></div><div class="row"><label for="pRw">規格</label><select id="pRw"${p.locked||n?' disabled':''}>${Object.entries(RAILT).map(([k,v])=>`<option value="${k}"${(p.rw||'ts35')===k?' selected':''}>${v.n}</option>`).join('')}</select></div><div class="row"><label for="pLen">長度</label><input type="number" id="pLen" min="80" max="3000" step="10" value="${baseSize(el).w}" style="max-width:90px"${p.locked?' disabled':''}></div><p class="sub">${n?'上面有器具時不能換規格。':''}TS15 只能裝小型端子台。上面裝了 ${n} 個器具。器具拖到軌道上會自動卡上去，只能沿著軌道移動；可以從軌道兩端滑出來，或是手機長按器具半秒再拖、電腦按住 Alt（Mac 是 Option）再拖，直接拔下來。導線不可以跨過軌道，跨過的線會變紅色，而且不能送電。</p>`;}
    if(el.props&&el.props.rail!=null&&isRail(byId[el.props.rail]))f+=`<p class="sub">卡在 ${esc(byId[el.props.rail].props.tag)}（${DEF[byId[el.props.rail].type].name}）上。要拔下來：手機長按半秒再拖，電腦按住 Alt／Option 再拖。</p>`;
    if(el.props&&el.props.panel!=null&&byId[el.props.panel])f+=`<p class="sub">裝在 ${esc(byId[el.props.panel].props.tag)} 的洞上，拖離洞口就會拿下來。</p>`;
    if(!/^src/.test(el.type))f+=`<div class="row"><label>方向</label><button class="btn" id="rotBtn">旋轉 90°（R）</button><span class="sub">目前 ${el.rot||0}°</span></div>`;
    insp.innerHTML=`<h2>${esc(d.name)}</h2><p class="big">${esc(p.tag)}</p>${f}${(mt=>mt&&mt.trim()?`<div class="map">${esc(mt)}</div>`:'')(el.props.plug?plugMap(el):hasCustom(el)?'（自訂腳位）\n'+mapAuto(el):mapText(el))}${el.props.plug&&hostOf(el)?'<div class="row"><button class="btn" id="plugOut">從底座拔出</button></div>':''}${manualCtl(el)}<div class="row"><button class="btn" id="dupSel">複製（Ctrl+D）</button><button class="btn danger" id="delSel">刪除這個器具</button></div>`;
    const pb=document.getElementById('pinBox');if(pb)pb.addEventListener('toggle',()=>{pinOpen=pb.open;});return;}
  const tips={edit:`<p>從左邊點一下器具，它就會放到器具板上；拖曳可以移動。</p><p>點一個螺絲，再點另一個螺絲，就接上一條線。也可以從螺絲直接拖到另一個螺絲。</p><p>選取器具後按 <kbd>R</kbd>，或按右邊的「旋轉 90°」，可以轉方向。</p><p>數字鍵 <kbd>1</kbd>～<kbd>6</kbd> 換新線顏色。</p><p>電腦：左鍵或中鍵拖曳空白處＝移動畫面，<kbd>Shift</kbd>＋左鍵拖曳＝框選，滾輪＝縮放；在線上按右鍵＝刪除那條線。手機：一指拖空白處＝移動畫面，長按空白處再拖＝框選，兩指＝縮放。<kbd>Shift</kbd>＋點器具可以加選。<kbd>Ctrl</kbd>+<kbd>D</kbd> 複製，方向鍵微調位置。</p><p>點線選取後，拖線段可以調整走線。刪除線：選取後按 <kbd>Delete</kbd>，或在線上按一下右鍵。</p>`,
   test:`<p>（已改成工具）這是斷電的靜態測試。點兩個螺絲，就像放上紅棒和黑棒，電表會顯示電阻。</p><p>點按鈕、切換開關、NFB 可以操作（滑鼠移過去會亮的地方才能按）；點接觸器的測試鈕或電驛本體，等於用手把它壓下去，再點一次放開。</p><p>參考值：MC 線圈約 200Ω，電驛線圈約 3.4kΩ，通路 0Ω，不通 OL。</p>`,
   run:`<p>點 MC 的動作片、電驛或計時器本體可以手壓（強制動作），再點一次放開。打開右上角「逐步執行」，電路每動作一步會暫停，按「繼續」或空白鍵往下走。右邊「動作說明」會寫出每次操作引起的連鎖動作和原因。</p><p>先把 NFB 推到 ON。按住按鈕就是按下去，放開就彈回。</p><p>點 TH-RY 模擬過載，再點一次復歸。${wireView==='phase'?'導線顏色代表相位：<b style="color:var(--phR)">R</b> <b style="color:var(--phS)">S</b> <b style="color:var(--phT)">T</b>，灰色是沒電，紅色虛線是短路。':'上方切到「相位 RST」，導線會改用相位上色，方便看哪條線帶哪一相。'}</p><p>要量電壓，按右上角「三用電表」再點兩個螺絲。</p>`};
  const wc=wireCount(),over=Object.entries(wc).filter(([,n])=>n>2);
  insp.innerHTML=`<h2>${{edit:'配線模式',test:'電表測試',run:'送電'}[rt.mode]}</h2><div class="help">${tips[rt.mode]}</div>
   ${rt.mode==='edit'?`<div class="row"><label>新線顏色</label>${swatches(newColor,'data-nc')}</div><div class="row"><label for="nSz">新線線徑</label><select id="nSz">${SZL.map(z=>`<option value="${z}"${newSize===z?' selected':''}>${z} mm²（約 ${WAMP[z]}A）</option>`).join('')}</select></div><div class="row"><label for="nLs">壓接端子</label><select id="nLs"><option value="jp"${newLug.std==='jp'?' selected':''}>日規（裸端子）</option><option value="eu"${newLug.std==='eu'?' selected':''}>歐規</option></select>${newLug.std==='jp'?`<select id="nLh" aria-label="端子形狀"><option value="Y"${newLug.sh==='Y'?' selected':''}>Y 型</option><option value="O"${newLug.sh==='O'?' selected':''}>O 型</option></select>`:''}</div>${newLug.std==='jp'?`<div class="row"><label for="nLc">絕緣套</label><select id="nLc"><option value=""${!newLug.cov?' selected':''}>不套</option>${Object.entries(COVC).map(([k,v])=>`<option value="${k}"${newLug.cov===k?' selected':''}>${v[2]}</option>`).join('')}</select></div>`:''}${newLug.std==='jp'?`<div class="row"><label for="nLm">螺絲孔</label><select id="nLm"><option value="auto"${newLug.m==='auto'?' selected':''}>自動配合器具</option>${LUGM.map(m=>`<option value="${m}"${newLug.m===m?' selected':''}>M${m}</option>`).join('')}</select></div>`:''}
   <div class="row"><button class="btn" id="autoNo" aria-pressed="${M.wires.some(w=>w.no&&!w.noM)}">${M.wires.some(w=>w.no&&!w.noM)?'取消自動線號':'依電位編線號'}</button><button class="btn" id="tidy" aria-pressed="${!!M.tidy}" title="線束裡的線照轉出去的位置排：往上轉的在上半、往下轉的在下半，越早轉出去越靠外側，出線才不會交錯">${M.tidy?'取消整線':'整線'}</button></div>`:''}${M.wires.length||M.els.length?`<div class="row"><button class="btn" id="delAllW" ${M.wires.length?'':'disabled'} title="把所有導線拆掉，器具留著">刪除所有線</button><button class="btn" id="delAllE" ${M.els.length?'':'disabled'} title="全部清空：所有器具、器具板、操作板、軌道、線槽跟線">刪除所有器具</button></div>`:''}
   <p class="sub">器具 ${M.els.length} 個・導線 ${M.wires.length} 條</p>
   ${over.length?`<ul class="warnlist">${over.map(([k,n])=>{const [id,t]=k.split(':');return `<li>${esc(byId[id]?.props.tag)} ${esc(t)} 接了 ${n} 條線（通常規定一個端子最多 2 條）</li>`;}).join('')}</ul>`:''}`;
}
function renderMeter(){
  if(!rt.meter){meterSec.innerHTML=`<h2>三用電表</h2><p class="sub">按右上角「三用電表」拿出電表。配線時量電阻，送電時量電壓。</p>`;return;}
  const r=meterReading();const nm=p=>p&&byId[p[0]]?`${esc(byId[p[0]].props.tag)} ${esc(p[1])}`:'（點一個螺絲）';
  meterSec.innerHTML=`<h2>三用電表・${rt.mode==='run'?'AC 電壓':'電阻'}</h2><div class="meter"><div class="lcd" id="lcd">${r?`${r[0]}<small>${r[1]}</small>`:'－－－'}</div>
   <div class="probes"><div><b style="color:var(--red)">+</b>紅棒：${nm(rt.probes[0])}</div><div><b>COM</b>黑棒：${nm(rt.probes[1])}</div></div></div>
   <div class="row"><button class="btn" id="clrProbe" title="也可以按右鍵">拿起錶筆</button><button class="btn" id="meterOff">收起電表</button></div>`;
}
function renderStat(){if(RCACHE)return renderStat0();RCACHE={t:new Map(),s:new Map()};try{return renderStat0();}finally{RCACHE=null;}}
function renderStat0(){
  const coils=M.els.filter(e=>['mc','ms','ry8','ry11','ry14','tmr','tmrf','tmrs','tmr11','ydt','fr','twin','kp','ratchet','ssr','cnt','ar','fls','tc'].includes(e.type));const mt=M.els.filter(e=>e.type==='mtr'||e.type==='mtr6'||e.type==='mtr1'||e.type==='mtr2');
  let chips=coils.map(e=>{const s=S(e.id);const on=/^tmr/.test(e.type)||e.type==='ydt'||e.type==='ar'||e.type==='cnt'?(s.en||s.out):s.act;const x=e.type==='tmr'&&s.out?'↑':e.type==='ydt'?(s.d?' Δ':s.y?' Y':''):e.type==='cnt'?' '+(s.cnt||0)+'/'+(+e.props.n||1):e.type==='ar'?(s.o1?' 1':s.o2?' 2':''):'';return `<span class="chip${on?' on':''}">${esc(e.props.tag)}${x}</span>`;}).join('');
  chips+=mt.map(e=>{const s=S(e.id);return `<span class="chip${s.run===1?' on':s.run===2?' hot':''}">${esc(e.props.tag)} ${s.run===1?(s.dir>0?'正':'反'):s.run===2?'欠相':'停'}</span>`;}).join('');
  statSec.innerHTML=`<h2>狀態</h2><div class="chips">${chips||'<span class="sub">還沒有線圈或馬達。</span>'}</div>
   <h2 style="margin-top:14px">動作說明</h2><div class="story">${rt.story.slice(-8).reverse().map(g=>`<div class="sg"><div class="sh"><time>${g.t}s</time>${esc(g.h)}</div><ol>${g.items.map(i=>`<li class="${i.w?'w':''}">${esc(i.s)}</li>`).join('')||'<li class="sub">沒有引起其他動作</li>'}</ol></div>`).join('')||'<p class="sub">送電後，每次操作（按按鈕、切開關、手壓）會在這裡寫出接下來發生的連鎖動作和原因。打開右上角「逐步執行」可以一步一步看。</p>'}</div>`;
}
function renderHud(){if(RCACHE)return renderHud0();RCACHE={t:new Map(),s:new Map()};try{return renderHud0();}finally{RCACHE=null;}}
function renderHud0(){const m=[];
  if(pending&&rt.mode==='edit'&&lastPT==='touch')m.push(`<span class="mode">已選 ${esc(tname(pending))}：可以縮放、移動畫面，再點另一顆螺絲就接上（點空白處取消）</span>`);
  /* 左下角只顯示嚴重的：被擋下來的操作、短路、停電、振盪、跨軌道 */
  if(rt.toast&&rt.toast.bad)m.push(`<span class="bad">${esc(rt.toast.s)}</span>`);
  if(rt.mode==='run'){if(rt.shorts)m.push(`<span class="bad">短路 ${rt.shorts} 次</span>`);if(rt.killed)m.push('<span class="bad">電源短路停電</span>');if(rt.chatter)m.push('<span class="bad">電路振盪</span>');}
  if(rt.mode==='edit'){const nbc=bodyCrossCount();if(nbc)m.push(`<span class="bad">${nbc} 條線從器具或別條線的端子上面壓過去（紅色），要繞開才能送電</span>`);const nb2=bendBadCount();if(nb2)m.push(`<span class="bad">${nb2} 條線在壓接端子還沒結束就轉彎（紅色），線要拉直到端子後面才能彎</span>`);const ne=exitBadCount();if(ne)m.push(`<span class="bad">${ne} 條線出線方向不對（紅色：往隔壁螺絲或器具內側拉），只能往外面空的那邊走</span>`);const nw=lugWarnCount();if(nw)m.push(`<span class="bad" style="border-color:#d08a12;color:#b0730c">${nw} 條線的端子孔比螺絲大（橘色），鎖得上但不合規格</span>`);const nl=lugBadCount();if(nl)m.push(`<span class="bad">${nl} 條線的端子跟螺絲不合，或同一顆螺絲歐規日規混壓（紅色），不能送電</span>`);}
  if(rt.mode==='edit'&&rt.xrail)m.push(`<span class="bad">${rt.xrail} 條線跨過軌道（紅色），不能送電</span>`);
  hud.innerHTML=m.join('');}
function refreshPanels(){renderInsp();renderMeter();renderStat();renderHud();if(scrOpen)scrRender();}

