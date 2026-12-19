# src/：工控模擬器原始碼（階段 2、3 拆檔後）

**改程式改這裡，不要直接改 `legacy/*.html`**。`legacy/*.html` 是組出來的（`npm run assemble`），
`npm run dev` 開著的時候存檔就會自動重組、瀏覽器自動重新整理。

頁面樣板在 `pages/`：一行 `@include 路徑` 會被換成那個檔案的內容（原封不動）。
目前每個小檔還是「舊程式的一段」，大家共用同一個全域範圍（跟拆之前一樣），所以檔案的先後順序有關係，照樣板的順序。

## 共用（畫圖、配線兩邊都用同一份）
- `shared/storage/file-manager.js`、`.css`：我的電路（新增、改名、刪除、範例）、匯出匯入 .txt、PNG/JPG、MP4 錄影

## 配線模式 `wire/`
| 資料夾 | 檔案 | 內容 |
|---|---|---|
| core | pins.js | 自訂腳位 → 實際端子（KE） |
| core | geometry.js | 座標、旋轉、底座端子 |
| devices | defs.js | 全部器具定義 DEF（名稱、大小、端子、接點、外觀） |
| devices | draw-helpers.js | 開關、旋鈕、電表、NFB 的共用畫法；操作範圍 OPR |
| devices | catalog.js | 搜尋關鍵字、保險絲種類、加器具清單 PAL |
| devices | board-rail-duct.js | 器具板、操作板、軌道、線槽、端子台、卡軌 |
| devices | brands-mc-thr.js | MC／TH-RY 規格縮放、品牌、電驛接點表、端子台尺寸 |
| devices | brands-common.js | NFB／ELB／MPCB 等通用品牌框架與畫法 |
| devices | pb-brands.js | φ22 按鈕、指示燈品牌、實際尺寸比例 |
| devices | mc-drawings.js | 歐規 MC、照原廠圖畫的 MC、計時器 |
| devices | mounts.js | 底座／插件、MC 輔助接點、TH-RY 插 MC／安裝底座 |
| engines | scenario.js | 現場模擬：數值、劇本積木、空壓機 |
| core | model.js | 電路資料 M、執行狀態 |
| wiring | lugs-rules.js | 壓接端子、端子蓋板／壓板／箱型、出線與走線規則 |
| engines | nets.js | 導線連成節點、每條線的電流 |
| engines | solver.js | 通電判斷、線圈動作、跳脫、燒毀 |
| engines | meter.js | 三用電表 |
| render | render.js | 自動走線、線束、整張圖畫出來 |
| ui | panel.js | 屬性面板 |
| storage | history.js | 復原／重做、存檔 |
| modes | edits.js | 新增、刪除、線號 |
| modes | interaction.js | 拖曳、接線、框選、縮放 |
| ui | panel-events.js | 面板事件 |
| ui | boot.js | 模式切換、範本、匯入匯出、主迴圈、啟動 |
| ui | body.html、mobile.js | 頁面骨架、手機版側欄 |
| styles | main.css | 樣式 |
| learn | course.js | 配線教學：課程內容（說明文字、練習題、符號畫法 LSYM） |
| learn | course2.js | 配線教學：第 2 章電路組合、第 3 章接線技巧（六個上課電路、自己接 4 題） |
| learn | ladder.js | 配線教學：直式電路圖（LDIA） |
| learn | check.js | 配線教學：動作測試（lrnTest） |
| learn | learn.js、learn.css | 配線教學：小窗、翻頁、練習、接線動畫、自己接（規劃見 docs/配線教學.txt） |

## 畫圖模式 `draw/`
還沒細拆（階段 4）：`main.js`、`styles/main.css`、`ui/body.html`、`ui/mobile.js`。

## 下一步
這次是「照段落搬檔」，程式內容一個字都沒改（組出來跟拆之前逐位元組相同）。
之後一塊一塊改成真正的模組（import／export、TypeScript 型別），每改一塊跑一次基準測試。
