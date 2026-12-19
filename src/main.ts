/* 程式起點。
   階段 1：還沒拆檔，先直接打開舊版（legacy/index.html：上面「畫圖／配線」分頁＋兩個 iframe）。
   之後每拆出一塊，就從這裡改成載入新的模組。 */
const legacy = new URL('legacy/index.html', document.baseURI);
location.replace(legacy.href + location.hash);
