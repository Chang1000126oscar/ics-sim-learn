import { defineConfig, type Plugin } from 'vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = dirname(fileURLToPath(import.meta.url));
// @ts-ignore 純 JS 工具
import { assembleAll } from './scripts/assemble.mjs';

/* 階段 2、3：原始碼拆在 src/（小檔），組回 legacy/*.html。改 src/ 的小檔 → 自動重組 → 瀏覽器自動重新整理 */
function assembleLegacy(): Plugin {
  const isPart = (f: string) => /[\\/]src[\\/]/.test(f) && /\.(js|css|html)$/.test(f);
  return {
    name: 'assemble-legacy',
    buildStart() { assembleAll(); },
    configureServer(server) {
      assembleAll();
      server.watcher.on('change', (f) => {
        if (!isPart(f)) return;
        try { const c = assembleAll(); if (c.length) server.ws.send({ type: 'full-reload' }); }
        catch (e) { server.config.logger.error(String(e)); }
      });
    },
  };
}

/* 階段 1：專案骨架。網頁先直接載入舊版（legacy/）的畫圖、配線頁，功能跟原本一模一樣。
   輸出到 dist/site（dist/工控模擬器.html 是 npm run bundle 打包的單一檔，不能被清掉） */
export default defineConfig({
  base: './',
  plugins: [assembleLegacy()],
  build: {
    outDir: 'dist/site',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        legacy: resolve(__dirname, 'legacy/index.html'),
        draw: resolve(__dirname, 'legacy/draw.html'),
        wire: resolve(__dirname, 'legacy/wire.html'),
      },
    },
  },
  server: { open: false },
});
