/* Bangla / English switcher. Dictionary: assets/i18n/bn.json (English key -> Bangla). Keys use <n>..</n> and <n/> markers for inline elements. */
(function(){
var BLOCKSEL='div,p,li,ul,ol,section,article,header,footer,nav,main,h1,h2,h3,h4,h5,h6,table,tr,td,th,details,summary,figure,figcaption,form,select,textarea,aside,dl,dt,dd,button';
var SKIP={SCRIPT:1,STYLE:1,SVG:1,NOSCRIPT:1,IFRAME:1,OPTION:0};
var ATTRS=['alt','placeholder','aria-label','title','data-tip'];
var ov={},hasOv=false,NOCFG=/[?&]nocfg=1/.test(location.search),dict=null,orig=new WeakMap(),attrOrig=new WeakMap();
function skipped(el){return SKIP[el.tagName.toUpperCase()]||el.classList.contains('keep')||el.classList.contains('toast')&&false||el.hasAttribute('translate')&&el.getAttribute('translate')==='no'}
function norm(s){return s.replace(/\s+/g,' ')}
function direct(el){return Array.prototype.some.call(el.childNodes,function(n){return n.nodeType===3&&/[A-Za-z]/.test(n.data)})}
function textEls(el){return Array.prototype.some.call(el.children,function(c){return /[A-Za-z]/.test(c.textContent)&&!c.classList.contains('keep')})}
function hasText(el){return /[A-Za-z]/.test(el.textContent)}
function serialize(nodes,els){var out='';nodes.forEach(function(n){if(n.nodeType===3)out+=norm(n.data);else if(n.nodeType===1){if(skipped(n)&&n.classList.contains('keep'))return;var i=els.length;els.push(n);if(!/\S/.test(n.textContent))out+='<'+(i+1)+'/>';else out+='<'+(i+1)+'>'+serialize(Array.prototype.slice.call(n.childNodes),els)+'</'+(i+1)+'>'}});return out}
function units(root){var res=[];(function visit(el){if(el.nodeType!==1||skipped(el))return;
  if(!el.querySelector(BLOCKSEL)&&hasText(el)&&(direct(el)||!textEls(el))){var els=[],k=serialize(Array.prototype.slice.call(el.childNodes),els).trim();res.push({el:el,key:k,els:els});return}
  Array.prototype.slice.call(el.childNodes).forEach(function(n){if(n.nodeType===1)visit(n);else if(n.nodeType===3&&/[A-Za-z]/.test(n.data))res.push({text:n,key:norm(n.data).trim()})})})(root);return res}
function build(tr,els){var frag=document.createDocumentFragment(),stack=[frag],re=/<(\d+)\/>|<(\d+)>|<\/(\d+)>/g,last=0,m;
  function txt(s){if(s)stack[stack.length-1].appendChild(document.createTextNode(s))}
  while((m=re.exec(tr))){txt(tr.slice(last,m.index));last=re.lastIndex;
    if(m[1]){stack[stack.length-1].appendChild(els[m[1]-1].cloneNode(true))}
    else if(m[2]){var c=els[m[2]-1].cloneNode(false);stack[stack.length-1].appendChild(c);stack.push(c)}
    else stack.pop()}
  txt(tr.slice(last));return frag}
function lang(){return document.documentElement.lang==='bn'?'bn':'en'}
function look(k){var o=ov[k];if(lang()==='bn')return(o&&o.bn)||(dict&&dict[k])||(o&&o.en)||'';return(o&&o.en)||''}
function applyBn(root){root=root||document.body;if(lang()==='bn'&&!dict)return;if(lang()==='en'&&!hasOv)return;
  units(root).forEach(function(u){var t=look(u.key);if(!t)return;
    if(u.text){if(!orig.has(u.text))orig.set(u.text,u.text.data);var lead=u.text.data.match(/^\s*/)[0],trail=u.text.data.match(/\s*$/)[0];u.text.data=lead+t+trail}
    else{if(!orig.has(u.el))orig.set(u.el,Array.prototype.slice.call(u.el.childNodes));var f=build(t,u.els);u.el.textContent='';u.el.appendChild(f)}});
  if(lang()==='bn')root.querySelectorAll('['+ATTRS.join('],[')+']').forEach(function(e){ATTRS.forEach(function(a){var v=e.getAttribute(a);if(v&&dict[norm(v).trim()]){var o=attrOrig.get(e)||{};if(!(a in o))o[a]=v;attrOrig.set(e,o);e.setAttribute(a,dict[norm(v).trim()])}})});
  if(lang()==='bn'&&root===document.body){if(!document.__t)document.__t=document.title;if(dict[document.__t])document.title=dict[document.__t]}}
function restore(){document.querySelectorAll('*').forEach(function(e){if(orig.has(e)){e.textContent='';orig.get(e).forEach(function(n){e.appendChild(n)});orig.delete(e)}
  if(attrOrig.has(e)){var o=attrOrig.get(e);for(var a in o)e.setAttribute(a,o[a]);attrOrig.delete(e)}});
  var w=document.createTreeWalker(document.body,4),n,l=[];while((n=w.nextNode()))if(orig.has(n))l.push(n);l.forEach(function(n){n.data=orig.get(n);orig.delete(n)});if(document.__t)document.title=document.__t}
function base(){return(document.querySelector('script[src*="i18n.js"]').src||'').replace(/assets\/js\/.*$/,'')}
var ovP=null;function loadOv(){if(ovP)return ovP;ovP=NOCFG?Promise.resolve():fetch(base()+'data/content.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}}).then(function(d){ov=d||{};hasOv=Object.keys(ov).length>0});return ovP}
function load(){return Promise.all([loadOv(),dict?0:fetch(base()+'assets/i18n/bn.json').then(function(r){return r.json()}).then(function(d){dict=d})])}
function setLang(l,silent){try{localStorage.setItem('pc-lang',l)}catch(e){}
  document.querySelectorAll('[data-lang]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===l)});
  if(l==='bn'){return load().then(function(){document.documentElement.lang='bn';applyBn();dispatchEvent(new Event('pclang'))})}
  document.documentElement.lang='en';restore();return loadOv().then(function(){applyBn();dispatchEvent(new Event('pclang'))})}
window.PCI={units:units,apply:function(r){applyBn(r)},setLang:setLang,t:function(s){return(document.documentElement.lang==='bn'&&dict&&dict[s])||s}};
document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('[data-lang]').forEach(function(b){b.onclick=function(){setLang(b.dataset.lang)}});var l='en';try{l=localStorage.getItem('pc-lang')||'en'}catch(e){}if(l==='bn'&&!NOCFG)setLang('bn');else loadOv().then(function(){if(hasOv)applyBn()})});
})();
