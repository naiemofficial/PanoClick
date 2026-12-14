#!/usr/bin/env python3
"""Generates the HTML pages. Edit content here, then run: python3 tools/build.py"""
import os,hashlib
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
def menu(name):
    out=''
    for u,n in NAV:
        subs=SUBS.get(u,[])
        cur=' aria-current=page' if u==name or name in [x for x,_ in subs] else ''
        if not subs: out+=f'<a href="{u}"{cur}>{n}</a>'; continue
        links=''.join(f'<a href="{x}"{" class=here" if x==name else ""}>{t}</a>' for x,t in subs)
        out+=f'<div class="has"><a href="{u}"{cur}>{n}<span class="caret" aria-hidden="true"></span></a><div class="drop"><div>{links}</div></div></div>'
    return out

def src(p):
    """The live panoclick.com image, unless a file with the same name has been saved in assets/img."""
    IMAGES.add(p); f=p.split('/')[-1]
    return 'assets/img/'+f if os.path.exists(os.path.join(ROOT,'assets/img',f)) else U+p
def img(p,alt,cls='shot'): return f'<img class="{cls}" src="{src(p)}" title="{p.split(chr(47))[-1] if REVIEW else chr(32)}" alt="{alt}" loading="lazy" decoding="async">'

# Picture at the top of every numbered card: title -> short image name
PICS={'ui':'03/360-Virtual-Tour-Interface-with-Navigation-Hotspots.jpg','bmap':'03/Buisness-on-Google-Maps.png','phone':'03/Buyer-Exploring-Property-on-Mobile-Device-1.jpg','phone2':'03/Buyer-Exploring-Property-on-Mobile-Device.jpg','drone':'03/Drone-Capturing-360-Aerial-View-of-Large-Property-1024x595.jpg','gbp':'03/GBP-Header-Graphic-979x1024.png','gsvp':'03/GSVP-Square-min.png','doll':'03/Matterport-Dollhouse-View-Showing-Full-Property-Layout-1024x759.png','hero':'03/Real-Estate-360-Virtual-Tour-Hero-Section-Fallback.png','ecom':'03/ecommerce-360-product-view-1024x576.jpg','mapd':'03/mymaps-desktop-1024x576.png','mapm':'03/mymaps-tablet-and-phone.jpg','map3d':'03/SUPER-DETAILED-3D-Map-1024x576.jpg','screen':'03/screen_3D_models-1200x594-1-1024x507.jpg','word':'03/word-image-1.png','ask':'03/questions-illustration.svg','flip':'04/3d-flipbook-min-1024x835.png','flipi':'04/interactive-flipbook-min-1024x550.png','s2':'04/Slide2.jpg','s3':'04/Slide3-scaled.jpg','s4':'04/Slide4-scaled.jpg','expert':'04/Virtual-Tour-Expert-1024x694.jpg','cam':'04/camera-setup-inside-studio.jpg','menu':'04/digital-food-menu-for-restaurants-on-laptop-and-mobile-1024x768.jpg','wed':'04/drone-wedding-aerial-shot.jpg','deal':'04/handshake-deal.svg'}
CARD_PIC={}
for _k,_titles in {
 'ui':['Make it easy to open','Interactive info points','Custom tour theme or skin','Virtual tour for hotels','Method'],
 'bmap':['Visible in Google','Location','Shops and showrooms'],
 'phone':['Real estate','Easy to share','Visitors see the site first','Reach beyond your area','Reach beyond the city','QR code display','Direct bookings'],
 'phone2':['More targeted viewings','Always open','House or flat','Experience before the visit'],
 'drone':['Schools, clinics and offices','Larger commercial property','Respect for your premises','Reach organisers abroad','Wider reach'],
 'gbp':['Google Business Profile help','Multiple locations'],
 'gsvp':['Google Street View linking'],
 'doll':['Commercial property','2D floor plan','Floor plan option','Size and complexity','Plan the layout','Size','3D Gaussian Splatting','Add-on: one tour per room type'],
 'hero':['Show it as it is','Hotels and resorts','Hotels','Hotel or resort','Virtual tour for real estate','Clearer view before booking','Reach beyond your area'],
 'ecom':['Online shops'],
 's3':['Help for travel agents','Furniture and appliance brands'],
 'mapd':['Offices and institutions','Chain or multiple locations'],
 'mapm':['Bangla and English labels'],
 'map3d':['Stand out in listings','Virtual tour for river cruises'],
 'screen':['Venues and community centres','Venues','Virtual tour for venues','Website or software integration','Explore before the site visit','Stronger event sales','Convention centre'],
 'word':['Fewer mismatches','Fewer wasted visits','Virtual showroom'],
 'ask':['What does a virtual tour cost?','Explain before we charge'],
 'flip':['Manufacturers','Add-ons','Extras'],
 'flipi':['Landing page','Works with your website'],
 's2':['Real estate developers','Video fly-through'],
 's4':['Fashion and accessories','Re-shoot after renovation'],
 'expert':['Preview before publishing','Showrooms and retail','Showrooms','Showroom or retail space','Virtual tour for businesses','Gyms and studios','Show candidates the workplace'],
 'cam':['Clinics and diagnostic centres','Small location','Hosting and updates','Hosting and service'],
 'menu':['Restaurants and cafés'],
 'deal':['Scope and price first'],
 'wed':[],
}.items():
    for _t in _titles: CARD_PIC[_t]=_k
