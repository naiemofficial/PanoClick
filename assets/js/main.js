const root = document.documentElement, themeBtn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; themeBtn.firstElementChild.className = 'fa-solid ' + (t === 'dark' ? 'fa-moon' : 'fa-sun-bright'); };
setTheme(root.dataset.theme);
themeBtn.onclick = () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('theme', t); } catch {}
};
const menu = document.getElementById('menu');
menu.onclick = () => menu.setAttribute('aria-expanded', document.getElementById('nav').classList.toggle('open'));

// Language switcher: Bangla text comes after the English draft is final
let toastTimer;
document.querySelector('[data-lang=bn]').onclick = () => {
  let t = document.querySelector('.toast');
  if (!t) { t = Object.assign(document.createElement('div'), {className:'toast', textContent:'Bangla version is coming soon'}); t.setAttribute('role','status'); document.body.append(t); t.offsetWidth; }
  t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
};

// Menu highlight that slides under the pointer and between pages
const nav = document.getElementById('nav'), items = [...nav.querySelectorAll(':scope > a, :scope > .has > a')];
const active = nav.querySelector('[aria-current]') || items[0];
const ink = Object.assign(document.createElement('span'), {className:'ink'});
nav.prepend(ink);
let at = active;
const move = a => {
  if (!a.offsetWidth) return;
  const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
  at = a; items.forEach(x => x.classList.toggle('on', x === a));
  Object.assign(ink.style, {width:a.offsetWidth+'px', height:a.offsetHeight+'px', transform:`translate(${r.left - n.left - nav.clientLeft}px,${r.top - n.top - nav.clientTop}px)`});
};
let from = null; try { from = sessionStorage.getItem('ink'); } catch {}
move(items[from] || active);
ink.offsetWidth; // apply the starting spot before animating
nav.classList.add('ready');
move(active);
items.forEach(a => { a.addEventListener('pointerenter', () => move(a)); a.addEventListener('focus', () => move(a)); a.addEventListener('click', () => move(a)); });
nav.addEventListener('pointerleave', () => move(active));
nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) move(active); });
addEventListener('pagehide', () => { try { sessionStorage.setItem('ink', items.indexOf(at)); } catch {} });
addEventListener('pageshow', e => { if (e.persisted) move(active); });
addEventListener('resize', () => move(at));
document.fonts?.ready.then(() => move(at));
menu.addEventListener('click', () => move(active));
addEventListener('keydown', e => { if (e.key === 'Escape') document.activeElement?.blur(); });

// Heavy embeds load only on click
document.querySelectorAll('[data-embed]').forEach(box => box.querySelector('button').onclick = () => {
  box.innerHTML = `<iframe src="${box.dataset.embed}" title="${box.dataset.title}" allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer" allowfullscreen></iframe>`;
});

const header = document.querySelector('header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Fade up on scroll (items in a row follow each other) and count numbers up
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const count = n => { const end = +n.dataset.count, t0 = performance.now();
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); n.textContent = Math.round(end * k) + (n.dataset.suffix || ''); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target); e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(count);
    setTimeout(() => e.target.classList.remove('reveal', 'in'), 1300); // hand back hover effects
  }), {threshold:.08});
  document.querySelectorAll('main section:not(.hero) :is(.head,.card,.demo,.media,.copytext,.shot,.cta .wrap), main .cta > .wrap, footer .grid > div').forEach(el => {
    if (el.matches('.shot') && el.closest('.card,.media')) return;
    el.style.setProperty('--d', (Math.min([...el.parentElement.children].indexOf(el), 5) * 90) + 'ms');
    el.classList.add('reveal'); seen.observe(el);
  });
}

(function(){var g=document.querySelector('.gslider');if(!g)return;var s=g.querySelectorAll('.slide'),d=g.querySelectorAll('.dots button'),i=0,t;
function go(n){s[i].classList.remove('on');d[i].classList.remove('on');i=(n+s.length)%s.length;s[i].classList.add('on');d[i].classList.add('on')}
function run(){clearInterval(t);t=setInterval(function(){go(i+1)},6000)}
d.forEach(function(b,n){b.addEventListener('click',function(){go(n);run()})});run()})();

