/* shared components: image source field, code editor, git-style revisions, tree helpers */
(function(){
const {I,esc,$,$$,toast,modal,fmtDate,ago}=UI;
const cyrb=(s,seed=0)=>{let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0))};
const hash=s=>(cyrb(s,1).toString(16)+cyrb(s,7).toString(16)+cyrb(s,13).toString(16)).padEnd(40,'0').slice(0,40);
/* ---------- image source field (Media or URL) ---------- */
function mountImg(h){if(h.dataset.m)return;h.dataset.m=1;const name=h.dataset.name;let val=h.dataset.val||'',mode=/^https?:\/\//.test(val)?'url':'media';
 const inp=document.createElement('input');inp.type='hidden';inp.name=name;inp.value=val;if(h.dataset.id)inp.id=h.dataset.id;
 const emit=()=>{inp.value=val;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));h.onchange&&h.onchange(val)};
 const mi=()=>(API.sync().media||[]).find(x=>x.url===val),altOf=()=>{const m=mi();return m?(m.alt||''):(h.dataset.alt||'')};
 const paint=()=>{h.innerHTML=`<div class="srcseg"><button type="button" data-m="media" class="${mode==='media'?'on':''}"><i class="fa-regular fa-images"></i><span>Image from Media</span></button><button type="button" data-m="url" class="${mode==='url'?'on':''}"><i class="fa-solid fa-link"></i><span>Image from URL</span></button></div>
  <div class="imgbox">${val?`<img src="${esc(val)}" alt="" onerror="this.style.opacity=.2">`:`<span class="muted small"><i class="fa-regular fa-image"></i> No image</span>`}</div>
  ${val?`<label class="f altf"><span>Alt text <span class="hint">describes the image for Google and screen readers</span></span><input data-alt data-ni value="${esc(altOf())}" placeholder="e.g. Reception area of a hotel in Cox’s Bazar"></label>`:''}
  ${mode==='media'?`<div class="inl"><button type="button" class="btn sm" data-c><i class="fa-regular fa-images"></i> ${val?'Replace':'Choose from media'}</button>${val?'<button type="button" class="btn sm ghost danger" data-r>Remove</button>':''}</div>`:`<div class="inl" style="flex-wrap:nowrap"><input data-ni type="url" placeholder="https://…" value="${esc(/^https?:/.test(val)?val:'')}">${val?'<button type="button" class="btn sm ghost danger" data-r>Remove</button>':''}</div>`}`;
  h.append(inp);const al=$('[data-alt]',h);al&&(al.onchange=async()=>{const m=mi();if(m){await API.update('media',m.id,{alt:al.value});toast('Alt text saved to the media item','ok')}else{h.dataset.alt=al.value;let a=$('input[name="'+name+'Alt"]',h);if(!a){a=document.createElement('input');a.type='hidden';a.name=name+'Alt';h.append(a)}a.value=al.value;a.dispatchEvent(new Event('input',{bubbles:true}))}});
  $$('[data-m]',h).forEach(b=>b.onclick=()=>{mode=b.dataset.m;paint()});const c=$('[data-c]',h);c&&(c.onclick=()=>window.pickMedia(m=>{val=m.url;emit();paint()}));const r=$('[data-r]',h);r&&(r.onclick=()=>{val='';emit();paint()});
  const u=$('input[type=url]',h);u&&(u.onchange=()=>{val=u.value.trim();emit();paint()})};paint()}
