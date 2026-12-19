/* PanoClick Admin – UI kit (no deps) */
(function(){
const ICONS={
dash:'<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
post:'<path d="M4 4h12l4 4v12H4z"/><path d="M8 12h8M8 16h5M8 8h4"/>',
page:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
tour:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
media:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>',
inbox:'<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
form:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h4"/>',
brush:'<path d="M18 3 9 12l3 3 9-9z"/><path d="M9 12c-3 0-5 2-5 5 0 2-1 3-2 4 4 1 8 0 8-4"/>',
seo:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11l2 2 4-4"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
lang:'<path d="M4 5h9M8 3v2M6 5c1 4 3 7 6 9M12 5c-1 4-4 7-8 9M14 20l4-9 4 9M15.5 17h5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.5 1.8 4.5 4.5"/>',
cog:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.3l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.2-1.3L14 3h-4l-.4 2.4A7 7 0 0 0 7.4 6.7l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .9.1 1.3l-2 1.5 2 3.4 2.3-.9c.7.6 1.4 1 2.2 1.3L10 21h4l.4-2.4c.8-.3 1.5-.7 2.2-1.3l2.3.9 2-3.4-2-1.5c.1-.4.1-.9.1-1.3z"/>',
tool:'<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8"/><path d="M3 13.5h18"/><path d="M10.5 12v3h3v-3"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
plus:'<path d="M12 5v14M5 12h14"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
caret:'<path d="m9 6 6 6-6 6"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
check:'<path d="m5 12 5 5 9-10"/>',up:'<path d="M12 19V5M5 12l7-7 7 7"/>',down:'<path d="M12 5v14M5 12l7 7 7-7"/>',
upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
grip:'<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',logout:'<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9"/>',
star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
chart:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
code:'<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',redirect:'<path d="M4 7h10a5 5 0 0 1 0 10H8M8 3 4 7l4 4M12 13l-4 4 4 4"/>',
refresh:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',
more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
video:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3"/>',bold:'<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
italic:'<path d="M10 5h8M6 19h8M14 5l-4 14"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',olist:'<path d="M10 6h10M10 12h10M10 18h10M4 5l1-1v4M4 14h2l-2 3h2"/>',
quote:'<path d="M5 17c0-4 1-7 4-9M13 17c0-4 1-7 4-9"/>',undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
};
const I=(n,c)=>`<svg class="i ${c||''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const debounce=(f,t=250)=>{let x;return(...a)=>{clearTimeout(x);x=setTimeout(()=>f(...a),t)}};
const slugify=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const fmtDate=(d,t)=>{if(!d)return'—';const x=new Date(d);return isNaN(x)?'—':x.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+(t?' '+x.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'')};
const ago=d=>{const s=(Date.now()-new Date(d))/1000;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<2592000)return Math.floor(s/86400)+' d ago';return fmtDate(d)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const initials=n=>String(n||'?').split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
function toast(msg,kind){const t=document.createElement('div');t.className='toast '+(kind||'');t.innerHTML=(kind==='ok'?I('check'):'')+esc(msg);$('#toasts').append(t);setTimeout(()=>t.remove(),3200)}
function modal(o){/* {title,body(html|node),foot:[{label,cls,fn}],wide,drawer,onopen} */
 const ov=document.createElement('div');ov.className='ov'+(o.drawer?' dr':'');
 ov.innerHTML=`<div class="md ${o.wide?'w':''}" role="dialog" aria-modal="true"><div class="md-h"><h3>${esc(o.title||'')}</h3><button class="ib" data-x aria-label="Close">${I('x')}</button></div><div class="md-b"></div>${o.foot?'<div class="md-f"></div>':''}</div>`;
 const b=$('.md-b',ov);typeof o.body==='string'?b.innerHTML=o.body:b.append(o.body);
 const close=()=>{ov.remove();document.removeEventListener('keydown',kd)};const kd=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',kd);
 ov.addEventListener('mousedown',e=>{if(e.target===ov)close()});$('[data-x]',ov).onclick=close;
 if(o.foot){const f=$('.md-f',ov);o.foot.forEach(x=>{const bt=document.createElement('button');bt.className='btn '+(x.cls||'');bt.textContent=x.label;bt.onclick=async()=>{const r=x.fn?await x.fn(ov,close):undefined;if(r!==false&&!x.keep)close()};f.append(bt)})}
 document.body.append(ov);o.onopen&&o.onopen(ov,close);const fi=$('input,textarea,select',b);fi&&!o.nofocus&&fi.focus();return{el:ov,close}}
const confirmBox=(msg,label='Delete',cls='danger')=>new Promise(r=>{modal({title:'Please confirm',body:`<p>${msg}</p>`,foot:[{label:'Cancel',fn:()=>r(false)},{label,cls:'pri',fn:()=>r(true)}]}).el.querySelector('[data-x]').addEventListener('click',()=>r(false))});
const prompt_=(title,val='',ph='')=>new Promise(r=>{let done=false;modal({title,body:`<input id="pv" value="${esc(val)}" placeholder="${esc(ph)}">`,foot:[{label:'Cancel',fn:()=>r(null)},{label:'OK',cls:'pri',fn:o=>{r($('#pv',o).value)}}],onopen:o=>{const i=$('#pv',o);i.select();i.onkeydown=e=>{if(e.key==='Enter')$('.btn.pri',o).click()}}})});
function dropdown(btn,items){/* items [{label,icon,fn,hr}] */
 const wrap=btn.closest('.rel')||btn.parentElement;$$('.menu',wrap).forEach(m=>m.remove());
 const m=document.createElement('div');m.className='menu';m.innerHTML=items.map((x,i)=>x.hr?'<hr>':`<${x.href?'a href="'+x.href+'"':'button'} data-i="${i}">${x.icon?I(x.icon):''}${esc(x.label)}</${x.href?'a':'button'}>`).join('');
 wrap.append(m);const off=e=>{if(!m.contains(e.target)){m.remove();document.removeEventListener('mousedown',off)}};setTimeout(()=>document.addEventListener('mousedown',off),0);
 m.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;m.remove();document.removeEventListener('mousedown',off);const x=items[b.dataset.i];x.fn&&x.fn()};return m}
const sw=(name,on,id)=>`<label class="sw"><input type="checkbox" name="${name}" ${id?`id="${id}"`:''} ${on?'checked':''}><i></i></label>`;
const pill=(t,k)=>`<span class="pill ${k||''}">${esc(t)}</span>`;
function csv(rows){return rows.map(r=>r.map(c=>{c=String(c==null?'':c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')).join('\n')}
function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function formData(root){const o={};$$('[name]',root).forEach(el=>{const n=el.name;if(el.type==='checkbox'){if(el.dataset.multi!==undefined){(o[n]=o[n]||[]);el.checked&&o[n].push(el.value)}else o[n]=el.checked}else if(el.type==='radio'){if(el.checked)o[n]=el.value}else if(el.type==='number')o[n]=el.value===''?'':+el.value;else o[n]=el.value});return o}
/* Generic data table. cfg:{cols:[{k,t,sort,render,cls}],rows,search:[keys],filters:[{k,label,opts}],bulk:[{label,fn(ids)}],per,id,rowActions(row)->html,empty,onRow} */
function table(host,cfg){
 const st={q:'',page:1,sort:cfg.sort||null,dir:cfg.dir||1,sel:new Set(),f:{}};const per=cfg.per||15,idk=cfg.id||'id';
 const get=()=>{let r=cfg.rows();if(st.q){const q=st.q.toLowerCase();r=r.filter(x=>(cfg.search||[]).some(k=>String(x[k]==null?'':x[k]).toLowerCase().includes(q)))}
  (cfg.filters||[]).forEach(f=>{if(st.f[f.k])r=r.filter(x=>String(f.get?f.get(x):x[f.k])===st.f[f.k])});
  if(st.sort){const c=cfg.cols.find(c=>c.k===st.sort)||{};r=[...r].sort((a,b)=>{const va=c.val?c.val(a):a[st.sort],vb=c.val?c.val(b):b[st.sort];return(va>vb?1:va<vb?-1:0)*st.dir})}return r};
 function draw(){const all=get(),pages=Math.max(1,Math.ceil(all.length/per));if(st.page>pages)st.page=pages;const rows=all.slice((st.page-1)*per,st.page*per);
  host.innerHTML=`<div class="tools"><input type="search" placeholder="${esc(cfg.ph||'Search…')}" value="${esc(st.q)}" id="tq">${(cfg.filters||[]).map(f=>`<select data-f="${f.k}"><option value="">${esc(f.label)}</option>${f.opts().map(o=>`<option value="${esc(o)}" ${st.f[f.k]===String(o)?'selected':''}>${esc(o)}</option>`).join('')}</select>`).join('')}${cfg.bulk?`<select id="tb"><option value="">Bulk actions</option>${cfg.bulk.map((b,i)=>`<option value="${i}">${esc(b.label)}</option>`).join('')}</select><button class="btn sm" id="tbo">Apply</button>`:''}<span class="muted small right">${all.length} item${all.length===1?'':'s'}</span></div>
  <div class="tbl-wrap"><table class="t"><thead><tr>${cfg.bulk?'<th style="width:36px"><input type="checkbox" id="ta"></th>':''}${cfg.cols.map(c=>`<th class="${c.sort===false?'':'s'}" data-k="${c.k}" ${c.w?`style="width:${c.w}"`:''}>${esc(c.t)}${st.sort===c.k?(st.dir>0?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr data-id="${esc(r[idk])}">${cfg.bulk?`<td><input type="checkbox" class="tr" ${st.sel.has(String(r[idk]))?'checked':''}></td>`:''}${cfg.cols.map(c=>`<td class="${c.cls||''}">${c.render?c.render(r):esc(r[c.k])}${c.first&&cfg.rowActions?`<div class="rowact">${cfg.rowActions(r)}</div>`:''}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${cfg.cols.length+(cfg.bulk?1:0)}"><div class="empty">${cfg.empty||'Nothing found.'}</div></td></tr>`}</tbody></table></div>
  ${all.length>per?`<div class="pager"><span>Page ${st.page} of ${pages}</span><button class="btn sm right" data-p="-1" ${st.page<2?'disabled':''}>‹ Prev</button><button class="btn sm" data-p="1" ${st.page>=pages?'disabled':''}>Next ›</button></div>`:''}`;
  const q=$('#tq',host);q.oninput=debounce(()=>{st.q=q.value;st.page=1;const p=q.selectionStart;draw();const n=$('#tq',host);n.focus();n.setSelectionRange(p,p)},200);
  $$('[data-f]',host).forEach(s=>s.onchange=()=>{st.f[s.dataset.f]=s.value;st.page=1;draw()});
  $$('th.s',host).forEach(th=>th.onclick=()=>{const k=th.dataset.k;st.dir=st.sort===k?-st.dir:1;st.sort=k;draw()});
  $$('[data-p]',host).forEach(b=>b.onclick=()=>{st.page+=+b.dataset.p;draw()});
  const ta=$('#ta',host);if(ta){ta.onchange=()=>{rows.forEach(r=>ta.checked?st.sel.add(String(r[idk])):st.sel.delete(String(r[idk])));draw()};$$('.tr',host).forEach(c=>c.onchange=()=>{const id=c.closest('tr').dataset.id;c.checked?st.sel.add(id):st.sel.delete(id)});
   $('#tbo',host).onclick=async()=>{const i=$('#tb',host).value;if(i===''||!st.sel.size)return toast('Select items and an action first');await cfg.bulk[i].fn([...st.sel]);st.sel.clear();draw()}}
  cfg.onDraw&&cfg.onDraw(host,{redraw:draw,all})}
 draw();return{redraw:draw}}
/* drag sort for lists: container, item selector, onDrop(order ids) */
function sortable(box,sel,cb){let drag=null;box.addEventListener('dragstart',e=>{const it=e.target.closest(sel);if(!it)return;drag=it;it.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','x')});
 box.addEventListener('dragover',e=>{if(!drag)return;e.preventDefault();const it=e.target.closest(sel);if(!it||it===drag||it.parentElement!==drag.parentElement)return;const r=it.getBoundingClientRect();it.parentElement.insertBefore(drag,e.clientY>r.top+r.height/2?it.nextSibling:it)});
 box.addEventListener('dragend',()=>{if(drag){drag.classList.remove('drag');drag=null;cb&&cb()}})}
const avatar=(u,c)=>u&&u.avatar?`<img class="av ${c||''}" src="${esc(u.avatar)}" alt="" style="object-fit:cover">`:`<span class="av ${c||''}">${initials(u&&u.name)}</span>`;
window.UI={avatar,I,ICONS,esc,$,$$,debounce,slugify,fmtDate,ago,uid,initials,toast,modal,confirm:confirmBox,prompt:prompt_,dropdown,sw,pill,csv,download,formData,table,sortable};
})();
/* ---- auto icons for form fields (Font Awesome) + password eye ---- */
(function(){
const MAP=[[/password|pass\b|secret|token|api.?key|\bkey\b/,'fa-key'],[/e-?mail|notify|recipients|from\b/,'fa-envelope'],[/whatsapp/,'fa-brands fa-whatsapp'],[/phone|tel\b|mobile/,'fa-phone'],[/facebook/,'fa-brands fa-facebook'],[/instagram/,'fa-brands fa-instagram'],[/youtube/,'fa-brands fa-youtube'],[/linkedin/,'fa-brands fa-linkedin'],[/twitter|\bx\b|x url/,'fa-brands fa-x-twitter'],[/tiktok/,'fa-brands fa-tiktok'],[/pinterest/,'fa-brands fa-pinterest'],[/slug|permalink/,'fa-link'],[/url|link|website|domain|canonical|http|embed|path|from\b|redirect|\bto\b/,'fa-link'],[/lat|lng|longitude|centre|center/,'fa-location-crosshairs'],[/address|street|city|locality|region|postcode|postal|location|area/,'fa-location-dot'],[/country/,'fa-flag'],[/date|publish on|schedule/,'fa-calendar'],[/time|hours|opens|closes|\bopen\b/,'fa-clock'],[/color|colour|accent/,'fa-palette'],[/font/,'fa-font'],[/title|heading|label|name|navigation/,'fa-heading'],[/user|author|assigned|person|founder|username/,'fa-user'],[/role/,'fa-user-shield'],[/price|budget|currency|value|৳|cost/,'fa-bangladeshi-taka-sign'],[/number|count|zoom|port|size|max|per page|perpage|limit|retention|width|height|order/,'fa-hashtag'],[/search|keyword|keyphrase|query/,'fa-magnifying-glass'],[/image|logo|favicon|photo|thumb|icon/,'fa-image'],[/host|smtp|server|driver/,'fa-server'],[/lang/,'fa-language'],[/zone|tz/,'fa-earth-asia'],[/status|visibility|type|template|category|parent|encryption|format|theme/,'fa-sliders'],[/descr|summary|excerpt|message|note|bio|text/,'fa-align-left'],[/code|script|html|css/,'fa-code'],[/tag/,'fa-tag'],[/id\b|pixel|ga4|gtm|gsc|verification/,'fa-fingerprint']];
const pick=el=>{const l=el.closest('label'),t=((el.name||'')+' '+(el.id||'')+' '+(el.placeholder||'')+' '+(l?l.firstChild&&l.firstChild.textContent||'':'')).toLowerCase();for(const [re,ic] of MAP)if(re.test(t))return ic.includes(' ')?ic:'fa-solid '+ic;return el.tagName==='SELECT'?'fa-solid fa-list':'fa-solid fa-pen'};
function decorate(root){(root||document).querySelectorAll('label.f > input:not([data-ni]),label.f > select:not([data-ni]),.form > input:not([data-ni]),.form > select:not([data-ni]),label.f > .inl > input:not([data-ni])').forEach(el=>{
 const t=el.type;if(el.closest('.ic-in,.pw')||['checkbox','radio','file','color','range','hidden','search'].includes(t))return;if(el.dataset.done)return;el.dataset.done=1;
 if(t==='password'){const w=document.createElement('span');w.className='pw';el.replaceWith(w);w.append(el);const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show or hide');b.innerHTML='<i class="fa-regular fa-eye"></i>';b.onclick=()=>{const s=el.type==='password';el.type=s?'text':'password';b.innerHTML=`<i class="fa-regular fa-eye${s?'-slash':''}"></i>`};w.append(b);
  const w2=document.createElement('span');w2.className='ic-in';w.replaceWith(w2);w2.append(w);w2.insertAdjacentHTML('afterbegin','<i class="fa-solid fa-key"></i>');w.querySelector('input').style.paddingLeft='34px';return}
 const w=document.createElement('span');w.className='ic-in';el.replaceWith(w);w.append(el);w.insertAdjacentHTML('afterbegin',`<i class="${pick(el)}"></i>`)})}
UI.decorate=decorate;
/* ---- tab icons: every tab gets an icon chosen from its label ---- */
const TI=[[/librar/i,'photo-film'],[/optimi[sz]ation$/i,'wand-magic-sparkles'],[/^sources/i,'plug'],[/^templates$/i,'object-group'],[/languages/i,'code'],[/^(profile)$/i,'id-card'],[/seo|search appear/i,'magnifying-glass-chart'],[/readab/i,'book-open-reader'],[/social/i,'share-nodes'],[/advanced/i,'sliders'],[/schema/i,'diagram-project'],[/content|editor|text/i,'pen-to-square'],[/file|upload/i,'folder-open'],[/preview/i,'eye'],[/detail|general|basic/i,'circle-info'],[/quot|request/i,'inbox'],[/invoice/i,'file-invoice'],[/client|customer|user|people/i,'users'],[/project/i,'diagram-project'],[/setting|option|config/i,'gear'],[/dash|overview/i,'gauge-high'],[/transaction/i,'right-left'],[/wallet/i,'wallet'],[/report/i,'chart-pie'],[/domain/i,'globe'],[/notif|alert/i,'bell'],[/map/i,'map-location-dot'],[/portal/i,'door-open'],[/google|analytics/i,'chart-line'],[/all\b/i,'list'],[/connection|integrat/i,'plug'],[/revision|history|log/i,'clock-rotate-left'],[/role|permission/i,'user-shield'],[/design|look|theme|style/i,'palette'],[/email|mail/i,'envelope'],[/payment|mfs|bank/i,'credit-card'],[/note/i,'note-sticky'],[/media|image|gallery/i,'images'],[/title|meta/i,'heading'],[/social|facebook/i,'share-nodes']];
function tabIcons(root){root.querySelectorAll('.tabsx button,.tabsx a,.subtabs button,.cp-t button,[role=tab]').forEach(b=>{if(b.dataset.ti||b.querySelector('i,svg'))return;b.dataset.ti=1;const t=b.textContent.trim();const m=TI.find(x=>x[0].test(t));b.insertAdjacentHTML('afterbegin',`<i class="fa-solid fa-${m?m[1]:'circle-dot'}"></i>`)})}
UI.tabIcons=tabIcons;
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('input,textarea')){t.classList.remove('tp');void t.offsetWidth;t.classList.add('tp')}},true);

new MutationObserver(UI.debounce(()=>{decorate(document);tabIcons(document)},60)).observe(document.body,{childList:true,subtree:true});
})();
/* iOS-style haptic tick on switches / checkboxes (where the device supports it) */
document.addEventListener('change',e=>{const t=e.target;if(t&&t.type==='checkbox'||t&&t.type==='radio'){try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}}},true);
