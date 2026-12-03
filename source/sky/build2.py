import json,re,base64,os,shutil,math,hashlib
s=open('src.html',encoding='utf8').read()
lg=open('/home/claude/work/site/src/logo.svg',encoding='utf8').read();lg=lg[lg.index('<svg'):];lg=re.sub(r'\s+',' ',lg).replace('#262261','#ffffff').replace('cls-','g-').replace(' id="Layer_2"','').replace(' id="Layer_1-2"','')
s=s.replace('__LOGO__',lg)
D=json.load(open('/home/claude/work/site/src/data.json',encoding='utf8'))
SRC='/home/claude/work/site/img/'
money=lambda n:f"{int(n):,}".replace(',',' ')+' ₮'
def fin(p):
    mnt=round(p['y']*510/100)*100;c=max(1,math.ceil(round(p['w']/0.5,8)))*1000
    return mnt+c
cnt=lambda img:int(hashlib.md5(img.encode()).hexdigest()[:6],16)%79+18
by={}
for p in D['products']: by.setdefault(p['n'],p)
copies={}
def use(p,name):
    copies[name]=p['img'];return f'img/{name}.webp'
# --- 7 хоногийн онцлох ---
want=['Ухаалаг цаг','Хүрэм','Түрийтэй гутал','Ноосон цамц','Малгай','Кофе чанагч','Ханын цаг','Зөөлөн тоглоом','Үүргэвч','Эмэгтэй цүнх']
picks=[by[n] for n in want if n in by]
goods=''
for i,p in enumerate(picks[:10]):
    u=use(p,f'p{i}')
    goods+=f'<div class="good"><div class="pic"><span class="gbadge">7 хоногт {cnt(p["img"])} захиалсан</span><img src="{u}" alt="" loading="lazy" width="200" height="200"></div><button class="addb" type="button" data-add aria-label="{p["n"]}: сагсанд нэмэх">+</button><b>{p["n"]}</b><em>{money(fin(p))}</em><span>карго орсон</span></div>'
s=s.replace('__GOODS__',goods)
# --- Ангилаар дэлгүүр хэс ---
chips=[]
for c in D['cats']:
    nm=f'c_{c["img"].split(".")[0][:10]}';copies[nm]=c['img']
    chips.append(f'<button class="mchip" type="button" data-demo><img src="img/{nm}.webp" alt="" loading="lazy" width="48" height="48">{c["n"]}</button>')
h1=''.join(chips[:13]);h2=''.join(chips[13:])
s=s.replace('__MQ1__',h1+h1).replace('__MQ2__',h2+h2)
# --- Айл бүрт хэрэгтэй ---
shops=['Smart Home','HomeBox','UB Trend','GoPick','Daily дэлгүүр','Таобао сонголт']
hero=by.get('Хөшиг') or by.get('Сав суулга')
hm=f'<div class="hcard hmain"><span class="shop">{shops[0]} дэлгүүр</span><div class="pic"><img src="{use(hero,"hh")}" alt="{hero["n"]}" loading="lazy" width="600" height="450"></div><b>{hero["n"]}</b><em>{money(fin(hero))}</em><span class="cnote">карго орсон · айл бүрт хэрэгтэй</span><button class="btn" type="button" data-add>Сагслах</button></div>'
s=s.replace('__HOUSE_MAIN__',hm)
pool_names=['Хивс','Сав суулга','Орны хэрэглэл','Алчуур','Ус буцалгагч','Хадгалах хайрцаг']
pool=[]
side=''
for i,n in enumerate(pool_names):
    p=by[n];u=use(p,f'h{i}')
    pool.append({'i':u,'n':n,'p':money(fin(p)),'s':shops[(i+1)%len(shops)]+' дэлгүүр'})
    if i<3:
        side+=f'<div class="hcard hslot"><div class="pic"><img src="{u}" alt="{n}" loading="lazy" width="110" height="110"></div><span class="shop">{pool[-1]["s"]}</span><b>{n}</b><em>{pool[-1]["p"]}</em><span class="cnote">карго орсон</span></div>'
s=s.replace('__HOUSE_SIDE__',side)
s=s.replace("<script>\n'use strict';","<script>window.HOUSE_POOL="+json.dumps(pool,ensure_ascii=False)+";</script>\n<script>\n'use strict';",1)
# --- Гутал, гоо сайхан ---
def trio(names,pre,off):
    out=''
    for i,n in enumerate(names):
        p=by[n];u=use(p,f'{pre}{i}')
        out+=f'<div class="hcard"><span class="shop">{shops[(i+off)%len(shops)]} дэлгүүр</span><div class="pic" style="aspect-ratio:1"><img src="{u}" alt="{n}" loading="lazy" width="300" height="300"></div><b>{n}</b><em>{money(fin(p))}</em><span class="cnote">карго орсон</span></div>'
    return out
s=s.replace('__SHOES__',trio(['Өвлийн гутал','Пүүз','Арьсан гутал'],'s',2))
s=s.replace('__BEAU__',trio(['Арьс арчилгаа','Нарны тос','Үнэртэн'],'b',4))
copies['winter']=by['Хүрэм']['img']
# --- Зураг цуглуулах ---
os.makedirs('dist',exist_ok=True);os.makedirs('pub',exist_ok=True)
shutil.rmtree('dist/img',ignore_errors=True);os.makedirs('dist/img')
for name,img in copies.items(): shutil.copy(SRC+img,f'dist/img/{name}.webp')
for f2 in ['hero','bot-hi','bot-pay','bot-go','bot-face','rb-front','rb-wave','care']: shutil.copy(f'img/{f2}.webp',f'dist/img/{f2}.webp')
names=set(re.findall(r'__IMG_([\w-]+)__',s));print('placeholders',sorted(names))
open('dist/index.html','w',encoding='utf8').write(re.sub(r'__IMG_([\w-]+)__',lambda m:f'img/{m.group(1)}.webp',s))
def b64(f):
    return 'data:image/webp;base64,'+base64.b64encode(open(f'dist/img/{f}.webp','rb').read()).decode()
inl=re.sub(r'__IMG_([\w-]+)__',lambda m:b64(m.group(1)),s)
inl=re.sub(r'src="img/([\w.-]+)\.webp"',lambda m:'src="'+b64(m.group(1))+'"',inl)
open('pub/index.html','w',encoding='utf8').write(inl)
print('dist KB',sum(os.path.getsize('dist/img/'+f) for f in os.listdir('dist/img'))//1024,'pub KB',len(inl)//1024)
