/* Yoast-style content analysis (client side, pure functions) */
(function(){
const strip=h=>{const d=document.createElement('div');d.innerHTML=h||'';return d};
const words=t=>(t.toLowerCase().match(/[\p{L}\p{N}’']+/gu)||[]);
const sents=t=>t.split(/(?<=[.!?।])\s+/).map(s=>s.trim()).filter(Boolean);
const syl=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(!w)return 0;if(w.length<=3)return 1;w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');return(w.match(/[aeiouy]{1,2}/g)||[1]).length};
const TRANS='however,therefore,because,also,for example,for instance,in addition,moreover,finally,first,second,next,then,so,but,although,since,meanwhile,as a result,in fact,similarly,instead,otherwise,after,before,while,furthermore,consequently,thus,hence,still,yet'.split(',');
const PASSIVE=/\b(is|are|was|were|be|been|being)\s+(\w+ed|made|done|given|taken|shown|seen|built|written|known)\b/i;
const R=(s,t)=>({s,t});/* s: good|ok|bad */
function analyze(o){/* {title,slug,desc,kw,html,url} */
 const d=strip(o.html),text=(d.textContent||'').replace(/\s+/g,' ').trim(),w=words(text),kw=(o.kw||'').trim().toLowerCase(),kws=words(kw);
 const has=s=>kw&&String(s||'').toLowerCase().includes(kw);
 const hasLoose=s=>kws.length&&kws.every(k=>String(s||'').toLowerCase().includes(k.slice(0,Math.max(3,k.length-1))));
 const seo=[],read=[],P=d.querySelectorAll('p'),H=[...d.querySelectorAll('h2,h3,h4')],imgs=[...d.querySelectorAll('img')],links=[...d.querySelectorAll('a[href]')];
 const first=(P[0]&&P[0].textContent)||'';
 if(!kw)seo.push(R('bad','No focus keyphrase set. Add the phrase people search for, e.g. “virtual tour Dhaka”.'));
 else{
  seo.push(kws.length>4?R('ok','Keyphrase is long ('+kws.length+' words). 2–4 words is usually easier to rank for.'):R('good','Focus keyphrase set: “'+kw+'”.'));
  seo.push(has(o.title)?(o.title.toLowerCase().indexOf(kw)<=Math.max(5,o.title.length/3)?R('good','Keyphrase appears at the beginning of the SEO title.'):R('ok','Keyphrase is in the SEO title, but not near the start. Move it forward.')):R('bad','Keyphrase missing from the SEO title.'));
  seo.push(has(o.desc)?R('good','Keyphrase appears in the meta description.'):R('bad','Keyphrase missing from the meta description.'));
  seo.push(hasLoose(o.slug.replace(/-/g,' '))?R('good','Keyphrase appears in the URL slug.'):R('ok','Keyphrase is not in the URL slug. Consider “'+UI.slugify(kw)+'”.'));
  seo.push(has(first)?R('good','Keyphrase appears in the first paragraph.'):R('bad','Keyphrase missing from the first paragraph.'));
  const hk=H.filter(h=>has(h.textContent)).length;seo.push(!H.length?R('ok','No subheadings (H2/H3) yet.'):hk?R('good',hk+' of '+H.length+' subheadings contain the keyphrase.'):R('bad','No subheading contains the keyphrase. Add it to at least one H2.'));
  const c=text.toLowerCase().split(kw).length-1,dens=w.length?(c*kws.length/w.length*100):0;
  seo.push(c===0?R('bad','Keyphrase not found in the text.'):dens>3?R('bad','Keyphrase density '+dens.toFixed(1)+'% (×'+c+') is too high – looks like stuffing.'):dens<.5?R('ok','Keyphrase density '+dens.toFixed(1)+'% (×'+c+'). Use it a few more times.'):R('good','Keyphrase density '+dens.toFixed(1)+'% (×'+c+').'));
  const aa=imgs.filter(i=>has(i.alt)).length;if(imgs.length)seo.push(aa?R('good','An image alt text contains the keyphrase.'):R('ok','No image alt text contains the keyphrase.'));
  const dup=(window.API.sync().pages.concat(window.API.sync().posts)).filter(p=>p.focusKw&&p.focusKw.toLowerCase()===kw&&p.slug!==o.slug);
  seo.push(dup.length?R('bad','Keyphrase already used on “'+dup[0].title+'”. Pages would compete with each other.'):R('good','Keyphrase has not been used before.'));
 }
 const L=text.length?w.length:0;seo.push(L<150?R('bad','Only '+L+' words. Aim for at least 300 on service pages and 600+ on guides.'):L<300?R('ok',L+' words. Add more useful detail (300+ recommended).'):R('good',L+' words.'));
 const tl=(o.title||'').length;seo.push(!tl?R('bad','SEO title is empty.'):tl<35?R('ok','SEO title is short ('+tl+'/60).'):tl>60?R('ok','SEO title may be cut off ('+tl+'/60).'):R('good','SEO title length is good ('+tl+'/60).'));
 const dl=(o.desc||'').length;seo.push(!dl?R('bad','No meta description. Google will choose random text.'):dl<110?R('ok','Meta description is short ('+dl+'/160).'):dl>160?R('ok','Meta description may be cut off ('+dl+'/160).'):R('good','Meta description length is good ('+dl+'/160).'));
 const int=links.filter(a=>!/^https?:/.test(a.getAttribute('href'))||a.href.includes('panoclick.com')).length,ext=links.length-int;
 seo.push(int?R('good',int+' internal link'+(int>1?'s':'')+'.'):R('bad','No internal links. Link to related service pages.'));
 seo.push(ext?R('good',ext+' outbound link'+(ext>1?'s':'')+'.'):R('ok','No outbound links. A relevant authoritative link can help.'));
 if(imgs.length){const miss=imgs.filter(i=>!(i.alt||'').trim()).length;seo.push(miss?R('bad',miss+' image'+(miss>1?'s':'')+' without alt text.'):R('good','All images have alt text.'))}else seo.push(R('ok','No images. Add at least one with alt text.'));
 /* readability */
 const S=sents(text),long=S.filter(s=>words(s).length>20);
 read.push(!S.length?R('ok','No text yet.'):(long.length/S.length>.25?R('bad',Math.round(long.length/S.length*100)+'% of sentences are longer than 20 words (max 25%).'):R('good','Sentence length is good.')));
 const lp=[...P].filter(p=>words(p.textContent).length>150).length;read.push(lp?R('bad',lp+' paragraph'+(lp>1?'s':'')+' longer than 150 words.'):R('good','Paragraph length is good.'));
 read.push(L>300&&!H.length?R('bad','No subheadings in a text of '+L+' words.'):R('good','Subheading distribution is good.'));
 if(w.length>30){const asl=w.length/Math.max(1,S.length),asw=w.reduce((a,x)=>a+syl(x),0)/w.length,fl=206.835-1.015*asl-84.6*asw;read.push(fl<50?R('bad','Flesch reading ease '+fl.toFixed(0)+' – difficult. Use shorter words and sentences.'):fl<60?R('ok','Flesch reading ease '+fl.toFixed(0)+' – fairly difficult.'):R('good','Flesch reading ease '+fl.toFixed(0)+' – easy to read.'))}
 let rep=0,run=1;for(let i=1;i<S.length;i++){if(words(S[i])[0]===words(S[i-1])[0]){run++;if(run===3)rep++}else run=1}read.push(rep?R('bad','Three sentences in a row start with the same word.'):R('good','Sentence beginnings are varied.'));
 const ps=S.filter(s=>PASSIVE.test(s)).length;read.push(S.length&&ps/S.length>.1?R('ok',Math.round(ps/S.length*100)+'% passive voice (max 10%).'):R('good','Passive voice is under control.'));
 const tw=S.filter(s=>TRANS.some(t=>new RegExp('\\b'+t+'\\b','i').test(s))).length;read.push(S.length>4&&tw/S.length<.2?R('ok','Only '+Math.round(tw/S.length*100)+'% of sentences use transition words (aim for 30%).'):R('good','Transition words are used well.'));
 const lvl=a=>a.some(x=>x.s==='bad')?'bad':a.some(x=>x.s==='ok')?'ok':'good';
 const pts=a=>Math.round(a.reduce((n,x)=>n+(x.s==='good'?1:x.s==='ok'?.5:0),0)/a.length*100);
 return{seo,read,seoLevel:lvl(seo),readLevel:lvl(read),seoScore:pts(seo),readScore:pts(read),words:L,text}}
/* Build JSON-LD preview for an item */
function schema(o){/* {type,title,desc,url,image,faq:[{q,a}],steps:[],service:{name,area,price},video:{url,name},author,pub,mod} */
 const org=window.API.sync().seo.org,base='https://panoclick.com',g=[];
 const pg={'@type':o.type==='Home'?'WebPage':o.type||'WebPage','@id':o.url+'#webpage',url:o.url,name:o.title,description:o.desc,inLanguage:'en-BD',isPartOf:{'@id':base+'/#website'},about:{'@id':base+'/#organization'}};
 if(o.image)pg.primaryImageOfPage={'@type':'ImageObject',url:o.image};
 if(o.type==='Article'||o.type==='BlogPosting'||o.type==='NewsArticle'){Object.assign(pg,{'@type':o.type,headline:o.title,datePublished:o.pub,dateModified:o.mod,author:{'@type':'Person',name:o.author||org.person},publisher:{'@id':base+'/#organization'},mainEntityOfPage:o.url,image:o.image})}
 g.push(pg);
 if(o.service&&o.service.name)g.push({'@type':'Service','@id':o.url+'#service',name:o.service.name,serviceType:o.service.name,provider:{'@id':base+'/#organization'},areaServed:(org.areas||'Bangladesh').split(',').map(a=>({'@type':'Place',name:a.trim()})),offers:o.service.price?{'@type':'Offer',priceCurrency:'BDT',price:o.service.price,availability:'https://schema.org/InStock'}:undefined});
 if(o.faq&&o.faq.filter(x=>x.q&&x.a).length)g.push({'@type':'FAQPage','@id':o.url+'#faq',mainEntity:o.faq.filter(x=>x.q&&x.a).map(x=>({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:x.a}}))});
 if(o.steps&&o.steps.filter(Boolean).length)g.push({'@type':'HowTo',name:o.title,step:o.steps.filter(Boolean).map((s,i)=>({'@type':'HowToStep',position:i+1,text:s}))});
 if(o.video&&o.video.url)g.push({'@type':'VideoObject',name:o.video.name||o.title,description:o.desc,thumbnailUrl:o.image,uploadDate:o.mod||new Date().toISOString().slice(0,10),embedUrl:o.video.url});
 g.push({'@type':'BreadcrumbList','@id':o.url+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:base+'/'},{'@type':'ListItem',position:2,name:o.title}]});
 return JSON.stringify({'@context':'https://schema.org','@graph':g},null,2)}
function orgSchema(){const s=window.API.sync().seo,o=s.org,base='https://panoclick.com';
 const days={Sat:'Saturday',Sun:'Sunday',Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
 return JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':o.type,'@id':base+'/#organization',name:o.name,legalName:o.legal,url:base+'/',logo:o.logo,telephone:o.phone,email:o.email,priceRange:o.price,foundingDate:o.founded,address:{'@type':'PostalAddress',streetAddress:o.street,addressLocality:o.locality,addressRegion:o.region,postalCode:o.postal,addressCountry:o.country},geo:{'@type':'GeoCoordinates',latitude:o.lat,longitude:o.lng},areaServed:o.areas.split(',').map(a=>({'@type':'Place',name:a.trim()})),openingHoursSpecification:o.hours.map(h=>({'@type':'OpeningHoursSpecification',dayOfWeek:days[h[0]],opens:h[1],closes:h[2]})),sameAs:(o.sameAs||'').split(/\s+/).filter(Boolean),parentOrganization:{'@type':'Organization',name:o.legal}},{'@type':'WebSite','@id':base+'/#website',url:base+'/',name:s.general.siteName,inLanguage:s.general.language,publisher:{'@id':base+'/#organization'},potentialAction:s.schema.sitelinksSearch?{'@type':'SearchAction',target:base+'/?s={search_term_string}','query-input':'required name=search_term_string'}:undefined}]},null,2)}
window.SEOE={analyze,schema,orgSchema};
})();
