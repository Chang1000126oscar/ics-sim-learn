# 基準測試

用 Playwright 自動打開模擬器，跑 16 個固定情境，把每個器具的狀態存成 JSON，
跟 `golden/` 裡的「標準答案」比對。搬家後每一步都要全部「通過」。

| 情境 | 檢查什麼 |
|---|---|
| wire-hold-template | 自保持範例：NFB 投入、按 ON、放開、按 OFF 每一步的狀態 |
| wire-j19-template | 範例電路的配置與各按鈕操作後的狀態 |
| wire-brands-mc-thr | 8 個品牌 MC＋直插 TH-RY 的尺寸、腳位、插上後位置 |
| wire-plug-relay | 8P 底座＋電驛插上、線圈通電 |
| wire-meter-ohm | 三用電表量 MC 線圈、a/b 接點、電驛線圈、TH-RY 接點的電阻 |
| wire-board-rail-panel | 器具板、操作板開洞、鋁軌／鐵軌吸附、導線跨軌判斷 |
| wire-compressor-scenario | 空壓機＋壓力開關＋劇本積木的循環 |
| wire-save-format | 存檔格式的欄位 |
| wire-palette | 加器具清單的分類與數量 |
| wire-auto-route-lanes | 自動走線：沿器具邊緣轉彎、多條往外排、MC 輔助接點（含東元 13 壓 A2）不交叉 |
| wire-fold-jumper | 上下兩層跳線（95→97、MC 21→13、11P 等）：直下、對折、直上，對折點可以拖 |
| wire-tidy | 整線：線束照轉出去的位置排，交叉變少；存檔讀回還是整線 |
| draw-hold / fr / yd | 畫圖模式三個範例：送電後、每個按鈕按下放開的狀態 |

畫面更新迴圈在測試裡改成「手動、時間不前進」，所以每次結果都一樣。
截圖會存到 `out/`（不上傳），之後搬家時用來比對畫面。

另外 `fixtures/chang-j-circuit.json` 是 Chang 實際接的電路，`wire-chang-circuit-labels` 記錄這個電路每個線號的位置。改線號擺放規則時這個會變，要開畫面確認過才更新。
