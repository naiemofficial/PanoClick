/* PanoClick Admin – mock data layer.
 * ALL data access goes through window.API (async, REST-shaped).
 * LARAVEL SWAP POINT: replace the body of `call()` with fetch('/api/admin/'+res, ...) – see docs in README of /admin.
 *   GET    /api/admin/{res}            -> list     (?q=&page=&per=)
 *   GET    /api/admin/{res}/{id}       -> get
 *   POST   /api/admin/{res}            -> create
 *   PUT    /api/admin/{res}/{id}       -> update
 *   DELETE /api/admin/{res}/{id}       -> delete
 *   GET/PUT /api/admin/singleton/{key} -> settings-like objects (settings, seo, quote, menus...)
 */
(function(){
const KEY='pcadmin-db-v3',now=()=>new Date().toISOString(),d=n=>new Date(Date.now()-n*864e5).toISOString();
const SITE='https://panoclick.com';
const post=(i,title,slug,cat,kw,body,days)=>({id:200+i,title,slug,category:cat,tags:[kw],seoTitle:title+' | PanoClick',metaDesc:'',focusKw:kw,content:body,status:'publish',author:1,modified:d(days),published:d(days),image:'../assets/img/Virtual-Tour-Expert.jpg',excerpt:''});
function seed(){
 const pages=(window.SEED_PAGES||[]).map(p=>({...p,isService:/tour|street-view|maps|business|photograph|product|menu|aerial|animated/.test(p.slug),servicePrice:/street|maps/.test(p.slug)?15000:/aerial/.test(p.slug)?12000:/tour|business|photograph|product|menu|animated/.test(p.slug)?25000:0,status:'publish',template:(p.template||'default').toLowerCase(),focusKw:'',noindex:false,nofollow:false,canonical:'',cornerstone:false,schemaType:'WebPage',ogTitle:'',ogDesc:'',ogImage:'',twTitle:'',twDesc:'',revisions:[],visibility:'public',menuOrder:0}));
 const sv=['Virtual tours','Google Street View','Google My Business','Aerial 360°','3D scanning','Floor plans','Product 360','Digital menu','Photography'];
 return{v:1,
 pages,
 posts:[
  post(1,'How much does a 360° virtual tour cost in Bangladesh?','virtual-tour-cost-bangladesh','Guides','virtual tour cost bangladesh','<p>Planning a <strong>virtual tour cost Bangladesh</strong> budget? Prices depend on the number of rooms, floor area and whether you want Google Street View publishing.</p><h2>What affects the price</h2><p>Size of the space, number of scenes, extras such as floor plans, and travel outside Dhaka all change the quote.</p><h2>Typical ranges</h2><p>Small shops start low, hotels and showrooms need more scenes. Ask for a free quotation.</p>',3),
  post(2,'Google Street View for restaurants: a beginner guide','google-street-view-restaurants','Google','google street view for restaurants','<p>Customers check photos before they visit. <strong>Google Street View for restaurants</strong> lets them look inside first.</p><h2>Why it helps</h2><p>More direction requests, more calls and more bookings.</p>',9),
  post(3,'Why hotels in Cox’s Bazar need a virtual tour','hotel-virtual-tour-coxs-bazar','Hospitality','hotel virtual tour','<p>A <strong>hotel virtual tour</strong> reduces doubt for guests booking from abroad.</p><h2>Rooms, lobby and sea view</h2><p>Show every room type, the lobby and the beach side.</p>',16),
  post(4,'Matterport vs 360° photos: which one is right for you?','matterport-vs-360-photos','Guides','matterport vs 360 tour','<p>Both options work. <strong>Matterport vs 360</strong> photo tours differ in cost, depth and floor plan output.</p>',24),
  post(5,'Draft: Real estate virtual tour checklist','real-estate-virtual-tour-checklist','Real estate','real estate virtual tour','<p>Draft in progress.</p>',1)
 ].map((p,i)=>i===4?{...p,status:'draft'}:p),
 categories:['Guides','Google','Hospitality','Real estate','News'].map((n,i)=>({id:i+1,name:n,slug:UI.slugify(n),desc:'',count:0})),
 tags:['virtual tour','street view','bangladesh','matterport','real estate'].map((n,i)=>({id:i+1,name:n,slug:UI.slugify(n)})),
 projects:[
  {id:1,clientId:1,progress:80,stage:'Review by client',clientNote:'First draft is ready – please check the scene names.',title:'Rupayan City – Showroom tour',slug:'rupayan-city-showroom',status:'publish',content:'<p>A full 360° walkthrough of the Rupayan City showroom floors, built so buyers can look around before they visit.</p><h2>What we delivered</h2><p>Forty scenes, floor plan overlay and Google Street View publishing.</p>',excerpt:'Showroom walkthrough with floor plan overlay.',image:'../assets/img/Rupayan-City.jpg',client:'Rupayan',type:'Real estate',services:['Virtual tours','Floor plans','Google Street View'],location:'Dhaka',completed:'2026-09-14',tags:['showroom','real estate'],tourUrl:'',videoUrl:'',featured:true,visibility:'public',password:'',priority:1,notes:'Client wants a Bangla version.',leadIds:[5],gallery:[],seoTitle:'',metaDesc:'',focusKw:'real estate virtual tour',noindex:false,ogImage:'',modified:d(8),published:d(8),author:1,commits:[]},
  {id:2,clientId:2,progress:35,stage:'Shooting / scanning',clientNote:'',title:'Supershop walkthrough',slug:'supershop-walkthrough',status:'publish',content:'<p>Retail 360° tour for a neighbourhood supershop.</p>',excerpt:'',image:'../assets/img/Supershop.jpg',client:'Supershop',type:'Retail',services:['Virtual tours','Google Street View'],location:'Chattogram',completed:'2026-07-02',tags:['retail'],tourUrl:'',videoUrl:'',featured:false,visibility:'public',password:'',priority:2,notes:'',leadIds:[],gallery:[],seoTitle:'',metaDesc:'',focusKw:'',noindex:false,ogImage:'',modified:d(40),published:d(40),author:1,commits:[]},
  {id:3,title:'Wedding stage 360°',slug:'wedding-stage',status:'draft',content:'<p>Draft.</p>',excerpt:'',image:'../assets/img/Wedding-stage.jpg',client:'Private venue',type:'Venue',services:['Aerial 360°'],location:'Sylhet',completed:'',tags:[],tourUrl:'',videoUrl:'',featured:false,visibility:'public',password:'',priority:3,notes:'',leadIds:[],gallery:[],seoTitle:'',metaDesc:'',focusKw:'',noindex:false,ogImage:'',modified:d(3),published:null,author:1,commits:[]}],
 pfs:{1:{'index.html':{t:'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Rupayan City – 360 tour</title>\n<link rel="stylesheet" href="css/style.css">\n</head>\n<body>\n<h1>Rupayan City showroom</h1>\n<p>Replace this page with your exported tour files.</p>\n<script src="js/app.js"></script>\n</body>\n</html>\n'},'css/':{d:1},'css/style.css':{t:'body{font-family:system-ui;background:#0b1020;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0}\nh1{color:#6aa7ff}\n'},'js/':{d:1},'js/app.js':{t:'console.log(\'Rupayan tour loaded\');\n'},'assets/':{d:1},'assets/readme.txt':{t:'Put scene images here.'}},2:{'index.php':{t:'<?php\n$title = \'Supershop tour\';\n?>\n<!doctype html><title><?= $title ?></title><h1><?= $title ?></h1>\n'}}},
 clients:[{id:1,name:'Rupayan',url:'',logo:'',email:'accounts@rupayan.example',phone:'+880 1700-000001',address:'Dhaka, Bangladesh',portal:{enabled:true,tempPass:'Pc-7Kq2-mXa9',mustChange:true,invited:d(12),lastLogin:null}},{id:2,name:'Infinitech Bangladesh',url:'https://infinitech.com.bd',logo:'',email:'',phone:'',address:'Dhaka, Bangladesh',portal:{enabled:false,tempPass:'',mustChange:false,invited:null,lastLogin:null}}],
 testimonials:[{id:1,name:'Restaurant owner, Dhanmondi',text:'Customers now call after seeing the inside on Google.',rating:5,status:'publish'},{id:2,name:'Hotel manager, Cox’s Bazar',text:'Booking questions dropped after we added the tour.',rating:5,status:'publish'}],
 faqs:[{id:1,q:'How long does a virtual tour take?',a:'Usually one day to shoot and a few days to process.',group:'General'},{id:2,q:'Do you work outside Dhaka?',a:'Yes, across Bangladesh.',group:'General'},{id:3,q:'Can I get Google Street View?',a:'Yes, we publish to Google Maps.',group:'Google'}],
 mediaFolders:['Brand','Projects','Pages','Hotels','Projects/2026'],
 media:(window.SEED_MEDIA||[]).map((m,i)=>({...m,folder:/logo|favicon|og-|brand/i.test(m.file)?'Brand':/ext\//.test(m.url)?'Pages':i%3===0?'Projects/2026':i%3===1?'Projects':'',user:i%4===0?2:1,uploaded:d(3+i*2.3),noindex:false,credit:'PanoClick',desc:'',tags:[],meta:i%5===0?{make:'Insta360',model:'X4',lens:'Dual 7.2mm f/2.0',exposure:'1/250 s',fnumber:'f/2.0',iso:200,focal:'7.2 mm',taken:d(10+i).slice(0,19).replace('T',' '),software:'Insta360 Studio 5.4',gps:i%10===0?{lat:23.7925+i*0.0007,lng:90.4078+i*0.0005}:null,orientation:'Horizontal',colorspace:'sRGB',sample:true}:null})),
 menus:{header:[
  {id:'h1',label:'Home',url:'index.html',children:[]},
  {id:'h2',label:'Virtual Tours',url:'virtual-tours.html',children:[{id:'h2a',label:'3D Virtual Tour',url:'tour-3d.html'},{id:'h2b',label:'Aerial 360°',url:'tour-aerial.html'},{id:'h2c',label:'Real estate',url:'tour-real-estate.html'}]},
  {id:'h3',label:'Google & Maps',url:'google-maps.html',children:[{id:'h3a',label:'Street View',url:'google-street-view.html'},{id:'h3b',label:'My Business',url:'google-business-view.html'}]},
  {id:'h4',label:'Studio',url:'studio.html',children:[]},{id:'h5',label:'Pricing',url:'pricing.html',children:[]},{id:'h6',label:'About',url:'about.html',children:[]},{id:'h7',label:'Contact',url:'contact.html',children:[]}],
  footer:[{id:'f1',label:'Privacy',url:'privacy.html',children:[]},{id:'f2',label:'Terms',url:'terms.html',children:[]},{id:'f3',label:'Payment',url:'payment.html',children:[]},{id:'f4',label:'Press',url:'press.html',children:[]}]},
 users:[
  {id:1,avatar:'',name:'Abdullah Al Naiem',email:'contact@panoclick.com',username:'naiem',role:'administrator',status:'active',last:d(0),created:d(300),bio:'Founder',phone:'+880 1836-969709'},
  {id:2,name:'Content Editor',email:'editor@panoclick.com',username:'editor',role:'editor',status:'active',last:d(2),created:d(120),bio:'',phone:''},
  {id:3,name:'SEO Specialist',email:'seo@panoclick.com',username:'seo',role:'seo',status:'active',last:d(5),created:d(90),bio:'',phone:''},
  {id:4,name:'Sales Rep',email:'sales@panoclick.com',username:'sales',role:'sales',status:'invited',last:null,created:d(4),bio:'',phone:''}],
 roles:{
  administrator:{label:'Administrator',caps:['*']},
  editor:{label:'Editor',caps:['pages','posts','media','projects','menus']},
  seo:{label:'SEO manager',caps:['pages','posts','seo','redirects','media']},
  sales:{label:'Sales',caps:['leads']},
  author:{label:'Author',caps:['posts','media']}},
 caps:[['pages','Pages'],['posts','Posts'],['media','Media'],['projects','Projects'],['leads','Quotation requests'],['menus','Menus & appearance'],['seo','SEO settings'],['redirects','Redirects & 404'],['translations','Translations'],['users','Users'],['settings','Settings'],['tools','Tools']],
 leads:[
  ['Rahim Uddin','Dhanmondi, Dhaka','Hotel / resort',['Virtual tours','Google Street View'],'new',2],['Nusrat Jahan','Gulshan 2, Dhaka','Restaurant',['Google My Business','Digital menu'],'new',5],
  ['Tanvir Hasan','Cox’s Bazar','Hotel / resort',['Virtual tours','Aerial 360°'],'contacted',20],['Mahmudul Karim','Chattogram','Showroom',['Virtual tours','Floor plans'],'quoted',46],
  ['Sadia Rahman','Uttara, Dhaka','Real estate',['3D scanning','Floor plans'],'won',90],['Imran Khan','Sylhet','Clinic',['Google Street View'],'lost',140],['Farhana Akter','Banani, Dhaka','Event venue',['Virtual tours','Photography'],'quoted',200],['Jahid Alam','Rajshahi','School',['Virtual tours'],'contacted',260]
 ].map((x,i)=>({id:i+1,clientId:i===3?1:'',name:x[0],email:x[0].split(' ')[0].toLowerCase()+'@example.com',phone:'+880 17'+(10000000+i*1234567).toString().slice(0,8),location:x[1],business:x[2],services:x[3],status:x[4],budget:['৳ 20k–50k','৳ 50k–1L','Not sure'][i%3],timing:['This month','Next 3 months','Just exploring'][i%3],area:[800,2500,1200,5000,1800,900,3000,6000][i],points:[8,25,12,40,16,9,30,55][i],message:'We would like a quotation. Please call after 11am.',contact:['phone','whatsapp'],sample:i%2===0,assigned:i%2?2:1,created:d([0.1,0.2,12,40,75,110,140,160][i]),notes:[],projectIds:i===4?[1]:[],value:[0,0,45000,80000,120000,0,60000,0][i],source:['Google','Facebook','Referral','Google'][i%4]})),
 messages:[{id:1,name:'Sakib',email:'sakib@example.com',subject:'Partnership',body:'Do you do reseller work?',created:d(1),read:false},{id:2,name:'Mim',email:'mim@example.com',subject:'Job',body:'Are you hiring photographers?',created:d(6),read:true}],
 shortlinks:(()=>{let x=7;const r=()=>(x=(x*16807)%2147483647)/2147483647;const refs=['google.com','facebook.com','(direct)','whatsapp','instagram.com','bing.com'],dv=['Mobile','Desktop','Mobile','Tablet'],ct=['Bangladesh','Bangladesh','Bangladesh','India','UAE','USA'],br=['Chrome','Safari','Chrome','Firefox','Edge'];const mk=(id,slug,dest,title,dom,n,age,tags)=>({id,slug,dest,title,domain:dom,tags,code:301,on:true,created:d(age),expires:'',pass:'',limit:0,utm:'',clicks:[...Array(n)].map(()=>({t:d(r()*Math.min(age,30)),ref:refs[Math.floor(r()*refs.length)],dev:dv[Math.floor(r()*4)],country:ct[Math.floor(r()*6)],br:br[Math.floor(r()*5)]}))});return[mk(1,'quote','https://panoclick.com/contact','Quotation page','panoclick.com',84,40,['campaign']),mk(2,'hotel-demo','https://panoclick.com/virtual-tours/tour-hotels','Hotel tours demo','panoclick.com',51,22,['hotel']),mk(3,'wa','https://wa.me/8801700000000','WhatsApp chat','panoclick.com',130,60,['social']),mk(4,'menu','https://panoclick.com/studio/digital-menu','Digital menu','panoclick.com.bd',27,12,['restaurant']),mk(5,'rupayan','https://panoclick.com/project/rupayan-city-showroom','Rupayan tour','panoclick.com',33,9,['project']),mk(6,'old','https://example.com/expired','Expired offer','panoclick.com',8,90,[])]})(),
 redirects:[{id:1,from:'/virtual-tour',to:'/virtual-tours.html',code:301,hits:42,on:true},{id:2,from:'/3d-tour',to:'/tour-3d.html',code:301,hits:18,on:true},{id:3,from:'/panoclick-pricing',to:'/pricing.html',code:301,hits:9,on:true}],
 log404:[{id:1,url:'/wp-login.php',hits:213,last:d(0),ref:''},{id:2,url:'/virtual-tour-bd',hits:31,last:d(1),ref:'google.com'},{id:3,url:'/xmlrpc.php',hits:120,last:d(0),ref:''},{id:4,url:'/360-tour-dhaka',hits:12,last:d(3),ref:'facebook.com'}],
 keywords:[['virtual tour bangladesh','/',3,5,320],['360 virtual tour dhaka','/virtual-tours.html',7,9,140],['google street view trusted photographer bangladesh','/google-street-view.html',4,4,40],['virtual tour cost','/tour-cost.html',9,12,210],['hotel virtual tour','/tour-hotels.html',12,15,90],['real estate virtual tour bd','/tour-real-estate.html',6,6,70],['3d scanning bangladesh','/tour-3d.html',11,14,50]].map((k,i)=>({id:i+1,kw:k[0],url:k[1],pos:k[2],prev:k[3],vol:k[4]})),
 competitors:[{id:1,name:'Competitor A',url:'example-a.com',kw:'virtual tour bangladesh',pos:2,notes:'',region:'Dhaka',country:'Bangladesh',contact:'Mr. Karim',phone:'+880 1700-111111',email:'info@example-a.com',address:'Gulshan 1, Dhaka',services:'360 tours, drone',price:'৳৳',strengths:'Strong Facebook presence',weaknesses:'Slow website',facebook:'',linkedin:''},{id:2,name:'Competitor B',url:'example-b.com',kw:'360 tour dhaka',pos:4,notes:'',region:'Chattogram',country:'Bangladesh',contact:'',phone:'',email:'',address:'',services:'Street View',price:'৳',strengths:'',weaknesses:'',facebook:'',linkedin:''}],
 translations:null,
 wallets:[{id:1,name:'Cash in hand',type:'cash',opening:60000,color:'#16a34a'},{id:2,name:'Business bank account',type:'bank',opening:120000,color:'#2563eb'},{id:3,name:'bKash (merchant)',type:'mfs',opening:8000,color:'#e2136e'}],
 invoices:(()=>{const it=(n,p,q)=>({name:n,desc:'',price:p,qty:q||1}),pay=(a,dd,w)=>[{id:1,date:d(dd),amount:a,method:w===3?'bKash':w===2?'Bank transfer':'Cash',walletId:w,ref:''}];
  return[
  {id:1,no:'PC/26/000001',clientId:1,billName:'Rupayan',billAddr:'Dhaka, Bangladesh',billTax:'',projectId:1,leadId:null,issue:d(60),due:d(53),currency:'BDT',rate:1,items:[it('360° virtual tour – showroom',45000),it('Hosting & maintenance (1 year)',6000)],discount:0,discType:'amt',adjust:0,note:'Thank you for your business.',terms:'Payment is due within 7 days.',status:'paid',payments:pay(51000,52,2),refunds:[],created:d(60)},
  {id:2,no:'PC/26/000002',clientId:2,billName:'Infinitech Bangladesh',billAddr:'Dhaka, Bangladesh',billTax:'',projectId:null,leadId:null,issue:d(30),due:d(23),currency:'BDT',rate:1,items:[it('Google Street View – 20 panoramas',30000)],discount:2000,discType:'amt',adjust:0,note:'',terms:'Payment is due within 7 days.',status:'sent',payments:pay(14000,20,3),refunds:[],created:d(30)},
  {id:3,no:'PC/26/000003',clientId:1,billName:'Rupayan',billAddr:'Dhaka, Bangladesh',billTax:'',projectId:1,leadId:null,issue:d(10),due:d(3),currency:'BDT',rate:1,items:[it('Aerial 360° – 4 locations',12000,4)],discount:0,discType:'amt',adjust:0,note:'',terms:'Payment is due within 7 days.',status:'sent',payments:[],refunds:[],created:d(10)},
  {id:4,no:'PC/26/000004',clientId:null,billName:'Sadia Rahman',billAddr:'Uttara, Dhaka',billTax:'',projectId:null,leadId:5,issue:d(75),due:d(68),currency:'BDT',rate:1,items:[it('3D scanning + floor plans',38000)],discount:0,discType:'amt',adjust:0,note:'',terms:'',status:'refunded',payments:pay(38000,70,1),refunds:[{id:1,date:d(40),amount:8000,reason:'Floor plan scope reduced',walletId:1}],created:d(75)},
  {id:5,no:'PC/26/000005',clientId:null,billName:'Farhana Akter',billAddr:'Banani, Dhaka',billTax:'',projectId:null,leadId:7,issue:d(1),due:d(-6),currency:'BDT',rate:1,items:[it('Virtual tour – event venue',28000),it('Photography (half day)',7000)],discount:10,discType:'pct',adjust:0,note:'',terms:'Payment is due within 7 days.',status:'draft',payments:[],refunds:[],created:d(1)}]})(),
 txns:(()=>{let x=11;const r=()=>(x=(x*16807)%2147483647)/2147483647;const o=[];let id=1;const add=(dd,type,amount,walletId,category,party,note,extra)=>o.push({id:id++,date:d(dd),type,amount,walletId,category,party,note,invoiceId:null,receipt:'',ref:'',...extra});
  add(52,'income',51000,2,'Project payment','Rupayan','Invoice PC/26/000001',{invoiceId:1});add(20,'income',14000,3,'Project payment','Infinitech Bangladesh','Part payment – PC/26/000002',{invoiceId:2});add(70,'income',38000,1,'Project payment','Sadia Rahman','Invoice PC/26/000004',{invoiceId:4});add(40,'refund',8000,1,'Refund','Sadia Rahman','Refund – PC/26/000004',{invoiceId:4});
  for(let m=0;m<6;m++){const b=m*30;add(b+3,'expense',3500,2,'Internet & hosting','Local ISP','Monthly',{recurring:'monthly'});add(b+5,'expense',2200,3,'Software & tools','Adobe / Pano tools','Subscription',{recurring:'monthly'});add(b+9,'expense',Math.round(4000+r()*6000),1,'Travel & transport','Field shoot','Shoot travel');add(b+12,'expense',Math.round(1500+r()*2500),1,'Equipment','Camera accessories','Batteries, tripod parts');if(m<5)add(b+16,'income',Math.round(12000+r()*30000),m%2?3:2,'Project payment','Various clients','Small projects')}
  add(4,'income',26000,3,'Project payment','Various clients','Walk-in project');add(100,'investment',100000,2,'Owner investment','Owner','Initial capital');add(14,'expense',12000,2,'Salary & fees','Freelance editor','Editing work');add(8,'withdrawal',10000,2,'Owner withdrawal','Owner','Personal');add(6,'transfer',5000,2,'Transfer','','Bank → Cash',{toWalletId:1});return o})(),
 ga:(()=>{let x=5;const r=()=>(x=(x*16807)%2147483647)/2147483647;const days=Array.from({length:30},(_,i)=>{const u=Math.round(40+r()*55+i*.9);return{d:new Date(Date.now()-(29-i)*864e5).toISOString().slice(0,10),users:u,sessions:Math.round(u*1.25),views:Math.round(u*2.6)}});
  return{days,pages:[['/',1840,'01:12'],['/virtual-tours',920,'02:05'],['/google-street-view',611,'01:48'],['/pricing',402,'01:30'],['/contact',288,'00:52'],['/blog/virtual-tour-cost-bangladesh',241,'03:10']],sources:[['Organic Search',1220],['Direct',640],['Social',410],['Referral',230],['Paid',90]],countries:[['Bangladesh',2310],['India',160],['UAE',72],['USA',58],['UK',31]],devices:[['Mobile',1780],['Desktop',730],['Tablet',121]],events:[['quotation_submit',64],['click_whatsapp',121],['click_phone',87],['tour_open',402]]}})(),

 activity:[
  {t:d(0),u:'Abdullah Al Naiem',uid:1,type:'security',a:'Logged in',ip:'103.145.22.18',ua:'Chrome 131 · Windows 11',loc:'Dhaka, Bangladesh',details:{method:'password',result:'success'}},
  {t:d(0.1),u:'SEO Specialist',uid:3,type:'content',a:'Updated SEO title of “Pricing”',ip:'103.145.22.40',ua:'Firefox 133 · macOS',loc:'Dhaka, Bangladesh',details:{object:'page #118',field:'seoTitle',before:'Pricing',after:'Virtual Tour Pricing in Bangladesh | PanoClick'}},
  {t:d(1),u:'Content Editor',uid:2,type:'content',a:'Published “Google Street View for restaurants”',ip:'27.147.190.5',ua:'Chrome 131 · Android',loc:'Chattogram, Bangladesh',details:{object:'post #202',status:'draft → publish'}},
  {t:d(2),u:'Abdullah Al Naiem',uid:1,type:'settings',a:'Saved Email settings',ip:'103.145.22.18',ua:'Chrome 131 · Windows 11',loc:'Dhaka, Bangladesh',details:{group:'settings.email',changed:['from','notifyTo']}},
  {t:d(3),u:'Unknown',uid:0,type:'security',a:'Failed login for “admin”',ip:'185.220.101.4',ua:'curl/8.4',loc:'Unknown',details:{attempts:5,result:'blocked'}}],
 settings:{
  domains:[{id:1,host:'panoclick.com',primary:true,status:'verified',ssl:'active',added:d(300),note:'Main domain'},{id:2,host:'panoclick.com.bd',primary:false,status:'verified',ssl:'active',added:d(40),note:'Local TLD',int:{ga4:'',gtm:'',pixel:'',gsc:'',bing:'',yandex:''}},{id:3,host:'panoclick.net',primary:false,status:'pending',ssl:'pending',added:d(2),note:'',int:{ga4:'',gtm:'',pixel:'',gsc:'',bing:'',yandex:''}}],
  invoice:{company:{name:'PanoClick',logo:'../assets/img/PanoClick-Logo-Only.png',address:'Dhaka, Bangladesh',tin:''},refFormat:'PC/%YY%/%SEQ:6%',seqReset:'yearly',seqPeriod:'',next:6,dueDays:7,tax:{mode:'none',rate:15,label:'VAT',showReg:false},lockAfterSent:true,currency:'BDT',accent:'#245fe7',barcode:true,watermark:true,title:'INVOICE',colHead:{sl:'SL',name:'SERVICE NAME',price:'PRICE',qty:'QTY',total:'TOTAL'},terms:'Payment is due within 7 days.',note:'',payHead:'Payment methods',bank:{name:'Your bank name',holder:'Account holder',acc:'0000000000',routing:'000000000',swift:''},mfsList:[{id:1,name:'bKash',type:'Personal',number:'+880 1XXX-XXXXXX',note:'Send money – use invoice ref as reference',logo:'',bg:'#fdf2f8',border:2,borderColor:'#e2136e',color:'#9d0c4d',size:'md',radius:12,show:true},{id:2,name:'Nagad',type:'Merchant',number:'+880 1XXX-XXXXXX',note:'',logo:'',bg:'#fff7ed',border:2,borderColor:'#f26522',color:'#9a3f0e',size:'md',radius:12,show:true},{id:3,name:'Rocket',type:'Personal',number:'+880 1XXXXXXXXX-X',note:'',logo:'',bg:'#faf5ff',border:2,borderColor:'#8c3494',color:'#5b2160',size:'md',radius:12,show:false}],foot:{web:'panoclick.com',phone:'+880 1836-969709',email:'contact@panoclick.com'}},
  accounts:{catIn:['Project payment','Retainer / maintenance','Owner investment','Other income'],catOut:['Internet & hosting','Software & tools','Travel & transport','Equipment','Salary & fees','Marketing','Office & utilities','Owner withdrawal','Other expense'],budgets:{'Internet & hosting':4000,'Software & tools':3000,'Travel & transport':8000,'Marketing':5000},lowBalance:20000},
  portal:{on:true,title:'PanoClick client portal',welcome:'Welcome! Track your quotations, invoices and project progress here.',show:{quotes:true,invoices:true,projects:true,notes:true,files:false},allowMessage:true,allowDownload:true,subdomain:'client',footer:'Need help? contact@panoclick.com'},
  analytics:{connected:false,account:'',propId:'',measurementId:'',freq:'daily',metrics:['users','sessions','views','events'],importPages:true,showDash:true,lastSync:null,history:[]},
  preloader:{on:false,type:'spinner',spinner:'ring',image:'',lottieUrl:'',lottieJson:'',text:'PanoClick',tip:'Loading your tour…',bgType:'solid',bg:'#0b1020',bg2:'#245fe7',bgImage:'',color:'#ffffff',size:64,minMs:700,show:'first',exit:'fade',exclude:'',progress:true},
  shortener:{dedicated:[{id:1,host:'pck.link',status:'pending'}],defaultDomain:'panoclick.com',prefix:'go',slugLen:6,reserved:'admin,api,project,blog,contact,pricing',notFound:'/',botFilter:true,retention:'12',redirect:301,utmDefault:false},
  domainSeo:{mode:'self',perDomainSitemap:true,perDomainRobots:true,keepHost:true},
  ai:{llms:true,llmsText:'# PanoClick\n> 360° virtual tours, Google Street View and virtual tour services across Bangladesh.\n\n## Services\n- [3D Virtual Tour](/tour-3d): walk-through tours for homes, hotels and shops\n- [Google Street View](/google-street-view): trusted photographer service\n- [Pricing](/pricing): estimates in BDT\n',crawlers:{GPTBot:'allow','ChatGPT-User':'allow','OAI-SearchBot':'allow',ClaudeBot:'allow','Claude-SearchBot':'allow',PerplexityBot:'allow','Google-Extended':'allow','Applebot-Extended':'allow',CCBot:'block',Bytespider:'block','Meta-ExternalAgent':'allow'},brandSummary:'PanoClick is a Bangladeshi company that creates 360° virtual tours and publishes them to Google Street View and Google Maps for businesses.',facts:'Serves all of Bangladesh\nFree sample available\nPricing in BDT\nParent company: Infinitech Bangladesh',citeUrl:'https://panoclick.com/',indexnow:true,indexnowKey:'',bingKey:'',prompts:[{id:1,p:'best virtual tour company in Bangladesh',engine:'ChatGPT',mentioned:true,last:d(4)},{id:2,p:'how much does a 360 tour cost in Dhaka',engine:'Perplexity',mentioned:false,last:d(4)},{id:3,p:'google street view photographer Dhaka',engine:'Google AI Overview',mentioned:false,last:d(11)}]},
  projects:{mode:'path',base:'project',sub:'project',indexOrder:'index.html,index.htm,index.php'},
  general:{title:'PanoClick',tagline:'Virtual tours for Bangladesh',url:SITE,adminEmail:'contact@panoclick.com',lang:'en',tz:'Asia/Dhaka',dateFmt:'d M Y',timeFmt:'h:i A',weekStart:'6',currency:'BDT'},
  reading:{front:'index',blogPage:'',perPage:10,noindexSearch:true,visible:true},
  permalinks:{structure:'/%slug%/',ext:'.html',postBase:'/blog/',trailing:false},
  contact:{email:'contact@panoclick.com',phone:'+880 1836-969709',whatsapp:'+880 1700-000000',address:'Dhaka, Bangladesh',hours:'Sat–Thu 10:00–19:00',facebook:'',instagram:'',youtube:'',linkedin:'',x:'',tiktok:''},
  integrations:{ga4:'',gtm:'',pixel:'',gsc:'',bing:'',recaptcha:'off',recaptchaSite:'',recaptchaSecret:'',gmapsKey:'',whatsappApi:'',mailProvider:'smtp'},
  email:{from:'PanoClick <no-reply@panoclick.com>',driver:'smtp',host:'smtp.example.com',port:587,user:'',pass:'',enc:'tls',notifyTo:'contact@panoclick.com'},
  privacy:{cookieBanner:true,cookieText:'We use cookies to improve your experience.',policyPage:'privacy',retention:'24',analyticsConsent:true},
  branding:{logo:'../assets/img/PanoClick-Logo-Only.png',favicon:'../assets/img/PanoClick-Favicon.png',accent:'#245fe7',accent2:'#3b82f6',font:'Exo 2',defaultTheme:'system',announce:'',announceOn:false,announceLink:''},
  hf:{headerCode:'',footerCode:'',footerText:'© PanoClick – a company of Infinitech Bangladesh',showSocial:true,showLang:true,ctaLabel:'Get a quote',ctaUrl:'contact.html'},
  maintenance:{on:false,msg:'We’ll be back shortly.'}},
 quote:{
  mapProvider:'leaflet',
  providers:{leaflet:{label:'Leaflet + OpenStreetMap',key:false,note:'Free. No API key.'},google:{label:'Google Maps',key:true,note:'Needs a Maps JavaScript API key.'},mapbox:{label:'Mapbox',key:true,note:'Needs a public access token.'},maptiler:{label:'MapTiler',key:true,note:'Needs an API key.'},bing:{label:'Bing Maps',key:true,note:'Needs a Bing Maps key.'},here:{label:'HERE Maps',key:true,note:'Needs an API key.'}},
  keys:{google:'',mapbox:'',maptiler:'',bing:'',here:''},defCenter:'23.8103,90.4125',defZoom:11,country:'bd',
  services:sv.map((n,i)=>({id:UI.slugify(n),label:n,on:true,order:i,icon:'tour'})),
  floorPlan:{on:true,types:'jpg,png,svg,pdf,dwg,dxf',maxMb:20},
  budgets:['Under ৳20,000','৳20,000–50,000','৳50,000–1,00,000','Above ৳1,00,000','Not sure yet'],
  timings:['As soon as possible','This month','Within 3 months','Just exploring'],
  businessTypes:['Hotel / resort','Restaurant','Real estate','Showroom','Clinic','School','Event venue','Office','Other'],
  addons:['Floor plan','Google Street View publishing','Drone shots','Digital menu','Sample first'],
  questions:[{id:'q1',label:'Do you need a sample first?',type:'yes/no',on:true},{id:'q2',label:'Do you have a 2D floor plan?',type:'yes/no',on:true},{id:'q3',label:'Is the space furnished and ready to shoot?',type:'yes/no',on:true},{id:'q4',label:'Any deadline or event date?',type:'text',on:true}],
  contactMethods:['Phone call','WhatsApp','Email'],recipients:'contact@panoclick.com',autoReply:true,autoReplyText:'Thanks! We will send your quotation within one working day.',whatsappFlow:true,saveDraft:true,honeypot:true,
 },
 seo:{
  general:{siteName:'PanoClick',altName:'PanoClick Bangladesh',sep:'|',indexable:true,ogImage:'../assets/img/og-default.png',twitter:'',fbAppId:'',gsc:'',bing:'',yandex:'',ga4:'',language:'en-BD'},
  templates:{page:{title:'%%title%% %%sep%% %%sitename%%',desc:'%%excerpt%%'},post:{title:'%%title%% %%sep%% %%sitename%%',desc:'%%excerpt%%'},home:{title:'%%sitename%% %%sep%% 360° virtual tours in Bangladesh',desc:'%%tagline%%'},category:{title:'%%term%% Archives %%sep%% %%sitename%%',desc:''},search:{title:'You searched for %%searchphrase%% %%sep%% %%sitename%%',desc:''},e404:{title:'Page not found %%sep%% %%sitename%%',desc:''}},
  org:{type:'ProfessionalService',name:'PanoClick',legal:'Infinitech Bangladesh',logo:'../assets/img/PanoClick-Logo-Only.png',phone:'+880 1836-969709',email:'contact@panoclick.com',founded:'2018',street:'',locality:'Dhaka',region:'Dhaka Division',postal:'',country:'BD',lat:'23.8103',lng:'90.4125',price:'৳৳',hours:[['Sat','10:00','19:00'],['Sun','10:00','19:00'],['Mon','10:00','19:00'],['Tue','10:00','19:00'],['Wed','10:00','19:00'],['Thu','10:00','19:00']],areas:'Dhaka, Chattogram, Sylhet, Cox’s Bazar, Rajshahi, Khulna, Bangladesh',sameAs:'',person:'Abdullah Al Naiem'},
  social:{ogDefault:true,twitterCard:'summary_large_image',fb:'',x:'',ig:'',yt:'',li:'',pin:''},
  schema:{breadcrumbs:true,sitelinksSearch:true,faq:true,service:true,video:true,speakable:false,article:'Article'},
  sitemap:{on:true,images:true,posts:true,pages:true,projects:true,exclude:'',ping:true},
  robots:'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /data/\nDisallow: /*?nocfg=\n\nSitemap: '+SITE+'/sitemap.xml\n',
  breadcrumbs:{sep:'›',home:'Home',prefix:'',showCurrent:true},
  health:{}},
 };
}
function load(){try{const s=localStorage.getItem(KEY);if(s)return JSON.parse(s)}catch(e){}return null}
let DB=load();if(!DB){DB=seed()}
/* migration: new keys from newer seeds are filled in without touching the user's own data */
(function(){const fresh=seed(),fill=(a,b)=>{Object.keys(b).forEach(k=>{if(a[k]===undefined)a[k]=JSON.parse(JSON.stringify(b[k]));else if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')fill(a[k],b[k])})};
 Object.keys(fresh).forEach(k=>{if(DB[k]===undefined)DB[k]=fresh[k]});fill(DB.settings,fresh.settings);
 DB.pages.forEach(p=>{const f=fresh.pages.find(x=>x.id===p.id);if(f){['isService','servicePrice'].forEach(k=>{if(p[k]===undefined&&f[k]!==undefined)p[k]=f[k]})}})})();
function persist(){try{localStorage.setItem(KEY,JSON.stringify(DB));return true}catch(e){return false}}
persist();
const lat=ms=>new Promise(r=>setTimeout(r,ms));
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
/* ---- the single swap point ---- */
async function call(method,res,id,body){await lat(40);
 const col=DB[res];
 if(Array.isArray(col)&&res!=='mediaFolders'){
  if(method==='GET'&&id==null)return clone(col);
  if(method==='GET')return clone(col.find(x=>String(x.id)===String(id)));
  if(method==='POST'){const it={...body,id:body.id||(col.reduce((m,x)=>Math.max(m,+x.id||0),0)+1)};col.unshift(it);persist();return clone(it)}
  if(method==='PUT'){const i=col.findIndex(x=>String(x.id)===String(id));if(i<0)throw new Error('Not found');col[i]={...col[i],...body};persist();return clone(col[i])}
  if(method==='DELETE'){const i=col.findIndex(x=>String(x.id)===String(id));if(i>=0)col.splice(i,1);persist();return true}
 }else{ /* singleton / object */
  if(method==='GET')return id==null?clone(col):clone(col&&col[id]);
  if(method==='PUT'){if(id==null)DB[res]=body;else DB[res][id]=body;persist();return clone(body)}
 }}
const API={
 list:r=>call('GET',r),get:(r,id)=>call('GET',r,id),create:(r,b)=>call('POST',r,null,b),update:(r,id,b)=>call('PUT',r,id,b),remove:(r,id)=>call('DELETE',r,id),
 obj:(r,k)=>call('GET',r,k),setObj:(r,k,b)=>call('PUT',r,k,b),
 async log(a,type,details){const u=PCA.user||{};type=type||(/log(ged)? ?(in|out)|password|role|permission/i.test(a)?'security':/setting|saved|integration|domain|brand|menu|redirect|shortlink/i.test(a)?'settings':'content');PCA.ip=PCA.ip||'103.145.'+(10+Math.floor(Math.random()*200))+'.'+(2+Math.floor(Math.random()*250));DB.activity.unshift({t:now(),u:u.name||'System',uid:u.id||0,type,a,ip:PCA.ip,ua:navigator.userAgent.includes('Firefox')?'Firefox · desktop':'Chrome · desktop',loc:'Dhaka, Bangladesh',details:details||{}});DB.activity=DB.activity.slice(0,500);persist()},
 reset(){localStorage.removeItem(KEY);DB=seed();persist()},
 sync:()=>DB,
 fs:id=>DB.pfs[id]||(DB.pfs[id]={}),fsSave:()=>persist(),fsDrop:id=>{delete DB.pfs[id];persist()}, /* sync read for rendering counts only */
 async translations(){if(DB.translations)return DB.translations;try{const r=await fetch('../assets/i18n/bn.json');const j=await r.json();DB.translations=Object.entries(j).slice(0,1500).map(([k,v],i)=>({id:i+1,key:k,en:k,bn:typeof v==='string'?v:JSON.stringify(v),done:true}));persist()}catch(e){DB.translations=[]}return DB.translations}
};
window.API=API;window.PCSITE=SITE;
})();
