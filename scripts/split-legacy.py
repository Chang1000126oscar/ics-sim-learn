# 一次性：把 legacy/wire.html、draw.html 照行號切成 src/ 底下的小檔，並產生頁面樣板 src/pages/*.html
# 之後的「原始碼」就是 src/；legacy/*.html 由 scripts/assemble.mjs 組回來（必須跟切之前一個位元組都不差）
import os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lines(p):
    b=open(os.path.join(ROOT,p),'rb').read()
    out=[];i=0
    while i<len(b):
        j=b.find(b'\n',i)
        if j<0: out.append(b[i:]);break
        out.append(b[i:j+1]);i=j+1
    return out
def build(page,cuts,end):
    L=lines('legacy/'+page+'.html')
    n=len(L);tpl=[]
    # cuts: list of (start_line, end_line, path) 1-based inclusive; everything else stays in template
    cur=1
    for s,e,path in cuts:
        tpl+=L[cur-1:s-1]
        full=os.path.join(ROOT,'src',path);os.makedirs(os.path.dirname(full),exist_ok=True)
        data=b''.join(L[s-1:e])
        if os.path.exists(full) and open(full,'rb').read()!=data: sys.exit('shared part differs: '+path)
        open(full,'wb').write(data)
        tpl.append(('@include '+path+'\n').encode())
        cur=e+1
    tpl+=L[cur-1:]
    os.makedirs(os.path.join(ROOT,'src/pages'),exist_ok=True)
    open(os.path.join(ROOT,'src/pages',page+'.html'),'wb').write(b''.join(tpl))
W=[531,543,574,1065,1107,1136,1239,1334,1495,1645,1704,1833,1965,1974,2204,2266,2443,2461,2780,3076,3087,3163,3345,3418,3502]
WN=['wire/core/pins.js','wire/core/geometry.js','wire/devices/defs.js','wire/devices/draw-helpers.js','wire/devices/catalog.js','wire/devices/board-rail-duct.js',
    'wire/devices/brands-mc-thr.js','wire/devices/brands-common.js','wire/engines/scenario.js','wire/devices/pb-brands.js','wire/devices/mc-drawings.js',
    'wire/devices/mounts.js','wire/core/model.js','wire/wiring/lugs-rules.js','wire/engines/nets.js','wire/engines/solver.js','wire/engines/meter.js',
    'wire/render/render.js','wire/ui/panel.js','wire/storage/history.js','wire/modes/edits.js','wire/modes/interaction.js','wire/ui/panel-events.js','wire/ui/boot.js']
wc=[(11,233,'wire/styles/main.css'),(235,287,'wire/ui/body.html'),(289,488,'shared/storage/file-manager.js'),(491,528,'shared/storage/file-manager.css')]
wc+=[(W[i]+1 if i==0 else W[i],W[i+1]-1,WN[i]) for i in range(len(WN))]
wc+=[(3507,3515,'wire/ui/mobile.js')]
build('wire',sorted(wc),None)
dc=[(12,134,'draw/styles/main.css'),(136,170,'draw/ui/body.html'),(172,371,'shared/storage/file-manager.js'),(374,411,'shared/storage/file-manager.css'),(415,1350,'draw/main.js'),(1356,1364,'draw/ui/mobile.js')]
build('draw',dc,None)
print('ok')
