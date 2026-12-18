#!/usr/bin/env python3
"""Generates the HTML pages. Edit content here, then run: python3 tools/build.py"""
import os,re,hashlib
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
U='https://panoclick.com/wp-content/uploads/2026/'
MAIL='contact@panoclick.com'; TEL='+880 1836-969709'; WA='https://wa.me/8801700000000'  # TODO placeholder number
REVIEW=True  # False hides every red "Keep Y/N!" note
MAP='https://maps.google.com/maps?cid=9837885015730556441'
ADDR='BTI Premier Plaza, Suite 11/A, Level 02, Cha-90/A, Dhaka 1212, Bangladesh'
NAV=[('index.html','Home'),('virtual-tours.html','Virtual Tours'),('google-maps.html','Google &amp; Maps'),('studio.html','Studio'),('pricing.html','Pricing'),('about.html','About'),('contact.html','Contact')]
IMAGES=set()
LEGAL=[('privacy.html','Privacy policy'),('payment.html','Payment policy'),('terms.html','Terms of service')]
SUBS={'virtual-tours.html':[('tour-hotels.html','Hotels &amp; resorts'),('tour-venues.html','Venues &amp; conference centres'),('tour-showrooms.html','Showrooms &amp; retail'),('tour-real-estate.html','Real estate'),('tour-river-cruises.html','River cruises &amp; launches'),('tour-businesses.html','Businesses &amp; offices'),('tour-cost.html','What does a virtual tour cost?')],
      'about.html':[('about.html','About PanoClick'),('organizations.html','Organizations'),('press.html','Press')]}
SUBS['virtual-tours.html']=[('tour-3d.html','3D Virtual Tour'),('tour-aerial.html','Aerial 360°'),('google-street-view.html','Google Street View')]+SUBS['virtual-tours.html']
SUBS['google-maps.html']=[('google-street-view.html','Google Street View'),('google-business-view.html','Google My Business'),('google-my-maps.html','Google My Maps'),('animated-map.html','Animated Map')]
SUBS['studio.html']=[('product-360.html','Product 360'),('digital-menu.html','Digital Menu &amp; Catalogue'),('professional-photography.html','Professional Photography')]
def menu(name):
    out=''
    for u,n in NAV:
        subs=SUBS.get(u,[])
        cur=' aria-current=page' if u==name or name in [x for x,_ in subs] else ''
        if not subs: out+=f'<a href="{u}"{cur}>{n}</a>'; continue
        links=''.join(f'<a href="{x}"{" class=here" if x==name else ""}>{t}</a>' for x,t in subs)
        out+=f'<div class="has"><a href="{u}"{cur}>{n}<i class="caret fa-solid fa-chevron-down" aria-hidden="true"></i></a><div class="drop"><div>{links}</div></div></div>'
    return out

def src(p):
    """The live panoclick.com image, unless a file with the same name has been saved in assets/img."""
    if p.startswith('http'): return p
    IMAGES.add(p); f=p.split('/')[-1]
    return 'assets/img/'+f if os.path.exists(os.path.join(ROOT,'assets/img',f)) else U+p
def img(p,alt,cls='shot'): return f'<img class="{cls}" src="{src(p)}" title="{p.split(chr(47))[-1] if REVIEW else chr(32)}" alt="{alt}" loading="lazy" decoding="async">'

# Free stock photos hotlinked from Wikimedia Commons (credit line in the footer). key -> file name
import urllib.parse
STOCK={'apt':'Modern living room with stylish furniture and a view of the outdoors in a cozy apartment setting.jpg','living':'Living room (Unsplash).jpg',
'hotelroom':'Hotel room interior at hotel Radisson Blu Oulu.jpg','lobby':'Adolphus Hotel lobby 01.jpg','banquet':'Elegant banquet setup for wedding reception with beautifully arranged tables in soft lighting.jpg',
'hall':'Royal Palace Banquet Hall.jpg','restaurant':'Restaurant interior, Paris.jpg','cafe':'Interior of Cafe Kapitan Restaurant.jpg','showroom':'Godrej Interio furniture store.jpg',
'office':'Working in open office space (Unsplash).jpg','desks':'Desks in an open office space (Unsplash).jpg','tower':'Meem Tower Uttara Sector 6, Dhaka, Bangladesh.jpg',
'tower2':'Rupayan tower in Banglamotor, Dhaka.jpg','tower3':'Doreen Tower, at night.jpg','vr':'VR (Unsplash VK284NKoAVU).jpg','vr2':'Man wearing Oculus Meta Quest 3 (cropped).jpg',
'clinic':'Sala de espera de hospital.jpg','shake':'Business man and woman handshake in work office.jpg','contract':'Contract signing.jpg','svcar':'Google Street View camera car.jpg',
'lightbox':'Sample Ultimate Photobox Lightbox (21959683404).jpg','plans':'Megan Mailloux and Gus Meneses reviewing construction plans (5413351220).jpg',
'model':'Architecture Site Masterplan Miniature Scale Model.jpg','launch':'Launch Sadarghat Port.jpg','launch2':'M.V Surovi-9, Bangladesh (29295396920).jpg','gym':'Interior of a Gym.jpg',
'school':'Class Room International Bangladesh Hope School.jpg','plan':'3d-design-floor-plan-coloured.jpg','phone':'Smartphone in Hand (Unsplash).jpg',
'wedding':'Wedding photographer in Miami Beach.jpg','drone':'Quadcopter camera drone in flight.jpg','market':'Dhaka New Market (06).jpg'}
def stock(k,alt,cls='thumb',w=900):
    f=STOCK[k]; return f'<img class="{cls}" src="https://commons.wikimedia.org/wiki/Special:FilePath/{urllib.parse.quote(f)}?width={w}" title="{f if REVIEW else chr(32)}" alt="{alt}" loading="lazy" decoding="async">'
UI='P:03/360-Virtual-Tour-Interface-with-Navigation-Hotspots.jpg'; EXPERT='P:04/Virtual-Tour-Expert-1024x694.jpg'
PICMAP={}
for _k,_t in {
 'apt':['Show it as it is','Help buyers decide','Stand out in listings','3D house scene','Apartment'],
 'phone':['Make it easy to open','Easy to share','QR code display','Help for travel agents','Extras','Hosting and service','Bangla and English labels'],
 'contract':['Explain before we charge','Scope and price first','What does a virtual tour cost?'],
 'restaurant':['Restaurants and cafés','Restaurant and club house'],'cafe':[],
 'hotelroom':['Hotels and resorts','Hotel or resort','Virtual tour for hotels','Clearer view before booking','Fewer mismatches','Add-on: one tour per room type','Castle hotel'],
 'lobby':['Hotels','Visitors see the site first','Hotels and resorts '],
 'banquet':['Venues and community centres','Virtual tour for venues','Stronger event sales','Venues','Castle venue'],
 'hall':['Convention centre','Explore before the site visit','Club house'],
 'showroom':['Showrooms and retail','Showroom or retail space','Virtual showroom','Showrooms','Experience before the visit','Furniture and appliance brands','Shops and showrooms','Showroom-style 360° tour'],
 'office':['Offices and institutions','Commercial property','Virtual tour for businesses','Interior scene','Manufacturers'],
 'desks':['Show candidates the workplace','Works with your website','Landing page','Website or software integration','Hosting and updates'],
 'tower':['Real estate developers','Real estate','Virtual tour for real estate','Location','Multiple locations','Wider reach'],
 'tower2':['Larger commercial property'],'tower3':['Always open','Reach beyond the city','Chain or multiple locations'],
 'vr':['Reach beyond your area','Reach organisers abroad','Virtual Tours'],'vr2':['Custom tour theme or skin','3D Gaussian Splatting','Interior 3D'],
 'plan':['2D floor plan','Floor plan option','Size and complexity','Plan the layout','Size'],
 'model':['Bring designs to life','Re-shoot after renovation'],'shake':['Get better enquiries'],
 'plans':['Preview before publishing'],'living':['Fewer wasted visits','More targeted viewings','House or flat','House','3D interior scene'],
 'svcar':['Visible in Google','Google Street View linking','Google Business Profile help'],
 'launch':['Virtual tour for river cruises','Vessel project slot'],'launch2':['Direct bookings'],
 'school':['Schools, clinics and offices'],'clinic':['Clinics and diagnostic centres'],'gym':['Gyms and studios'],
 'market':['Small location','Fashion and accessories','Online shops'],'lightbox':[],'drone':['Video fly-through'],
 }.items():
    for _x in _t: PICMAP[_x.strip()]=_k
PICMAP.update({'Respect for your premises':'lobby','Method':EXPERT,'Interactive info points':UI,'360° tour with hotspots':UI,'Hotels and resorts':'hotelroom','Cafés':'cafe'})
def pic(title,cls='thumb'):
    k=PICMAP.get(re.sub(r'<[^>]*>','',title).strip())
    if not k: return ''
    return img(k[2:],title,cls) if k.startswith('P:') else stock(k,title,cls)
def FA(n): return f'<i class="fa-solid fa-{n}" aria-hidden="true"></i>'
def keep(why):
    return f'<span class="keep" tabindex="0" data-tip="{why}">Keep Y/N!</span>' if REVIEW else ''
def ver(f): return f+'?v='+hashlib.md5(open(os.path.join(ROOT,f),'rb').read()).hexdigest()[:8]  # beats browser cache
def head(eyebrow,h2,sub=''):
    return f'<div class="head"><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2>{f"<p>{sub}</p>" if sub else ""}</div>'
def sec(inner,id=''): return f'<section{f" id={chr(34)}{id}{chr(34)}" if id else ""}><div class="wrap">{inner}</div></section>'
def cards(items,cols=3):
    return f'<div class="grid g{cols}">'+''.join(f'<article class="card">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p></article>' for i,(t,d) in enumerate(items,1))+'</div>'
def ticks(items): return '<ul class="ticks">'+''.join((f'<li class="plain">{x[1:]}</li>' if x.startswith('~') else f'<li>{x}</li>') for x in items)+'</ul>'
def split(image,eyebrow,h2,text,points,flip=False,id='',btn=False):
    b='<div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a></div>' if btn else ''
    plain=re.sub('<[^>]+>','',text or '')
    short=0<len(plain)<170
    hd=head(eyebrow,h2,text if short else '')
    para='' if (short or not text) else f'<p class="gap">{text}</p>'
    return sec(f'{hd}<div class="split{" flip" if flip else ""}"><div class="media">{image}</div><div class="copytext">{para}{ticks(points)}{b}</div></div>',id)
def steps(items):
    return '<ol class="steps">'+''.join(f'<li class="card"><b>{i}</b><div><h3>{t}</h3><p>{d}</p></div></li>' for i,(t,d) in enumerate(items,1))+'</ol>'
def faq(items):
    return sec(head('FAQ','Common <span>questions</span>')+'<div class="faq">'+''.join(f'<details class="card"><summary>{q}</summary><p>{a}</p></details>' for q,a in items)+'</div>','faq')
def cta(h2,text):
    return f'<section class="cta"><div class="wrap">{img("04/handshake-deal.svg","","mark")}<h2>{h2}</h2><p>{text}</p><div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a><a class="btn alt" href="{WA}" target="_blank" rel="noopener">Message on WhatsApp</a></div></div></section>'
def hero(pill,h1,lead,image,chips,second):
    c=''.join(f'<div class="chip c{i}"><i>{ic}</i><div><small>{s}</small>{t}</div></div>' for i,(ic,s,t) in enumerate(chips,1))
    return f'<section class="hero"><div class="wrap split"><div class="stagger"><span class="pill">{pill}</span><h1 class="two">{h1}</h1><p class="lead">{lead}</p><div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a><a class="btn alt" href="{second[0]}">{second[1]}</a></div></div><div class="visual">{image}{c}</div></div></section>'

