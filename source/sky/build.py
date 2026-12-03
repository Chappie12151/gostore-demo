import re,base64,os,json,shutil,math
s=open('src.html',encoding='utf8').read()
lg=open('/home/claude/work/site/src/logo.svg',encoding='utf8').read();lg=lg[lg.index('<svg'):];lg=re.sub(r'\s+',' ',lg).replace('#262261','#ffffff').replace('cls-','g-').replace(' id="Layer_2"','').replace(' id="Layer_1-2"','')
s=s.replace('__LOGO__',lg)
d=json.load(open('/home/claude/work/site/src/data.json',encoding='utf8'))['products']
want=['Ухаалаг цаг','Хүрэм','Түрийтэй гутал','Ноосон цамц','Малгай','Кофе чанагч','Ханын цаг','Зөөлөн тоглоом','Үүргэвч','Ширээний чийдэн']
by={p['n']:p for p in d}
picks=[by[n] for n in want if n in by]
for p in d:
    if len(picks)>=10: break
    if p not in picks and p['c'] in('bags','lighting','kitchen'): picks.append(p)
money=lambda n:f"{int(n):,}".replace(',',' ')+' ₮'
html=''
for i,p in enumerate(picks[:10]):
    shutil.copy('/home/claude/work/site/img/'+p['img'],f'img/p{i}.webp')
    mnt=round(p['y']*510/100)*100; c=max(1,math.ceil(round(p['w']/0.5,8)))*1000
    html+=f'<div class="good"><div class="pic"><img src="__IMG_p{i}__" alt="" loading="lazy" width="200" height="200"></div><b>{p["n"]}</b><em>{money(mnt+c)}</em><span>бараа {money(mnt)[:-2]} · карго {money(c)[:-2]}</span><button type="button" data-add aria-label="{p["n"]}: сагсанд нэмэх">+</button></div>'
s=s.replace('__PRODUCTS__',html)
names=set(re.findall(r'__IMG_([\w-]+)__',s));print(len(picks),sorted(names))
os.makedirs('dist',exist_ok=True);os.makedirs('pub',exist_ok=True)
shutil.rmtree('dist/img',ignore_errors=True);os.makedirs('dist/img')
for n in names: shutil.copy(f'img/{n}.webp',f'dist/img/{n}.webp')
open('dist/index.html','w',encoding='utf8').write(re.sub(r'__IMG_([\w-]+)__',lambda m:f'img/{m.group(1)}.webp',s))
inl=re.sub(r'__IMG_([\w-]+)__',lambda m:'data:image/webp;base64,'+base64.b64encode(open(f'img/{m.group(1)}.webp','rb').read()).decode(),s)
open('pub/index.html','w',encoding='utf8').write(inl);print(len(inl)//1024,'KB')
