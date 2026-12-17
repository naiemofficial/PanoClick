#!/usr/bin/env python3
"""Reads the built site pages and writes admin/data/seed-pages.js (sample content for the admin panel demo)."""
import os,re,json,html
from html.parser import HTMLParser
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
PARENT={'tour-hotels':'virtual-tours','tour-real-estate':'virtual-tours','tour-businesses':'virtual-tours','tour-showrooms':'virtual-tours','tour-venues':'virtual-tours','tour-river-cruises':'virtual-tours','tour-3d':'virtual-tours','tour-aerial':'virtual-tours','tour-cost':'virtual-tours','google-street-view':'google-maps','google-business-view':'google-maps','google-my-maps':'google-maps','animated-map':'google-maps','product-360':'studio','digital-menu':'studio','professional-photography':'studio'}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.main=False; s.skip=0; s.cur=None; s.buf=''; s.out=[]; s.imgs=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='main': s.main=True
        if not s.main: return
        if t in('script','style','svg','nav','form','button'): s.skip+=1
        if t in('h1','h2','h3','h4','p','li') and not s.skip: s.cur=t; s.buf=''
        if t=='img' and a.get('src') and not s.skip: s.imgs.append((a['src'],a.get('alt','')))
    def handle_endtag(s,t):
        if not s.main: return
        if t in('script','style','svg','nav','form','button') and s.skip: s.skip-=1
        if t==s.cur:
            x=re.sub(r'\s+',' ',s.buf).strip()
            if len(x)>2 and 'Keep Y/N' not in x: s.out.append((t,x))
            s.cur=None
    def handle_data(s,d):
        if s.cur and not s.skip: s.buf+=d
pages=[]
for i,f in enumerate(sorted(os.listdir(ROOT))):
    if not f.endswith('.html'): continue
    h=open(os.path.join(ROOT,f),encoding='utf8').read()
    slug=f[:-5]; title=html.unescape(re.search('<title>(.*?)</title>',h).group(1)); md=html.unescape(re.search('name="description" content="(.*?)"',h).group(1))
    p=P(); p.feed(h); seen=set(); parts=[]
    for t,x in p.out:
        if x in seen: continue
        seen.add(x); parts.append((t,x))
    body=''; inl=False
    for t,x in parts:
        if t=='li': body+=('' if inl else '<ul>')+f'<li>{html.escape(x)}</li>'; inl=True; continue
        if inl: body+='</ul>'; inl=False
        body+=f'<{t}>{html.escape(x)}</{t}>'
    if inl: body+='</ul>'
    h1=next((x for t,x in parts if t=='h1'),title)
    pages.append({'id':100+i,'title':h1,'slug':'' if slug=='index' else slug,'parent':PARENT.get(slug,''),'seoTitle':title,'metaDesc':md,'content':body[:9000],'status':'published','template':'Home' if slug=='index' else 'Service' if (slug in PARENT.values() or slug in PARENT) else 'Default','author':1,'modified':'2026-12-16','images':[{'src':s,'alt':a} for s,a in p.imgs[:6]]})
os.makedirs(os.path.join(ROOT,'admin/data'),exist_ok=True)
open(os.path.join(ROOT,'admin/data/seed-pages.js'),'w',encoding='utf8').write('window.SEED_PAGES='+json.dumps(pages,ensure_ascii=False)+';\n')
print(len(pages),'pages',sum(len(x['content']) for x in pages)//1024,'KB')