/* reveal templates and flipbook demos */
(function(){
document.querySelectorAll('[data-reveal]').forEach(function(b){b.addEventListener('click',function(){
  var t=document.getElementById(b.dataset.reveal);if(!t)return;
  var host=b.dataset.into?b.closest('.card').querySelector('.'+b.dataset.into):b.parentElement.querySelector('.revealed');
  host.innerHTML='';host.appendChild(t.content.cloneNode(true));b.style.display=b.dataset.into?'':'none';
  if(b.dataset.into)b.textContent='Reopen';});});
var loaded=null,n=0;
function load(){if(loaded)return loaded;loaded=new Promise(function(ok,no){
  var l=document.createElement('link');l.rel='stylesheet';l.href='assets/vendor/dflip/css/dflip.min.css';document.head.appendChild(l);
  var a=document.createElement('script');a.src='assets/vendor/dflip/js/libs/jquery.min.js';a.onload=function(){
    var c=document.createElement('script');c.src='assets/vendor/dflip/js/dflip.min.js';c.onload=ok;c.onerror=no;document.head.appendChild(c)};a.onerror=no;document.head.appendChild(a)});return loaded}
window.PCload=load;
document.querySelectorAll('[data-flip]').forEach(function(b){b.addEventListener('click',function(){
  var card=b.closest('.card'),old=card.querySelector('.flipwrap');if(old){old.remove();return}
  var id='flip'+(++n),w=document.createElement('div');w.className='flipwrap';
  w.innerHTML='<div class="_df_book" id="df_'+id+'"></div>';card.appendChild(w);
  window['option_df_'+id]={source:b.dataset.flip.split(','),webgl:true,height:520,backgroundColor:'#eef1f5'};
  load().then(function(){DFLIP.parseBooks()}).catch(function(){w.textContent='The viewer could not load.'});
});});})();
/* service pages: video backgrounds, view switch, project popup, text sliders */
(function(){
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!calm)document.querySelectorAll('.vbg[data-yt]').forEach(function(b){var i=b.dataset.yt,s=+b.dataset.s,e=+b.dataset.e;
  var q='autoplay=1&mute=1&controls=0&loop=1&playlist='+i+'&playsinline=1&rel=0&modestbranding=1&disablekb=1'+(s?'&start='+s:'')+(e?'&end='+e:'');
  var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+i+'?'+q;f.setAttribute('allow','autoplay;encrypted-media');f.setAttribute('title','');f.setAttribute('tabindex','-1');f.setAttribute('aria-hidden','true');
  f.onload=function(){setTimeout(function(){f.classList.add('on')},900)};b.appendChild(f)});
document.querySelectorAll('.pwrap').forEach(function(w){var c=w.querySelector('.pitems'),bs=w.querySelectorAll('.vsw button');
  function set(v){w.dataset.view=v;c.className='pitems v-'+v;bs.forEach(function(b){b.classList.toggle('on',b.dataset.v===v)})}
  bs.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.v)})});set(w.dataset.view||'car');
  w.querySelectorAll('.cnav button').forEach(function(b){b.addEventListener('click',function(){c.scrollBy({left:+b.dataset.d*(c.firstElementChild.offsetWidth+18),behavior:'smooth'})})})});
var m=document.createElement('div');m.className='pmodal';m.innerHTML='<div class="pbox"><button class="x" aria-label="Close">&times;</button><h3></h3><div class="pbody"></div></div>';document.body.appendChild(m);
var body=m.querySelector('.pbody');function close(){m.classList.remove('on');setTimeout(function(){body.innerHTML=''},350)}
m.addEventListener('click',function(e){if(e.target===m||e.target.className==='x')close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var fn=0;document.querySelectorAll('.pi').forEach(function(p){p.addEventListener('click',function(){var k=p.dataset.kind,s=p.dataset.src;m.querySelector('h3').textContent=p.dataset.title;body.className='pbody';
  if(k==='img')body.innerHTML='<img alt="" src="'+s+'">';
  else if(k==='flip'){body.className='pbody flip';var id='pf'+(++fn);body.innerHTML='<div class="_df_book" id="df_'+id+'"></div>';window['option_df_'+id]={source:s.split(','),webgl:true,height:520,backgroundColor:'#eef1f5'};window.PCload().then(function(){DFLIP.parseBooks()})}
  else body.innerHTML='<iframe src="'+s+'" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>';
  m.classList.add('on')})});
document.querySelectorAll('.dslider').forEach(function(d){var t=d.querySelectorAll('.dtext article'),im=d.querySelectorAll('.dimgs img'),dt=d.querySelectorAll('.ddots button'),i=0,tm;
  function go(n){[t,im,dt].forEach(function(l){l[i].classList.remove('on')});i=(n+t.length)%t.length;[t,im,dt].forEach(function(l){l[i].classList.add('on')})}
  function run(){clearInterval(tm);if(!calm)tm=setInterval(function(){go(i+1)},5000)}
  dt.forEach(function(b,n){b.addEventListener('click',function(){go(n);run()})});run()});
})();
/* flipbook that opens when scrolled into view */
(function(){var a=document.querySelector('.autoflip');if(!a||!window.IntersectionObserver)return;
new IntersectionObserver(function(en,ob){if(!en[0].isIntersecting)return;ob.disconnect();
  window['option_df_menu_demo']={source:a.dataset.flip.split(','),webgl:true,height:560,backgroundColor:'#eef1f5'};
  window.PCload().then(function(){DFLIP.parseBooks()})},{rootMargin:'200px'}).observe(a)})();
