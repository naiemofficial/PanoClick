/* shared components: image source field, code editor, git-style revisions, tree helpers */
(function(){
const {I,esc,$,$$,toast,modal,fmtDate,ago}=UI;
const cyrb=(s,seed=0)=>{let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0))};
const hash=s=>(cyrb(s,1).toString(16)+cyrb(s,7).toString(16)+cyrb(s,13).toString(16)).padEnd(40,'0').slice(0,40);
/* ---------- image source field (Media or URL) ---------- */
function mountImg(h){if(h.dataset.m)return;h.dataset.m=1;const name=h.dataset.name;let val=h.dataset.val||'',mode=/^https?:\/\//.test(val)?'url':'media';
 const inp=document.createElement('input');inp.type='hidden';inp.name=name;inp.value=val;if(h.dataset.id)inp.id=h.dataset.id;
 const emit=()=>{inp.value=val;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));h.onchange&&h.onchange(val)};
 const paint=()=>{h.innerHTML=`<div class="srcseg"><button type="button" data-m="media" class="${mode==='media'?'on':''}"><i class="fa-regular fa-images"></i><span>Image from Media</span></button><button type="button" data-m="url" class="${mode==='url'?'on':''}"><i class="fa-solid fa-link"></i><span>Image from URL</span></button></div>
  <div class="imgbox">${val?`<img src="${esc(val)}" alt="" onerror="this.style.opacity=.2">`:`<span class="muted small"><i class="fa-regular fa-image"></i> No image</span>`}</div>
  ${mode==='media'?`<div class="inl"><button type="button" class="btn sm" data-c><i class="fa-regular fa-images"></i> ${val?'Replace':'Choose from media'}</button>${val?'<button type="button" class="btn sm ghost danger" data-r>Remove</button>':''}</div>`:`<div class="inl" style="flex-wrap:nowrap"><input data-ni type="url" placeholder="https://…" value="${esc(/^https?:/.test(val)?val:'')}">${val?'<button type="button" class="btn sm ghost danger" data-r>Remove</button>':''}</div>`}`;
  h.append(inp);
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
