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
<div><h3>Navigation</h3>{''.join(f'<a href="{u}">{n}</a>' for u,n in NAV)}</div>
<div><h3>Contact</h3><a href="tel:+8801836969709">{TEL}</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:{MAIL}">{MAIL}</a><a href="{MAP}" target="_blank" rel="noopener">{ADDR}</a><a href="https://facebook.com/LgBangla" target="_blank" rel="noopener">Facebook</a></div>
</div><div class="copy"><span>© 2026 PanoClick. All rights reserved.</span><span><a href="https://panoclick.com/privacy-policy/">Privacy</a> · <a href="https://panoclick.com/payment-policy/">Payment</a> · <a href="https://panoclick.com/terms/">Terms</a></span><span>A company of <a href="https://infinitech.com.bd/">Infinitech Bangladesh</a></span></div></div></footer>'''

PRESELECT={'virtual-tours.html':'re360','google-maps.html':'street','studio.html':'product'}
def page(name,title,desc,body):
    if name in PRESELECT: body=body.replace('contact.html#quote',f'contact.html?service={PRESELECT[name]}#quote')
    nav=''.join(f'<a href="{u}"{" aria-current=page" if u==name else ""}>{n}</a>' for u,n in NAV)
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
body+=compare()+gallery()+applications()+behind(True)+commitment()+process()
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
body+=sec('<div class="contact"><div class="card band" id="quote"><div id="forms"><noscript>Please call or email us.</noscript></div></div><aside class="card band">'
 +img('03/questions-illustration.svg','','illus')+f'<h3>Reach us directly</h3><p><a href="tel:+8801836969709">{TEL}</a></p><p><a href="mailto:{MAIL}">{MAIL}</a></p><p>{ADDR}</p><p><a class="link" href="{MAP}" target="_blank" rel="noopener">Open in Google Maps</a></p></aside></div>')
body+=sec('<div class="demo" data-embed="https://maps.google.com/maps?q=BTI+Premier+Plaza,+Cha-90/A,+Dhaka+1212&amp;output=embed" data-title="Office location"><button class="btn">Show our office on the map</button></div>')
body+=f'<script src="{ver("assets/js/forms.js")}" defer></script>'
page('contact.html','Contact &amp; Quotation | PanoClick','Contact PanoClick or request a quotation for virtual tours and visual services in Bangladesh.',body)

# Script the owner runs on their own computer to copy images into the repo
open(os.path.join(ROOT,'tools/download-images.sh'),'w').write('#!/bin/sh\n# Copies the site images into assets/img. Afterwards run: python3 tools/build.py\ncd "$(dirname "$0")/../assets/img" || exit 1\n'+''.join(f'curl -fLO "{U}{p}"\n' for p in sorted(IMAGES)))
print('built',len(IMAGES),'images referenced')
