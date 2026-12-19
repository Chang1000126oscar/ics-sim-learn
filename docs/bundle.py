"""把 legacy/ 的 3 個檔打包成單一 HTML：dist/工控模擬器.html
用法（在專案根目錄）：python docs/bundle.py   或   npm run bundle"""
import html, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = os.path.join(root, 'legacy')
rd = lambda n: open(os.path.join(d, n), encoding='utf8').read()
idx, dr, wr = rd('index.html'), rd('draw.html'), rd('wire.html')
# index.html 自己的 charset／viewport（單獨開時用）；打包版的 head 已經有，拿掉免得重複
vp = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
assert idx.count(vp) == 1
idx = idx.replace(vp, '')
a = '<iframe id="fDraw" src="draw.html"'; b = '<iframe id="fWire" src="wire.html"'
assert idx.count(a) == 1 and idx.count(b) == 1
q = lambda s: html.escape(s, quote=True)
idx = idx.replace(a, '<iframe id="fDraw" srcdoc="' + q(dr) + '"').replace(b, '<iframe id="fWire" srcdoc="' + q(wr) + '"')
head = '<!doctype html>\n<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0;font-size:14px}</style></head><body>\n'
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
out = os.path.join(root, 'dist', '工控模擬器.html')
open(out, 'w', encoding='utf8').write(head + idx + '\n</body></html>\n')
print('已打包：', out)
