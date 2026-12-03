import json,re,os,shutil
S='src/'
rd=lambda f:open(S+f,encoding='utf8').read()
def logo(f):
    s=rd(f); s=s[s.index('<svg'):]; s=re.sub(r'\s+',' ',s)
    tag='w' if 'white' in f else 'c'
    return json.dumps(s.replace('cls-',tag+'-').replace('id="Layer_2"','').replace('id="Layer_1-2"',''))
SITES={'poster':('GOStore Мандарин демо','https://fonts.googleapis.com/css2?family=Fira+Sans+Extra+Condensed:ital,wght@0,900;1,900&family=Fira+Sans:wght@400;600;700;800&display=swap'),
 'night':('GOStore Шөнө демо','https://fonts.googleapis.com/css2?family=Oswald:wght@700&family=IBM+Plex+Sans:wght@400;500;700&family=IBM+Plex+Mono:wght@400&display=swap'),
 'calm':('GOStore Намуун демо','https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;700;800&display=swap')}
tpl=rd('index.tpl.html');data=rd('data.json')
for k,(title,fonts) in SITES.items():
    d=f'dist/{k}';os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/img'): shutil.rmtree(d+'/img')
    shutil.copytree('img',d+'/img')
    h=tpl.replace('__SITE__',k).replace('__TITLE__',title).replace('__FONTS__',fonts.replace('&','&amp;'))
    h=h.replace('__CSS__',rd('base.css')+rd(f'theme-{k}.css')).replace('__LOGO__',logo('logo.svg')).replace('__LOGOW__',logo('logo-white.svg')).replace('__DATA__',data).replace('__JS__',rd('app.js'))
    open(d+'/index.html','w',encoding='utf8').write(h)
    print(k,len(h)//1024,'KB')

import base64
used=set(x['img'] for x in json.loads(data)['products'])|set(x['img'] for x in json.loads(data)['cats'])|{'pack.webp'}
m={f:'data:image/webp;base64,'+base64.b64encode(open('img/'+f,'rb').read()).decode() for f in sorted(used)}
for k in SITES:
    h=open(f'dist/{k}/index.html',encoding='utf8').read()
    h=h.replace('window.GO_LOGO=','window.GO_IMG='+json.dumps(m)+';window.GO_LOGO=',1)
    os.makedirs('pub',exist_ok=True);open(f'pub/{k}.html','w',encoding='utf8').write(h);print('pub',k,len(h)//1024,'KB')
