(function(){
const {I,esc,$,$$,toast,pill,fmtDate,ago,slugify,debounce,modal}=UI;
const SITE=PCSITE;
const stP=s=>pill(s==='publish'?'Published':s==='draft'?'Draft':s==='scheduled'?'Scheduled':s==='private'?'Private':s,s==='publish'?'ok':s==='draft'?'gray':'warn');
const dotS=l=>`<span class="sd ${l}" title="${l}"></span>`;
/* ---------- media picker ---------- */
function pickMedia(cb){const D=API.sync();let sel=null;
 const m=modal({title:'Select image',wide:true,body:`<div class="inl mb"><input type="search" id="mq" placeholder="Search media…" style="max-width:260px"></div><div class="mgrid" id="mg"></div>`,foot:[{label:'Cancel'},{label:'Use image',cls:'pri',fn:()=>{if(!sel){toast('Choose an image');return false}cb(D.media.find(x=>x.id===sel))}}],onopen:o=>{const g=$('#mg',o),q=$('#mq',o);const draw=()=>{const v=q.value.toLowerCase();g.innerHTML=D.media.filter(x=>x.type!=='pdf'&&(x.file+x.alt).toLowerCase().includes(v)).map(x=>`<div class="mc ${x.id===sel?'sel':''}" data-id="${x.id}"><img src="${x.url}" alt="" loading="lazy"><div class="ft">${esc(x.file)}</div></div>`).join('')};q.oninput=draw;g.onclick=e=>{const c=e.target.closest('.mc');if(!c)return;sel=c.dataset.id;draw()};g.ondblclick=()=>$('.btn.pri',o).click();draw()}})}
window.pickMedia=pickMedia;
/* ---------- tag input ---------- */
function tagInput(host,vals,onChange){let t=[...vals];const draw=()=>{host.innerHTML=t.map((x,i)=>`<span class="tag">${esc(x)}<button type="button" data-i="${i}" aria-label="Remove">×</button></span>`).join('')+'<input placeholder="Add…">';const inp=$('input',host);inp.onkeydown=e=>{if((e.key==='Enter'||e.key===',')&&inp.value.trim()){e.preventDefault();t.push(inp.value.trim().replace(/,$/,''));onChange(t);draw();$('input',host).focus()}else if(e.key==='Backspace'&&!inp.value&&t.length){t.pop();onChange(t);draw();$('input',host).focus()}};$$('button',host).forEach(b=>b.onclick=()=>{t.splice(+b.dataset.i,1);onChange(t);draw()})};host.classList.add('tagbox');draw()}
/* ---------- list screens ---------- */
function list(kind){const isPage=kind==='pages',lbl=isPage?'Pages':'Posts',one=isPage?'page':'post';
 PCA.route('/'+kind,async(_,v)=>{
  const D=API.sync();let flt='all';
  const rows=()=>D[kind].filter(p=>flt==='all'||p.status===flt);
  const cnt=s=>D[kind].filter(p=>s==='all'||p.status===s).length;
  const paint=()=>{v.innerHTML=PCA.head(v,lbl,'',`<a class="btn pri" href="#/${kind}/new">${I('plus')} Add new ${one}</a>`)+`<div class="views">${['all','publish','draft','scheduled','private'].map(s=>`<a href="#" data-s="${s}" class="${flt===s?'on':''}">${s==='all'?'All':s==='publish'?'Published':s[0].toUpperCase()+s.slice(1)} <i>(${cnt(s)})</i></a>`).join('')}</div><div class="card pad0" id="tb"></div>`;
   $$('[data-s]',v).forEach(a=>a.onclick=e=>{e.preventDefault();flt=a.dataset.s;paint()});
   const lv=p=>{const a=SEOE.analyze({title:p.seoTitle||p.title,slug:p.slug,desc:p.metaDesc,kw:p.focusKw,html:p.content});return a.seoLevel};
   UI.table($('#tb',v),{id:'id',rows,search:['title','slug','focusKw'],ph:'Search '+lbl.toLowerCase()+'…',sort:'modified',dir:-1,per:12,
    filters:isPage?[]:[{k:'category',label:'All categories',opts:()=>D.categories.map(c=>c.name)}],
    bulk:[{label:'Move to draft',fn:async ids=>{for(const i of ids)await API.update(kind,i,{status:'draft'});toast('Updated','ok');paint()}},{label:'Publish',fn:async ids=>{for(const i of ids)await API.update(kind,i,{status:'publish'});toast('Updated','ok');paint()}},{label:'Delete',fn:async ids=>{if(await UI.confirm('Delete '+ids.length+' item(s)?')){for(const i of ids)await API.remove(kind,i);API.log('Deleted '+ids.length+' '+kind);toast('Deleted','ok');paint()}}}],
    cols:[{k:'title',t:'Title',first:true,cls:'title',render:p=>`<a class="tt" href="#/${kind}/edit/${p.id}">${esc(p.title)}</a>${p.status==='draft'?' <span class="muted">— Draft</span>':''}<div class="muted small">/${esc(p.slug)}${isPage?'.html':'/'}</div>`},
     {k:'seo',t:'SEO',sort:false,w:'60px',render:p=>dotS(lv(p))},
     {k:'focusKw',t:'Keyphrase',render:p=>p.focusKw?esc(p.focusKw):'<span class="muted">—</span>',cls:'hide-m'},
     isPage?{k:'parent',t:'Parent',render:p=>esc(p.parent||'—'),cls:'hide-m'}:{k:'category',t:'Category',render:p=>esc(p.category),cls:'hide-m'},
     {k:'status',t:'Status',render:p=>stP(p.status)},{k:'modified',t:'Modified',render:p=>`<span class="muted small nowrap">${fmtDate(p.modified)}</span>`}],
    rowActions:p=>`<a href="#/${kind}/edit/${p.id}">Edit</a><a href="#" data-dup="${p.id}">Duplicate</a><a href="${isPage?'../'+p.slug+'.html':'#'}" target="_blank" rel="noopener">View</a><button class="del" data-del="${p.id}">Trash</button>`,
    onDraw:h=>{$$('[data-del]',h).forEach(b=>b.onclick=async()=>{if(await UI.confirm('Move “'+esc(D[kind].find(x=>x.id==b.dataset.del).title)+'” to trash?')){await API.remove(kind,b.dataset.del);API.log('Deleted '+one);toast('Moved to trash','ok');paint()}});
     $$('[data-dup]',h).forEach(b=>b.onclick=async e=>{e.preventDefault();const o={...D[kind].find(x=>x.id==b.dataset.dup)};delete o.id;o.title+=' (copy)';o.slug+='-copy';o.status='draft';o.focusKw='';await API.create(kind,o);toast('Duplicated','ok');paint()})}})};
  paint()},{cap:kind});
}
list('pages');list('posts');
/* ---------- editor ---------- */
function editor(kind){const isPage=kind==='pages';
 const open=async(p,v)=>{const D=API.sync();const isNew=!p.id;
  if(isNew)p={title:'',slug:'',content:'',status:'draft',seoTitle:'',metaDesc:'',focusKw:'',noindex:false,nofollow:false,canonical:'',cornerstone:false,schemaType:isPage?'WebPage':'Article',ogTitle:'',ogDesc:'',ogImage:'',twTitle:'',twDesc:'',author:PCA.user.id,parent:'',template:'default',category:'Guides',tags:[],image:'',excerpt:'',revisions:[],visibility:'public',faq:[],steps:[],serviceName:'',servicePrice:'',videoUrl:''};
  p={faq:[],steps:[],serviceName:'',servicePrice:'',videoUrl:'',revisions:[],...p};
  let dirty=false,slugTouched=!isNew,kwAuto=false;const mark=()=>{dirty=true;$('#dirty',v).hidden=false};
  PCA._leave=()=>dirty?confirm('You have unsaved changes. Leave this screen?'):true;
  const url=()=>SITE+(isPage?(p.slug==='index'?'/':'/'+p.slug+'.html'):'/blog/'+p.slug+'/');
  v.innerHTML=PCA.head(v,isNew?'Add new '+(isPage?'page':'post'):'Edit '+(isPage?'page':'post'),'',`<span class="pill warn" id="dirty" hidden>Unsaved changes</span>${!isNew&&isPage?`<a class="btn" href="../${p.slug}.html" target="_blank" rel="noopener">${I('eye')} View</a>`:''}<button class="btn" id="sd">Save draft</button><button class="btn pri" id="pb">${p.status==='publish'?'Update':'Publish'}</button>`,`<a href="#/${kind}">${isPage?'Pages':'Posts'}</a> › ${isNew?'New':esc(p.title)}`)+`
  <div class="ed"><div class="stack" style="min-width:0">
   <div><input class="ed-title" id="ti" placeholder="Add title" value="${esc(p.title)}"><div class="permalink">Permalink: <span>${SITE}${isPage?'/':'/blog/'}</span><input id="sl" value="${esc(p.slug)}" aria-label="Slug"><span>${isPage?'.html':'/'}</span></div></div>
   <div class="rte"><div class="rte-tb" id="tb">${[['bold','bold','Bold'],['italic','italic','Italic'],['|'],['H2','h2','Heading 2'],['H3','h3','Heading 3'],['|'],['list','ul','Bullet list'],['olist','ol','Numbered list'],['quote','bq','Quote'],['|'],['link','link','Link'],['media','img','Image'],['video','vid','Video embed'],['|'],['undo','undo','Undo'],['code','src','HTML source']].map(x=>x[0]==='|'?'<span class="sp"></span>':`<button type="button" data-c="${x[1]}" title="${x[2]}" aria-label="${x[2]}">${x[0].length<=3&&x[0][0]==='H'?x[0]:I(x[0])}</button>`).join('')}</div>
    <div class="rte-body" id="rb" contenteditable="true" spellcheck="true">${p.content||'<p></p>'}</div><textarea class="rte-src" id="rs" hidden></textarea><div class="rte-foot"><span id="wc">0 words</span><span id="rt">0 min read</span><span class="right muted">Autosaved locally every 30 s</span></div></div>
   <details class="box" open id="yo"><summary>${I('seo')} SEO &amp; readability <span class="grow"></span><span class="score" id="ys"></span></summary><div class="bb"><div class="tabsx" id="yt">${['SEO','Readability','Social','Advanced','Schema'].map((t,i)=>`<button type="button" data-t="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div><div id="yp"></div></div></details>
  </div>
  <div class="stack">
   <div class="box"><div class="bh">Publish</div><div class="bb"><div class="pubrow"><span>Status</span><select id="st" style="width:auto"><option value="draft">Draft</option><option value="publish">Published</option><option value="scheduled">Scheduled</option><option value="private">Private</option></select></div><label class="f" id="schw" hidden>Publish on<input type="datetime-local" id="sch"></label><div class="pubrow"><span>Visibility</span><select id="vis" style="width:auto"><option value="public">Public</option><option value="password">Password</option></select></div><div class="pubrow"><span>Last modified</span><span class="muted small">${p.modified?fmtDate(p.modified,1):'—'}</span></div><div class="pubrow"><span>Revisions</span><a href="#" id="rev" class="small">${(p.revisions||[]).length} saved</a></div></div></div>
   ${isPage?`<div class="box"><div class="bh">Page attributes</div><div class="bb"><label class="f">Parent<select id="par"><option value="">(no parent)</option>${D.pages.filter(x=>x.id!==p.id).map(x=>`<option value="${esc(x.slug)}">${esc(x.title)}</option>`).join('')}</select></label><label class="f">Template<select id="tpl"><option value="default">Default</option><option value="service">Service page</option><option value="landing">Landing page</option><option value="legal">Legal / text</option></select></label></div></div>`:`<div class="box"><div class="bh">Category &amp; tags</div><div class="bb"><label class="f">Category<select id="cat">${D.categories.map(c=>`<option>${esc(c.name)}</option>`).join('')}</select></label><label class="f">Tags<div id="tg"></div></label></div></div>`}
   <div class="box"><div class="bh">Featured image</div><div class="bb"><div id="fi"></div></div></div>
   <div class="box"><div class="bh">Excerpt</div><div class="bb"><textarea id="ex" placeholder="Short summary (used as fallback description)">${esc(p.excerpt||'')}</textarea></div></div>
   ${!isNew?`<button class="btn danger" id="del">${I('trash')} Move to trash</button>`:''}
  </div></div>`;
  /* field wiring */
  const ti=$('#ti',v),sl=$('#sl',v),rb=$('#rb',v),rs=$('#rs',v);$('#st',v).value=p.status;$('#vis',v).value=p.visibility||'public';
  if(isPage){$('#par',v).value=p.parent||'';$('#tpl',v).value=p.template||'default'}else{$('#cat',v).value=p.category;tagInput($('#tg',v),p.tags||[],t=>{p.tags=[...t];mark()})}
  const fi=()=>{$('#fi',v).innerHTML=p.image?`<img src="${p.image}" alt="" style="width:100%;border-radius:12px;margin-bottom:8px"><div class="inl"><button class="btn sm" id="fch">Replace</button><button class="btn sm ghost danger" id="frm">Remove</button></div>`:`<button class="btn" id="fch">${I('media')} Set featured image</button>`;$('#fch',v).onclick=()=>pickMedia(m=>{p.image=m.url;fi();mark();refresh()});const r=$('#frm',v);r&&(r.onclick=()=>{p.image='';fi();mark();refresh()})};fi();
  $('#st',v).onchange=e=>{$('#schw',v).hidden=e.target.value!=='scheduled'};
  const wordc=()=>{const n=(rb.textContent.trim().match(/\S+/g)||[]).length;$('#wc',v).textContent=n+' words';$('#rt',v).textContent=Math.max(1,Math.round(n/200))+' min read'};
  /* toolbar */
  const ex=(c,a)=>{rb.focus();document.execCommand(c,false,a)};
  $('#tb',v).onclick=async e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;
   if(c==='bold')ex('bold');else if(c==='italic')ex('italic');else if(c==='h2')ex('formatBlock','h2');else if(c==='h3')ex('formatBlock','h3');else if(c==='ul')ex('insertUnorderedList');else if(c==='ol')ex('insertOrderedList');else if(c==='bq')ex('formatBlock','blockquote');else if(c==='undo')ex('undo');
   else if(c==='link'){const u=await UI.prompt('Link URL (use a relative path for internal links)','','e.g. tour-3d.html');if(u)ex('createLink',u)}
   else if(c==='img')pickMedia(m=>{rb.focus();ex('insertHTML',`<img src="${m.url}" alt="${esc(m.alt||'')}">`);mark();refresh()});
   else if(c==='vid'){const u=await UI.prompt('YouTube or Vimeo embed URL','','https://www.youtube.com/embed/…');if(u)ex('insertHTML',`<p><iframe src="${esc(u)}" width="560" height="315" loading="lazy" allowfullscreen></iframe></p>`)}
   else if(c==='src'){const on=rs.hidden;if(on){rs.value=rb.innerHTML;rs.hidden=false;rb.hidden=true}else{rb.innerHTML=rs.value;rs.hidden=true;rb.hidden=false}}
   mark();wordc();refresh()};
  rs.oninput=()=>{mark();refresh()};
  rb.addEventListener('paste',e=>{e.preventDefault();const t=(e.clipboardData.getData('text/html')||'').replace(/<(?:meta|style|script)[^>]*>[\s\S]*?<\/(?:style|script)>|style="[^"]*"|class="[^"]*"/gi,'')||e.clipboardData.getData('text/plain').replace(/\n/g,'<br>');document.execCommand('insertHTML',false,t)});
  const html=()=>rs.hidden?rb.innerHTML:rs.value;
  ti.oninput=()=>{p.title=ti.value;if(!slugTouched)sl.value=slugify(ti.value);mark();refresh()};sl.oninput=()=>{slugTouched=true;sl.value=slugify(sl.value);mark();refresh()};
  rb.oninput=()=>{mark();wordc();refresh()};['ex','st','vis','par','tpl','cat'].forEach(i=>{const e=$('#'+i,v);e&&(e.onchange=e.oninput=mark)});
  /* SEO box */
  let tab=0;const T={};const sync=()=>{p.title=ti.value;p.slug=sl.value;p.content=html();p.excerpt=$('#ex',v).value};
  const anal=()=>{sync();const D2=API.sync();const g=D2.seo.templates[isPage?'page':'post'];return SEOE.analyze({title:p.seoTitle||tpl(g.title),slug:p.slug,desc:p.metaDesc||p.excerpt,kw:p.focusKw,html:p.content,url:url()})};
  const tpl=s=>s.replace('%%title%%',p.title||'Untitled').replace('%%sep%%',API.sync().seo.general.sep).replace('%%sitename%%',API.sync().seo.general.siteName).replace('%%excerpt%%','').replace('%%tagline%%','');
  const checks=(a,t)=>`<ul class="checks">${a.filter(x=>x.s==='bad').concat(a.filter(x=>x.s==='ok'),a.filter(x=>x.s==='good')).map(x=>`<li>${dotS(x.s)}<span>${esc(x.t)}</span></li>`).join('')}</ul>`;
  const lenBar=(n,lo,hi)=>`<div class="bar2 ${n===0||n>hi*1.1?'bad':n<lo||n>hi?'warn':''}"><i style="width:${Math.min(100,n/hi*100)}%"></i></div>`;
  const serp=(m)=>{const t=(p.seoTitle||tpl(API.sync().seo.templates[isPage?'page':'post'].title)),d=p.metaDesc||(p.excerpt||p.content.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()).slice(0,158);return`<div class="serp ${m?'m':''}"><div class="u"><i>P</i><div>PanoClick<br><span>${esc(url().replace('https://',''))}</span></div></div><div class="tt">${esc(t.slice(0,m?58:62))}${t.length>60?'…':''}</div><div class="dd">${esc(d.slice(0,m?120:160))}</div></div>`};
  const paintTab=()=>{const a=anal(),h=$('#yp',v);
   if(tab===0){h.innerHTML=`<div class="form"><label class="f">Focus keyphrase <span class="hint">What would a customer type into Google?</span><input id="kw" value="${esc(p.focusKw)}" placeholder="e.g. virtual tour dhaka"></label><div class="inl"><button type="button" class="btn sm" id="kwd">Suggest</button><span class="hint">Tip: 2–4 words, one unique phrase per page.</span></div>
    <div class="inl"><button type="button" class="btn sm on" data-m="0">Desktop</button><button type="button" class="btn sm" data-m="1">Mobile</button></div><div id="sp">${serp(0)}</div>
    <label class="f">SEO title <span class="hint" id="tl"></span><input id="stt" value="${esc(p.seoTitle)}" placeholder="${esc(tpl(API.sync().seo.templates[isPage?'page':'post'].title))}"><span id="tb1"></span></label>
    <label class="f">Meta description <span class="hint" id="dl"></span><textarea id="md" placeholder="Write a clear 120–160 character summary. Include the keyphrase and a reason to click.">${esc(p.metaDesc)}</textarea><span id="db1"></span></label>
    <h4>SEO analysis ${dotS(a.seoLevel)}</h4>${checks(a.seo)}</div>`;
    const upd=()=>{const tl=(p.seoTitle||p.title).length,dl=p.metaDesc.length;$('#tl',h).textContent=tl+'/60';$('#dl',h).textContent=dl+'/160';$('#tb1',h).innerHTML=lenBar(tl,35,60);$('#db1',h).innerHTML=lenBar(dl,110,160)};upd();
    const bind=(id,k)=>{$('#'+id,h).oninput=e=>{p[k]=e.target.value;mark();upd();$('#sp',h).innerHTML=serp(mob);ys()}};let mob=0;bind('stt','seoTitle');bind('md','metaDesc');
    $('#kw',h).oninput=debounce(e=>{p.focusKw=e.target.value;mark();ys();refresh(true)},400);
    $$('[data-m]',h).forEach(b=>b.onclick=()=>{mob=+b.dataset.m;$$('[data-m]',h).forEach(x=>x.classList.toggle('pri',x===b));$('#sp',h).innerHTML=serp(mob)});
    $('#kwd',h).onclick=()=>{const w=(p.title||'').toLowerCase().replace(/[^a-z0-9 ]/g,'').split(/\s+/).filter(x=>x.length>3);const s=[(w.slice(0,3).join(' ')),'virtual tour '+(w.find(x=>!['virtual','tour'].includes(x))||'bangladesh'),'360 tour dhaka'].filter(Boolean);modal({title:'Keyphrase ideas',body:`<p class="muted small">Based on your title. Pick one, then check search volume in your keyword tool.</p><div class="stack" style="gap:6px">${s.map(x=>`<button class="btn" data-k="${esc(x)}">${esc(x)}</button>`).join('')}</div>`,onopen:(o,c)=>$$('[data-k]',o).forEach(b=>b.onclick=()=>{p.focusKw=b.dataset.k;mark();c();paintTab();ys()})})}}
   if(tab===1){h.innerHTML=`<h4>Readability ${dotS(a.readLevel)}</h4>${checks(a.read)}<p class="hint mt">${a.words} words · ${Math.max(1,Math.round(a.words/200))} min read</p>`}
   if(tab===2){h.innerHTML=`<div class="soc"><div class="form"><label class="f">Facebook / Open Graph title<input id="ogt" value="${esc(p.ogTitle)}" placeholder="${esc(p.seoTitle||p.title)}"></label><label class="f">Description<textarea id="ogd">${esc(p.ogDesc)}</textarea></label><label class="f">Social image <span class="hint">1200×630 px recommended</span><div class="inl"><input id="ogi" value="${esc(p.ogImage)}" placeholder="Defaults to featured image"><button type="button" class="btn sm" id="ogp">Choose</button></div></label><label class="f">X / Twitter title<input id="twt" value="${esc(p.twTitle)}"></label><label class="f">X / Twitter description<textarea id="twd">${esc(p.twDesc)}</textarea></label></div>
    <div class="stack"><div><h4 class="mb">Facebook preview</h4><div class="fbcard"><div class="im" id="fbi" style="background-image:url('${esc(p.ogImage||p.image)}')">${p.ogImage||p.image?'':'No image'}</div><div class="tx"><small>panoclick.com</small><b id="fbt">${esc(p.ogTitle||p.seoTitle||p.title)}</b><span id="fbd">${esc((p.ogDesc||p.metaDesc).slice(0,110))}</span></div></div></div></div></div>`;
    const m={ogt:'ogTitle',ogd:'ogDesc',ogi:'ogImage',twt:'twTitle',twd:'twDesc'};Object.keys(m).forEach(i=>$('#'+i,h).oninput=e=>{p[m[i]]=e.target.value;mark();$('#fbt',h).textContent=p.ogTitle||p.seoTitle||p.title;$('#fbd',h).textContent=(p.ogDesc||p.metaDesc).slice(0,110)});$('#ogp',h).onclick=()=>pickMedia(x=>{p.ogImage=x.url;mark();paintTab()})}
   if(tab===3){h.innerHTML=`<div class="form"><div class="row"><label class="ck"><input type="checkbox" id="ni" ${p.noindex?'checked':''}> Hide from search engines (noindex)</label><label class="ck"><input type="checkbox" id="nf" ${p.nofollow?'checked':''}> Do not follow links (nofollow)</label></div><label class="f">Canonical URL <span class="hint">Leave empty to use this page’s own URL.</span><input id="can" value="${esc(p.canonical)}" placeholder="${esc(url())}"></label><label class="ck"><input type="checkbox" id="cs" ${p.cornerstone?'checked':''}> Cornerstone content <span class="hint">– one of your most important pages</span></label>${p.noindex?'<div class="notice warn">This page will be excluded from the sitemap and Google.</div>':''}</div>`;
    [['ni','noindex'],['nf','nofollow'],['cs','cornerstone']].forEach(([i,k])=>$('#'+i,h).onchange=e=>{p[k]=e.target.checked;mark();paintTab()});$('#can',h).oninput=e=>{p.canonical=e.target.value;mark()}}
   if(tab===4){const types=isPage?['WebPage','AboutPage','ContactPage','CollectionPage','FAQPage','Service']:['Article','BlogPosting','NewsArticle','HowTo'];
    h.innerHTML=`<div class="form"><div class="row"><label class="f">Page type<select id="sty">${types.map(t=>`<option ${p.schemaType===t?'selected':''}>${t}</option>`).join('')}</select></label><label class="f">Video embed URL <span class="hint">adds VideoObject</span><input id="vu" value="${esc(p.videoUrl)}"></label></div>
    <div class="row"><label class="f">Service name <span class="hint">adds Service schema</span><input id="sn" value="${esc(p.serviceName)}" placeholder="e.g. 3D virtual tour"></label><label class="f">Starting price (BDT)<input id="sp2" value="${esc(p.servicePrice)}" type="number" min="0"></label></div>
    <div><h4>FAQ <button type="button" class="btn sm" id="faqa">${I('plus')} Add</button></h4><div class="stack" id="faq" style="gap:8px;margin-top:8px">${p.faq.map((f,i)=>`<div class="card flat" style="padding:10px"><input data-q="${i}" value="${esc(f.q)}" placeholder="Question"><textarea data-a="${i}" placeholder="Answer" style="margin-top:6px;min-height:56px">${esc(f.a)}</textarea><button type="button" class="btn sm ghost danger" data-fd="${i}">Remove</button></div>`).join('')}</div></div>
    <div><h4>How-to steps <button type="button" class="btn sm" id="sta">${I('plus')} Add</button></h4><div class="stack" id="stp" style="gap:6px;margin-top:8px">${p.steps.map((s,i)=>`<div class="inl"><input data-s="${i}" value="${esc(s)}" placeholder="Step ${i+1}"><button type="button" class="ib" data-sd="${i}">${I('x')}</button></div>`).join('')}</div></div>
    <div><h4>JSON-LD preview</h4><pre class="code" id="jl"></pre></div></div>`;
    const jl=()=>{sync();$('#jl',h).textContent=SEOE.schema({type:p.schemaType,title:p.seoTitle||p.title,desc:p.metaDesc,url:url(),image:p.image&&SITE+'/'+p.image.replace('../',''),faq:p.faq,steps:p.steps,service:{name:p.serviceName,price:p.servicePrice},video:{url:p.videoUrl},pub:p.published,mod:new Date().toISOString(),author:(API.sync().users.find(u=>u.id==p.author)||{}).name})};jl();
    $('#sty',h).onchange=e=>{p.schemaType=e.target.value;mark();jl()};$('#vu',h).oninput=e=>{p.videoUrl=e.target.value;mark();jl()};$('#sn',h).oninput=e=>{p.serviceName=e.target.value;mark();jl()};$('#sp2',h).oninput=e=>{p.servicePrice=e.target.value;mark();jl()};
    $('#faqa',h).onclick=()=>{p.faq.push({q:'',a:''});mark();paintTab()};$('#sta',h).onclick=()=>{p.steps.push('');mark();paintTab()};
    $$('[data-q]',h).forEach(i=>i.oninput=()=>{p.faq[i.dataset.q].q=i.value;mark();jl()});$$('[data-a]',h).forEach(i=>i.oninput=()=>{p.faq[i.dataset.a].a=i.value;mark();jl()});$$('[data-fd]',h).forEach(b=>b.onclick=()=>{p.faq.splice(b.dataset.fd,1);mark();paintTab()});
    $$('[data-s]',h).forEach(i=>i.oninput=()=>{p.steps[i.dataset.s]=i.value;mark();jl()});$$('[data-sd]',h).forEach(b=>b.onclick=()=>{p.steps.splice(b.dataset.sd,1);mark();paintTab()})}};
  const ys=()=>{const a=anal(),el=$('#ys',v);const cls=l=>dotS(l);el.innerHTML=`${cls(a.seoLevel)} SEO ${a.seoScore}% &nbsp; ${cls(a.readLevel)} Readability ${a.readScore}%`};
  const refresh=debounce((full)=>{ys();if(tab<=1&&(tab!==0||!full||true)){const act=document.activeElement;if(tab===0&&act&&['kw','stt','md'].includes(act.id)){/* keep typing focus: only refresh checks */const a=anal();const ul=$('#yp .checks',v);ul&&(ul.outerHTML=checks(a.seo))}else paintTab()}},500);
  $('#yt',v).onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=+b.dataset.t;$$('#yt button',v).forEach(x=>x.classList.toggle('on',x===b));paintTab()};
  wordc();paintTab();ys();
  /* save */
  const save=async st=>{sync();if(!p.title.trim()){toast('Add a title first','bad');return}if(!p.slug)p.slug=slugify(p.title);
   const clash=D[kind].find(x=>x.slug===p.slug&&x.id!==p.id);if(clash){toast('Slug already used by “'+clash.title+'”','bad');return}
   p.status=st||$('#st',v).value;p.visibility=$('#vis',v).value;p.modified=new Date().toISOString();if(p.status==='publish'&&!p.published)p.published=p.modified;
   if(isPage){p.parent=$('#par',v).value;p.template=$('#tpl',v).value}else p.category=$('#cat',v).value;
   const old=p.id&&D[kind].find(x=>x.id===p.id);if(old)p.revisions=[{t:old.modified,title:old.title,content:old.content},...(old.revisions||[])].slice(0,10);
   const saved=p.id?await API.update(kind,p.id,p):await API.create(kind,p);API.log((p.id?'Updated ':'Created ')+(isPage?'page':'post')+' “'+p.title+'”');dirty=false;PCA._leave=null;toast(st==='draft'?'Draft saved':'Saved','ok');if(!p.id||isNew)location.hash='#/'+kind+'/edit/'+saved.id;else open(saved,v)};
  $('#sd',v).onclick=()=>save('draft');$('#pb',v).onclick=()=>save($('#st',v).value==='draft'?'publish':$('#st',v).value);
  const del=$('#del',v);del&&(del.onclick=async()=>{if(await UI.confirm('Move this '+(isPage?'page':'post')+' to trash?')){dirty=false;PCA._leave=null;await API.remove(kind,p.id);toast('Moved to trash','ok');PCA.go('/'+kind)}});
  $('#rev',v).onclick=e=>{e.preventDefault();const r=p.revisions||[];modal({title:'Revisions',body:r.length?`<div class="stack" style="gap:8px">${r.map((x,i)=>`<div class="inl card flat" style="padding:10px"><div><b>${fmtDate(x.t,1)}</b><div class="muted small">${esc(x.title)}</div></div><button class="btn sm right" data-r="${i}">Restore</button></div>`).join('')}</div>`:'<p class="empty">No revisions yet. One is stored on every save.</p>',onopen:(o,c)=>$$('[data-r]',o).forEach(b=>b.onclick=()=>{const x=r[b.dataset.r];rb.innerHTML=x.content;ti.value=x.title;mark();c();wordc();refresh();toast('Revision loaded – click Update to keep it')})})};
  setInterval(()=>{if(!document.body.contains(v)||!dirty)return;try{localStorage.setItem('pcadmin-autosave-'+kind+'-'+(p.id||'new'),JSON.stringify({t:ti.value,c:html()}))}catch(e){}},30000);
 };
 PCA.route('/'+kind+'/new',(_,v)=>open({},v),{cap:kind});
 PCA.route('/'+kind+'/edit/:id',async({id},v)=>{const p=await API.get(kind,id);if(!p){v.innerHTML='<div class="card empty">Not found</div>';return}open(p,v)},{cap:kind});
}
editor('pages');editor('posts');
window.PCC={tagInput,pickMedia,stP,dotS};
})();
