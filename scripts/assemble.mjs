// 把 src/ 的小檔照 src/pages/*.html 樣板組回 legacy/*.html（瀏覽器直接開、基準測試、單一檔打包都用這個）。
// 樣板裡一行「@include 路徑」＝換成 src/路徑 的內容（原封不動，連換行都不改）。
//   node scripts/assemble.mjs          組裝並寫入 legacy/
//   node scripts/assemble.mjs --check  只檢查 legacy/ 是不是最新的（不一樣就報錯）
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');

export function assemblePage(name) {
  const tpl = readFileSync(join(SRC, 'pages', name + '.html'));
  const out = [];
  let i = 0;
  while (i < tpl.length) {
    let j = tpl.indexOf(10, i);
    const end = j < 0 ? tpl.length : j + 1;
    const line = tpl.subarray(i, end);
    const m = /^@include (\S+)\r?\n?$/.exec(line.toString('utf8'));
    if (m) {
      const p = join(SRC, m[1]);
      if (!existsSync(p)) throw new Error(`${name}.html：找不到 ${m[1]}`);
      out.push(readFileSync(p));
    } else out.push(line);
    i = end;
  }
  return Buffer.concat(out);
}

export function assembleAll({ check = false } = {}) {
  const pages = readdirSync(join(SRC, 'pages')).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
  const changed = [];
  for (const name of pages) {
    const buf = assemblePage(name);
    const dst = join(ROOT, 'legacy', name + '.html');
    const old = existsSync(dst) ? readFileSync(dst) : null;
    if (old && old.equals(buf)) continue;
    changed.push(name);
    if (!check) writeFileSync(dst, buf);
  }
  return changed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  const changed = assembleAll({ check });
  if (check && changed.length) {
    console.error('legacy/ 不是最新的，要先 npm run assemble：' + changed.join(', '));
    process.exit(1);
  }
  console.log(changed.length ? '已組裝：' + changed.map((n) => `legacy/${n}.html`).join(', ') : 'legacy/ 已是最新');
}
