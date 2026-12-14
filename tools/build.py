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

def keep(why):
    return f'<span class="keep" tabindex="0" data-tip="{why}">Keep Y/N!</span>' if REVIEW else ''
def ver(f): return f+'?v='+hashlib.md5(open(os.path.join(ROOT,f),'rb').read()).hexdigest()[:8]  # beats browser cache
def head(eyebrow,h2,sub=''):
    return f'<div class="head"><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2>{f"<p>{sub}</p>" if sub else ""}</div>'
def sec(inner,id=''): return f'<section{f" id={chr(34)}{id}{chr(34)}" if id else ""}><div class="wrap">{inner}</div></section>'
def cards(items,cols=3):
    return f'<div class="grid g{cols}">'+''.join(f'<article class="card"><span class="num">{i:02}</span><h3>{t}</h3><p>{d}</p></article>' for i,(t,d) in enumerate(items,1))+'</div>'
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
<div><a class="brand" href="index.html"><img src="{U}03/PanoClick-Logo-Only.png" width="32" height="32" alt="">PanoClick</a><p>We help businesses across Bangladesh present their spaces through 360° tours and smart mapping.</p></div>
<div><h3>Navigation</h3>{''.join(f'<a href="{u}">{n}</a>' for u,n in NAV)}<a href="organizations.html">Organizations</a><a href="press.html">Press</a></div>
<div><h3>Contact</h3><a href="tel:+8801836969709">{TEL}</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:{MAIL}">{MAIL}</a><a href="{MAP}" target="_blank" rel="noopener">{ADDR}</a><a href="https://facebook.com/LgBangla" target="_blank" rel="noopener">Facebook</a></div>
</div><div class="copy"><span>© 2026 PanoClick. All rights reserved.</span><span><a href="https://panoclick.com/privacy-policy/">Privacy</a> · <a href="https://panoclick.com/payment-policy/">Payment</a> · <a href="https://panoclick.com/terms/">Terms</a></span><span>A company of <a href="https://infinitech.com.bd/">Infinitech Bangladesh</a></span></div></div></footer>'''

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
def ico(color,d): return f'<span class="sico" style="color:{color}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg></span>'
def social(color,d,name,handle,url=''):
    inner=f'{ico(color,d)}<div><h3>{name}</h3><small>{handle}</small></div>'
    if url: return f'<a class="card social" href="{url}"{"" if url.startswith("mailto") else " target=_blank rel=noopener"}>{inner}</a>'
    return f'<div class="card social">{inner}{keep("Add the real profile link, or remove this card")}</div>'
body+=sec(head('Follow and message','Find us <span>online</span>')+'<div class="grid">'
 +social('#e5484d','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>','Email',MAIL,'mailto:'+MAIL)
 +social('#16a34a','<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5Z"/>','WhatsApp','+880 1700-000000',WA)
 +social('#1877f2','<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>','Facebook','LgBangla','https://facebook.com/LgBangla')
 +social('#ff0033','<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>','YouTube','Handle to be added')
 +social('#64748b','<path d="M4 4l16 16M20 4 4 20"/>','X / Twitter','Handle to be added')
 +social('#d6336c','<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>','Instagram','Handle to be added')+'</div>','social')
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

# ---------- Virtual tour sector pages ----------
SAMPLE_NOTE=keep('Swap in our own tour for this sector, or hide the section')
def sample(url,title,note): return sec(head('Sample tour',title+' '+SAMPLE_NOTE)+embed(url,'Look inside','Open sample',note),'sample')
HAZ='https://my.matterport.com/show/?m=kPkBtjFmUuw'; CLUB='https://my.matterport.com/show/?m=L3JcB3ez1sR'
PRICE_KEEP=keep('Check every figure, or hide the price table')
def sector(file,label,h1,lead,image,benefits,sm,factors,prices,faqs,cta_h):
    body=hero(label,h1,lead,img(image,label),[('◈','Virtual tour',label)],('#benefits','What you get'))
    body+=sec(head('Benefits','What does it <span>deliver?</span>')+cards(benefits,4),'benefits')+sample(*sm)
    body+=sec(head('Cost','How much does <span>it cost?</span>','Each job gets its own written quotation. These points decide the price.')+cards(factors,4))
    body+=sec(head('Prices','Indicative <span>ranges</span> '+PRICE_KEEP,'One-time fee in BDT.')+table(prices))
    body+=process()+faq(faqs)
    body+=sec(head('More','More <span>virtual tours</span>')+'<div class="chips">'+''.join(f'<a href="{u}">{t}</a>' for u,t in SUBS['virtual-tours.html'] if u!=file)+'</div>')
    body+=cta(cta_h,'Request a price for your space. There is no obligation.')
    page(file,label.replace('&amp;','and')+' virtual tour | PanoClick Bangladesh',lead,body)
def F(extra): return [('Size','Floor area and number of rooms or viewpoints.'),('Spaces','Floors, outdoor areas and '+extra+'.'),('Travel','Distance to your location within Bangladesh.'),('Add-ons','Floor plan, labels, drone views or website setup.')]

sector('tour-hotels.html','Hotels &amp; resorts','Let guests look in <span>before they book.</span>','A virtual tour shows your rooms, restaurant, halls and grounds to guests and event planners.','03/Real-Estate-360-Virtual-Tour-Hero-Section-Fallback.png',
 [('Confident bookings','Guests see the room type before choosing it.'),('Event enquiries','Planners check banquet and meeting spaces online.'),('Visibility on Google','Tour views can also support your Google listing.'),('Easy to share','Send one link with a quotation or booking reply.')],
 (HAZ,'A hotel, <span>room by room</span>','Public Matterport tour of Hazlewood Castle, not made by PanoClick.'),F('separate room types'),
 [('Guest house or small hotel','৳25,000 – 50,000'),('Hotel or resort','৳40,000 – 150,000'),('Hotel group or several properties','On discussion')],
 [('When do you shoot?','At a time that avoids disturbing guests, agreed with you in advance.'),('Do you capture every room?','Usually one of each room type, plus shared areas.'),('What happens after a renovation?','We can re-shoot only the changed areas.'),('Can visitors book from the tour?','We can add a button that links to your booking page.')],'Present your hotel <span>properly</span>')

sector('tour-venues.html','Venues &amp; conference centres','Show the hall <span>before the site visit.</span>','Help organisers check your halls, stages and layouts online, for weddings, conferences and community events.','03/screen_3D_models-1200x594-1-1024x507.jpg',
 [('Explore first','Organisers shortlist your venue before travelling.'),('Reach planners abroad','Families and companies outside Bangladesh can look around.'),('Explain layouts','Show entrances, stage, dining and parking together.'),('Label capacity','Add seating capacity and facilities as hotspots.')],
 (CLUB,'A venue <span>you can walk</span>','Public Matterport tour, not made by PanoClick.'),F('halls'),
 [('Single hall or community centre','৳15,000 – 40,000'),('Convention centre','৳40,000 – 120,000'),('Several venues','On discussion')],
 [('Can you show different seating setups?','Yes, if each setup is arranged on the shoot day.'),('How long does the shoot take?','It depends on the number of halls. The quotation states it.'),('Can capacity be shown?','Yes, as labels inside the tour.')],'Fill your <span>event calendar</span>')

sector('tour-showrooms.html','Showrooms &amp; retail','Keep your showroom <span>open online.</span>','Customers can walk through your showroom, shop or studio and see the display before visiting.','03/360-Virtual-Tour-Interface-with-Navigation-Hotspots.jpg',
 [('Visit before visiting','Customers know what you stock and where.'),('Reach other districts','Buyers outside your city can browse.'),('Product hotspots','Link items to details or an order page.'),('Visibility on Google','Support your Google listing with inside views.')],
 (KUULA,'Walk through <span>a space</span>','PanoClick’s general 360° sample.'),F('display zones'),
 [('Small shop (up to 1,000 sq ft)','from ৳8,000'),('Showroom','৳15,000 – 35,000'),('Several outlets','On discussion')],
 [('Can products link to our website?','Yes, hotspots can open a product page.'),('What if the display changes?','We can re-shoot the changed areas.'),('Do we need to close the shop?','Not usually, but a quiet time gives the best result.')],'Put your showroom <span>online</span>')

sector('tour-real-estate.html','Real estate','Show the flat <span>to buyers anywhere.</span>','Developers and owners can show model units, ready flats and commercial floors to buyers in Bangladesh and abroad.','03/Buyer-Exploring-Property-on-Mobile-Device-1.jpg',
 [('Fewer wasted visits','Buyers check the layout first.'),('Remote buyers','Non-resident Bangladeshis can view from abroad.'),('Under construction','Show a model unit while the project is being built.'),('Easy follow-up','Sales teams send one link after a call.')],
 (KUULA,'Walk through <span>a property</span>','PanoClick’s general 360° sample.'),F('balconies or rooftops'),
 [('Apartment or house','৳10,000 – 20,000'),('Commercial floor','৳15,000 – 35,000'),('Whole project or several units','On discussion')],
 [('Empty or furnished?','Both work. Furnished model units usually present best.'),('Can you include the surroundings?','Yes, with aerial 360°, subject to flight permission.'),('Is a floor plan included?','It is available as an extra.')],'Sell with a <span>clearer picture</span>')

sector('tour-river-cruises.html','River cruises &amp; launches','Let passengers see the vessel <span>before they book.</span>','Show cabins, decks and dining areas of your cruise vessel or launch to passengers and travel agents.','03/Buyer-Exploring-Property-on-Mobile-Device.jpg',
 [('Direct bookings','Passengers choose a cabin with confidence.'),('Help for agents','Agents can show the vessel while selling.'),('Fewer surprises','What guests saw is what they find.'),('Visibility on Google','Give your listing something to explore.')],
 (KUULA,'How a tour <span>works</span>','General 360° sample. A vessel sample will be added.'),F('decks and cabin types'),
 [('A few cabins and one deck','৳20,000 – 40,000'),('Full vessel','৳40,000 – 150,000'),('Fleet','On discussion')],
 [('When can you shoot?','While the vessel is docked, between trips.'),('Do you capture every cabin?','Usually one of each cabin type.'),('What after a refit?','We can re-shoot the changed areas.')],'Present your vessel <span>properly</span>')

sector('tour-businesses.html','Businesses &amp; offices','Introduce your workplace <span>online.</span>','Let customers, partners and job candidates look around your office, factory floor or institution.','04/camera-setup-inside-studio.jpg',
 [('Preview the site','Visitors know the place before arriving.'),('Attract candidates','Show the working environment.'),('Floor plan option','Add a plan to help people find their way.'),('Several locations','Link branches into one experience.')],
 ('https://superspl.at/s?id=1e56ea8e','Explore <span>an interior</span>','Sample 3D scene from SuperSplat, not made by PanoClick.'),F('restricted areas to leave out'),
 [('Small office','from ৳8,000'),('Business premises','৳15,000 – 40,000'),('Multiple locations','On discussion')],
 [('Will it disturb work?','We schedule around your hours.'),('Can private areas be left out?','Yes. We capture only the areas you approve.'),('Can it go on our website?','Yes, with the embed code we provide.')],'Open your doors <span>online</span>')

body=f'<section class="hero cta"><div class="wrap stagger"><span class="pill">Cost guide</span><h1>What does a virtual tour <span>cost?</span></h1><p>It depends mainly on the size of the space and what you add. Here is how we work it out.</p><div class="actions"><a class="btn" href="contact.html#quote">Get a quotation</a></div></div></section>'
body+=sec(head('Prices','Price by <span>type of location</span> '+PRICE_KEEP,'One-time fee in BDT.')+table([('Small location','from ৳8,000'),('House or flat','৳10,000 – 20,000'),('Commercial property or showroom','৳15,000 – 35,000'),('Hotel or resort','৳40,000 – 150,000'),('Convention centre','৳40,000 – 120,000'),('Chains or multiple locations','On discussion')]))
body+=sec(head('Factors','What determines <span>the cost?</span>')+cards([('Size and complexity','Larger or divided spaces need more viewpoints.'),('Spaces and floors','Each floor and outdoor area adds time.'),('Travel','Distance to your location.'),('Add-ons','Floor plans, drone views and integrations.'),('Hosting and updates','Ongoing online hosting is agreed separately.'),('Method','360° photos or 3D Gaussian Splatting.')]))
body+=sec(head('Pricing approach','Why no <span>hourly rate?</span>','You agree one price for a defined result before we start, so a longer visit does not change your bill.'))
body+=sec(head('Optional extras','Add if <span>you need</span>')+cards([('2D floor plan','A schematic plan beside the tour.'),('Google Street View link','Publish views to your Google listing.'),('Hosting and service','Keep the tour online and supported.'),('Re-shoot','Update rooms after renovation.')],4))
body+=faq([('Is there a subscription?','No. Work is priced per job.'),('Is the quotation free?','Yes, requesting one has no cost.'),('Are these the final prices?','No. Your written quotation is the final price.')])
body+=sec(head('By sector','See tours <span>per sector</span>')+'<div class="chips">'+''.join(f'<a href="{u}">{t}</a>' for u,t in SUBS['virtual-tours.html'][:-1])+'</div>')+cta('Your location, <span>professionally presented</span>','Tell us about it and we will quote.')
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

# Script the owner runs on their own computer to copy images into the repo
open(os.path.join(ROOT,'tools/download-images.sh'),'w').write('#!/bin/sh\n# Copies the site images into assets/img. Afterwards run: python3 tools/build.py\ncd "$(dirname "$0")/../assets/img" || exit 1\n'+''.join(f'curl -fLO "{U}{p}"\n' for p in sorted(IMAGES)))
print('built',len(IMAGES),'images referenced')