def pic(title):
    k=CARD_PIC[title]; p=PICS[k]
    return img(p,title,'thumb contain' if k in ('ask','deal','gsvp') else 'thumb')
def keep(why):
    return f'<span class="keep" tabindex="0" data-tip="{why}">Keep Y/N!</span>' if REVIEW else ''
def ver(f): return f+'?v='+hashlib.md5(open(os.path.join(ROOT,f),'rb').read()).hexdigest()[:8]  # beats browser cache
def head(eyebrow,h2,sub=''):
    return f'<div class="head"><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2>{f"<p>{sub}</p>" if sub else ""}</div>'
def sec(inner,id=''): return f'<section{f" id={chr(34)}{id}{chr(34)}" if id else ""}><div class="wrap">{inner}</div></section>'
def cards(items,cols=3):
    return f'<div class="grid g{cols}">'+''.join(f'<article class="card">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p></article>' for i,(t,d) in enumerate(items,1))+'</div>'
def ticks(items): return '<ul class="ticks">'+''.join(f'<li>{x}</li>' for x in items)+'</ul>'
def split(image,eyebrow,h2,text,points,flip=False,id='',btn=True):
    b='<div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a></div>' if btn else ''
    return sec(f'<div class="split{" flip" if flip else ""}"><div class="media">{image}</div><div class="copytext"><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2><p class="gap">{text}</p>{ticks(points)}{b}</div></div>',id)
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
    return split(img('04/camera-setup-inside-studio.jpg','Camera set up for a shoot'),'Behind the camera','We come to you. <span>They look around.</span>',
    'Our work starts at your location in Bangladesh. We plan the viewpoints with you, shoot when the space is ready, then edit and check everything before you see it.',
    ['A visit time that suits your business hours','Lighting and viewpoints planned before shooting','You review the result before it is published','One point of contact from booking to delivery'],flip,'behind',False)
PROCESS=[('Tell us what you need','Share the location, size and purpose through our quotation form or by phone.'),
('Confirm scope and price','We agree the deliverables, price and shoot date in writing before any work starts.'),
('On-site capture','Our team visits and captures the space. Please have rooms tidy and accessible.'),
('Editing and review','We process the material and send you a preview to check.'),
('Delivery and support','You receive a link and embed code, and we help you add it to your website or Google listing.')]
def process(): return sec(head('How it works','From first call to <span>live link</span>')+steps(PROCESS),'process')

def applications(title='Who do we create <span>virtual tours</span> for?'):
    return sec(head('Applications',title,'If people want to see a place before they commit, a tour helps.')+cards([
    ('Real estate developers','Show apartments, model units and commercial floors to buyers, including buyers living abroad.'),
    ('Hotels and resorts','Let guests see rooms, restaurants and grounds before they book.'),
    ('Venues and community centres','Help organisers check halls and layouts for weddings, conferences and events.'),
    ('Restaurants and cafés','Show seating and atmosphere to people choosing where to go.'),
    ('Showrooms and retail','Keep your display open to customers who cannot visit today.'),
    ('Schools, clinics and offices','Give students, patients and partners a clear look at your facilities.')]),'applications')

FOOTER=f'''<footer><div class="wrap"><div class="grid">
<div><a class="brand" href="index.html"><img src="{U}03/PanoClick-Logo-Only.png" width="32" height="32" alt="">PanoClick</a><p>We help businesses across Bangladesh present their spaces through 360° tours and smart mapping.</p><div class="follow"><a class="fico i-facebook" href="https://facebook.com/LgBangla" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg></a><a class="fico i-whatsapp" href="https://wa.me/8801700000000" aria-label="WhatsApp" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a><a class="fico i-mail" href="mailto:contact@panoclick.com" aria-label="Email"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg></a></div></div>
<div><h3>Navigation</h3>{''.join(f'<a href="{u}">{n}</a>' for u,n in NAV)}<a href="organizations.html">Organizations</a><a href="press.html">Press</a></div>
<div><h3>Contact</h3><a href="tel:+8801836969709">{TEL}</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:{MAIL}">{MAIL}</a><a href="{MAP}" target="_blank" rel="noopener">{ADDR}</a><a href="https://facebook.com/LgBangla" target="_blank" rel="noopener">Facebook</a></div>
</div><div class="copy"><span>© 2026 PanoClick. All rights reserved.</span><span><a href="privacy.html">Privacy</a> · <a href="payment.html">Payment</a> · <a href="terms.html">Terms</a></span><span>A company of <a href="https://infinitech.com.bd/">Infinitech Bangladesh</a></span></div></div></footer>'''

