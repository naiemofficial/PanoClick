import re
# Shared components for the service pages (exec'd by build.py after helpers exist)
def ext(url,alt,cls='shot'): return f'<img class="{cls}" src="{url}" alt="{alt}" loading="lazy" decoding="async">'
def svh(h1,lead,yt=None,s=0,e=0,image=None,b1=('Get a quotation','contact.html#quote'),b2=None,extra='',light=False,loop=True):
    poster=f'https://i.ytimg.com/vi/{yt}/hqdefault.jpg' if yt else src(image)
    dat=f' data-ytp="{yt}" data-s="{s}" data-e="{e}" data-loop="{1 if loop else 0}" data-bg="1"' if yt else ''
    btn2=f'<a class="btn alt" href="{b2[1]}">{b2[0]}</a>' if b2 else ''
    kb='' if yt else ' class="kb"'
    return f'<section class="svh{" light" if light else ""}"><div class="vbg"{dat}><img{kb} src="{poster}" alt=""></div><div class="wrap svh-in"><div class="svh-cap"><h1>{h1}</h1><p class="lead">{lead}</p><div class="actions"><a class="btn" href="{b1[1]}">{b1[0]}</a>{btn2}</div></div>{extra}</div></section>'
def yt(i,s=0,e=0,loop=True):
    return f'<div class="demo vid ytp" data-ytp="{i}" data-s="{s}" data-e="{e}" data-loop="{1 if loop else 0}"><div class="ytbox"><img src="https://i.ytimg.com/vi/{i}/hqdefault.jpg" alt="" loading="lazy"></div><div class="ytbar" title="Seek"><i></i></div></div>'
def dbox(t,items,num=False):
    if num: return f'<div class="dbox tl"><h3>{t}</h3><ol class="nl">'+''.join(f'<li>{x}</li>' for x in items)+'</ol></div>'
    return f'<div class="dbox ft"><h3>{t}</h3><ul class="fl">'+''.join(f'<li>{x}</li>' for x in items)+'</ul></div>'
def whybox(t,items,intro='',pill='Why choose us?',dark=False):
    return sec('<div class="gmbwhy'+('' if dark else ' light')+'"><div><span class="pill">'+pill+'</span><h2>'+t+'</h2>'+(f'<p>{intro}</p>' if intro else '')+'</div><ol>'+''.join(f'<li><i class="fa-regular fa-circle-check"></i><span>{x}</span></li>' for x in items)+'</ol></div>','why-us')
def bf(t):
    w=t.split(' ',1)
    return w[0]+(' <span>'+w[1]+'</span>' if len(w)>1 else '')
def tagbox(h2,tags,b1,b2,id=''):
    m=re.match(r'(Best for|Perfect for) (?:<span>)?(.*?)(?:</span>)?$',h2)
    hd=f'<div class="head"><p class="eyebrow">{m.group(1)}</p><h2>{bf(m.group(2))}</h2></div>' if m else f'<div class="head"><h2>{h2}</h2></div>'
    return sec(hd+f'<div class="tagtiles">'+''.join(f'<span>{FA("arrow-up-right")}{t}</span>' for t in tags)+f'</div><div class="grid g2 dgrid">{dbox(*b1)}{dbox(b2[0],b2[1],True)}</div>',id)
SW='<div class="vsw" role="group" aria-label="Change view"><button type="button" data-v="grid" aria-label="Grid view"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" fill="currentColor"/></svg></button><button type="button" data-v="list" aria-label="List view"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 4h14v3H3zM3 8.5h14v3H3zM3 13h14v3H3z" fill="currentColor"/></svg></button><button type="button" data-v="car" aria-label="Carousel view"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M1 5h3v10H1zM6 3h8v14H6zM16 5h3v10h-3z" fill="currentColor"/></svg></button></div>'
def viewer(h2,sub,items,view='car',id=''):
    return sec(f'<div class="pwrap" data-view="{view}"><div class="head vhead"><div><h2>{h2}</h2>{f"<p>{sub}</p>" if sub else ""}</div><div class="vctl">{SW}</div></div><div class="pstage"><div class="swiper"><div class="pitems v-{view}">{"".join(items)}</div></div><button type="button" class="pnav prev" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button type="button" class="pnav next" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button><div class="ppag"></div></div></div>',id)
def pitem(name,loc,thumb,kind,srcu):
    return f'<button type="button" class="pi" data-kind="{kind}" data-src="{srcu}" data-title="{name}"><span class="pt">{thumb}<i class="fa-solid fa-play"></i></span><span class="pm"><b>{name}</b><small><i class="fa-solid fa-location-dot"></i> {loc}</small></span></button>'
def projects(h2,items,sub='Select a sample to open it.',id='projects'):
    return viewer(h2+' '+keep('Sample project names and locations: replace with our own projects'),sub,[pitem(*x) for x in items],'car',id)
def hubblocks(items):
    return '<div class="grid g3">'+''.join(f'<a class="card hubcard" href="{h}"><div class="hpic">{im}</div><h3>{t}</h3><p>{d}</p><span class="more">Learn more <i class="fa-solid fa-arrow-right"></i></span></a>' for h,t,d,im in items)+'</div>'
def hubhead(eyebrow,h1,lead): return f'<section class="hubhead"><div class="wrap"><p class="eyebrow">{eyebrow}</p><h1>{h1}</h1><p class="lead">{lead}</p></div></section>'
def dslider(items):
    t=''.join(f'<article{" class=on" if i==0 else ""}><h2>{h}</h2><p class="lead">{d}</p></article>' for i,(h,d,_) in enumerate(items))
    m=''.join(f'<img{" class=on" if i==0 else ""} src="{src(p)}" alt="{h}" loading="lazy">' for i,(h,_,p) in enumerate(items))
    dots=''.join(f'<button type="button" aria-label="Slide {i+1}"{" class=on" if i==0 else ""}></button>' for i in range(len(items)))
    return sec(f'<div class="dslider"><div class="dtext">{t}</div><div class="dmedia"><div class="dimgs">{m}</div><div class="ddots">{dots}</div></div></div>')
def svcpage(name,title,desc,body,ps='re360'):
    PRESELECT[name]=ps; page(name,title,desc,body)
def svfaq(items): return faq(items)

def gmbhero(slides):
    out=''
    for i,(pill,h1,lead,p) in enumerate(slides):
        out+=f'<div class="swiper-slide"><div class="wrap split"><div class="stagger"><span class="pill">{pill}</span><{"h1" if i==0 else "h2"} class="two">{h1}</{"h1" if i==0 else "h2"}><p class="lead">{lead}</p><div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a><a class="btn alt" href="#benefits">See the benefits</a></div></div><div class="visual">{img(p,re.sub("<[^>]+>","",h1),"")}</div></div></div>'
    return f'<section class="hero gmb"><div class="swiper gmbs"><div class="swiper-wrapper">{out}</div><div class="swiper-pagination"></div><div class="gmbnav"><button type="button" class="gmbn prev" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button type="button" class="gmbn next" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button></div></div></section>'
def ytembed(i,s=0,e=0,loop=True,mute=True,ctrl=1,cls='demo'):
    q=f'start={s}'+(f'&amp;end={e}' if e else '')+('&amp;mute=1' if mute else '')+(f'&amp;loop=1&amp;playlist={i}' if loop else '')+f'&amp;controls={ctrl}&amp;autoplay=1&amp;rel=0&amp;playsinline=1&amp;modestbranding=1'
    return f'<div class="{cls}"><iframe src="https://www.youtube-nocookie.com/embed/{i}?{q}" title="Video" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>'
