一律用繁體中文回覆（台灣用語）。

# 工控模擬器 ics-sim — Claude Code 工作說明

工業配線／工業控制模擬器（畫圖符號模式＋實體器具配線模式）。目標：給全世界的人用、照實物、盡量完整。
使用者：Chang（電機科學生、工業配線選手）。

## 先讀
1. `docs/handoff.txt` — 交接：做過什麼、規則清單、還沒解決的事
2. `docs/路線圖.txt` — 整體順序（現在在「修基本功能」）
3. `docs/檢查清單.txt` — 待修項目
4. 需要時：`docs/專案化規劃.txt`（搬家架構）、`docs/器具品牌計畫.txt`（品牌與尺寸依據）、`docs/開發歷程.txt`

## 溝通
- 繁體中文（台灣用語）、口語、直接、不要太長
- 一切照現實世界；物理上不行的一律擋；比賽專用規則標【比賽規定】
- 不確定先問，不要猜；Chang 可以拍照。查不到數據可以推，但要記在文件裡標「推的」
- Chang 說「先不要做／先記著」就只記錄，不動程式

## 程式結構（階段 2、3 拆檔後，2026-12-19）
- **原始碼在 `src/`**（說明見 `src/README.md`）：配線模式拆成 `src/wire/` 二十幾個小檔，畫圖模式 `src/draw/`，兩邊共用的檔案管理在 `src/shared/storage/`
- `legacy/*.html` 是用 `npm run assemble` 從 `src/` 組出來的（`npm run dev` 開著會自動組），**不要直接改 legacy/**；`index.html` 外框還在 `legacy/`
- 比例：2.8 單位/mm（`MMK=2.8`）；有 GSC 放大的類型用 `BU(t)` 換算
- 器具定義在 `DEF`，品牌資料在 `MCM`／`THB`／`BRT`，電驛接點 `RYDEF`
- 瀏覽器直接開 `legacy/index.html` 就能用

## 每次改完
1. 改 `src/` 的小檔（不是 legacy/），`npm run assemble` 組回 legacy/（baseline、bundle 會自動先組）
2. `npm run baseline`（16 個基準測試）。畫面或行為是**有意**改變的才 `npm run baseline:update`
3. 用 Playwright 截圖或開瀏覽器確認畫面
4. commit（訊息用中文寫清楚改了什麼）＋ push 到 main
5. `npm run bundle` → `dist/工控模擬器.html`（單一檔版，給 Chang 帶著走）

第一次在這台電腦：`npm install` 然後 `npx playwright install chromium`

搬家（階段 1 起）：`npm run dev` 開本機網址（Vite），`npm run build` 輸出到 `dist/site`，`npm run typecheck` 檢查 TypeScript。程式還在 `legacy/`，新程式放 `src/`

## 不要做
- 不要在對話裡要 GitHub 密碼或 token
- 不要為了讓測試通過亂更新基準
- 搬家（階段 1 以後）要等 Chang 說開始