PRESELECT={**{u:'re360' for u,_ in SUBS['virtual-tours.html']},'virtual-tours.html':'re360','google-maps.html':'street','studio.html':'product'}
def page(name,title,desc,body):
    if name in PRESELECT: body=body.replace('contact.html#quote',f'contact.html?service={PRESELECT[name]}#quote')
    nav=menu(name)
    open(os.path.join(ROOT,name),'w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="{U}03/PanoClick-Favicon.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Exo+2:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="{ver("assets/css/style.css")}">
<script>var t;try{{t=localStorage.getItem('theme')}}catch(e){{}}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')</script>
</head>
<body>
<header><div class="wrap bar">
<a class="brand" href="index.html"><img src="{U}03/PanoClick-Logo-Only.png" width="32" height="32" alt="">PanoClick</a>
<nav id="nav">{nav}</nav>
<div class="tools"><div class="lang" role="group" aria-label="Language"><button data-lang="en" aria-pressed="true">EN</button><button data-lang="bn" aria-pressed="false" lang="bn">বাং</button></div>
<button class="switch" id="theme" aria-label="Switch between light and dark theme"><i></i></button>
<button class="menu" id="menu" aria-label="Menu" aria-expanded="false">☰</button></div>
</div></header>
<main>
{body}
</main>
{FOOTER}
<script src="{ver("assets/js/main.js")}"></script>
</body>
</html>
''')

def commitment():
    return sec(head('Our commitment','Clear before we start, <span>checked before you publish</span> '+keep('Confirm we offer both, or hide this section'))+cards([
    ('Scope and price first','You get the deliverables, price and shoot date in writing before any work starts.'),
    ('Preview before publishing','You check the result and tell us about corrections before it goes live.'),
    ('Respect for your premises','We capture only the areas you approve and work around your business hours.')]),'commitment')

def embed(url,title,label,note=''):
    return f'<div><div class="demo" data-embed="{url}" data-title="{title}"><button class="btn">{label}</button></div><h3 class="top">{title}</h3><p class="small">{note}</p></div>'
KUULA='https://kuula.co/share/collection/7fW2v?logo=0&amp;info=2&amp;fs=2&amp;vr=2&amp;sd=2&amp;thumbs=2'
def compare():
    return sec(head('Compare','360&deg; tour vs <span>3D Gaussian Splatting</span> '+keep('Third-party 3D sample: replace with our own or hide'),'Open both and move around to feel the difference.')+
    '<div class="grid g2">'+embed(KUULA,'360&deg; virtual tour','Open the 360&deg; tour','You move between fixed viewpoints and look around from each one.')+
    embed('https://superspl.at/s?id=1e56ea8e','3D Gaussian Splatting','Open the 3D scene','You move freely through the space. Sample scene from SuperSplat, not made by PanoClick.')+'</div>','compare')
def gallery():
    items=[('https://superspl.at/s?id=cf17c487','Apartment','3D splat sample on SuperSplat'),
    ('https://superspl.at/s?id=fd9c8c0c','House','3D splat sample on SuperSplat'),
    ('https://my.matterport.com/show/?m=kPkBtjFmUuw','Hotel and restaurant','Hazlewood Castle, public Matterport tour'),
    ('https://my.matterport.com/show/?m=L3JcB3ez1sR','Restaurant and club house','Public Matterport tour')]
    return sec(head('Sample tours','Try tours of <span>different spaces</span> '+keep('Other companies’ samples: swap for our own tours before launch'),'These public samples were made by others. They show what a tour can feel like.')+
    '<div class="grid g2">'+''.join(embed(u,t,'Open sample',n) for u,t,n in items)+'</div>','samples')

# ---------- Home ----------
demo=[('04/Slide2.jpg','Bring designs to life','Walk buyers through a project before construction finishes.'),
('04/Slide3-scaled.jpg','Get better enquiries','People who have looked around arrive with clearer questions.'),
('04/Slide4-scaled.jpg','Help buyers decide','Show layout and finish clearly, from anywhere.')]
body=hero('Virtual tours · Bangladesh','Step inside <span>before you visit.</span>',
 'PanoClick creates 360° virtual tours of properties and businesses across Bangladesh, ready to open on any phone or computer.',
 img('03/Buyer-Exploring-Property-on-Mobile-Device-1.jpg','Buyer exploring a property tour on a phone'),
 [('⌂','Real estate','360° tours'),('◎','Google','Street View'),('▲','Aerial','Drone 360°')],('#demo','See a live tour'))
body+=sec('<div class="card band stats"><div><b>Bangladesh</b><small>Service area</small></div><div><b data-count="7">7</b><small>Services</small></div><div><b data-count="360" data-suffix="°">360°</b><small>View</small></div><div><b>Any</b><small>Phone or computer</small></div></div>')
body+=sec(head('What we do','Start with a <span>virtual tour</span>')+'<div class="grid">'
 '<a class="card featured" href="virtual-tours.html"><span class="tag">Most requested</span><h3>Virtual Tours</h3><p>Real estate 360°, 3D Gaussian Splatting and aerial 360° drone views.</p></a>'
 '<a class="card" href="google-maps.html"><span class="tag">Be found</span><h3>Google &amp; Maps</h3><p>Street View for your business and custom Google My Maps.</p></a>'
 '<a class="card" href="studio.html"><span class="tag">Sell better</span><h3>Studio</h3><p>360° product views and digital menus or catalogues.</p></a></div>','services')
TOUR='<div class="demo" data-embed="https://kuula.co/share/collection/7fW2v?logo=0&amp;info=2&amp;fs=2&amp;vr=2&amp;sd=2&amp;thumbs=2" data-title="360 virtual tour demo"><button class="btn">Open the 360° tour</button></div>'
body+=sec(head('Live example','Look around <span>for yourself</span>','Drag to turn and use the hotspots to move between rooms.')+TOUR+'<div class="grid top">'+''.join(f'<article class="card">{img(p,t)}<h3>{t}</h3><p>{d}</p></article>' for p,t,d in demo)+'</div>','demo')
body+=applications()+behind()+commitment()+process()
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
 [('⌂','Indoor','360° tour'),('◈','Photoreal','3D splats'),('▲','Outdoor','Aerial 360°')],('#real-estate','See the options'))
body+=sec(head('Benefits','What a tour <span>does for you</span>')+cards([('Fewer wasted visits','Viewers check layout and condition online first.'),('Reach beyond your area','Buyers and guests in other districts or abroad can look around.'),('Always open','Your space can be viewed at any hour.'),('Easy to share','Send one link by WhatsApp, email or social media.')],4))
body+=split(img('03/360-Virtual-Tour-Interface-with-Navigation-Hotspots.jpg','Tour interface with navigation hotspots'),'Real Estate 360°','Walk from room <span>to room</span>','Linked 360° photos with hotspots. A practical choice for apartments, offices, hotels and showrooms.',['Hotspots and information labels','Works on phone, computer and VR headset','Floor plan available on request'],id='real-estate')
body+=split(img('03/Matterport-Dollhouse-View-Showing-Full-Property-Layout-1024x759.png','3D view of a full property layout'),'3D Gaussian Splatting','Move freely in <span>photoreal 3D</span>','A newer capture method that rebuilds a space in 3D from many images, so viewers are not limited to fixed standing points.',['Smooth free movement and fly-through','Natural look for reflections and fine detail','Web embed or video fly-through','Best for viewing; ask us if you need measurements'],True,'gaussian-splatting')
body+=split(img('03/Drone-Capturing-360-Aerial-View-of-Large-Property-1024x595.jpg','Drone capturing a large property'),'Aerial 360°','Show the <span>surroundings</span>','Drone panoramas show the plot, access roads and neighbourhood, useful for land, projects and resorts.',['Several viewpoints and heights','Can be linked into your indoor tour','Flights depend on location, weather and permission'],id='aerial')
body+=sec(head('Recent views','Examples of what <span>viewers see</span>')+'<div class="grid g2">'+img('03/Buyer-Exploring-Property-on-Mobile-Device.jpg','Viewing a property on a phone')+img('03/screen_3D_models-1200x594-1-1024x507.jpg','Site and context shown on screen')+'</div>')
body+=sec(head('By sector','Virtual tours for <span>your business</span>')+'<div class="chips">'+''.join(f'<a href="{u}">{t}</a>' for u,t in SUBS['virtual-tours.html'])+'</div>','sectors')+compare()+gallery()+applications()+behind(True)+commitment()+process()
body+=sec(head('Price','What affects the <span>quotation</span>')+cards([('Size','Floor area and number of rooms or viewpoints.'),('Method','360° photos, Gaussian Splatting or drone.'),('Location','Travel within Bangladesh from Dhaka.'),('Extras','Floor plan, video, labels or website setup.')],4)+'<div class="actions center"><a class="btn alt" href="pricing.html">View pricing</a></div>')
body+=faq([('Which option should I choose?','360° tours suit most spaces. Choose Gaussian Splatting for free movement in 3D, and add aerial views when the surroundings matter.'),('How long does it take?','Typically a few days, depending on the size of the space. We state the expected date in your quotation.'),('Can furnished and empty spaces both be captured?','Yes. Tidy, well-lit spaces give the best result.'),('Can you add drone views later?','Yes, subject to location and flight permission.')])
body+=cta('Put your property <span>online in 360°</span>','Send us the size and location, and we will quote it.')
page('virtual-tours.html','Virtual Tours | PanoClick Bangladesh','360 virtual tours, 3D Gaussian Splatting and aerial 360 views in Bangladesh.',body)

# ---------- Google & Maps ----------
body=hero('Google &amp; Maps','Be found, <span>then be chosen.</span>',
 'Help people in Bangladesh find your business on Google and see inside it before they visit.',
 img('03/GBP-Header-Graphic-979x1024.png','Business shown on Google'),[('◎','Google','Street View'),('◆','Custom','My Maps')],('#street-view','See the options'))
body+=split(img('03/Buisness-on-Google-Maps.png','Business listed on Google Maps'),'Street &amp; Business View','Let customers <span>look inside</span>','We capture 360° images of your premises and publish them to Google Maps, connected to your Business Profile.',['Visible from Google Search and Maps','Interior and entrance viewpoints','A Google Business Profile is needed; we can guide you','Google reviews and controls what appears'],id='street-view')
body+=sec('<div class="grid g2">'+img('03/GSVP-Square-min.png','Google Street View photography','shot contain')+img('03/word-image-1.png','How listings with photos and tours perform','shot contain')+'</div>')
body+=sec(head('Applications','Who is <span>Street View</span> for?')+cards([('Restaurants and cafés','Show the seating before people choose.'),('Hotels and resorts','Build confidence before a booking.'),('Shops and showrooms','Show what is inside, not just the signboard.'),('Clinics and diagnostic centres','Help patients know what to expect.'),('Gyms and studios','Let members see the equipment and space.'),('Offices and institutions','Make your entrance easy to recognise.')]))
body+=split(img('03/mymaps-desktop-1024x576.png','Custom Google My Maps on desktop'),'Google My Maps','Your locations on <span>one map</span>','A custom map for branches, project sites, routes or visitor guides, organised in layers.',['Custom pins, labels and categories','Photos, details and links on each point','Share by link or embed on your website','A custom map, separate from your business listing'],True,'my-maps')
SAMPLE='<div class="demo" data-embed="https://www.google.com/maps/d/embed?mid=1if03zMr8KQsME43VkTujAbV9iUs&amp;hl=en&amp;ehbc=2E312F" data-title="Sample custom map"><button class="btn">Open the sample map</button></div>'
body+=sec(head('Live example','Explore a <span>custom map</span>')+SAMPLE+'<div class="top center-img">'+img('03/mymaps-tablet-and-phone.jpg','My Maps on tablet and phone')+'</div>')
body+=behind()+commitment()+process()
body+=faq([('Will my tour appear on Google Maps?','Published 360° images are linked to your business listing. Google decides how and where they are shown.'),('Do I need a Google Business Profile?','Yes, for Street View on your listing. We can guide you if you do not have one.'),('Can a My Map be updated later?','Yes. Tell us what has changed.'),('How many locations can a map hold?','Tell us the number of points and routes, and we will quote accordingly.')])
body+=cta('Make your business <span>easy to find</span>','Tell us your location and what you want people to see.')
page('google-maps.html','Google Street View &amp; My Maps | PanoClick Bangladesh','Google Street View photography and custom Google My Maps in Bangladesh.',body)

# ---------- Studio ----------
body=hero('Studio','Sell it <span>before they touch it.</span>',
 '360° product views and digital menus for shops, brands and restaurants in Bangladesh.',
 img('03/ecommerce-360-product-view-1024x576.jpg','360 degree product view'),[('◉','Product','360° spin'),('☰','Menu','Web and flipbook')],('#product-360','See the options'))
body+=split(img('03/ecommerce-360-product-view-1024x576.jpg','Product shown from every angle'),'Product 360','Let buyers <span>turn it around</span>','We photograph each product from many angles and build a view that visitors can rotate and zoom.',['24 to 72 frames per product','Rotate and zoom on any device','Embed on your online shop','Clean background and consistent lighting'],id='product-360')
body+=split(img('04/interactive-flipbook-min-1024x550.png','Interactive flipbook'),'Digital Menu &amp; Catalogue','Scan, browse, <span>order</span>','Guests scan a QR code and see your latest menu or catalogue without printing again.',['QR code for tables and counters','Items and prices can be updated','No app to install'],True,'digital-menu')
body+=sec(head('Formats','Two ways to <span>show your menu</span>')+'<div class="grid g2">'+''.join(f'<article class="card">{img(p,t)}<h3>{t}</h3><p>{d}</p></article>' for p,t,d in [
 ('04/digital-food-menu-for-restaurants-on-laptop-and-mobile-1024x768.jpg','Web menu','Fast on mobile and easy to update.'),('04/3d-flipbook-min-1024x835.png','PDF flipbook','Page-turn view that keeps your printed design.')])+'</div>')
body+=sec(head('Applications','Who is <span>Studio</span> for?')+cards([('Online shops','Answer the question of how it looks from the back.'),('Furniture and appliance brands','Show size, finish and detail.'),('Fashion and accessories','Present shoes, bags and jewellery clearly.'),('Restaurants and cafés','Keep prices and dishes current.'),('Hotels','Room service and spa menus on one scan.'),('Manufacturers','Share product catalogues with dealers and buyers.')]))
body+=behind()+commitment()+process()
body+=faq([('Do you photograph at our location?','Yes, or we arrange another way to shoot, depending on product size and quantity.'),('Can we change menu prices later?','Yes. Tell us the changes, or ask about an editable setup.'),('What should we send for a flipbook?','A print-ready PDF of your menu or catalogue.')])
body+=cta('Show your products <span>properly</span>','Tell us what you sell and how many items you have.')
page('studio.html','Product 360 &amp; Digital Menu | PanoClick Bangladesh','360 product photography and QR digital menus in Bangladesh.',body)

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
body=hero('About','Helping Bangladesh <span>show its spaces.</span>','PanoClick creates virtual tours, Google visibility and visual content for businesses across Bangladesh.',
 img('04/Virtual-Tour-Expert-1024x694.jpg','PanoClick virtual tour work'),[('⌂','Focus','Virtual tours'),('◎','Service area','Bangladesh')],('#parent','Our parent company'))
body+=sec(head('What we stand for','Simple, honest <span>presentation</span>')+cards([('Show it as it is','Visitors should find the space they saw online.'),('Make it easy to open','Links that work on the phones people already use.'),('Explain before we charge','Scope and price are clear from the start.')]))
body+=sec('<div class="card band wide"><p class="eyebrow">Parent company</p><h2>Part of <span>Infinitech Bangladesh</span></h2><p class="gap">PanoClick is a company of Infinitech Bangladesh. PanoClick looks after tours, maps and visual content. When you need a dedicated website around them, Infinitech is the place to go.</p><div class="actions"><a class="btn" href="https://infinitech.com.bd/" target="_blank" rel="noopener">Visit infinitech.com.bd</a></div></div>','parent')
body+=behind()+process()+cta('Work with <span>PanoClick</span>','Tell us what you would like people to see.')
page('about.html','About PanoClick | A company of Infinitech Bangladesh','PanoClick is a virtual tour company in Bangladesh, part of Infinitech Bangladesh.',body)

# ---------- Contact ----------
body=('<section class="hero cta"><div class="wrap stagger"><span class="pill">Contact</span><h1>Let\u2019s talk about <span>your space</span></h1><p>Send a quick message, or answer a few questions to get a quotation.</p>'
 '<div class="seg" role="tablist"><button role="tab" data-mode="contact" aria-selected="true">Contact</button><button role="tab" data-mode="quote" aria-selected="false">Quotation</button></div></div></section>')
body+=sec('<div class="contact"><div class="card band" id="quote"><div id="forms"><noscript>Please call or email us.</noscript></div></div><aside class="card band sidebar">'
 +img('03/questions-illustration.svg','','illus')+f'<h3>Reach us directly</h3><p><a href="tel:+8801836969709">{TEL}</a></p><p><a href="mailto:{MAIL}">{MAIL}</a></p><p>{ADDR}</p><p><a class="link" href="{MAP}" target="_blank" rel="noopener">Open in Google Maps</a></p></aside></div>')
ICONS={'mail': 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z', 'whatsapp': 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z', 'facebook': 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z', 'youtube': 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z', 'x': 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z', 'instagram': 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'}
def ico(k): return f'<span class="sico i-{k}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="{ICONS[k]}"/></svg></span>'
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
def thero(label,h1,lead,buttons,url,title,note,explore):
    return (f'<section class="hero"><div class="wrap"><div class="center-text stagger">{crumb(label)}<h1>{h1}</h1><p class="lead-c">{lead}</p><div class="actions center">{buttons}</div></div>'
      f'<figure class="feature-tour"><div class="demo" data-embed="{url}" data-title="{title}"><button class="btn">{explore}</button></div><figcaption><b>{title}</b><span>{note}</span><a class="link" href="{url}" target="_blank" rel="noopener">{explore} ↗</a></figcaption></figure>'
      '<p class="closer"><a href="#look">Take a closer look ↓</a></p></div></section>')
def stats(items,area=''):
    a=f'<p class="area">{area}</p>' if area else ''
    return (f'<section class="tight" id="look"><div class="wrap"><div class="card band stats s{len(items)}">'+''.join(f'<div><b>{v}</b><small>{t}</small></div>' for v,t in items)+
      f'</div>{a}<p class="noteline">Typical times. They vary with size and layout.</p></div></section>')
def names(label,items):
    return f'<section class="tight"><div class="wrap names"><p class="eyebrow">{label} '+keep('Placeholder names: add real clients with permission, or hide this strip')+'</p><ul>'+''.join(f'<li>{x}</li>' for x in items)+'</ul></div></section>'
def why(h2,items):
    return sec(head('Why',h2)+cards(items,4)+'<div class="actions center"><a class="btn" href="contact.html">Schedule a call</a></div>','benefits')
SAMPLE_KEEP=keep('Other companies’ samples: swap for our own projects before launch')
def facts(rows): return '<dl class="facts">'+''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)+'</dl>'
def pcard(image,title,text,rows,url,label='View the 3D tour',extra=''):
    return (f'<article class="card project">{img(image,title)}<span class="tag">Sample</span><h3>{title}</h3><p>{text}</p>{facts(rows)}'
      f'<div class="actions"><a class="btn" href="{url}" target="_blank" rel="noopener">{label}</a>{extra}</div></article>')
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
    return sec(head('Related',h2)+'<div class="grid g4">'+''.join(f'<article class="card rel">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p><a class="link" href="{u}">{b} ↗</a></article>' for i,(t,d,b,u) in enumerate(items,1))+'</div>','related')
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
 thero('Hotels','Virtual tour for <span>hotels</span>',lead,quote_btns('hotel','View hotel tours'),HAZ,'Hazlewood Castle hotel','Public Matterport sample, not made by PanoClick.','Explore this hotel'),
 stats([('360°','rooms, lobby and grounds'),('4–6 hours','to capture an average hotel'),('3–7 days','from shoot to live tour')]),
 names('Hotels on this site',NAMES('Hotel',5)),
 why('What does a virtual tour for <span>hotels deliver?</span>',[('Clearer view before booking','Guests judge whether the room fits before they reserve.'),('Stronger event sales','Planners get one link for halls and meeting rooms.'),('Visible in Google','Street View imagery can appear on your Google Maps listing.'),('Easy to share','Send the link to everyone involved in the decision.')]),
 portfolio('Hotel tours <span>to explore</span>',[pcard(I_HOTEL,'Castle hotel','A hotel and restaurant, room by room.',F('Matterport','Hotel and restaurant'),HAZ),
   pcard(I_HALL,'Restaurant and club house','Dining and social areas as guests would see them.',F('Matterport','Dining areas'),CLUB),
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
 thero('Venues','Virtual tour for <span>venues</span>',lead,quote_btns('venue','View venue tours'),CLUB,'Restaurant and club house','Public Matterport sample, not made by PanoClick.','Explore this venue'),
 stats([('360°','halls, entrances and parking'),('½ to 1 day','to capture a convention centre'),('3–7 days','from shoot to live tour')]),
 names('Venues on this site',NAMES('Venue',5)),
 why('What does a virtual tour for <span>venues deliver?</span>',[('Explore before the site visit','One link shows the spaces to every decision maker.'),('Reach organisers abroad','Families and companies outside Bangladesh can look around first.'),('Works with your website','Embed the tour beside your hall details and enquiry form.'),('Plan the layout','Planners see entrances, pillars and stage position, with capacity shown as labels.')]),
 portfolio('Venue tours <span>to explore</span>',[pcard(I_HALL,'Club house','Function and dining spaces in one tour.',F('Matterport','Club house'),CLUB),
   pcard(I_HOTEL,'Castle venue','Halls and rooms of a hotel venue.',F('Matterport','Hotel venue'),HAZ),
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
 stats([('360°','displays and aisles'),('2–4 hours','to capture an average showroom'),('3–7 days','from shoot to live tour')]),
 names('Showrooms on this site',NAMES('Brand',4)),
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
 stats([('360°','rooms and balconies'),('1–2 hours','to capture an average flat'),('3–7 days','from shoot to live tour'),('All BD','service area')],AREA),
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
 stats([('360°','cabins, decks and dining'),('No trips lost','we capture while docked'),('3–7 days','from shoot to live tour')]),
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
 stats([('360°','workspaces and reception'),('2D floor plan','available from the same visit'),('3–7 days','from shoot to live tour')],AREA),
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
body=('<section class="hero"><div class="wrap"><div class="center-text stagger">'+crumb('Pricing')+'<span class="pill">Virtual tour cost</span><h1>How much does a <span>virtual tour cost?</span></h1><p class="lead-c">A small location starts at ৳8,000. The price covers planning, the site visit, editing and a tour link. Travel and extras are listed in your quotation.</p><div class="actions center"><a class="btn" href="contact.html#quote">Request a quote</a><a class="btn alt" href="#types">View prices per type</a></div></div>'
 f'<figure class="feature-tour"><div class="demo" data-embed="{HAZ}" data-title="Hotel sample tour"><button class="btn">Explore this hotel</button></div><figcaption><b>Castle hotel tour</b><span>Public Matterport sample, not made by PanoClick.</span><a class="link" href="{HAZ}" target="_blank" rel="noopener">Explore this hotel ↗</a></figcaption></figure><p class="closer"><a href="#look">Take a closer look ↓</a></p></div></section>')
body+=('<section class="tight" id="look"><div class="wrap"><p class="eyebrow mid">Price indication '+PRICE_KEEP+'</p><div class="card band stats s4">'+''.join(f'<div><b>{v}</b><small>{t}</small></div>' for v,t in [('৳8,000','from, small location'),('৳40k–150k','average hotel or resort'),('3–7 days','from shoot to live tour'),('Fixed','written quotations')])+'</div></div></section>')
body+=sec(head('Prices','Prices per <span>type of location</span> '+PRICE_KEEP,'One-time fee in BDT.')+pgrid(kinds,4)+QB,'types')
body+=sec(head('Factors','What determines <span>the price?</span>','Every quotation includes planning, capture, editing and delivery. These five points change the figure.')+numlist(factors('outdoor area')),'factors')
body+=sec(head('Pricing approach','Why no <span>hourly rate?</span>')+table([('Fixed quotation','Always'),('Reply to your request','Usually 1–2 working days'),('Tour online','Usually 3–7 days after the shoot')])+
  '<p class="noteline">You agree one price for a defined result, so a longer visit does not change your bill. Not sure which format you need? <a class="link" href="virtual-tours.html#compare">Compare 360° and 3D</a>.</p>'+QB,'approach')
body+=sec(head('Optional extras','Add if <span>you need</span>','Choose only what is useful for your location. '+PRICE_KEEP)+pgrid(EXTRA,3),'optional')
body+=faq([('What does a hotel tour cost?','Usually ৳40,000 – 150,000, depending on size and room types.'),('Are there recurring costs?','There is no compulsory subscription. Hosting or updates are agreed separately.'),('How are renovation updates priced?','By the areas that need to be captured again.'),('How is a 3D tour different from 360° photos?','360° photos move between fixed viewpoints. 3D splats let you move freely through the space.'),('How fast do you send a quotation?','Usually within 1–2 working days of receiving your details through the quotation form.'),('What changes the price most?','Floor area, the number of spaces and the add-ons.'),('What do you need to prepare a quote?','Location, approximate size, type of space and what you want to use the tour for.'),('How long until the tour is live?','Usually 3–7 days after the shoot.')])
body+=sec(head('By sector','Tours <span>per sector</span>')+'<div class="grid g4">'+''.join(f'<article class="card rel">{pic(t)}<span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p><a class="link" href="{u}">View ↗</a></article>' for i,(t,d,u) in enumerate([('Hotels','Rooms and facilities.','tour-hotels.html'),('Venues','Halls and layouts.','tour-venues.html'),('Real estate','Flats and floors.','tour-real-estate.html'),('Showrooms','Displays and aisles.','tour-showrooms.html')],1))+'</div>','sectors')
body+='<section class="cta"><div class="wrap"><h2>Your location, <span>professionally presented</span></h2><p>Tell us about it and we will send a fixed quotation.</p><div class="actions"><a class="btn" href="contact.html#quote">Request a quote</a></div></div></section>'
page('tour-cost.html','Virtual tour cost | PanoClick Bangladesh','What a virtual tour costs in Bangladesh and what decides the price.',body)

# ---------- Organizations and Press ----------
def plain_hero(pill,h1,text): return f'<section class="hero cta"><div class="wrap stagger"><span class="pill">{pill}</span><h1>{h1}</h1><p>{text}</p></div></section>'
def org(mark,name,role,text,tag,url=''):
    link=f'<a class="link" href="{url}" target="_blank" rel="noopener">Visit website →</a>' if url else ''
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
page('press.html','Press | PanoClick','Press and media information for PanoClick.',body)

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
print('built',len(IMAGES),'images referenced')
