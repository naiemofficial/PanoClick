(function(){
const {I,esc,ago,pill,fmtDate}=UI;
const stCls={new:'bad',contacted:'warn',quoted:'',won:'ok',lost:'gray'};
PCA.route('/',async(_,v)=>{
 const D=API.sync(),L=D.leads,nw=L.filter(l=>l.status==='new').length,won=L.filter(l=>l.status==='won'),pipe=L.filter(l=>['quoted','contacted'].includes(l.status)).reduce((a,l)=>a+(l.value||0),0);
 const months=[...Array(6)].map((_,i)=>{const d=new Date();d.setMonth(d.getMonth()-5+i);return{m:d.toLocaleString('en',{month:'short'}),n:L.filter(l=>{const c=new Date(l.created);return c.getMonth()===d.getMonth()&&c.getFullYear()===d.getFullYear()}).length}});
 const mx=Math.max(1,...months.map(m=>m.n));
 const seoIssues=[...D.pages,...D.posts].filter(p=>!(p.metaDesc||'').length||!(p.focusKw||'').length).length;
 const sv={};L.forEach(l=>l.services.forEach(s=>sv[s]=(sv[s]||0)+1));const top=Object.entries(sv).sort((a,b)=>b[1]-a[1]).slice(0,5),tm=Math.max(1,...top.map(x=>x[1]));
 v.innerHTML=PCA.head(v,'Welcome back, '+esc(PCA.user.name.split(' ')[0]),'Here is what is happening on panoclick.com today.',`<a class="btn" href="#/pages/new">${I('plus')} New page</a><a class="btn pri" href="#/posts/new">${I('plus')} New post</a>`)+`
 <div class="grid g4 mb">${PCA.kpi('inbox',nw,'New quotation requests',`<em class="up">+${L.length} total</em>`)}${PCA.kpi('chart',D.pages.length+D.posts.length,'Pages & posts published')}${PCA.kpi('star','৳ '+(pipe/1000).toFixed(0)+'k','Open pipeline value')}${PCA.kpi('seo',seoIssues,'Items need SEO work',seoIssues?'<em class="dn">fix</em>':'')}</div>
 <div class="grid g21 mb"><div class="card"><div class="ch"><h3>Requests, last 6 months</h3><a class="small" href="#/leads/reports">Reports</a></div><div class="bars">${months.map(m=>`<div><i style="height:${Math.max(4,m.n/mx*90)}px" title="${m.n}"></i>${m.m}<b style="color:var(--text)">${m.n}</b></div>`).join('')}</div></div>
 <div class="card"><div class="ch"><h3>Most requested services</h3></div><div class="stack" style="gap:10px">${top.map(([n,c])=>`<div><div class="inl small"><b>${esc(n)}</b><span class="right muted">${c}</span></div><div class="bar2"><i style="width:${c/tm*100}%"></i></div></div>`).join('')}</div></div></div>
 <div class="grid g21 mb"><div class="card pad0"><div class="ch" style="padding:18px 20px 0"><h3>Latest quotation requests</h3><a class="small" href="#/leads">View all</a></div><div class="tbl-wrap"><table class="t"><tbody>${L.slice(0,6).map(l=>`<tr><td><a href="#/leads/${l.id}"><b>${esc(l.name)}</b></a><div class="muted small">${esc(l.business)} · ${esc(l.location)}</div></td><td class="hide-m small">${esc(l.services.join(', '))}</td><td>${pill(l.status,stCls[l.status])}</td><td class="muted small nowrap">${ago(l.created)}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><div class="ch"><h3>SEO at a glance</h3><a class="small" href="#/seo">Open</a></div><div class="stack" style="gap:10px">
  <div class="pubrow"><span>Pages with focus keyphrase</span><b>${[...D.pages,...D.posts].filter(p=>p.focusKw).length}/${D.pages.length+D.posts.length}</b></div>
  <div class="pubrow"><span>Pages without meta description</span><b>${[...D.pages,...D.posts].filter(p=>!p.metaDesc).length}</b></div>
  <div class="pubrow"><span>Active redirects</span><b>${D.redirects.filter(r=>r.on).length}</b></div>
  <div class="pubrow"><span>404 errors (30 days)</span><b>${D.log404.reduce((a,x)=>a+x.hits,0)}</b></div>
  <div class="pubrow"><span>Sitemap</span>${pill(D.seo.sitemap.on?'Enabled':'Off',D.seo.sitemap.on?'ok':'bad')}</div>
  <div class="pubrow"><span>Indexing</span>${pill(D.seo.general.indexable?'Visible to search':'Hidden',D.seo.general.indexable?'ok':'bad')}</div></div></div></div>
 <div class="grid g3"><div class="card"><div class="ch"><h3>Quick draft</h3></div><form id="qd" class="form"><input name="t" placeholder="Title" required><textarea name="c" placeholder="What’s on your mind?"></textarea><button class="btn pri">Save draft</button></form></div>
 <div class="card"><div class="ch"><h3>Recent activity</h3><a class="small" href="#/tools/activity">All</a></div><div class="tl">${D.activity.slice(0,5).map(a=>`<div><b>${esc(a.u)}</b> ${esc(a.a)}<div class="muted small">${ago(a.t)}</div></div>`).join('')}</div></div>
 <div class="card"><div class="ch"><h3>Site status</h3></div><div class="stack" style="gap:10px"><div class="pubrow"><span>Maintenance mode</span>${pill(D.settings.maintenance.on?'On':'Off',D.settings.maintenance.on?'warn':'ok')}</div><div class="pubrow"><span>Map provider</span><b>${esc(D.quote.providers[D.quote.mapProvider].label)}</b></div><div class="pubrow"><span>Languages</span><b>English · বাংলা</b></div><div class="pubrow"><span>Users</span><b>${D.users.length}</b></div><div class="pubrow"><span>Media files</span><b>${D.media.length}</b></div></div></div></div>`;
 v.querySelector('#qd').onsubmit=async e=>{e.preventDefault();const f=e.target;await API.create('posts',{title:f.t.value,slug:UI.slugify(f.t.value),content:'<p>'+esc(f.c.value)+'</p>',status:'draft',author:PCA.user.id,modified:new Date().toISOString(),category:'Guides',tags:[],focusKw:'',metaDesc:'',seoTitle:''});API.log('Saved draft “'+f.t.value+'”');UI.toast('Draft saved','ok');f.reset()}
});
})();
