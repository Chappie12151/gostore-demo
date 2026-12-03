import json,hashlib,os,shutil
from PIL import Image
R='/home/claude/mop03ko/gostore.mn/'
s=open(R+'catalog-discovery-data.js',encoding='utf8').read()
cats=json.loads(s[s.index('['):s.rindex(']')+1])
photos=json.load(open(R+'assets/category-photos.json',encoding='utf8'))
en={v['image'].rsplit('/',1)[-1]:v.get('name','') for v in photos.values() if v.get('image')}
RNG={'home':(15,120,.3,3),'tech':(19,399,.1,.8),'bags':(39,259,.3,1.2),'shoes':(59,329,.6,1.2),'accessories':(9,129,.05,.3),'beauty':(19,189,.1,.6),'lighting':(29,459,.4,4),'men':(39,299,.3,1.2),'women':(39,299,.2,1),'kids':(25,169,.15,.7),'women-shoes':(49,299,.5,1.1),'kitchen':(15,199,.2,2.5),'appliances':(59,899,.8,6),'furniture':(129,1899,4,35),'decor':(15,199,.2,2),'baby':(19,399,.2,5),'toys':(15,259,.2,2),'sports':(19,359,.2,5),'outdoor':(29,599,.5,6),'auto':(19,299,.2,3),'tools':(19,399,.3,6),'building':(15,499,.5,20),'garden':(12,199,.2,4),'pets':(12,199,.1,2.5),'office':(8,159,.1,1.5),'health':(19,259,.1,1)}
out_c=[];out_p=[];used=set()
for c in cats:
    kids=[k for k in c['children'] if k['image']]
    if not kids: continue
    cimg=c['image'].rsplit('/',1)[-1]
    out_c.append({'id':c['id'],'n':c['name'],'img':cimg});used.add(cimg)
    lo,hi,wl,wh=RNG[c['id']]
    for k in kids:
        f=k['image'].rsplit('/',1)[-1]
        h=int(hashlib.md5(f.encode()).hexdigest(),16)
        u=(h%1000)/1000; u2=((h>>20)%1000)/1000
        cny=round(lo+(hi-lo)*u*u)  # skew cheap
        cny=max(lo,cny); cny=cny-(cny%10)+9 if cny>30 else cny
        w=round(wl+(wh-wl)*u2*u2,1) or .1
        e=en.get(f,'')
        e=' '.join(e.split()[:9])
        out_p.append({'c':c['id'],'n':k['name'],'e':e,'img':f,'y':cny,'w':max(w,.1)});used.add(f)
for f in used: shutil.copy(R+'assets/category-images/'+f,'img/'+f)
# larger photos, resized for web
big={'pack':'assets/cargo-packaging.webp','phones':'assets/headphones.jpg','living':'assets/living.jpg','gifts':'assets/new-year-gifts.webp','chair':'assets/chair.jpg','lamp':'assets/lamp.jpg','bag':'assets/backpack.jpg','care':'assets/skincare.jpg'}
for k,f in big.items():
    im=Image.open(R+f).convert('RGB'); im.thumbnail((1100,1100)); im.save(f'img/{k}.webp',quality=78)
json.dump({'cats':out_c,'products':out_p},open('src/data.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(out_c),len(out_p),len(os.listdir('img')),sum(os.path.getsize('img/'+f) for f in os.listdir('img'))//1024,'KB')
print(out_p[:3])
