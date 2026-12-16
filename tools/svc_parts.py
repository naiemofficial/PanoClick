# Shared components for the service pages (exec'd by build.py after helpers exist)
def ext(url,alt,cls='shot'): return f'<img class="{cls}" src="{url}" alt="{alt}" loading="lazy" decoding="async">'
def svh(h1,lead,yt=None,s=0,e=0,image=None,b1=('Get a quotation','contact.html#quote'),b2=None,extra=''):
    bg=f'https://i.ytimg.com/vi/{yt}/hqdefault.jpg' if yt else src(image)
    dat=f' data-yt="{yt}" data-s="{s}" data-e="{e}"' if yt else ''
    btn2=f'<a class="btn alt" href="{b2[1]}">{b2[0]}</a>' if b2 else ''
    return f'<section class="svh"><div class="vbg"{dat}><img src="{bg}" alt=""></div><div class="wrap svh-in"><div class="svh-cap"><h1>{h1}</h1><p class="lead">{lead}</p><div class="actions"><a class="btn" href="{b1[1]}">{b1[0]}</a>{btn2}</div></div>{extra}</div></section>'
def yt(i,s=0,e=0):
    q=f'autoplay=1&amp;mute=1&amp;loop=1&amp;playlist={i}&amp;playsinline=1&amp;rel=0'+(f'&amp;start={s}' if s else '')+(f'&amp;end={e}' if e else '')
    return f'<div class="demo vid"><iframe src="https://www.youtube-nocookie.com/embed/{i}?{q}" title="Video" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>'
def dbox(t,items,num=False):
    if num: return f'<div class="dbox"><h3>{t}</h3><ol class="nl">'+''.join(f'<li>{x}</li>' for x in items)+'</ol></div>'
    return f'<div class="dbox"><h3>{t}</h3>{ticks(items)}</div>'
def whybox(t,items): return sec(dbox(t,items),'why-us')
def tagbox(h2,tags,b1,b2,id=''):
    return sec(f'<div class="head"><h2>{h2}</h2></div><div class="tagrow">'+''.join(f'<span>{t}</span>' for t in tags)+f'</div><div class="grid g2 dgrid">{dbox(*b1)}{dbox(b2[0],b2[1],True)}</div>',id)
SW='<div class="vsw" role="group" aria-label="Change view"><button type="button" data-v="grid" aria-label="Grid view"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" fill="currentColor"/></svg></button><button type="button" data-v="list" aria-label="List view"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 4h14v3H3zM3 8.5h14v3H3zM3 13h14v3H3z" fill="currentColor"/></svg></button><button type="button" data-v="car" aria-label="Carousel view"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M1 5h3v10H1zM6 3h8v14H6zM16 5h3v10h-3z" fill="currentColor"/></svg></button></div><div class="cnav"><button type="button" data-d="-1" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button type="button" data-d="1" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button></div>'
def viewer(h2,sub,items,view='car',id=''):
    return sec(f'<div class="pwrap" data-view="{view}"><div class="head vhead"><div><h2>{h2}</h2>{f"<p>{sub}</p>" if sub else ""}</div><div class="vctl">{SW}</div></div><div class="pitems v-{view}">{"".join(items)}</div></div>',id)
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
