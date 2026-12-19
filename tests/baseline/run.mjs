// 基準測試執行器
//   node tests/baseline/run.mjs            比對：跑一次，和 golden/ 比較
//   node tests/baseline/run.mjs --update   更新：把這次結果存成新的 golden/
//   node tests/baseline/run.mjs --target src   之後搬家完成，改測新版（預設測 legacy）
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scenarios } from './scenarios.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const args = process.argv.slice(2);
const update = args.includes('--update');
const target = args.includes('--target') ? args[args.indexOf('--target') + 1] : 'legacy';
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const goldenDir = resolve(here, 'golden');
const outDir = resolve(here, 'out');
mkdirSync(goldenDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

const pageUrl = p => pathToFileURL(resolve(root, target, `${p}.html`)).href;

const browser = await chromium.launch();
let fail = 0, pass = 0;
for (const sc of scenarios) {
  if (only && !sc.name.includes(only)) continue;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark' });
  // 把畫面更新的迴圈改成「手動一格一格跑」，而且時間不會前進，結果才會每次都一樣
  await ctx.addInitScript(`(()=>{let q=[];const T=performance.now()+50;window.requestAnimationFrame=cb=>{q.push(cb);return q.length;};
    window.__flush=(n=2)=>{for(let i=0;i<n;i++){const c=q;q=[];c.forEach(f=>{try{f(T);}catch(e){console.error(e);}});}};})()`);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pageUrl(sc.page));
  await page.waitForTimeout(300);
  await page.evaluate('__flush(3)');
  const q = async js => { const r = await page.evaluate(js); await page.evaluate('__flush(2)'); return r; };
  let result;
  try { result = await sc.run(q); } catch (e) { result = { error: String(e) }; }
  if (errors.length) result = { result, pageErrors: errors };
  // 截圖：讓畫面停在編輯模式、看全部
  try { await q(`typeof fit==='function'&&fit()`); await page.waitForTimeout(200); await page.screenshot({ path: resolve(outDir, `${sc.name}.png`) }); } catch {}
  await ctx.close();

  const json = JSON.stringify(result, null, 1);
  writeFileSync(resolve(outDir, `${sc.name}.json`), json);
  const gp = resolve(goldenDir, `${sc.name}.json`);
  if (update) { writeFileSync(gp, json); console.log(`已更新  ${sc.name}`); continue; }
  if (!existsSync(gp)) { console.log(`沒有基準 ${sc.name}（先用 --update 建立）`); fail++; continue; }
  if (readFileSync(gp, 'utf8') === json) { console.log(`通過    ${sc.name}`); pass++; }
  else { console.log(`不一致  ${sc.name}  → 比較 golden/ 和 out/ 的 ${sc.name}.json`); fail++; }
}
await browser.close();
if (!update) {
  console.log(`\n通過 ${pass} 個，不一致 ${fail} 個`);
  process.exit(fail ? 1 : 0);
}