def behind(flip=False):
    return split(img('04/Virtual-Tour-Expert-1024x694.jpg','A tour maker capturing a space'),'Behind the camera','We come to you. <span>They look around.</span>',
    'Our work starts at your location in Bangladesh. We plan the viewpoints with you, shoot when the space is ready, then edit and check everything before you see it.',
    ['A visit time that suits your business hours','Lighting and viewpoints planned before shooting','You review the result before it is published','One point of contact from booking to delivery'],flip,'behind',False)
PROCESS=[('Tell us what you need','Share the location, size and purpose through our quotation form or by phone.'),
('Confirm scope and price','We agree the deliverables, price and shoot date in writing before any work starts.'),
('On-site capture','Our team visits and captures the space. Please have rooms tidy and accessible.'),
('Editing and review','We process the material and send you a preview to check.'),
('Delivery and support','You receive a link and embed code, and we help you add it to your website or Google listing.')]
def process(): return sec(head('How it works','From first call to <span>live link</span>')+steps(PROCESS),'process')

def applications(title='Who do we create <span>virtual tours</span> for?',full=False):
    items=[('Real estate developers','Show apartments, model units and commercial floors to buyers, including buyers living abroad.'),
    ('Hotels and resorts','Let guests see rooms, restaurants and grounds before they book.'),
    ('Venues and community centres','Help organisers check halls and layouts for weddings, conferences and events.'),
    ('Restaurants and cafés','Show seating and atmosphere to people choosing where to go.'),
    ('Showrooms and retail','Keep your display open to customers who cannot visit today.')]
    if full: items+=[('Schools and universities','Let parents and students see classrooms, labs and campus before admission.'),
      ('Clinics and diagnostic centres','Help patients know what to expect before they arrive.'),
      ('Offices and coworking spaces','Show clients, partners and job candidates where you work.'),
      ('Gyms and fitness studios','Let members see the equipment and space first.'),
      ('River cruises and launches','Show cabins, decks and dining to passengers and travel agents.'),
      ('Shopping malls and markets','Help shoppers find shops and plan a visit.'),
      ('Model apartments and project sites','Present units that are still under construction.')]
    else: items+=[('Schools, clinics and offices','Give students, patients and partners a clear look at your facilities.')]
    return sec(head('Applications',title,'If people want to see a place before they commit, a tour helps.')+cards(items),'applications')

FOOTER=f'''<footer><div class="wrap"><div class="grid">
<div><a class="brand" href="index.html"><img src="{U}03/PanoClick-Logo-Only.png" width="32" height="32" alt="">PanoClick</a><p>We help businesses across Bangladesh present their spaces through 360° tours and smart mapping.</p><div class="follow"><a class="fico i-facebook" href="https://facebook.com/LgBangla" aria-label="Facebook" target="_blank" rel="noopener"><i class="fa-brands fa-facebook" aria-hidden="true"></i></a><a class="fico i-whatsapp" href="https://wa.me/8801700000000" aria-label="WhatsApp" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a><a class="fico i-mail" href="mailto:contact@panoclick.com" aria-label="Email"><i class="fa-solid fa-envelope" aria-hidden="true"></i></a></div></div>
<div><h3>Navigation</h3>{''.join(f'<a href="{u}">{n}</a>' for u,n in NAV)}<a href="organizations.html">Organizations</a><a href="press.html">Press</a></div>
<div><h3>Contact</h3><a href="tel:+8801836969709">{TEL}</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:{MAIL}">{MAIL}</a><a href="{MAP}" target="_blank" rel="noopener">{ADDR}</a><a href="https://facebook.com/LgBangla" target="_blank" rel="noopener">Facebook</a></div>
</div><div class="copy"><span>© 2026 PanoClick. All rights reserved.</span><span><a href="privacy.html">Privacy</a> · <a href="payment.html">Payment</a> · <a href="terms.html">Terms</a></span><span>A company of <a href="https://infinitech.com.bd/">Infinitech Bangladesh</a></span><span class="credit">Some photos: <a href="https://commons.wikimedia.org/">Wikimedia Commons</a> contributors, under free licences</span></div></div></footer>'''

PRESELECT={**{u:'re360' for u,_ in SUBS['virtual-tours.html']},'virtual-tours.html':'re360','google-maps.html':'street','studio.html':'product'}

# ---- SEO + local images ----
import re,json,hashlib,datetime,html as _html
# SEO settings come from data/seo.json (edited in the admin panel); the values here are the defaults.
try: SEO=json.load(open(os.path.join(ROOT,'data/seo.json')))
except Exception: SEO={}
SG=SEO.get('global',{}); SP=SEO.get('pages',{})
SITE=(SG.get('site') or 'https://panoclick.com').rstrip('/')   # final public address, used for canonical links, sitemap and structured data
INDEXABLE=SG.get('indexable',True) is not False                 # False asks search engines to skip the whole site
PARENT={'tour-hotels.html':'virtual-tours.html','tour-real-estate.html':'virtual-tours.html','tour-businesses.html':'virtual-tours.html','tour-showrooms.html':'virtual-tours.html','tour-venues.html':'virtual-tours.html','tour-river-cruises.html':'virtual-tours.html','tour-3d.html':'virtual-tours.html','tour-aerial.html':'virtual-tours.html','tour-cost.html':'virtual-tours.html',
'google-street-view.html':'google-maps.html','google-business-view.html':'google-maps.html','google-my-maps.html':'google-maps.html','animated-map.html':'google-maps.html',
'product-360.html':'studio.html','digital-menu.html':'studio.html','professional-photography.html':'studio.html'}
SERVICE_PAGES=set(PARENT)-{'tour-cost.html'}|{'virtual-tours.html','google-maps.html','studio.html'}
OUTPAGES=[]
REMOTE={}
def _plain(t): return _html.unescape(re.sub('<[^>]+>','',t)).strip()
def _isimg(u): return '|' not in u and not u.lower().split('?')[0].endswith('.pdf') and bool(re.search(r'\.(jpe?g|png|webp|gif|svg|avif)(\?|$)',u,re.I)) or any(x in u for x in ('Special:FilePath','i.ytimg.com','media.sketchfab.com','images.unsplash.com','i.ibb.co'))
def _local(u):
    u=_html.unescape(u)
    if u.startswith(U): return 'assets/img/'+u.split('/')[-1]
    q=urllib.parse.urlparse(u); fn=urllib.parse.unquote(q.path.split('/')[-1])
    stem,ext=os.path.splitext(fn); ext=ext.lower() if ext.lower() in ('.jpg','.jpeg','.png','.webp','.gif','.svg','.avif') else '.jpg'
    if ext=='.svg' and 'width=' in q.query: ext='.png'
    if 'ytimg' in u: stem=q.path.split('/')[-2]
    stem=re.sub(r'[^A-Za-z0-9]+','-',stem).strip('-').lower()[:40] or 'img'
    return f'assets/img/ext/{stem}-{hashlib.md5(u.encode()).hexdigest()[:8]}{ext}'
def localize(h):
    """Point every external image at its saved copy in assets/img. Missing copies are listed in tools/remote-images.json for fetch_images.py."""
    def one(m):
        attr,u=m.group(1),m.group(2)
        if not _isimg(_html.unescape(u)): return m.group(0)
        lp=_local(u); REMOTE[_html.unescape(u)]=lp
        return f'{attr}="{lp}"' if os.path.exists(os.path.join(ROOT,lp)) else m.group(0)
    h=re.sub(r'\b(src|data-src|poster)="(https?://[^"]+)"',one,h)
    return re.sub(r'(<link rel="icon" href)="(https?://[^"]+)"',one,h)
