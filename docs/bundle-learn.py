"""把配線教學打包成單一 HTML：dist/配線教學.html（只有配線模式＋教學，沒有畫圖模式外框）
用法（在專案根目錄）：python docs/bundle-learn.py   或   npm run bundle:learn"""
import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wr = open(os.path.join(root, 'legacy', 'wire.html'), encoding='utf8').read()
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
out = os.path.join(root, 'dist', '配線教學.html')
open(out, 'w', encoding='utf8').write(wr)
print('已打包：', out)
