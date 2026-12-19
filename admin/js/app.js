/* PanoClick Admin – shell, router, login, command palette */
(function(){
const {I,esc,$,$$,toast,dropdown,initials}=UI;
const routes=[];const TABS={media:[['Library','/media'],['Optimization','/media/optimize'],['Optimized files','/media/optimized'],['Settings','/media/settings']],inv:[['All invoices','/invoices'],['Settings','/invoices/settings']],acc:[['Dashboard','/accounts'],['Transactions','/accounts/transactions'],['Wallets','/accounts/wallets'],['Reports','/accounts/reports'],['Settings','/accounts/settings']],ga:[['Overview','/analytics'],['Sources & sync','/analytics/settings']],quote:[['Requests','/leads'],['Messages','/leads/messages'],['Reports','/leads/reports']],integ:[['Integrations','/settings/integrations'],['AI search','/settings/integrations/ai']],short:[['Dashboard','/shortener'],['All links','/shortener/links'],['Settings','/shortener/settings']],qset:[['Services & steps','/quotation/settings'],['Map provider','/quotation/settings/map'],['Options & questions','/quotation/settings/options'],['Notifications','/quotation/settings/notify']]};
const MENU=[
 {sec:'Overview'},
 {id:'dash',t:'Dashboard',i:'dash',h:'/'},
 {id:'tasks',t:'Tasks',i:'form',cap:'tasks',h:'/tasks',badge:()=>{const u=PCA.user||{};return API.sync().tasks.filter(t=>t.status==='open'&&t.assigneeId==u.id).length}},
 {sec:'Content'},
 {id:'posts',t:'Posts',i:'post',cap:'posts',sub:[['All posts','/posts'],['Add new','/posts/new'],['Categories','/posts/categories'],['Tags','/posts/tags']]},
 {id:'pages',t:'Pages',i:'page',cap:'pages',sub:[['All pages','/pages'],['Add new','/pages/new']]},
 {id:'projects',t:'Projects',i:'tour',cap:'projects',sub:[['All projects','/projects'],['Add new','/projects/new'],['Clients & portal','/projects/clients'],['Testimonials','/projects/testimonials'],['FAQs','/projects/faqs']]},
 {id:'media',t:'Media',i:'media',cap:'media',sub:[['Library','/media'],['Optimization','/media/optimize'],['Optimized files','/media/optimized'],['Media settings','/media/settings']]},
 {sec:'Business'},
 {id:'quotation',t:'Quotation',i:'inbox',cap:'leads',badge:()=>API.sync().leads.filter(l=>l.status==='new').length,sub:[['All requests','/leads'],['Settings','/quotation/settings']]},
 {id:'invoices',t:'Invoices',i:'form',cap:'invoices',sub:[['All invoices','/invoices'],['Add new','/invoices/new'],['Settings','/invoices/settings']]},
 {id:'accounts',t:'Accounts',i:'chart',cap:'accounts',sub:[['Dashboard','/accounts'],['Transactions','/accounts/transactions'],['Wallets','/accounts/wallets'],['Reports','/accounts/reports'],['Settings','/accounts/settings']]},
 {id:'analytics',t:'Analytics',i:'seo',cap:'analytics',sub:[['Overview','/analytics'],['Sources & sync','/analytics/settings']]},
 {sec:'Site'},
 {id:'appearance',t:'Appearance',i:'brush',cap:'menus',sub:[['Menus','/appearance/menus'],['Branding & theme','/appearance/branding'],['Preloader','/appearance/preloader'],['Templates','/appearance/templates'],['Header & footer','/appearance/hf'],['Announcement bar','/appearance/announce']]},
 {id:'seo',t:'SEO',i:'seo',cap:'seo',sub:[['Overview','/seo'],['Search appearance','/seo/appearance'],['Local business','/seo/local'],['Social','/seo/social'],['Schema','/seo/schema'],['Sitemaps & robots','/seo/sitemap'],['Redirects','/seo/redirects'],['404 monitor','/seo/404'],['Keywords','/seo/keywords'],['Competitors','/seo/competitors'],['Tools','/seo/tools']]},
 {id:'shortener',t:'Short links',i:'link',cap:'seo',sub:[['Dashboard','/shortener'],['All links','/shortener/links'],['Settings','/shortener/settings']]},
 {id:'translations',t:'Translations',i:'lang',cap:'translations',h:'/translations'},
 {sec:'System'},
 {id:'users',t:'Users',i:'users',cap:'users',sub:[['All users','/users'],['Add new','/users/new'],['Roles & permissions','/users/roles'],['Activity log','/users/activity'],['My profile','/users/profile']]},
 {id:'settings',t:'Settings',i:'cog',cap:'settings',sub:[['General','/settings'],['Reading','/settings/reading'],['Permalinks','/settings/permalinks'],['Contact & social','/settings/contact'],['Link domains','/settings/domains'],['Integrations','/settings/integrations'],['Email','/settings/email'],['Privacy & cookies','/settings/privacy']]},
 {id:'tools',t:'Tools',i:'tool',cap:'tools',sub:[['Site health','/tools'],['Import / export','/tools/export'],['Caching & Cloudflare','/tools/cache'],['Maintenance','/tools/maintenance']]}
];
const PCA=window.PCA={user:null,routes,MENU,
 route(pat,fn,meta){const keys=[];const re=new RegExp('^'+pat.replace(/:(\w+)/g,(_,k)=>{keys.push(k);return'([^/]+)'})+'/?$');routes.push({re,keys,fn,meta:meta||{}})},
 can(cap){const u=this.user;if(!u||!cap)return true;const c=API.sync().roles[u.role];return !!c&&(c.caps.includes('*')||c.caps.includes(cap))},
 go(p){location.hash='#'+p},
 start(){let s=null;try{s=localStorage.getItem('pcadmin-user')}catch(e){}if(s){const u=API.sync().users.find(x=>String(x.id)===s);if(u){this.user=u;return this.shell()}}this.login()},
 login(){
  $('#root').innerHTML=`<div class="login"><div class="login-art"><div class="sb-logo" style="color:#fff"><img src="../assets/img/PanoClick-Logo-Only.png" width="34" height="34" alt=""> PanoClick</div><div><h2>Run your whole site from one calm place.</h2><p>Pages, posts, quotation requests, menus and complete SEO control. This is a design preview with sample data stored in your browser.</p></div><small style="opacity:.6">Design preview – backend connects later</small></div>
  <form class="login-form" id="lf"><div class="login-card"><h1>Sign in</h1><p class="muted">Use any sample account below.</p>
  <label class="f">Email or username<input name="u" value="contact@panoclick.com" autocomplete="username"></label>
  <label class="f">Password<input name="p" type="password" value="demo1234" autocomplete="current-password"></label>
  <label class="ck"><input type="checkbox" checked> Remember me</label><button class="btn pri lg" type="submit">Sign in</button>
  <div class="small muted">Try roles: <a href="#" data-u="2">Editor</a> · <a href="#" data-u="3">SEO manager</a> · <a href="#" data-u="4">Sales</a></div></div></form></div>`;
  const f=$('#lf');f.onsubmit=e=>{e.preventDefault();const v=f.u.value.trim().toLowerCase();const u=API.sync().users.find(x=>x.email===v||x.username===v);if(!u)return toast('Unknown user','bad');this.signin(u)};
  $$('[data-u]',f).forEach(a=>a.onclick=e=>{e.preventDefault();this.signin(API.sync().users.find(x=>x.id==a.dataset.u))})},
 signin(u){this.user=u;try{localStorage.setItem('pcadmin-user',u.id)}catch(e){}API.log('Logged in','security',{method:'password',result:'success'});this.shell()},
 logout(){API.log('Logged out','security');try{localStorage.removeItem('pcadmin-user')}catch(e){}this.user=null;location.hash='';this.login()},
 shell(){
  const m=MENU.filter(x=>x.sec||this.can(x.cap));
  const nav=m.map(x=>x.sec?`<div class="sb-sec">${x.sec}</div>`:`<div class="mi ${x.sub?'':'solo'}" data-id="${x.id}"><a href="${x.sub?'#'+x.sub[0][1]:'#'+x.h}" data-t="${x.sub?1:0}">${I(x.i)}<span>${x.t}</span>${x.badge&&x.badge()?`<b>${x.badge()}</b>`:''}${x.sub?I('caret','car'):''}</a>${x.sub?`<div class="sub">${x.sub.map(s=>`<a href="#${s[1]}" data-h="${s[1]}">${s[0]}</a>`).join('')}</div>`:''}</div>`).join('');
  $('#root').innerHTML=`<div class="app"><aside class="sb" id="sb"><div class="sb-top"><a class="sb-logo" href="#/" title="PanoClick"><img src="../assets/img/PanoClick-Logo-Only.png" alt=""><em class="nm">PanoClick</em><span class="ad">Admin</span></a><button class="sbc" id="sbc" aria-label="Collapse sidebar" title="Collapse / expand sidebar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg></button></div><nav class="sb-scroll" id="nav" aria-label="Admin">${nav}</nav><div class="sb-foot">${I('shield')} Design preview · v0.1</div></aside><div class="scrim" id="scrim"></div>
  <div class="main"><header class="bar"><button class="ib" id="burger" aria-label="Menu" style="display:none">${I('menu')}</button><a class="btn sm ghost hide-m" href="../index.html" target="_blank" rel="noopener">${I('ext')} View site</a>
   <div class="search"><span>${I('search')}</span><input id="gs" placeholder="Search pages, posts, requests…" autocomplete="off"><kbd>Ctrl K</kbd></div><span class="grow"></span>
   <div class="rel"><button class="btn sm pri" id="newb">${I('plus')} New</button></div>
   <div class="rel"><button class="ib" id="bell" aria-label="Notifications">${I('bell')}${API.sync().leads.some(l=>l.status==='new')?'<i class="dot"></i>':''}</button></div>
   <button class="ib" id="thm" aria-label="Toggle theme"></button>
   <div class="rel"><button class="ib" id="um" aria-label="Account" style="width:auto;padding:0 4px;gap:8px">${UI.avatar(this.user)}</button></div></header>
   <main class="view" id="view" tabindex="-1"></main></div></div>`;
  const sb=$('#sb'),sc=$('#scrim');(()=>{const ap=$('.app'),k='pcadmin-sb-col';try{localStorage.getItem(k)==='1'&&ap.classList.add('col')}catch(e){}$('#sbc').onclick=()=>{ap.classList.toggle('col');try{localStorage.setItem(k,ap.classList.contains('col')?'1':'0')}catch(e){}};$$('#nav .mi').forEach(m=>{const a=m.querySelector('a'),t=a.querySelector('span'),sub=m.querySelector('.sub');if(t){a.title=t.textContent;sub&&(sub.dataset.title=t.textContent)}m.addEventListener('mouseenter',()=>{m.style.setProperty('--ft',Math.max(8,Math.min(innerHeight-260,m.getBoundingClientRect().top))+'px')})})})();$('#burger').onclick=()=>{sb.classList.toggle('open');sc.classList.toggle('on')};sc.onclick=()=>{sb.classList.remove('open');sc.classList.remove('on')};
  const mq=matchMedia('(max-width:860px)'),bg=()=>$('#burger').style.display=mq.matches?'':'none';bg();mq.onchange=bg;
  $$('.mi>a[data-t="1"]').forEach(a=>a.addEventListener('click',e=>{const mi=a.parentElement;if(mi.classList.contains('open')&&!mi.classList.contains('on')){e.preventDefault();mi.classList.remove('open')}}));
  const th=()=>{$('#thm').innerHTML=I(document.documentElement.dataset.theme==='dark'?'sun':'moon')};th();
  $('#thm').onclick=()=>{const n=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}th()};
  $('#newb').onclick=e=>dropdown(e.currentTarget,[{label:'Page',icon:'page',href:'#/pages/new'},{label:'Post',icon:'post',href:'#/posts/new'},{label:'Project',icon:'tour',href:'#/projects/new'},{label:'Media upload',icon:'upload',href:'#/media'},{label:'User',icon:'users',href:'#/users/new'}]);
  $('#um').onclick=e=>dropdown(e.currentTarget,[{label:this.user.name,icon:'users',href:'#/users/profile'},{hr:1},{label:'View site',icon:'ext',href:'../index.html'},{label:'Sign out',icon:'logout',fn:()=>this.logout()}]);
  $('#bell').onclick=e=>{const L=API.sync().leads.filter(l=>l.status==='new');dropdown(e.currentTarget,L.length?L.map(l=>({label:'New request: '+l.name,icon:'inbox',href:'#/leads/'+l.id})):[{label:'No new notifications',icon:'check'}])};
  const gs=$('#gs');gs.onfocus=()=>{gs.blur();this.palette()};
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();this.palette()}});
  removeEventListener('hashchange',this._hc);this._hc=()=>this.render();addEventListener('hashchange',this._hc);this.render()},
 async render(){
  const view=$('#view');if(!view)return;let p=location.hash.replace(/^#/,'')||'/';p=p.split('?')[0];if(p.length>1)p=p.replace(/\/$/,'');
  if(this._leave){const f=this._leave;this._leave=null;if(f()===false){history.back();return}}
  for(const r of routes){const m=p.match(r.re);if(m){const params={};r.keys.forEach((k,i)=>params[k]=decodeURIComponent(m[i+1]));
   const cap=r.meta.cap;if(cap&&!this.can(cap)){view.innerHTML=`<div class="card empty"><h2>Not allowed</h2><p>Your role (${esc(this.user.role)}) cannot open this section.</p><a class="btn" href="#/">Back to dashboard</a></div>`;return}
   this.tabGroup=r.meta.tabs||null;this.nav(p);view.innerHTML='<div class="stack"><div class="skel" style="width:30%;height:30px"></div><div class="skel" style="height:140px"></div></div>';
   try{await r.fn(params,view)}catch(err){console.error(err);view.innerHTML=`<div class="notice bad">Something went wrong: ${esc(err.message)}</div>`}
   scrollTo(0,0);$('#sb').classList.remove('open');$('#scrim').classList.remove('on');document.title=(this.title||'Admin')+' ‹ PanoClick Admin';return}}
  this.nav(p);view.innerHTML=`<div class="card empty"><h2>Page not found</h2><p>That admin screen does not exist.</p><a class="btn" href="#/">Dashboard</a></div>`},
 nav(p){$$('.mi').forEach(mi=>{const a=$$('.sub a',mi);let on=false;a.forEach(x=>{const h=x.dataset.h;const m=h===p||(h!=='/'&&p.startsWith(h+'/')&&!a.some(y=>y!==x&&y.dataset.h.length>h.length&&(p===y.dataset.h||p.startsWith(y.dataset.h+'/'))));x.classList.toggle('on',m);if(m)on=true});
   const solo=mi.classList.contains('solo');const h=$('a',mi).getAttribute('href').slice(1);if(solo)on=(h==='/'?p==='/':p===h||p.startsWith(h+'/'));
   if(!solo&&!on){const id=mi.dataset.id;on=p.startsWith('/'+id)}mi.classList.toggle('on',on);if(on&&!solo)mi.classList.add('open')})},
 head(el,title,sub,actions,crumbs){this.title=title;const g=TABS[this.tabGroup],cur=(location.hash.replace(/^#/,'')||'/').split('?')[0];const tabs=g?`<div class="tabsx tabsa">${g.map(t=>`<a href="#${t[1]}" class="${cur===t[1]?'on':''}">${t[0]}</a>`).join('')}</div>`:'';return`<div class="ph"><div>${crumbs?`<div class="crumbs">${crumbs}</div>`:''}<h1>${esc(title)}</h1>${sub?`<p>${sub}</p>`:''}</div><div class="inl">${actions||''}</div></div>${tabs}`},
 async palette(){
  const D=API.sync(),items=[];MENU.filter(x=>!x.sec).forEach(x=>{(x.sub||[[x.t,x.h]]).forEach(s=>items.push({t:s[0],k:x.t,h:s[1]}))});
  D.pages.forEach(p=>items.push({t:p.title,k:'Page',h:'/pages/edit/'+p.id}));D.posts.forEach(p=>items.push({t:p.title,k:'Post',h:'/posts/edit/'+p.id}));D.leads.forEach(l=>items.push({t:l.name+' – '+l.business,k:'Request',h:'/leads/'+l.id}));D.users.forEach(u=>items.push({t:u.name,k:'User',h:'/users/edit/'+u.id}));
  const m=UI.modal({title:'Jump to…',body:'<div class="cmd-w"><input id="cq" placeholder="Type to search everything" autocomplete="off"><ul id="cl" style="list-style:none;margin-top:10px;max-height:50vh;overflow:auto"></ul></div>',onopen:o=>{
   const q=$('#cq',o),l=$('#cl',o);let sel=0,cur=[];const draw=()=>{const v=q.value.toLowerCase();cur=items.filter(x=>(x.t+' '+x.k).toLowerCase().includes(v)).slice(0,30);sel=Math.min(sel,Math.max(0,cur.length-1));l.innerHTML=cur.map((x,i)=>`<li><a href="#${x.h}" class="${i===sel?'on':''}" style="display:flex;gap:10px;padding:8px 10px;border-radius:10px;color:var(--text);${i===sel?'background:var(--soft)':''}">${esc(x.t)}<span class="muted small right">${esc(x.k)}</span></a></li>`).join('')||'<li class="empty">No results</li>'};
   q.oninput=()=>{sel=0;draw()};q.onkeydown=e=>{if(e.key==='ArrowDown'){sel=Math.min(cur.length-1,sel+1);draw();e.preventDefault()}if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);draw();e.preventDefault()}if(e.key==='Enter'&&cur[sel]){location.hash='#'+cur[sel].h;m.close()}};l.onclick=e=>{if(e.target.closest('a'))m.close()};draw()}})}
};
PCA.kpi=(icon,n,label,extra)=>`<div class="card stat"><div class="ic">${/^fa-/.test(icon)?`<i class="fa-solid ${icon}"></i>`:I(icon)}</div><div><b>${n}</b>${extra||''}<span>${label}</span></div></div>`;
})();