def seo_head(name,title,desc,body):
    ov=SP.get(name,{})
    url=ov.get('canonical') or (SITE+'/' if name=='index.html' else f'{SITE}/{name}')
    t,d=_plain(title),_plain(desc)
    im=ov.get('ogImage') or SG.get('ogImage') or 'assets/img/og-default.png'
    og=im if im.startswith('http') else f'{SITE}/{im.lstrip("/")}'
    noidx=(not INDEXABLE) or bool(ov.get('noindex'))
    crumbs=[('Home',SITE+'/')]
    if name in PARENT: crumbs.append(({'virtual-tours.html':'Virtual Tours','google-maps.html':'Google & Maps','studio.html':'Studio'}[PARENT[name]],f'{SITE}/{PARENT[name]}'))
    if name!='index.html': crumbs.append((t.split(' | ')[0],url))
    g=[{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":u} for i,(n,u) in enumerate(crumbs)]}]
    if name=='index.html':
        g.append({"@context":"https://schema.org","@type":["Organization","ProfessionalService"],"name":"PanoClick","url":SITE+'/',"logo":SITE+'/assets/img/PanoClick-Logo-Only.png',"image":og,"description":SG.get("orgDescription") or "360° virtual tours, 3D tours and smart mapping for businesses across Bangladesh.","email":SG.get("email") or MAIL,"telephone":SG.get("phone") or "+8801836969709","address":{"@type":"PostalAddress","streetAddress":"BTI Premier Plaza, Suite 11/A, Level 02, Cha-90/A","addressLocality":"Dhaka","postalCode":"1212","addressCountry":"BD"},"areaServed":{"@type":"Country","name":"Bangladesh"},"parentOrganization":{"@type":"Organization","name":"Infinitech","url":"https://infinitech.com.bd"},**({"sameAs":SG["sameAs"]} if SG.get("sameAs") else {})})
        g.append({"@context":"https://schema.org","@type":"WebSite","name":"PanoClick","url":SITE+'/',"inLanguage":["en","bn"]})
    if name in SERVICE_PAGES:
        g.append({"@context":"https://schema.org","@type":"Service","name":t.split(' | ')[0],"description":d,"url":url,"areaServed":{"@type":"Country","name":"Bangladesh"},"provider":{"@type":"Organization","name":"PanoClick","url":SITE+'/'}})
    fq=re.findall(r'<details class="card"><summary>(.*?)</summary><p>(.*?)</p></details>',body,re.S)
    if fq: g.append({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":_plain(a),"acceptedAnswer":{"@type":"Answer","text":_plain(b)}} for a,b in fq]})
    ld=''.join(f'<script type="application/ld+json">{json.dumps(x,ensure_ascii=False,separators=(",",":"))}</script>\n' for x in g)
    e=lambda x:_html.escape(x,quote=True)
    return (f'<meta name="robots" content="{"noindex,nofollow" if noidx else "index,follow,max-image-preview:large"}">\n<link rel="canonical" href="{url}">\n<meta name="theme-color" content="#245fe7">\n'
    f'<meta property="og:type" content="website"><meta property="og:site_name" content="PanoClick"><meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="bn_BD">\n'
    f'<meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(d)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n'+
    (f'<meta name="google-site-verification" content="{e(SG["googleVerification"])}">\n' if SG.get('googleVerification') else '')+(f'<meta name="msvalidate.01" content="{e(SG["bingVerification"])}">\n' if SG.get('bingVerification') else '')+(f'<meta name="twitter:site" content="{e(SG["twitter"])}">' if SG.get('twitter') else '')+
    (f'<script async src="https://www.googletagmanager.com/gtag/js?id={e(SG["ga4"])}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());gtag("config","{e(SG["ga4"])}")</script>\n' if SG.get('ga4') else '')+
    f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(t)}"><meta name="twitter:description" content="{e(d)}"><meta name="twitter:image" content="{og}">\n'+ld)
PAGE_TITLES={}

def page(name,title,desc,body):
    _o=SP.get(name,{}); title=_html.escape(_o['title'],quote=False) if _o.get('title') else title; desc=_html.escape(_o['description'],quote=True) if _o.get('description') else desc
    if name in PRESELECT: body=body.replace('contact.html#quote',f'contact.html?service={PRESELECT[name]}#quote')
    nav=menu(name); PAGE_TITLES[name]=title; OUTPAGES.append(name)
    seo=seo_head(name,title,desc,body)
    open(os.path.join(ROOT,name),'w').write(localize(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{seo}<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="{U}03/PanoClick-Favicon.png">
<link rel="stylesheet" href="{ver("assets/css/icons.css")}">
<link rel="stylesheet" href="assets/vendor/swiper/swiper-bundle.min.css">
<link rel="stylesheet" href="{ver("assets/css/style.css")}">
<script>var t;try{{t=localStorage.getItem('theme')}}catch(e){{}}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar">
<a class="brand" href="index.html"><img src="{U}03/PanoClick-Logo-Only.png" width="32" height="32" alt="">PanoClick</a>
<nav id="nav">{nav}</nav>
<div class="tools"><div class="lang" role="group" aria-label="Language"><button data-lang="en" aria-pressed="true">EN</button><button data-lang="bn" aria-pressed="false" lang="bn">বাং</button></div>
<button class="switch" id="theme" aria-label="Switch between light and dark theme"><i class="fa-solid"></i></button>
<button class="menu" id="menu" aria-label="Menu" aria-expanded="false"><i class="fa-solid fa-bars" aria-hidden="true"></i></button></div>
</div></header>
<main id="main">
{body}
</main>
{FOOTER}
<script src="assets/vendor/swiper/swiper-bundle.min.js"></script>
<script src="{ver("assets/js/site-config.js")}"></script>
<script src="{ver("assets/js/main.js")}"></script>
<script src="{ver("assets/js/i18n.js")}"></script>
</body>
</html>
'''))

def commitment():
    return sec(head('Our commitment','Clear before we start, <span>checked before you publish</span> '+keep('Confirm we offer both, or hide this section'))+cards([
    ('Scope and price first','You get the deliverables, price and shoot date in writing before any work starts.'),
    ('Preview before publishing','You check the result and tell us about corrections before it goes live.'),
    ('Respect for your premises','We capture only the areas you approve and work around your business hours.')]),'commitment')

def embed(url,title,label,note='',poster=''):
    if poster: inner=(img(poster[2:],title,'poster-img') if poster.startswith('P:') else stock(poster,title,'poster-img'))+f'<button class="explore"><i class="fa-solid fa-play" aria-hidden="true"></i><span><b>{title}</b><small>{label}</small></span></button>'; cls='demo poster'
    else: inner=f'<button class="btn">{label}</button>'; cls='demo'
    return f'<div><div class="{cls}" data-embed="{url}" data-title="{title}">{inner}</div><h3 class="top">{title}</h3><p class="small">{note}</p></div>'
KUULA='https://kuula.co/share/collection/7fW2v?logo=0&amp;info=2&amp;fs=2&amp;vr=2&amp;sd=2&amp;thumbs=2'
def compare():
    return sec(head('Compare','360&deg; tour vs <span>3D Gaussian Splatting</span> '+keep('Third-party 3D sample: replace with our own or hide'),'Open both and move around to feel the difference.')+
    '<div class="grid g2">'+embed(KUULA,'360&deg; virtual tour','Open the 360&deg; tour','You move between fixed viewpoints and look around from each one.',UI)+
    embed('https://superspl.at/s?id=1e56ea8e','3D Gaussian Splatting','Open the 3D scene','You move freely through the space. Sample scene from SuperSplat, not made by PanoClick.','living')+'</div>','compare')
def gallery():
    items=[('https://superspl.at/s?id=cf17c487','Apartment','3D splat sample on SuperSplat'),
    ('https://superspl.at/s?id=fd9c8c0c','House','3D splat sample on SuperSplat'),
    ('https://my.matterport.com/show/?m=kPkBtjFmUuw','Hotel and restaurant','Hazlewood Castle, public 3D tour'),
    ('https://my.matterport.com/show/?m=L3JcB3ez1sR','Restaurant and club house','Public 3D tour')]
    return sec(head('Sample tours','Try tours of <span>different spaces</span> '+keep('Other companies’ samples: swap for our own tours before launch'),'These public samples were made by others. They show what a tour can feel like.')+
    '<div class="grid g2">'+''.join(embed(u,t,'Open sample',n,k) for (u,t,n),k in zip(items,('apt','living','hotelroom','restaurant')))+'</div>','samples')

SAMPLE_KEEP=keep('Other companies’ samples: swap for our own projects before launch')
def facts(rows): return '<dl class="facts">'+''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)+'</dl>'
def pcard(image,title,text,rows,url,label='View the 3D tour',extra=''):
    return (f'<article class="card project">{pic(title,'shot') or img(image,title)}<span class="tag">Sample</span><h3>{title}</h3><p>{text}</p>{facts(rows)}'
      f'<div class="actions"><a class="btn" href="{url}" target="_blank" rel="noopener">{label}</a>{extra}</div></article>')

# ---------- Home ----------
demo=[('04/Slide2.jpg','Bring designs to life','Walk buyers through a project before construction finishes.'),
('04/Slide3-scaled.jpg','Get better enquiries','People who have looked around arrive with clearer questions.'),
('04/Slide4-scaled.jpg','Help buyers decide','Show layout and finish clearly, from anywhere.')]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'svc_parts.py')).read())
body=hero('Step inside before you visit','Showcase Your Business <span>with Immersive Visual Solutions</span>',
 'Bring your space, products, and services to life with modern visual solutions.',
 img('03/Real-Estate-360-Virtual-Tour-Hero-Section-Fallback.png','Real estate 360° virtual tour'),
 [(FA('house'),'Real estate','360° tours'),(FA('location-dot'),'Google','Street View'),(FA('drone'),'Aerial','Drone 360°')],('#demo','See a live tour'))
WWD=[('virtual-tours.html','Real Estate 360° Virtual Tour','Let buyers explore your property anytime, anywhere with interactive 360° walkthroughs that feel like a real visit.','03/Buyer-Exploring-Property-on-Mobile-Device-1.jpg'),
('tour-3d.html','3D Virtual Tour','Real estate and spaces experienced in true 3D, with dollhouse view and floor plans.','03/Matterport-Dollhouse-View-Showing-Full-Property-Layout.png'),
('tour-aerial.html','Aerial 360° (Drone)','Capture your property, location, or project from above with immersive 360° aerial views that showcase scale, surroundings, and true perspective.','03/Drone-Capturing-360-Aerial-View-of-Large-Property.jpg'),
('google-street-view.html','Google Street View','Google Street View Trusted photography that lets customers see inside your business.','03/GSVP-Square-min.png'),
('google-business-view.html','Google Business View','Be seen on Google before customers even visit. Make your business discoverable and trustworthy.','03/Buisness-on-Google-Maps.png'),
('google-my-maps.html','Google My Maps','Custom Google Maps designed for your business, with locations, routes and details in one place.','03/mymaps-desktop.png'),
('animated-map.html','Animated Map','Turn locations and routes into an animated video story for presentations and marketing.','03/SUPER-DETAILED-3D-Map-1024x576.jpg'),
('product-360.html','Product 360','Interactive 360° product views that help customers inspect every detail.','03/ecommerce-360-product-view-1024x576.jpg'),
('digital-menu.html','Digital Menu &amp; Catalogue','A responsive web menu or an interactive page-flip menu, shared by link and QR code.','04/menu-flipbook-3d.jpg'),
('professional-photography.html','Professional Photography','Weddings, corporate events and launches, captured with clarity and emotion.','04/camera-setup-inside-studio.jpg')]
def svlink(h,t,d,im): return f'<a class="sv fit" href="{h}">{img(im,t,"")}<div><h3>{t}</h3><p>{d}</p></div></a>'
body+=viewer('What <span>we do</span>','Explore our range of visual and digital solutions designed to present your business in a more engaging way.',[svlink(*x) for x in WWD],'car','services').replace('<button type="button" data-v="list"','<button type="button" hidden data-v="list"')
TOUR='<div class="demo"><iframe src="https://kuula.co/share/collection/7fW2v?logo=0&amp;info=2&amp;fs=2&amp;vr=2&amp;sd=2&amp;thumbs=2" title="360 virtual tour demo" loading="lazy" allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer" allowfullscreen></iframe></div>'
body+=sec(head('Live example','Look around <span>for yourself</span>','Drag to turn and use the hotspots to move between rooms.')+TOUR,'demo')
BIZ=[('Real Estate','04/Rupayan-City.jpg'),('Hotel','https://nobili-design.com/storage/gallery/8226/lg/hotel-interior-design-hotel-interior-designer-nobili-design_18076603.webp'),('Restaurants','04/Bangladeshi-Restaurant.jpg'),('Events','04/Wedding-stage.jpg'),('Shops','04/Supershop.jpg'),('Corporate','04/cooperate-office-interior.jpg'),('Education','S:school'),('Healthcare','https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&w=900&q=80'),('Gym &amp; Fitness','https://cdn.panopticmotion.co.uk/wp-content/uploads/2018/01/01175910/Screenshot-2020-04-01-17.57.49-scaled.jpg'),('Travel and Cruises','https://i.ibb.co.com/fGvyL0J8/731072442-18091008527573773-6703075602882955902-n.jpg'),('Factory and Garments','https://www.navvis.com/hs-fs/hubfs/navvis-factory-tour-image1.jpg?width=8003&name=navvis-factory-tour-image1.jpg')]
def biz(t,p):
    im=stock(p[2:],t,'') if p.startswith('S:') else (f'<img src="{p}" alt="{t}" loading="lazy">' if p.startswith('http') else img(p,t,''))
    return f'<article class="bz">{im}<span>{t}</span></article>'
body+=viewer('Built for <span>different businesses</span>','Our solutions adapt to different industries and use cases.',[biz(*x) for x in BIZ],'car','industries').replace('<button type="button" data-v="list"','<button type="button" hidden data-v="list"')
DUO=[('sparkles','Better first impression','Show your place at its best before anyone visits.'),('hand-pointer','More engagement','People explore at their own pace and stay longer.'),('mobile-screen','Easy access for customers','Open it on any phone, tablet or computer.'),('gem','Modern brand image','Look current and trustworthy to every visitor.')]
body+=sec(head('Why it matters','Why virtual tour <span>matters</span>','These solutions are not just visuals: they help your business attract, engage, and convert customers.')+'<div class="split"><div class="media">'+img('03/Buyer-Exploring-Property-on-Mobile-Device-1.jpg','Buyer exploring a property on a tablet')+'</div><div class="copytext"><ul class="duolist">'+''.join(f'<li><i class="fa-duo fa-{ic}"></i><div><b>{t}</b><span>{d}</span></div></li>' for ic,t,d in DUO)+'</ul></div></div><div class="trio">'+''.join(f'<div><i class="fa-duo fa-{ic}"></i><h3>{t}</h3><p>{d}</p></div>' for ic,t,d in [('cube','Bring designs to life','Experience your vision in immersive 3D, before construction begins.'),('chart-line-up','Generate more leads','Capture buyer interest with engaging virtual tours that drive pre-sales.'),('user-tie','Empower buyer decisions','Give prospects the clarity they need to make informed decisions and move forward with confidence.')])+'</div>','matters')
body+=split(img('04/Virtual-Tour-Expert.jpg','Photographers setting up professional equipment in a living room'),'Why choose us','Why <span>choose us?</span>','We combine the right equipment, technical expertise, and practical approach to deliver high-quality visual solutions for your business.',['Professional-grade cameras and lenses for sharp, high-quality visuals','High-resolution output ready for web and marketing use','Stable and reliable setup for any environment','Focus on detail, lighting, and composition','Clean and modern editing style','Flexible solutions based on your requirements','~<b>Starting fresh, focused on quality:</b> we are building with a focus on delivering high-quality work and long-term value for every client.'],False,'choose')
body+=process()
body+=faq([('Which areas do you cover?','We currently work in Bangladesh only. Tell us your location and we will confirm travel details in the quotation.'),
('Do visitors need an app?','No. A tour opens in a web browser on a phone or computer.'),
('Can the tour go on our website?','Yes. We give you a link and embed code.'),
('How should we prepare?','Keep the space clean, well lit and accessible, and tell us about any areas that must not be photographed.')])
body+=cta('Ready to <span>show your space?</span>','Tell us about your location and we will suggest the right option.')
page('index.html','PanoClick | 360° Virtual Tours in Bangladesh','360 virtual tours, Google Street View, product 360 and digital menus for businesses in Bangladesh.',body)

# ---------- Virtual Tours ----------
body=hero('Virtual tours','Show the space, <span>not just photos.</span>',
 'A virtual tour lets people move through a property at their own pace, so they understand the layout before they travel to see it.',
 img('03/Real-Estate-360-Virtual-Tour-Hero-Section-Fallback.png','360 virtual tour of a property'),
 [(FA('house'),'Indoor','360° tour'),(FA('cube'),'Photoreal','3D splats'),(FA('drone'),'Outdoor','Aerial 360°')],('#real-estate','See the options'))
body+=sec(head('Our tour services','Choose the <span>kind of tour</span> you need')+hubblocks([('tour-3d.html','3D Virtual Tour','High-precision 3D tours with dollhouse view and floor plans.',img('03/Matterport-Dollhouse-View-Showing-Full-Property-Layout.png','3D virtual tour','thumb')),('tour-aerial.html','Aerial 360°','Drone-based 360° views that show scale and surroundings.',img('03/Drone-Capturing-360-Aerial-View-of-Large-Property.jpg','Aerial 360','thumb')),('google-street-view.html','Google Street View','Let customers see inside your place on Google Maps.',img('03/GSVP-Square-min.png','Google Street View','thumb'))]),'services')
body+=sec(head('Benefits','What a tour <span>does for you</span>')+cards([('Fewer wasted visits','Viewers check layout and condition online first.'),('Reach beyond your area','Buyers and guests in other districts or abroad can look around.'),('Always open','Your space can be viewed at any hour.'),('Easy to share','Send one link by WhatsApp, email or social media.')],4))
body+=split(img('03/360-Virtual-Tour-Interface-with-Navigation-Hotspots.jpg','Tour interface with navigation hotspots'),'Real Estate 360°','Walk from room <span>to room</span>','Linked 360° photos with hotspots. A practical choice for apartments, offices, hotels and showrooms.',['Hotspots and information labels','Works on phone, computer and VR headset','Floor plan available on request'],id='real-estate')
body+=split(img('03/Matterport-Dollhouse-View-Showing-Full-Property-Layout-1024x759.png','3D view of a full property layout'),'3D Gaussian Splatting','Move freely in <span>photoreal 3D</span>','A newer capture method that rebuilds a space in 3D from many images, so viewers are not limited to fixed standing points.',['Smooth free movement and fly-through','Natural look for reflections and fine detail','Web embed or video fly-through','Best for viewing; ask us if you need measurements'],True,'gaussian-splatting')
body+=split(img('03/Drone-Capturing-360-Aerial-View-of-Large-Property-1024x595.jpg','Drone capturing a large property'),'Aerial 360°','Show the <span>surroundings</span>','Drone panoramas show the plot, access roads and neighbourhood, useful for land, projects and resorts.',['Several viewpoints and heights','Can be linked into your indoor tour','Flights depend on location, weather and permission'],id='aerial')
body+=sec(head('Recent views','Examples of what <span>viewers see</span> '+SAMPLE_KEEP)+'<div class="grid g2 compact">'+pcard(None,'Apartment','A flat you can move through freely.',[('Type','Apartment'),('Use','Sale or rent'),('Format','3D splat, third party')],'https://superspl.at/s?id=cf17c487')+pcard(None,'House','A whole house as one 3D scene.',[('Type','House'),('Use','Sale or rent'),('Format','3D splat, third party')],'https://superspl.at/s?id=fd9c8c0c')+'</div>','views')
SECT_LINES={'tour-hotels.html':('Hotels and resorts','Rooms, restaurant and halls before booking.','hotelroom'),'tour-venues.html':('Venues and conference centres','Halls and layouts for organisers.','banquet'),
 'tour-showrooms.html':('Showrooms and retail','Displays open at any hour.','showroom'),'tour-real-estate.html':('Real estate','Flats and floors buyers can explore.','tower'),
 'tour-river-cruises.html':('River cruises','Cabins and decks, seen in advance.','launch'),'tour-businesses.html':('Businesses and offices','Workplaces, factories and institutions.','office'),'tour-cost.html':('Virtual tour cost','Price ranges and what changes them.','plan')}
body+=sec(head('By sector','Virtual tours for <span>your business</span>')+'<div class="sectorlist">'+''.join(f'<a href="{u}"><span class="sthumb">{stock(k,t,"")}</span><span class="stext"><b>{t}</b><small>{d}</small></span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>' for u,(t,d,k) in SECT_LINES.items())+'</div>','sectors')+compare()+gallery()+applications(full=True)
body+=sec(head('Price','What affects the <span>quotation</span>')+cards([('Size','Floor area and number of rooms or viewpoints.'),('Method','360° photos, Gaussian Splatting or drone.'),('Location','Travel within Bangladesh from Dhaka.'),('Extras','Floor plan, video, labels or website setup.')],4)+'<div class="actions center"><a class="btn alt" href="pricing.html">View pricing</a></div>')
body+=faq([('Which option should I choose?','360° tours suit most spaces. Choose Gaussian Splatting for free movement in 3D, and add aerial views when the surroundings matter.'),('How long does it take?','Typically a few days, depending on the size of the space. We state the expected date in your quotation.'),('Can furnished and empty spaces both be captured?','Yes. Tidy, well-lit spaces give the best result.'),('Can you add drone views later?','Yes, subject to location and flight permission.')])
body+=cta('Put your property <span>online in 360°</span>','Send us the size and location, and we will quote it.')
page('virtual-tours.html','Virtual Tours | PanoClick Bangladesh','360 virtual tours, 3D Gaussian Splatting and aerial 360 views in Bangladesh.',body)

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'services.py')).read())
# ---------- Pricing ----------
def table(rows):
    return '<div class="card price"><table>'+''.join(f'<tr><th scope="row">{a}</th><td>{b}</td></tr>' for a,b in rows)+'</table></div>'
body=f'<section class="hero cta"><div class="wrap stagger"><span class="pill">Pricing</span><h1>Priced to your <span>space</span></h1><p>No subscription. These are starting points; the final price is agreed with you after we understand the job.</p><div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a></div></div></section>'
body+=sec(head('Virtual tours','Indicative prices <span>by type of space</span> '+keep('Check every figure, or hide the price tables'),'360° virtual tour, one-time fee in BDT.')+table([
 ('Small shop, café or office (up to 1,000 sq ft)','from ৳8,000'),('Apartment or house','৳10,000 – 20,000'),('Commercial floor or showroom','৳15,000 – 35,000'),('Restaurant or community centre','৳15,000 – 40,000'),('Hotel or resort','৳40,000 – 150,000'),('Campus, chain or multiple locations','On discussion')]),'tour-prices')
body+=sec(head('Other services','Starting <span>prices</span> '+keep('Check every figure, or hide the price tables'))+table([
 ('3D Gaussian Splatting','from ৳20,000'),('Aerial 360° (drone)','from ৳10,000'),('Google Street View','from ৳6,000'),('Google My Maps','from ৳5,000'),('Product 360','from ৳800 per product'),('Digital menu or catalogue','from ৳5,000')]))
body+=sec(head('What decides the price','Every job is <span>quoted on its own</span>')+cards([('Size and complexity','Area, number of rooms and how they connect.'),('Location','Travel distance within Bangladesh.'),('Method','360° photos, 3D splats or drone.'),('Add-ons','Extras and website integration you choose.')],4))
body+=sec(head('Extra services','Add what <span>you need</span>','Priced on discussion, together with your quotation.')+cards([
 ('Custom tour theme or skin','Your logo, colours, menu and buttons inside the tour.'),('Landing page','A single page to present one project or property with its tour.'),('2D floor plan','A schematic plan to sit beside the tour.'),('Video fly-through','A short video made from your tour or 3D scene.'),('QR code display','Print-ready QR artwork for signboards, brochures and tables.'),('Hosting and updates','Keeping the tour online and changing it when your space changes.'),('Google Business Profile help','Set up or tidy your profile before Street View goes live.'),('Bangla and English labels','Tour hotspots and information in both languages.'),('Re-shoot after renovation','Refresh selected rooms without redoing everything.')])+
 '<div class="card band wide"><h3>Need a dedicated website?</h3><p>For a full website, visit our parent company, Infinitech Bangladesh.</p><div class="actions"><a class="btn" href="https://infinitech.com.bd/" target="_blank" rel="noopener">For dedicated website, visit infinitech.com.bd</a></div></div>','extras')
body+=process()
body+=faq([('Is there a monthly subscription?','No. Work is priced per job. Any ongoing hosting or updates are agreed separately.'),('Are these prices final?','No. They are indicative. You receive the final price in writing before work starts.'),('Is travel included?','Your quotation states any travel cost for your location.'),('Can I order only one service?','Yes. Extras are optional.')])
body+=cta('Tell us the job, <span>get the price</span>','Answer a few questions and we will prepare a quotation.')
page('pricing.html','Pricing | PanoClick Bangladesh','Indicative prices for virtual tours and visual services in Bangladesh.',body)

# ---------- About ----------
PROC=''.join(f'<li><b>{t}</b> {d}</li>' for t,d in PROCESS)
body=('<section class="doc"><div class="wrap"><article class="prose"><p class="eyebrow">About</p><h1>Helping Bangladesh <span>show its spaces.</span></h1>'
 '<p class="lead">PanoClick creates virtual tours, Google visibility and visual content for businesses across Bangladesh.</p>'
 '<h2>Who we are</h2><p>PanoClick is a virtual tour company in Bangladesh. We help homes, hotels, restaurants, showrooms, clinics, schools and offices let people look around before they visit. Our work includes 360° and 3D virtual tours, aerial 360° with drones, Google Street View and Google My Business, Google My Maps, animated maps, product 360 views, digital menus and catalogues, and professional photography.</p>'
 '<h2>What we stand for</h2><p>We keep presentation simple and honest.</p><ul><li><b>Show it as it is.</b> Visitors should find the space they saw online.</li><li><b>Make it easy to open.</b> Links that work on the phones people already use.</li><li><b>Explain before we charge.</b> Scope and price are clear from the start.</li></ul>'
 '<h2>How we work</h2><p>Our work starts at your location in Bangladesh. We plan the viewpoints with you, shoot when the space is ready, then edit and check everything before you see it.</p><ul><li>A visit time that suits your business hours</li><li>Lighting and viewpoints planned before shooting</li><li>You review the result before it is published</li><li>One point of contact from booking to delivery</li></ul>'
 '<h2>From first call to live link</h2><ol>'+PROC+'</ol>'
 '<h2 id="parent">Our parent company</h2><p>PanoClick is a company of Infinitech Bangladesh. PanoClick looks after tours, maps and visual content. When you need a dedicated website around them, Infinitech is the place to go. <a href="https://infinitech.com.bd/" target="_blank" rel="noopener">Visit infinitech.com.bd</a></p>'
 '<h2>Work with PanoClick</h2><p>Tell us what you would like people to see. <a href="contact.html#quote">Get a quotation</a> or write to <a href="mailto:contact@panoclick.com">contact@panoclick.com</a>.</p></article></div></section>')
page('about.html','About PanoClick | A company of Infinitech Bangladesh','PanoClick is a virtual tour company in Bangladesh, part of Infinitech Bangladesh.',body)

# ---------- Contact ----------
body=('<section class="hero cta"><div class="wrap stagger"><span class="pill">Contact</span><h1>Let\u2019s talk about <span>your space</span></h1><p>Send a quick message, or answer a few questions to get a quotation.</p>'
 '<div class="seg" role="tablist"><button role="tab" data-mode="contact" aria-selected="true">Contact</button><button role="tab" data-mode="quote" aria-selected="false">Quotation</button></div></div></section>')
body+=sec('<div class="contact"><div class="card band" id="quote"><div id="forms"><noscript>Please call or email us.</noscript></div></div><aside class="card band sidebar">'
 +img('03/questions-illustration.svg','','illus')+f'<h3>Reach us directly</h3><p><a href="tel:+8801836969709">{TEL}</a></p><p><a href="mailto:{MAIL}">{MAIL}</a></p><p>{ADDR}</p><p><a class="link" href="{MAP}" target="_blank" rel="noopener">Open in Google Maps</a></p></aside></div>')
ICONS={'mail':'fa-solid fa-envelope','whatsapp':'fa-brands fa-whatsapp','facebook':'fa-brands fa-facebook','youtube':'fa-brands fa-youtube','x':'fa-brands fa-x-twitter','instagram':'fa-brands fa-instagram'}
def ico(k): return f'<span class="sico i-{k}"><i class="{ICONS[k]}" aria-hidden="true"></i></span>'
def social(k,name,handle,url=''):
    inner=f'{ico(k)}<div><h3>{name}</h3><small>{handle}</small></div>'
    if url: return f'<a class="card social i-{k}" href="{url}"{"" if url.startswith("mailto") else " target=_blank rel=noopener"}>{inner}</a>'
    return f'<div class="card social i-{k}">{inner}{keep("Add the real profile link, or remove this card")}</div>'
body+=sec(head('Follow and message','Find us <span>online</span>')+'<div class="grid">'
 +social('mail','Email',MAIL,'mailto:'+MAIL)
 +social('whatsapp','WhatsApp','+880 1700-000000',WA)
 +social('facebook','Facebook','LgBangla','https://facebook.com/LgBangla')
 +social('youtube','YouTube','Handle to be added')
 +social('x','X / Twitter','Handle to be added')
 +social('instagram','Instagram','Handle to be added')+'</div>','social')
body+=faq([('What is the fastest way to reach you?','Call us on '+TEL+', or email '+MAIL+'.'),
('How do I get a quotation?','Choose Quotation above, pick your services and answer the questions. It takes a few steps.'),
('Is the quotation free?','Yes. Asking for a price has no cost and no obligation.'),
('Which areas do you serve?','We currently serve Bangladesh only.'),
('Where is your office?',ADDR+'.'),
('Do you also build websites?','For a dedicated website, visit our parent company at infinitech.com.bd.')])
body+=sec('<div class="demo" data-embed="https://maps.google.com/maps?q=BTI+Premier+Plaza,+Cha-90/A,+Dhaka+1212&amp;output=embed" data-title="Office location"><button class="btn">Show our office on the map</button></div>')
body+=f'<script src="{ver("assets/js/forms.js")}" defer></script>'
body+='<section class="cta"><div class="wrap"><p class="eyebrow">Based in</p><h2>Dhaka, Bangladesh</h2><p>Serving clients across Bangladesh</p></div></section>'
page('contact.html','Contact &amp; Quotation | PanoClick','Contact PanoClick or request a quotation for virtual tours and visual services in Bangladesh.',body)

# ---------- Virtual tour sector pages (block order follows panorastudio.com) ----------
HAZ='https://my.matterport.com/show/?m=kPkBtjFmUuw'; CLUB='https://my.matterport.com/show/?m=L3JcB3ez1sR'
S1='https://superspl.at/s?id=1e56ea8e'; S2='https://superspl.at/s?id=cf17c487'; S3='https://superspl.at/s?id=fd9c8c0c'
PRICE_KEEP=keep('Check every figure, or hide the price table')
def crumb(label): return f'<p class="crumb"><a href="virtual-tours.html">Virtual tour</a> / {label}</p>'
POSTER={'Hotels':'I_HOTEL','Venues':'I_HALL','Showrooms &amp; retail':'I_UI','Real estate':'I_PHONE','River cruises':'I_PHONE2','Businesses &amp; offices':'I_CAM','Pricing':'I_HOTEL'}
def thero(label,h1,lead,buttons,url,title,note,explore,eyebrow=''):
    poster=img(globals()[POSTER[label]],title,'poster-img')
    return (f'<section class="hero vhero"><div class="wrap"><div class="vtop"><p class="eyebrow">{eyebrow or "Virtual tour for "+label.lower()}</p>{crumb(label)}</div>'
      f'<div class="vcols"><div class="stagger"><h1>{h1}</h1><p class="lead">{lead}</p><div class="actions">{buttons}</div></div>'
      f'<figure class="feature-tour"><div class="demo poster" data-embed="{url}" data-title="{title}">{poster}<button class="explore"><i class="fa-solid fa-play" aria-hidden="true"></i><span><b>{title}</b><small>{explore}</small></span><i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></button></div>'
      f'<figcaption><span>{note}</span><a class="link" href="{url}" target="_blank" rel="noopener">Open in a new tab <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a></figcaption></figure></div>'
      '<p class="closer"><a href="#look">Take a closer look <i class="fa-solid fa-arrow-down" aria-hidden="true"></i></a></p></div></section>')
def stats(items,area='',side='',note=''):
    if area: side=f'<p class="eyebrow">Service area</p><p class="vnames">{area}</p>'
    if not side: side='<p class="eyebrow">Good to know</p>'
    return (f'<section class="vband" id="look"><div class="wrap vrow"><div class="vstats">'+''.join(f'<div><b>{v}</b><small>{t}</small></div>' for v,t in items)+
      f'</div><div class="vside">{side}<p class="vnote">{note}</p></div></div></section>')
def names(label,items):
    return f'<p class="eyebrow">{label} '+keep('Placeholder names: add real clients with permission, or hide this list')+'</p><p class="vnames">'+' · '.join(f'<span>{x}</span>' for x in items)+'</p>'
def why(h2,items):
    return sec(head('Why',h2)+cards(items,4)+'<div class="actions center"><a class="btn" href="contact.html">Schedule a call</a></div>','benefits')
def portfolio(h2,cards_html,cols,line='',button=None):
    out=head('Portfolio',h2+' '+SAMPLE_KEEP)+f'<div class="grid g{cols}">'+''.join(cards_html)+'</div>'
    if line: out+=f'<p class="noteline">{line}</p>'
    if button: out+=f'<div class="actions center"><a class="btn alt" href="{button[1]}">{button[0]}</a></div>'
    return sec(out,'tours')
def numlist(items): return '<ol class="numlist">'+''.join(f'<li><b>{i:02}</b><div><h3>{t}</h3><p>{d}</p></div></li>' for i,(t,d) in enumerate(items,1))+'</ol>'
def factors(extra):
    return [('Size and complexity','The floor area and how many viewpoints are needed to cover it well.'),
      ('Number of spaces and floors',f'Each floor, outdoor area and {extra} adds capture and editing time.'),
      ('Travel distance','Travel from Dhaka to your location in Bangladesh, shown in the quotation.'),
      ('Add-ons and integrations','Floor plan, Google Street View, website embed, labels or drone views.'),
      ('Hosting and service','Online hosting and later changes, agreed separately. There is no compulsory subscription.')]
def pricing(h2,intro,extra,ptitle,tiers):
    t=''.join(f'<div class="card tier"><p>{a}</p><b>{b}</b></div>' for a,b in tiers)
    return sec(head('Pricing',h2,intro)+numlist(factors(extra))+
      f'<div class="indication"><p class="eyebrow">Price indication</p><h3>{ptitle} {PRICE_KEEP}</h3><div class="grid g3 top">{t}</div>'
      '<p class="noteline">You receive a fixed quotation in writing. We do not bill by the hour.</p>'
      '<div class="actions center"><a class="btn alt" href="pricing.html">See all prices and terms</a></div></div>','price')
def how(h2,shoot):
    return sec(head('How it works',h2)+steps([('Intake and planning','We confirm the areas, the purpose, the price and a shoot date in writing.'),
      ('On-site capture',shoot),('Processing and quality check','We stitch, correct and label the views, then check every connection.'),
      ('Delivery and sharing','You review a preview. After approval you get a link and an embed code.'),
      ('Ongoing updates','When a room changes, we can re-shoot only that part.')]),'process')
def tfaq(label,items):
    return sec(head('FAQ',f'Questions about a <span>virtual tour for {label}</span>')+'<div class="faq">'+''.join(f'<details class="card"><summary>{q}</summary><p>{a}</p></details>' for q,a in items)+'</div>','faq')
def related(h2,items):
    return sec(head('Related',h2)+'<div class="grid g4">'+''.join(f'<article class="card rel">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p><a class="link" href="{u}">{b} <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a></article>' for i,(t,d,b,u) in enumerate(items,1))+'</div>','related')
def start(h2,thing):
    return (f'<section class="cta"><div class="wrap"><p class="eyebrow">Get started</p><h2>{h2}</h2><p>Send us the location and size. Asking for a price is free and carries no obligation.</p>'
      f'<div class="actions"><a class="btn" href="contact.html#quote">Request a quote for your {thing}</a></div></div></section>')
def quote_btns(thing,see): return f'<a class="btn" href="contact.html#quote">Request a quote for your {thing}</a><a class="btn alt" href="#tours">{see}</a>'

REL={'hotels':('Virtual tour for hotels','Rooms, restaurant and halls guests can check before booking.','View hotels','tour-hotels.html'),
 'venues':('Virtual tour for venues','Halls and layouts organisers can check online.','View venues','tour-venues.html'),
 'show':('Virtual showroom','Your display, open to customers who cannot visit today.','View showrooms','tour-showrooms.html'),
 're':('Virtual tour for real estate','Flats and floors that buyers can explore from anywhere.','View real estate','tour-real-estate.html'),
 'river':('Virtual tour for river cruises','Cabins and decks passengers can see in advance.','View river cruises','tour-river-cruises.html'),
 'biz':('Virtual tour for businesses','Offices, factories and institutions.','View businesses','tour-businesses.html'),
 'splat':('3D Gaussian Splatting','Move freely through a scanned space.','View 3D scanning','studio.html'),
 'cost':('What does a virtual tour cost?','Price ranges and what changes them.','View pricing','tour-cost.html'),
 'rooms':('Add-on: one tour per room type','A short tour for each room category.','View the add-on','pricing.html#extras')}
def rel(*k): return [REL[x] for x in k]

I_HOTEL='03/Real-Estate-360-Virtual-Tour-Hero-Section-Fallback.png'; I_HALL='03/screen_3D_models-1200x594-1-1024x507.jpg'
I_UI='03/360-Virtual-Tour-Interface-with-Navigation-Hotspots.jpg'; I_PHONE='03/Buyer-Exploring-Property-on-Mobile-Device-1.jpg'
I_PHONE2='03/Buyer-Exploring-Property-on-Mobile-Device.jpg'; I_CAM='04/camera-setup-inside-studio.jpg'
I_EXP='04/Virtual-Tour-Expert-1024x694.jpg'; I_SLIDE='04/Slide2.jpg'
def F(fmt,shows,by='Third party'): return [('Format',fmt),('Shows',shows),('Made by',by)]
def out(file,title,desc,*blocks): page(file,title+' | PanoClick Bangladesh',desc,''.join(blocks))
AREA='Dhaka and locations across Bangladesh'
NAMES=lambda w,n:[f'{w} name {i}' for i in range(1,n+1)]

# Hotels
lead='Guests and event planners can look through your rooms, lobby, restaurant and facilities on any device before they book.'
out('tour-hotels.html','Virtual tour for hotels',lead,
 thero('Hotels','Virtual tour for <span>hotels</span>',lead,quote_btns('hotel','View hotel tours'),HAZ,'Hazlewood Castle hotel','Public 3D sample, not made by PanoClick.','Explore this hotel'),
 stats([('360°','rooms, lobby and grounds'),('4–6 hours','to capture an average hotel'),('3–7 days','from shoot to live tour')],side=names('Hotels on this site',NAMES('Hotel',5)),note='Typical times. They vary with the size of the property and the number of room types.'),
 why('What does a virtual tour for <span>hotels deliver?</span>',[('Clearer view before booking','Guests judge whether the room fits before they reserve.'),('Stronger event sales','Planners get one link for halls and meeting rooms.'),('Visible in Google','Street View imagery can appear on your Google Maps listing.'),('Easy to share','Send the link to everyone involved in the decision.')]),
 portfolio('Hotel tours <span>to explore</span>',[pcard(I_HOTEL,'Castle hotel','A hotel and restaurant, room by room.',F('3D tour','Hotel and restaurant'),HAZ),
   pcard(I_HALL,'Restaurant and club house','Dining and social areas as guests would see them.',F('3D tour','Dining areas'),CLUB),
   pcard(I_UI,'360° tour with hotspots','Fixed viewpoints linked by hotspots.',F('360° photos','General space','PanoClick demo'),KUULA),
   pcard(I_SLIDE,'3D interior scene','Move freely through a scanned interior.',F('3D splat','Interior'),S1)],2,
   'Resorts, guest houses, serviced apartments and restaurants can be captured the same way.',('View all tour samples','virtual-tours.html#samples')),
 pricing('How much does a virtual tour <span>for a hotel cost?</span>','The price follows the size of the property and what you add to the tour.','room type','Prices for hotels',[('A guest house or a few rooms','৳25,000 – 50,000'),('An average hotel or resort','৳40,000 – 150,000'),('A hotel group','On request')]),
 how('Virtual tour for hotels: <span>how it works</span>','We capture rooms, halls and grounds at times that do not disturb guests.'),
 tfaq('hotels',[('Does the hotel need to be empty or closed?','No. We work room by room and agree times that suit your guests.'),('Does every room need to be captured?','Usually one room of each type, plus the shared areas.'),('Can the tour be used with booking platforms?','It works on your own website and as a shared link. Whether a platform accepts it depends on that platform.'),('What happens after a renovation?','We re-shoot only the areas that changed.'),('How does it help event planners compare hotels?','They can check hall layouts and access before arranging a visit.'),('How long does it take?','An average hotel takes about 4–6 hours to capture. The tour is usually live 3–7 days later.'),('What decides the price?','Mainly the floor area, the number of spaces and the add-ons.'),('Will it bring more bookings?','We cannot promise a figure. A tour answers questions guests would otherwise have before booking.')]),
 related('More for <span>hotels and venues</span>',rel('venues','river','rooms','cost')),
 start('Your hotel, <span>professionally presented</span>','hotel'))

# Venues
lead='Organisers can check your halls, stage and layouts online before they travel for a site visit.'
out('tour-venues.html','Virtual tour for venues',lead,
 thero('Venues','Virtual tour for <span>venues</span>',lead,quote_btns('venue','View venue tours'),CLUB,'Restaurant and club house','Public 3D sample, not made by PanoClick.','Explore this venue'),
 stats([('360°','halls, entrances and parking'),('½ to 1 day','to capture a convention centre'),('3–7 days','from shoot to live tour')],side=names('Venues on this site',NAMES('Venue',5)),note='Typical times. They vary with the number and size of halls.'),
 why('What does a virtual tour for <span>venues deliver?</span>',[('Explore before the site visit','One link shows the spaces to every decision maker.'),('Reach organisers abroad','Families and companies outside Bangladesh can look around first.'),('Works with your website','Embed the tour beside your hall details and enquiry form.'),('Plan the layout','Planners see entrances, pillars and stage position, with capacity shown as labels.')]),
 portfolio('Venue tours <span>to explore</span>',[pcard(I_HALL,'Club house','Function and dining spaces in one tour.',F('3D tour','Club house'),CLUB),
   pcard(I_HOTEL,'Castle venue','Halls and rooms of a hotel venue.',F('3D tour','Hotel venue'),HAZ),
   pcard(I_UI,'360° tour with hotspots','Jump between spaces through hotspots.',F('360° photos','General space','PanoClick demo'),KUULA),
   pcard(I_CAM,'3D house scene','A free-movement scene of a building.',F('3D splat','House'),S3)],2,
   'Community centres, banquet halls and training centres suit the same approach.',('View all tour samples','virtual-tours.html#samples')),
 pricing('How much does a virtual tour <span>for a venue cost?</span>','The price follows the number of halls, their size and the add-ons.','hall','Prices for venues',[('A single hall or community centre','৳15,000 – 40,000'),('A convention centre','৳40,000 – 120,000'),('A venue group','On request')]),
 how('How the venue tour <span>process works</span>','We capture each hall when it is clean and set up, between your bookings.'),
 tfaq('venues',[('Can you show a hall in different setups?','Yes, if each setup is arranged on a shoot day.'),('Can it work with event planning software?','Ask us. It depends on whether that software accepts an external link or embed.'),('How long does a convention centre take?','Usually half a day to a full day, depending on the number of halls.'),('Can planners measure distances in the tour?','Only with formats that support measuring. Tell us if you need it.'),('How does the tour help planners compare venues?','They see size, entrances and layout without visiting each one.'),('Can planners see room capacity?','Yes, we can add the figures you give us as labels.'),('What does a venue tour cost?','See the ranges above. Your written quotation is the final price.'),('How soon is the tour online?','Usually 3–7 days after the shoot, once you approve the preview.')]),
 related('More <span>virtual tours</span>',rel('hotels','river','rooms','cost')),
 start('Your venue, <span>professionally presented</span>','venue'))

# Showrooms
lead='Customers can walk through your showroom, shop or studio at any hour and arrive knowing what they want.'
out('tour-showrooms.html','Virtual showroom for retail',lead,
 thero('Showrooms &amp; retail','Virtual showroom for <span>retail</span>',lead,quote_btns('showroom','View showroom tours'),KUULA,'360° sample tour','PanoClick’s general 360° demo.','Explore this showroom'),
 stats([('360°','displays and aisles'),('2–4 hours','to capture an average showroom'),('3–7 days','from shoot to live tour')],side=names('Showrooms on this site',NAMES('Brand',4)),note='Typical times. They vary with the floor area and the number of display zones.'),
 why('What does a virtual showroom <span>deliver for your business?</span>',[('Experience before the visit','Customers come in with a clearer idea of what they want.'),('Wider reach','Buyers in other districts can browse and share the link.'),('Interactive info points','Add text, video or product links on the items you choose.'),('Visible in Google','Street View imagery can show your space in Maps and Search.')]),
 portfolio('A virtual showroom <span>to explore</span>',[pcard(I_UI,'Showroom-style 360° tour','See how hotspots guide a visitor through a space.',[('Type','360° tour'),('Sector','Retail example'),('Tour','Linked viewpoints')],KUULA,'Explore the showroom','<a class="btn alt" href="virtual-tours.html#samples">View all samples</a>')],1),
 pricing('How much does a <span>virtual showroom cost?</span>','The price follows the floor area, the display zones and the hotspots you want.','display zone','Prices for showrooms',[('A small shop or studio (to 1,000 sq ft)','from ৳8,000'),('A showroom','৳15,000 – 35,000'),('Several outlets','On request')]),
 how('Virtual showroom: <span>how it works</span>','We capture the floor when displays are arranged, preferably at a quiet hour.'),
 tfaq('showrooms',[('Can we add product details or links?','Yes. Hotspots can open information or a product page.'),('What if the layout or collection changes?','We re-shoot the changed areas.'),('Must the shop close during the shoot?','Usually not, though a quiet time gives a cleaner result.'),('Can the tour appear on our Google listing?','Street View images can be published to your Google Business Profile. Google decides how they appear.'),('How soon does the tour go live?','Usually 3–7 days after the shoot, once you approve the preview.'),('What does it cost?','From ৳8,000 for a small shop. See the ranges above.'),('Does it work on a phone?','Yes. It opens in the browser, with no app to install.')]),
 related('More <span>virtual tours</span>',rel('biz','re','splat','cost')),
 start('Your showroom, <span>professionally presented</span>','showroom'))

# Real estate
lead='Buyers and tenants can shortlist online and visit only the properties that suit them.'
out('tour-real-estate.html','Virtual tour for real estate',lead,
 thero('Real estate','Virtual tour for <span>real estate</span>',lead,quote_btns('property','View property tours'),S2,'Apartment 3D scene','Sample from SuperSplat, not made by PanoClick.','Explore this property'),
 stats([('360°','rooms and balconies'),('1–2 hours','to capture an average flat'),('3–7 days','from shoot to live tour'),('All BD','service area')],AREA,note='Typical times. They vary with the unit size and the number of floors.'),
 why('What does a virtual tour for <span>real estate deliver?</span>',[('More targeted viewings','Buyers check the layout first, so fewer visits are wasted.'),('Reach beyond the city','Non-resident Bangladeshis and investors can view from abroad.'),('Floor plan option','A simple plan can sit beside the tour.'),('Stand out in listings','Give people more than a few photos to look at.')]),
 portfolio('Property tours <span>to explore</span>',[pcard(I_PHONE,'Apartment','A flat you can move through freely.',[('Type','Apartment'),('Use','Sale or rent'),('Format','3D splat, third party')],S2),
   pcard(I_PHONE2,'House','A whole house as one 3D scene.',[('Type','House'),('Use','Sale or rent'),('Format','3D splat, third party')],S3)],2,
   'Flats, houses, offices, shops and projects under construction (model units) can all be captured.',('View the full portfolio','virtual-tours.html#samples')),
 pricing('How much does a virtual tour <span>for real estate cost?</span>','The price follows the unit size and how many units or floors you want shown.','balcony or rooftop','Prices for properties',[('An apartment or house','৳10,000 – 20,000'),('A commercial floor','৳15,000 – 35,000'),('A project or several units','On request')]),
 how('Virtual tour for real estate: <span>how it works</span>','We capture the unit once it is tidy and ready to be seen.'),
 tfaq('real estate',[('Can it be added to property listing sites?','You can share the link. Whether a site embeds it depends on that site.'),('How quickly is the tour ready?','An average flat takes 1–2 hours to capture, and the tour is usually ready in 3–7 days.'),('Is a floor plan included?','It is an optional extra.'),('Empty or furnished?','Both work. A furnished model unit usually presents better.'),('Can buyers measure distances?','Only with formats that support measuring. Tell us if you need it.'),('What does it cost?','৳10,000 – 20,000 is typical for a flat or house.'),('Does it bring more serious viewings?','Visitors who have seen the layout tend to ask more specific questions. We do not promise a figure.')]),
 related('More <span>virtual tours</span>',rel('biz','show','splat','cost')),
 start('Your property, <span>professionally presented</span>','property'))

# River cruises
lead='Passengers and travel agents can explore cabins, dining, lounge and sun deck on any device.'
out('tour-river-cruises.html','Virtual tour for river cruises',lead,
 thero('River cruises','Virtual tour for <span>river cruises</span>',lead,quote_btns('vessel','View the vessel tour'),KUULA,'360° sample tour','PanoClick’s general demo. A vessel sample will be added.','Step on board'),
 stats([('360°','cabins, decks and dining'),('No trips lost','we capture while docked'),('3–7 days','from shoot to live tour')],note='Typical times. They vary with the number of decks and cabin types.'),
 why('What does a virtual tour for <span>river cruises deliver?</span>',[('Direct bookings','Passengers book on your own page with more confidence.'),('Help for travel agents','Agents show the exact cabin type with one link.'),('Fewer mismatches','Guests know the cabin size and deck layout beforehand.'),('Visible in Google','Imagery can support your Google Maps listing.')]),
 portfolio('A vessel tour <span>to explore</span>',[pcard(I_PHONE2,'Vessel project slot','A cruise vessel or launch tour will be shown here. Until then, open the general demo.',[('Cabins','To be added'),('Decks','To be added'),('Home ghat','To be added')],KUULA,'Step on board','<a class="btn alt" href="virtual-tours.html#samples">View all samples</a>')],1),
 pricing('How much does a virtual tour <span>for a river vessel cost?</span>','The price follows the decks, the cabin types and where the vessel is docked.','deck or cabin type','Prices for vessels',[('A few cabins or one deck','৳20,000 – 40,000'),('A full vessel','৳40,000 – 150,000'),('A fleet','On request')]),
 how('Virtual tour for river cruises: <span>how it works</span>','We capture during a layover or maintenance stop, so trips are not interrupted.'),
 tfaq('river cruises',[('Must the vessel leave service?','No. We work while it is docked.'),('Does every cabin need capturing?','Usually one cabin of each category.'),('Can travel agents and booking platforms use it?','Agents can use the link. Platforms decide whether they embed it.'),('What happens after a refit?','We re-shoot the changed areas.'),('How does it help travel agents?','They can show the vessel while the customer is still deciding.'),('How soon is the tour online?','Usually 3–7 days after the shoot, once you approve the preview.'),('What does it cost?','From ৳20,000. You receive a fixed quotation.'),('Can passengers preview the vessel before booking?','Yes, from your website or a shared link.')]),
 related('More <span>virtual tours</span>',rel('hotels','venues','cost','splat')),
 start('Your vessel, <span>professionally presented</span>','vessel'))

# Businesses
lead='Customers, partners and job candidates can look around your office, factory or institution before they arrive.'
out('tour-businesses.html','Virtual tour for businesses',lead,
 thero('Businesses &amp; offices','Virtual tour for <span>businesses</span>',lead,quote_btns('business','View the business tour'),S1,'Interior 3D scene','Sample from SuperSplat, not made by PanoClick.','Explore this building'),
 stats([('360°','workspaces and reception'),('2D floor plan','available from the same visit'),('3–7 days','from shoot to live tour')],AREA,note='Typical times. They vary with the area, floors and number of locations.'),
 why('What does a virtual tour <span>deliver for your business?</span>',[('Visitors see the site first','Clients know the place before the meeting.'),('Show candidates the workplace','Job applicants see where they would work.'),('Floor plan option','A plan helps people find their way.'),('Multiple locations','Link branches into one experience.')]),
 portfolio('A business location <span>to explore</span>',[pcard(I_CAM,'Interior scene','An interior captured as a free-movement 3D scene.',[('Type','Interior'),('Sector','Business example'),('Tour','3D splat, third party')],S1,'Explore the building','<a class="btn alt" href="virtual-tours.html#samples">View all samples</a>')],1,
   'Offices, production floors, warehouses, clinics and schools can be captured.'),
 pricing('How much does a virtual tour <span>for a business cost?</span>','The price follows the area, the floors and the number of locations.','restricted zone to plan around','Prices for businesses',[('A small office','from ৳8,000'),('Business premises','৳15,000 – 40,000'),('Multiple premises','On request')]),
 how('The process for a <span>business virtual tour</span>','We capture only approved areas and work around your office hours.'),
 tfaq('businesses',[('How soon is it online?','Usually 3–7 days after the shoot, once you approve the preview.'),('Does the shoot disturb work?','We plan around your hours and move area by area.'),('Can we use it on our website and job adverts?','Yes, as a link or embed.'),('Do you make floor plans?','As an optional extra.'),('Does it work on mobile?','Yes, in the phone browser.'),('What does it cost?','From ৳8,000 for a small office.'),('Can you cover several locations?','Yes. Each is quoted and can be linked together.')]),
 related('More <span>virtual tours</span>',rel('show','re','splat','cost')),
 start('Your business, <span>professionally presented</span>','business'))

# Cost guide
kinds=[('Small location','A shop, café or office up to 1,000 sq ft.','from ৳8,000'),('House or flat','A home for sale or rent.','৳10,000 – 20,000'),('Commercial property','An office or commercial floor.','৳15,000 – 35,000'),('Larger commercial property','Several floors or a large site.','On request'),('Showroom or retail space','Display areas with product hotspots.','৳15,000 – 35,000'),('Hotel or resort','Room types and shared areas.','৳40,000 – 150,000'),('Convention centre','Halls, foyers and parking.','৳40,000 – 120,000'),('Chain or multiple locations','Branches linked together.','On request')]
EXTRA=[('2D floor plan','A schematic plan beside the tour.','from ৳3,000'),('Google Street View linking','Views published to your Google listing.','from ৳6,000'),('Website or software integration','Embedding in your site or another system.','On request'),('Hosting and service','Keeping the tour online and supported.','On request'),('Re-shoot after renovation','Only the changed areas are captured again.','On request')]
def pgrid(items,cols): return f'<div class="grid g{cols}">'+''.join(f'<article class="card kind">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p><b>{pr}</b></article>' for i,(t,d,pr) in enumerate(items,1))+'</div>'
QB='<div class="actions center"><a class="btn" href="contact.html#quote">Request a quote</a></div>'
body=thero('Pricing','How much does a <span>virtual tour cost?</span>','A small location starts at ৳8,000. The price covers planning, the site visit, editing and a tour link. Travel and extras are listed in your quotation.','<a class="btn" href="contact.html#quote">Request a quote</a><a class="btn alt" href="#types">View prices per type</a>',HAZ,'Castle hotel tour','Public 3D sample, not made by PanoClick.','Explore this hotel','Virtual tour cost')
body+=stats([('৳8,000','from, small location'),('৳40k–150k','average hotel or resort'),('3–7 days','from shoot to live tour'),('Fixed','written quotations')],side='<p class="eyebrow">Price indication '+PRICE_KEEP+'</p><p class="vnames">One-time fee in BDT</p>',note='Typical prices and times. They vary with size and layout.')
body+=sec(head('Prices','Prices per <span>type of location</span> '+PRICE_KEEP,'One-time fee in BDT.')+pgrid(kinds,4)+QB,'types')
body+=sec(head('Factors','What determines <span>the price?</span>','Every quotation includes planning, capture, editing and delivery. These five points change the figure.')+numlist(factors('outdoor area')),'factors')
body+=sec(head('Pricing approach','Why no <span>hourly rate?</span>')+table([('Fixed quotation','Always'),('Reply to your request','Usually 1–2 working days'),('Tour online','Usually 3–7 days after the shoot')])+
  '<p class="noteline">You agree one price for a defined result, so a longer visit does not change your bill. Not sure which format you need? <a class="link" href="virtual-tours.html#compare">Compare 360° and 3D</a>.</p>'+QB,'approach')
body+=sec(head('Optional extras','Add if <span>you need</span>','Choose only what is useful for your location. '+PRICE_KEEP)+pgrid(EXTRA,3),'optional')
body+=faq([('What does a hotel tour cost?','Usually ৳40,000 – 150,000, depending on size and room types.'),('Are there recurring costs?','There is no compulsory subscription. Hosting or updates are agreed separately.'),('How are renovation updates priced?','By the areas that need to be captured again.'),('How is a 3D tour different from 360° photos?','360° photos move between fixed viewpoints. 3D splats let you move freely through the space.'),('How fast do you send a quotation?','Usually within 1–2 working days of receiving your details through the quotation form.'),('What changes the price most?','Floor area, the number of spaces and the add-ons.'),('What do you need to prepare a quote?','Location, approximate size, type of space and what you want to use the tour for.'),('How long until the tour is live?','Usually 3–7 days after the shoot.')])
body+=sec(head('By sector','Tours <span>per sector</span>')+'<div class="grid g4">'+''.join(f'<article class="card rel">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p><a class="link" href="{u}">View <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a></article>' for i,(t,d,u) in enumerate([('Hotels','Rooms and facilities.','tour-hotels.html'),('Venues','Halls and layouts.','tour-venues.html'),('Real estate','Flats and floors.','tour-real-estate.html'),('Showrooms','Displays and aisles.','tour-showrooms.html')],1))+'</div>','sectors')
body+='<section class="cta"><div class="wrap"><h2>Your location, <span>professionally presented</span></h2><p>Tell us about it and we will send a fixed quotation.</p><div class="actions"><a class="btn" href="contact.html#quote">Request a quote</a></div></div></section>'
page('tour-cost.html','Virtual tour cost | PanoClick Bangladesh','What a virtual tour costs in Bangladesh and what decides the price.',body)

# ---------- Organizations and Press ----------
def plain_hero(pill,h1,text): return f'<section class="hero cta"><div class="wrap stagger"><span class="pill">{pill}</span><h1>{h1}</h1><p>{text}</p></div></section>'
def org(mark,name,role,text,tag,url=''):
    link=f'<a class="link" href="{url}" target="_blank" rel="noopener">Visit website <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>' if url else ''
    return f'<article class="card"><div class="orghead"><span class="logo">{mark}</span><div><h3>{name}</h3><small>{role}</small></div></div><p>{text}</p><span class="tag">{tag}</span>{link}</article>'
body=plain_hero('Organizations','The <span>organisations</span>','Who is behind PanoClick, and who we work with.')
body+=sec('<h2>Core organisations</h2><div class="grid g2 top">'+org('P','PanoClick','Virtual tours and visual content','360° tours, Google Street View, maps, product views and digital menus across Bangladesh.','Studio')+org('I','Infinitech Bangladesh','Parent company','The parent company of PanoClick, and the place to go for a dedicated website.','Parent','https://infinitech.com.bd/')+'</div>')
body+=sec('<h2>Clients and partners '+keep('Sample entries: add real names with permission, or hide')+'</h2><div class="grid top">'+''.join(org(i,f'Client name {i}','Sector','A short line about the work done for this client.','Sample') for i in (1,2,3,4,5,6))+'</div>')
body+=cta('Interested in <span>collaboration?</span>','Developers, agencies, hotels and event venues are welcome to talk to us.')
page('organizations.html','Organizations | PanoClick','PanoClick, its parent company Infinitech Bangladesh, and partners.',body)

body=plain_hero('Press &amp; media','In the <span>news</span>','News, coverage and brand material for PanoClick.')
note=keep('Sample entries: add real coverage or hide this page')
body+=sec(f'<article class="card band feature"><span class="tag">Featured</span><h3>Your featured story headline {note}</h3><p>A one-line summary of the article or announcement goes here.</p></article>')
body+=sec('<h2>Media coverage '+note+'</h2><div class="list top">'+''.join(f'<article class="card row"><time>Month Year</time><div><span class="tag">Publication</span><p>Headline of coverage {i}</p></div></article>' for i in (1,2,3))+'</div>')
body+=sec('<h2>Brand logos</h2><div class="grid top">'+''.join(f'<figure class="card logobox">{img(p,n,"mark")}<figcaption>{n}</figcaption></figure>' for p,n in [('03/PanoClick-Logo-Only.png','Logo mark'),('03/PanoClick-Favicon.png','Icon')])+'</div>')
body+=f'<section class="cta"><div class="wrap"><h2>Media <span>inquiries</span></h2><p>For interviews and press questions, please get in touch.</p><div class="actions"><a class="btn" href="contact.html">Contact</a><a class="btn alt" href="mailto:{MAIL}">Email directly</a></div></div></section>'
page('press.html','Press | PanoClick','Press and media information for PanoClick: logos, brand details and contact for journalists covering 360° virtual tours in Bangladesh.',body)

# ---------- Legal pages (rewritten from the live panoclick.com policies) ----------
def legal(file,title,h1,intro,parts):
    def slug(t): return ''.join(c if c.isalnum() else '-' for c in t.lower())
    body=plain_hero(title,h1,intro)
    toc=''.join(f'<a href="#{slug(t)}">{t}</a>' for t,_ in parts)
    doc=''.join(f'<section class="clause" id="{slug(t)}"><h2>{i}. {t}</h2>{x}</section>' for i,(t,x) in enumerate(parts,1))
    others=''.join(f'<a class="link" href="{u}">{n}</a>' for u,n in LEGAL if u!=file)
    body+=sec(f'<div class="legal"><aside class="card band sidebar"><h3>On this page</h3>{toc}<hr>{others}</aside><div class="card band">'
      f'<p class="noteline">{keep("Rewritten from the live policy: have it checked before launch")}</p>{doc}'
      f'<p>Questions about this page: <a class="link" href="mailto:{MAIL}">{MAIL}</a> · {ADDR}</p></div></div>')
    page(file,title+' | PanoClick',intro,body)
def P(*t): return ''.join(f'<p>{x}</p>' for x in t)
def L(*t): return '<ul>'+''.join(f'<li>{x}</li>' for x in t)+'</ul>'
legal('privacy.html','Privacy policy','Privacy <span>policy</span>','What information PanoClick collects, how it is used and your choices.',[
('Information we collect',P('We may collect:')+L('Technical data such as IP address, browser type and device type.','Your name, email address and phone number when you send an enquiry, request a quotation or subscribe to updates.')),
('How we use it',L('To provide our services and answer your enquiries.','To send promotional emails.','To improve the website, understand how it is used and carry out market research.')),
('When we share it',P('We may share personal data with service providers who help us deliver our services, and with law enforcement or others where needed to meet a legal obligation or to protect our rights, property or safety.')),
('Cookies and browser storage',P('Cookies or similar technologies may track website use. You can control cookies in your browser settings. This site also remembers your light or dark theme choice in your browser.')),
('Content from other services',P('Some pages load fonts, images, maps and tours from other services, such as Google, Matterport, SuperSplat and Kuula. Those services have their own privacy policies.')),
('Security',P('We use industry-standard measures against unauthorised access, disclosure or alteration. No transmission or storage over the internet is completely secure, so we cannot guarantee security.')),
('Your rights',P('You may ask to access, correct or delete your personal data. You can opt out of promotional emails at any time through the unsubscribe link.')),
('Changes to this policy',P('We may update this policy. The new version will be posted on this page, so please check it from time to time.'))])
legal('payment.html','Payment policy','Payment <span>policy</span>','How to pay, when payment is due, and how cancellations and refunds are handled.',[
('Payment methods',P('We accept bank transfer and bKash. Clients in Bangladesh pay in Bangladeshi Taka (BDT).')),
('Payment terms',L('A 50% deposit is due before any project starts.','The balance is due when the work is complete.','Ongoing services are paid at the start of each billing cycle.')),
('Late payment',P('If payment is not received by the due date, services may be suspended or ended until it is paid. A late fee of 2% per month may apply.')),
('Refunds',P('If you are not satisfied, contact us within 7 days of project completion. We will try to resolve the issue. Refunds are decided case by case.')),
('Cancellation',P('Tell us as early as possible if you need to cancel. A cancellation fee may apply, depending on how far the project has progressed.')),
('Payment security',P('We use industry-standard security and do not store credit card information on our servers.'))])
legal('terms.html','Terms of service','Terms of <span>service</span>','The terms that apply when you use this website and our services.',[
('Use of our services',P('Use our services for lawful purposes only. Do not use them for unauthorised purposes or interfere with the security or integrity of the site.')),
('Intellectual property',P('The text, graphics, logos and images on this site belong to Infinitech Bangladesh or its licensors and are protected by copyright. Do not reproduce or distribute them without written consent.')),
('Disclaimer of warranties',P('The site and services are provided “as is” and “as available”. We do not guarantee that content is accurate, complete or reliable, and we disclaim implied warranties.')),
('Limitation of liability',P('The company, its officers, directors, employees and affiliates are not liable for indirect, incidental, special or consequential damages arising from use of the site or services, even if told such damages were possible.')),
('Indemnification',P('You agree to indemnify and hold harmless the company and its people against claims, losses, costs and reasonable legal fees arising from your use, your breach of these terms, or your violation of the rights of others.')),
('Governing law',P('The law of Bangladesh applies. The courts of Bangladesh have exclusive jurisdiction over disputes.')),
('Changes to these terms',P('We may change these terms at any time without notice. Continuing to use the site after a change means you accept it.'))])

# Script the owner runs on their own computer to copy images into the repo
open(os.path.join(ROOT,'tools/download-images.sh'),'w').write('#!/bin/sh\n# Copies the site images into assets/img. Afterwards run: python3 tools/build.py\ncd "$(dirname "$0")/../assets/img" || exit 1\n'+''.join(f'curl -fLO "{U}{p}"\n' for p in sorted(IMAGES)))
# sitemap, robots, image manifest
today=datetime.date.today().isoformat()
# Yoast-style sitemaps: sitemap_index.xml -> page-sitemap.xml (+ images), styled with main-sitemap.xsl
def _imgs(name):
    try: h=open(os.path.join(ROOT,name),encoding='utf-8').read()
    except Exception: return []
    out=[]
    for m in re.finditer(r'<img[^>]+src="([^"]+)"[^>]*?(?:alt="([^"]*)")?',h):
        u=m.group(1)
        if u.startswith('assets/img/') and u not in [x[0] for x in out]: out.append((u,m.group(2) or ''))
    return out[:30]
def _lastmod(name):
    try: return datetime.date.fromtimestamp(os.path.getmtime(os.path.join(ROOT,name))).isoformat()
    except Exception: return today
_pages=[n for n in sorted(OUTPAGES) if not SP.get(n,{}).get('noindex')]
_hdr='<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="main-sitemap.xsl"?>\n'
_urls=''
for n in _pages:
    im=''.join(f'<image:image><image:loc>{SITE}/{u}</image:loc></image:image>' for u,_a in _imgs(n))
    _urls+=f'<url><loc>{SITE}/{"" if n=="index.html" else n}</loc>{im}<lastmod>{today}</lastmod></url>\n'
open(os.path.join(ROOT,'page-sitemap.xml'),'w').write(_hdr+'<urlset xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd http://www.google.com/schemas/sitemap-image/1.1 http://www.google.com/schemas/sitemap-image/1.1/sitemap-image.xsd" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+_urls+'</urlset>\n')
_idx=_hdr+'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+f'<sitemap><loc>{SITE}/page-sitemap.xml</loc><lastmod>{today}</lastmod></sitemap>\n'+'</sitemapindex>\n'
open(os.path.join(ROOT,'sitemap_index.xml'),'w').write(_idx)
open(os.path.join(ROOT,'sitemap.xml'),'w').write(_idx)   # old address keeps working
XSL='''<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0" xmlns:html="http://www.w3.org/TR/REC-html40" xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>XML Sitemap</title><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/><meta name="robots" content="noindex,follow"/>
<style>
body{font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#444;margin:0;background:#fff}
#sitemap{max-width:980px;margin:0 auto;padding:30px 20px}#sitemap__header{border-bottom:1px solid #e6e6e6;margin-bottom:20px}
h1{font-size:1.9rem;color:#a4286a;margin:0 0 10px}p{margin:0 0 10px}a{color:#a4286a;text-decoration:none}a:hover{text-decoration:underline}
table{border:none;border-collapse:collapse;width:100%}th{text-align:left;padding:10px 12px;font-size:12px;color:#222;border-bottom:2px solid #e6e6e6}td{padding:9px 12px;font-size:13px;border-bottom:1px solid #f0f0f0}tr:nth-child(even) td{background:#fafafa}
.num{text-align:right;white-space:nowrap}
</style></head>
<body><div id="sitemap"><div id="sitemap__header"><h1>XML Sitemap</h1>
<xsl:choose><xsl:when test="sitemap:sitemapindex"><p>This is an XML Sitemap, meant for consumption by search engines.</p><p>You can find more information about XML sitemaps on <a href="https://www.sitemaps.org/" target="_blank" rel="noopener noreferrer">sitemaps.org</a>.</p><p>This XML Sitemap contains <xsl:value-of select="count(sitemap:sitemapindex/sitemap:sitemap)"/> sitemap(s).</p></xsl:when>
<xsl:otherwise><p><a href="sitemap_index.xml">← Back to index</a></p><p>This XML Sitemap contains <xsl:value-of select="count(sitemap:urlset/sitemap:url)"/> URLs.</p></xsl:otherwise></xsl:choose></div>
<div id="sitemap__table"><xsl:apply-templates/></div></div></body></html></xsl:template>
<xsl:template match="sitemap:sitemapindex"><table><thead><tr><th>Sitemap</th><th class="num">Last modified</th></tr></thead><tbody><xsl:for-each select="sitemap:sitemap"><tr><td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td><td class="num"><xsl:value-of select="sitemap:lastmod"/></td></tr></xsl:for-each></tbody></table></xsl:template>
<xsl:template match="sitemap:urlset"><table><thead><tr><th>URL</th><th class="num">Images</th><th class="num">Last modified</th></tr></thead><tbody><xsl:for-each select="sitemap:url"><tr><td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td><td class="num"><xsl:value-of select="count(image:image)"/></td><td class="num"><xsl:value-of select="sitemap:lastmod"/></td></tr></xsl:for-each></tbody></table></xsl:template>
</xsl:stylesheet>
'''
open(os.path.join(ROOT,'main-sitemap.xsl'),'w').write(XSL)
open(os.path.join(ROOT,'robots.txt'),'w').write(f'User-agent: *\n{"Allow: /" if INDEXABLE else "Disallow: /"}\nDisallow: /admin/\nDisallow: /data/\n\nSitemap: {SITE}/sitemap_index.xml\n')
for p in IMAGES: REMOTE.setdefault(U+p,'assets/img/'+p.split('/')[-1])
json.dump(dict(sorted(REMOTE.items())),open(os.path.join(ROOT,'tools/remote-images.json'),'w'),indent=1)
miss=[u for u,l in REMOTE.items() if not os.path.exists(os.path.join(ROOT,l))]
print('built',len(OUTPAGES),'pages;',len(REMOTE),'external images,',len(miss),'not yet downloaded')