new MutationObserver(UI.debounce(()=>$$('[data-img]').forEach(mountImg),40)).observe(document.body,{childList:true,subtree:true});
const imgField=(label,name,val,o={})=>`<div class="f"><span>${label}${o.hint?` <span class="hint">${o.hint}</span>`:''}</span><div data-img data-name="${name}" data-val="${esc(val||'')}" ${o.id?`data-id="${o.id}"`:''}></div></div>`;
/* ---------- Laravel Blade mode (HTML/PHP + {{ }} {!! !!} {{-- --}} @directives) ---------- */
if(window.CodeMirror&&!CodeMirror.modes.blade)CodeMirror.defineMode('blade',cfg=>{const H=CodeMirror.getMode(cfg,'application/x-httpd-php'),NX=/\{\{--|\{!!|\{\{|(?:^|[\s>(])@[A-Za-z]/;
 return{startState:()=>({h:CodeMirror.startState(H),b:null}),copyState:s=>({h:CodeMirror.copyState(H,s.h),b:s.b}),
 token(st,S){if(S.b){if(st.match(S.b)){S.b=null;return 'atom'}while(!st.eol()&&!st.match(S.b,false))st.next();return S.b==='--}}'?'comment':'variable-2'}
  if(st.match('{{--')){S.b='--}}';return 'atom'}if(st.match('{!!')){S.b='!!}';return 'atom'}if(st.match(/^@\{\{/))return 'string-2';if(st.match('{{')){S.b='}}';return 'atom'}
  if((st.pos===0||/[\s>(]/.test(st.string.charAt(st.pos-1)))&&st.match(/^@[A-Za-z]\w*/))return 'keyword';
  const a=st.pos,t=H.token(st,S.h),rest=st.string.slice(a+1),m=rest.search(NX);if(m>=0&&a+1+m<st.pos){let k=a+1+m;if(/[\s>(]/.test(st.string.charAt(k))&&!/\{|!/.test(st.string.charAt(k)))k++;if(k>a&&k<st.pos)st.pos=k}return t},
 indent:(S,t,l)=>H.indent?H.indent(S.h,t,l):CodeMirror.Pass,electricInput:/^\s*(?:<\/|@end)/,blockCommentStart:'{{--',blockCommentEnd:'--}}'}});
/* ---------- code editor (CodeMirror, Dracula default / Light) ---------- */
const THEMES={dracula:'Dracula (default)',default:'Light'};
function codeEditor(host,o){const saved=(()=>{try{return localStorage.getItem('pcadmin-cm-theme')}catch(e){}})()||'dracula';
 host.innerHTML=`<div class="cm-bar"><span class="muted small"><i class="fa-solid fa-code"></i> ${o.label||'Code'}</span>${o.modes?`<select data-lang style="width:auto">${o.modes.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select>`:''}<span class="grow"></span><label class="small muted">Theme <select data-theme style="width:auto">${Object.entries(THEMES).map(([k,v])=>`<option value="${k}" ${k===saved?'selected':''}>${v}</option>`).join('')}</select></label></div><div class="cm-host"></div>`;
 const cm=CodeMirror($('.cm-host',host),{value:o.value||'',mode:o.mode||'application/x-httpd-php',theme:saved,lineNumbers:true,lineWrapping:false,matchBrackets:true,autoCloseBrackets:true,autoCloseTags:true,styleActiveLine:true,indentUnit:2,tabSize:2,indentWithTabs:false,extraKeys:{Tab:c=>c.somethingSelected()?c.indentSelection('add'):c.replaceSelection('  ','end')},readOnly:!!o.readOnly});
 cm.setSize('100%',o.height||'440px');cm.on('change',()=>o.onChange&&o.onChange(cm.getValue()));
 $('[data-theme]',host).onchange=e=>{cm.setOption('theme',e.target.value);host.dataset.theme=e.target.value;try{localStorage.setItem('pcadmin-cm-theme',e.target.value)}catch(x){}};host.dataset.theme=saved;
 const L=$('[data-lang]',host);L&&(L.value=o.mode||'application/x-httpd-php');L&&(L.onchange=()=>cm.setOption('mode',L.value));
 setTimeout(()=>cm.refresh(),30);return{cm,get:()=>cm.getValue(),set:v=>cm.setValue(v),mode:m=>{cm.setOption('mode',m);L&&(L.value=m)},refresh:()=>cm.refresh()}}
/* ---------- git-style revisions ---------- */
const VOID=/^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
const pretty=h=>{const src=String(h||'').replace(/>\s*</g,'>\n<').replace(/(<\/(?:p|h[1-6]|li|ul|ol|div|section|blockquote|table|tr)>)(?!\n)/g,'$1\n').replace(/\n{2,}/g,'\n').trim();let d=0,raw=0;
 return src.split('\n').map(l=>{l=l.trim();if(!l)return '';if(raw){if(/<\/(pre|script|style|textarea)>/i.test(l)){raw=0}return l}
  const close=/^<\/|^@(end\w+|else\w*|empty)\b|^\{\{\s*--\s*\}\}/i.test(l);if(close)d=Math.max(0,d-1);const out='  '.repeat(d)+l;
  const m=l.match(/^<([a-z][\w:-]*)/i);if(/^<(pre|script|style|textarea)\b/i.test(l)&&!/<\/(pre|script|style|textarea)>/i.test(l))raw=1;
  else if(m&&!VOID.test(m[1])&&!/\/>\s*$/.test(l)&&!new RegExp('</'+m[1]+'>\\s*$','i').test(l)&&!/^<!/.test(l))d++;
  else if(/^@(if|foreach|forelse|for|while|section|push|component|slot|php|auth|guest|isset|empty|unless|can|env|once|verbatim|switch|prepend|error|production|hasSection)\b/.test(l)&&!new RegExp('@end'+(l.match(/^@(\w+)/)||[])[1]).test(l))d++;
  else if(/^@(else\w*|empty)\b/.test(l))d++;
  return out}).join('\n')};
function diff(a,b){const x=a.split('\n'),y=b.split('\n'),n=x.length,m=y.length;
 if(n*m>4e6){return[...x.map(t=>({t:'-',s:t})),...y.map(t=>({t:'+',s:t}))]}
 const L=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=x[i]===y[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const o=[];let i=0,j=0;while(i<n&&j<m){if(x[i]===y[j]){o.push({t:' ',s:x[i]});i++;j++}else if(L[i+1][j]>=L[i][j+1]){o.push({t:'-',s:x[i++]})}else o.push({t:'+',s:y[j++]})}while(i<n)o.push({t:'-',s:x[i++]});while(j<m)o.push({t:'+',s:y[j++]});return o}
const stat=d=>({add:d.filter(x=>x.t==='+').length,del:d.filter(x=>x.t==='-').length});
function snap(it){return{title:it.title||'',slug:it.slug||'',content:pretty(it.content||''),seoTitle:it.seoTitle||'',metaDesc:it.metaDesc||'',focusKw:it.focusKw||''}}
const flat=s=>`title: ${s.title}\nslug: ${s.slug}\nseo_title: ${s.seoTitle}\nmeta_description: ${s.metaDesc}\nfocus_keyphrase: ${s.focusKw}\n---\n${s.content}`;
const GIT={hash,pretty,diff,
 /* add a commit to item.commits (newest first). returns commit */
 commit(it,msg,author){it.commits=it.commits||[];const prev=it.commits[0],s=snap(it),t=new Date().toISOString();const c={hash:hash(flat(s)+(prev?prev.hash:'')+t),parent:prev?prev.hash:null,msg:msg||(prev?'Update':'Initial version'),author:author||(PCA.user&&PCA.user.name)||'System',date:t,snap:s};c.stat=stat(diff(prev?flat(prev.snap):'',flat(s)));it.commits.unshift(c);it.commits=it.commits.slice(0,50);return c},
 ensure(it){if(!(it.commits&&it.commits.length)){it.commits=[];const t=it.modified||new Date().toISOString(),s=snap(it);it.commits.push({hash:hash(flat(s)+'init'),parent:null,msg:'Initial version (imported from site)',author:'System',date:t,snap:s,stat:{add:s.content.split('\n').length,del:0}})}return it},
 open(it,onRestore){GIT.ensure(it);const C=it.commits;let a=C[1]?1:0,b=0;
  const m=modal({title:'Revisions – '+it.title,wide:true,body:'<div id="gv"></div>',onopen:o=>{const gv=$('#gv',o);
   const paint=()=>{const A=C[a],B=C[b],d=diff(flat(A.snap),flat(B.snap)),st=stat(d);
    /* collapse unchanged runs */
    const rows=[];let ctx=[];d.forEach((x,i)=>{if(x.t===' '){ctx.push(x)}else{if(ctx.length>6){rows.push(...ctx.slice(0,3),{t:'~',s:(ctx.length-6)+' unchanged lines'},...ctx.slice(-3))}else rows.push(...ctx);ctx=[];rows.push(x)}});if(ctx.length>6)rows.push(...ctx.slice(0,3),{t:'~',s:(ctx.length-3)+' unchanged lines'});else rows.push(...ctx);
    let la=0,lb=0;
    gv.innerHTML=`<div class="gitgrid"><div class="gitlist">${C.map((c,i)=>`<div class="gc ${i===b?'b':''} ${i===a?'a':''}" data-i="${i}"><div class="inl"><code class="hash">${c.hash.slice(0,7)}</code>${i===0?'<span class="pill ok">latest</span>':''}<span class="right muted small">${ago(c.date)}</span></div><div class="gm">${esc(c.msg)}</div><div class="muted small"><i class="fa-regular fa-user"></i> ${esc(c.author)} · <span class="up">+${c.stat.add}</span> <span class="dn">−${c.stat.del}</span></div><div class="gb"><button class="btn sm" data-set="a" data-i="${i}">Base</button><button class="btn sm" data-set="b" data-i="${i}">Compare</button></div></div>`).join('')}</div>
    <div><div class="inl mb"><b>Comparing</b> <code class="hash">${A.hash.slice(0,7)}</code> <i class="fa-solid fa-arrow-right"></i> <code class="hash">${B.hash.slice(0,7)}</code><span class="up">+${st.add}</span><span class="dn">−${st.del}</span><span class="grow"></span><button class="btn sm pri" id="rs" ${b===0&&a===0?'disabled':''}><i class="fa-solid fa-clock-rotate-left"></i> Restore ${(a>b?A:B).hash.slice(0,7)}</button></div>
    <div class="diff">${rows.map(x=>x.t==='~'?`<div class="dl sk"><span class="ln"></span><span class="ln"></span><span class="tx">⋯ ${x.s}</span></div>`:`<div class="dl ${x.t==='+'?'ad':x.t==='-'?'de':''}"><span class="ln">${x.t==='+'?'':++la}</span><span class="ln">${x.t==='-'?'':++lb}</span><span class="tx">${x.t==='+'?'+ ':x.t==='-'?'− ':'  '}${esc(x.s)||' '}</span></div>`).join('')||'<div class="empty">No differences.</div>'}</div></div></div>`;
    $$('[data-set]',gv).forEach(bt=>bt.onclick=()=>{bt.dataset.set==='a'?a=+bt.dataset.i:b=+bt.dataset.i;paint()});
    $('#rs',gv).onclick=()=>{const tgt=a>b?A:B;m.close();onRestore(tgt)}};paint()}})}};
window.GIT=GIT;
/* ---------- tree helpers (hierarchy with dashes) ---------- */
function tree(items){const by={};items.forEach(p=>(by[p.parent||'']=by[p.parent||'']||[]).push(p));const out=[],seen=new Set(),walk=(par,d)=>{(by[par]||[]).sort((a,b)=>(a.menuOrder||0)-(b.menuOrder||0)||a.title.localeCompare(b.title)).forEach(p=>{if(seen.has(p.slug))return;seen.add(p.slug);out.push({...p,depth:d});walk(p.slug,d+1)})};walk('',0);items.forEach(p=>{if(!seen.has(p.slug))out.push({...p,depth:0})});return out}
const depthOf=(p,items)=>{let d=0,cur=p,g=0;while(cur&&cur.parent&&g++<9){cur=items.find(x=>x.slug===cur.parent);if(cur)d++}return d};
const fullPath=(p,items)=>{const a=[p.slug];let cur=p,g=0;while(cur&&cur.parent&&g++<9){cur=items.find(x=>x.slug===cur.parent);if(cur)a.unshift(cur.slug)}return a.join('/')};
/* ---------- compact WYSIWYG ---------- */
function rte(host,o){const T=[['bold','bold','Bold'],['italic','italic','Italic'],['|'],['H2','h2','Heading 2'],['H3','h3','Heading 3'],['|'],['list','ul','Bullet list'],['olist','ol','Numbered list'],['quote','bq','Quote'],['|'],['link','link','Link'],['media','img','Image'],['video','vid','Video embed'],['|'],['undo','undo','Undo']];
 host.className='rte';host.innerHTML=`<div class="rte-tb">${T.map(x=>x[0]==='|'?'<span class="sp"></span>':`<button type="button" data-c="${x[1]}" title="${x[2]}" aria-label="${x[2]}">${x[0]==='H2'||x[0]==='H3'?x[0]:I(x[0])}</button>`).join('')}</div><div class="rte-body" contenteditable="true" spellcheck="true">${o.html||'<p></p>'}</div><div class="rte-foot"><span class="wc"></span></div>`;
 const b=$('.rte-body',host),ex=(c,a)=>{b.focus();document.execCommand(c,false,a)},wc=()=>$('.wc',host).textContent=(b.textContent.trim().match(/\S+/g)||[]).length+' words';
 host.onclick=async e=>{const t=e.target.closest('[data-c]');if(!t)return;const c=t.dataset.c;({bold:()=>ex('bold'),italic:()=>ex('italic'),h2:()=>ex('formatBlock','h2'),h3:()=>ex('formatBlock','h3'),ul:()=>ex('insertUnorderedList'),ol:()=>ex('insertOrderedList'),bq:()=>ex('formatBlock','blockquote'),undo:()=>ex('undo')})[c]&&({bold:()=>ex('bold'),italic:()=>ex('italic'),h2:()=>ex('formatBlock','h2'),h3:()=>ex('formatBlock','h3'),ul:()=>ex('insertUnorderedList'),ol:()=>ex('insertOrderedList'),bq:()=>ex('formatBlock','blockquote'),undo:()=>ex('undo')})[c]();
  if(c==='link'){const u=await UI.prompt('Link URL','','https://');if(u)ex('createLink',u)}if(c==='img')window.pickMedia(m=>{b.focus();ex('insertHTML',`<img src="${m.url}" alt="${esc(m.alt||'')}">`);o.onChange&&o.onChange(b.innerHTML)});if(c==='vid'){const u=await UI.prompt('Video embed URL');if(u)ex('insertHTML',`<p><iframe src="${esc(u)}" width="560" height="315" allowfullscreen></iframe></p>`)}o.onChange&&o.onChange(b.innerHTML);wc()};
 b.oninput=()=>{o.onChange&&o.onChange(b.innerHTML);wc()};b.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))});wc();return{get:()=>b.innerHTML,set:v=>{b.innerHTML=v;wc()},el:b}}
window.PCC=Object.assign(window.PCC||{},{rte,imgField,codeEditor,tree,depthOf,fullPath,THEMES});
})();

/* =============== searchable combo (select or free text) =============== */
PCC.combo=({name,label,items=[],value='',free=false,ph='Search…',icon='',hint=''})=>{const sel=items.find(i=>String(i.v)===String(value)),shown=free?value:(sel?sel.t:'');
 return`<label class="f">${label?`<span>${UI.esc(label)}</span>`:''}<div class="cmb ${icon?'ic-in':''}" data-free="${free?1:0}" data-items="${UI.esc(JSON.stringify(items))}">${icon?`<i class="fa-solid fa-${icon}"></i>`:''}<input type="hidden" name="${name}" value="${UI.esc(value)}"><input class="cmb-i" placeholder="${UI.esc(ph)}" value="${UI.esc(shown)}" autocomplete="off"><button type="button" class="cmb-x" aria-label="Clear" ${shown?'':'hidden'}><i class="fa-solid fa-xmark"></i></button><div class="cmb-l" hidden></div></div>${hint?`<span class="hint">${hint}</span>`:''}</label>`};
(()=>{const esc=UI.esc;const fire=(el)=>{el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
 const items=c=>JSON.parse(c.dataset.items||'[]');
 const draw=c=>{const q=$('.cmb-i',c).value.trim().toLowerCase(),L=$('.cmb-l',c),it=items(c).filter(i=>!q||(i.t+' '+(i.s||'')).toLowerCase().includes(q)).slice(0,40);L.innerHTML=it.map(i=>`<div class="cmb-o" data-v="${esc(i.v)}" data-t="${esc(i.t)}"><b>${esc(i.t)}</b>${i.s?`<span>${esc(i.s)}</span>`:''}</div>`).join('')||`<div class="cmb-n">${c.dataset.free==='1'?'Press Enter to use your own text':'No match'}</div>`;L.hidden=false};
 const $=(s,r=document)=>r.querySelector(s);
 document.addEventListener('focusin',e=>{const c=e.target.closest&&e.target.closest('.cmb');if(c&&e.target.matches('.cmb-i')){e.target.select();draw(c)}});
 document.addEventListener('input',e=>{const c=e.target.closest&&e.target.closest('.cmb');if(!c||!e.target.matches('.cmb-i'))return;draw(c);const h=$('input[type=hidden]',c);if(c.dataset.free==='1'){h.value=e.target.value;fire(h)}$('.cmb-x',c).hidden=!e.target.value});
 document.addEventListener('mousedown',e=>{const o=e.target.closest&&e.target.closest('.cmb-o'),x=e.target.closest&&e.target.closest('.cmb-x');if(o){e.preventDefault();const c=o.closest('.cmb'),h=$('input[type=hidden]',c);h.value=o.dataset.v;$('.cmb-i',c).value=o.dataset.t;$('.cmb-x',c).hidden=false;$('.cmb-l',c).hidden=true;h.dispatchEvent(new CustomEvent('pick',{bubbles:true,detail:items(c).find(i=>String(i.v)===o.dataset.v)}));fire(h)}
  else if(x){e.preventDefault();const c=x.closest('.cmb'),h=$('input[type=hidden]',c);h.value='';$('.cmb-i',c).value='';x.hidden=true;fire(h)}});
 document.addEventListener('focusout',e=>{const c=e.target.closest&&e.target.closest('.cmb');if(c)setTimeout(()=>{const L=$('.cmb-l',c);L&&(L.hidden=true);if(c.dataset.free!=='1'){const h=$('input[type=hidden]',c),s=items(c).find(i=>String(i.v)===h.value);$('.cmb-i',c).value=s?s.t:''}},120)});
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('.cmb-i')){e.preventDefault();const c=e.target.closest('.cmb'),f=$('.cmb-o',c);if(c.dataset.free!=='1'&&f)f.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));else $('.cmb-l',c).hidden=true}});
})();
/* =============== linking: client / quotation / project / invoice =============== */
PCC.linkItems=()=>{const D=API.sync();return{client:D.clients.map(c=>({v:c.id,t:c.name,s:c.email||''})),lead:D.leads.map(l=>({v:l.id,t:'#'+l.id+' '+l.name,s:(l.services||[]).join(', ')})),project:D.projects.map(p=>({v:p.id,t:p.title,s:p.client||''})),invoice:D.invoices.map(i=>({v:i.id,t:i.no,s:i.billName}))}};
PCC.linkSync=v=>{const D=API.sync(),f=(a,id)=>D[a].find(x=>x.id==id)||{};let{client:c,lead:l,project:p,invoice:i}=v;const first=(a,k,id)=>(D[a].find(x=>x[k]==id)||{}).id;
 for(let n=0;n<2;n++){if(i){const x=f('invoices',i);c=c||x.clientId;p=p||x.projectId;l=l||x.leadId}
  if(p){const x=f('projects',p);c=c||x.clientId;l=l||(x.leadIds||[])[0];i=i||first('invoices','projectId',p)}
  if(l){const x=f('leads',l);c=c||x.clientId;p=p||(x.projectIds||[])[0];i=i||first('invoices','leadId',l)}
  if(c){const one=(a,k)=>{const r=D[a].filter(x=>x[k]==c);return r.length===1?r[0].id:null};i=i||one('invoices','clientId');p=p||one('projects','clientId');l=l||one('leads','clientId')}}
 return{client:c||'',lead:l||'',project:p||'',invoice:i||''}};
/* PCC.linkSection(type, vals, {note}) -> html. Shows the 3 fields other than `type`. */
PCC.linkSection=(type,vals,o={})=>{const L=PCC.linkItems(),F=[['client','Client','user-tie'],['lead','Quotation','inbox'],['project','Project','diagram-project'],['invoice','Invoice','file-invoice']].filter(x=>x[0]!==type);
 return`<div class="card form linksec" data-lt="${type}"><div class="ch"><h3><i class="fa-solid fa-link"></i> Linking</h3><button type="button" class="btn sm" data-sync title="Fill the other fields from whichever one is selected"><i class="fa-solid fa-rotate"></i> Sync links</button></div>${F.map(x=>PCC.combo({name:'link_'+x[0],label:x[1],items:L[x[0]],value:vals[x[0]]||'',icon:x[2],ph:'Search '+x[1].toLowerCase()+'…'})).join('')}${o.actions||''}<p class="hint">${o.note||'Pick any one and press Sync links – the others are filled in when a match exists.'}</p></div>`};
PCC.linkRead=root=>{const g=n=>(root.querySelector('[name=link_'+n+']')||{}).value||'';return{client:g('client'),lead:g('lead'),project:g('project'),invoice:g('invoice')}};
PCC.linkWrite=(root,vals)=>{const L=PCC.linkItems();Object.entries(vals).forEach(([k,v])=>{const h=root.querySelector('[name=link_'+k+']');if(!h)return;h.value=v||'';const t=(L[k].find(i=>String(i.v)===String(v))||{}).t||'';const c=h.closest('.cmb');c.querySelector('.cmb-i').value=t;c.querySelector('.cmb-x').hidden=!t})};
PCC.linkBind=(root,onSync,onChange)=>{const b=root.querySelector('[data-sync]');b&&(b.onclick=()=>{const t=root.dataset.lt,n=PCC.linkSync(PCC.linkRead(root));PCC.linkWrite(root,n);onSync&&onSync(n);UI.toast('Links synced','ok')});onChange&&root.addEventListener('change',e=>{if(e.target.name&&e.target.name.startsWith('link_'))onChange(e.target.name.slice(5),e.target.value)})};
