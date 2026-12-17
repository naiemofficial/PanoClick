const root = document.documentElement, themeBtn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; themeBtn.firstElementChild.className = 'fa-solid ' + (t === 'dark' ? 'fa-moon' : 'fa-sun-bright'); };
setTheme(root.dataset.theme);
themeBtn.onclick = () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('theme', t); } catch {}
};
const menu = document.getElementById('menu');
const navEl = document.getElementById('nav'), mq = matchMedia('(max-width:1080px)');
const closeNav = () => { navEl.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.onclick = () => menu.setAttribute('aria-expanded', navEl.classList.toggle('open'));
// Mobile: the caret opens a group, the label still links to its page
navEl.querySelectorAll('.has').forEach(h => {
  if (h.querySelector('.drop a.here, .drop a[aria-current]') || h.querySelector(':scope > a[aria-current]')) h.classList.add('open');
  h.querySelector('.caret').addEventListener('click', e => { if (!mq.matches) return; e.preventDefault(); e.stopPropagation(); h.classList.toggle('open'); });
});
document.addEventListener('click', e => { if (navEl.classList.contains('open') && !navEl.contains(e.target) && !menu.contains(e.target)) closeNav(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

// Language switcher lives in i18n.js
let toastTimer;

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
addEventListener('pclang', () => { move(active); setTimeout(() => { move(active); document.fonts?.ready.then(() => move(active)); }, 150); });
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

/* YouTube players (background and side videos) with exact start, end and loop */
function ytReady(cb){if(window.YT&&YT.Player)return cb();(window._ytq=window._ytq||[]).push(cb);if(!window._ytl){window._ytl=1;var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc);window.onYouTubeIframeAPIReady=function(){(window._ytq||[]).forEach(function(f){f()})}}}
document.querySelectorAll('[data-ytp]').forEach(function(el){
  if(calm&&el.dataset.bg==='1')return;
  function init(){ytReady(function(){var id=el.dataset.ytp,s=+el.dataset.s||0,e=+el.dataset.e||0,loop=el.dataset.loop!=='0',bar=el.querySelector('.ytbar i'),h=document.createElement('div'),box=el.querySelector('.ytbox')||el,cont=el.classList.contains('vbg')?el:box,done=false;box.appendChild(h);
    var pv={autoplay:1,mute:1,controls:0,playsinline:1,rel:0,modestbranding:1,disablekb:1,iv_load_policy:3,fs:0,start:s};if(e)pv.end=e;
    var pl;
    function fit(){try{var f=pl.getIframe(),cw=cont.clientWidth,ch=cont.clientHeight;if(!f||!cw||!ch)return;var w=Math.max(cw,ch*16/9),hh=Math.max(ch,cw*9/16),sc=el.classList.contains('ytp')?1.25:1,st=f.style;st.setProperty('position','absolute','important');st.setProperty('width',w+'px','important');st.setProperty('height',hh+'px','important');st.setProperty('left',(cw-w)/2+'px','important');st.setProperty('top',(ch-hh)/2+'px','important');st.setProperty('max-width','none','important');st.setProperty('transform',sc>1?'scale('+sc+')':'none','important')}catch(x){}}
    pl=new YT.Player(h,{width:'100%',height:'100%',host:'https://www.youtube-nocookie.com',videoId:id,playerVars:pv,events:{
      onReady:function(ev){ev.target.mute();ev.target.playVideo();fit();setTimeout(function(){if(!el.classList.contains('playing'))try{ev.target.playVideo()}catch(x){}},3000)},
      onError:function(){el.classList.add('yt-err');if(!el.querySelector('.yterr')){var a=document.createElement('a');a.className='yterr';a.href='https://www.youtube.com/watch?v='+id;a.target='_blank';a.rel='noopener';a.textContent='Watch on YouTube';box.appendChild(a)}},
      onStateChange:function(ev){fit();if(ev.data===1)el.classList.add('playing');if(ev.data===0){if(loop){ev.target.seekTo(s,true);ev.target.playVideo()}else{done=true}}}}});
    window.addEventListener('resize',fit);
    /* loop by timer so YouTube's end screen never shows */
    setInterval(function(){try{var t=pl.getCurrentTime();if(e&&t>=e-.35&&!done){if(loop){pl.seekTo(s,true)}else{done=true;pl.pauseVideo()}}
      if(bar){var d=(e||pl.getDuration())-s;if(d>0)bar.style.width=Math.max(0,Math.min(100,(t-s)/d*100))+'%'}}catch(x){}},250);
    var tb=el.querySelector('.ytbar');if(tb)tb.addEventListener('click',function(ev){var r=this.getBoundingClientRect(),d=(e||pl.getDuration())-s;pl.seekTo(s+d*(ev.clientX-r.left)/r.width,true);pl.playVideo()})})}
  if('IntersectionObserver' in window)new IntersectionObserver(function(en,ob){if(en[0].isIntersecting){ob.disconnect();init()}},{rootMargin:'200px'}).observe(el);else init()});
/* grid / list / carousel switcher (Swiper for the carousel) */
document.querySelectorAll('.pwrap').forEach(function(w){var stage=w.querySelector('.pstage'),sw=w.querySelector('.swiper'),items=w.querySelector('.pitems'),bs=w.querySelectorAll('.vsw button'),inst=null,cur='';
  function slides(on){[].forEach.call(items.children,function(c){c.classList.toggle('swiper-slide',on)});items.classList.toggle('swiper-wrapper',on)}
  function start(){slides(true);if(!window.Swiper)return;inst=new Swiper(sw,{slidesPerView:1.15,spaceBetween:18,watchOverflow:true,keyboard:{enabled:true},navigation:{prevEl:w.querySelector('.pnav.prev'),nextEl:w.querySelector('.pnav.next')},pagination:{el:w.querySelector('.ppag'),clickable:true},breakpointsBase:'container',breakpoints:{520:{slidesPerView:2},780:{slidesPerView:3},980:{slidesPerView:4}}})}
  function stop(){if(inst){inst.destroy(true,true);inst=null}slides(false)}
  function apply(v){if(v==='car'){items.className='pitems';start()}else{stop();items.className='pitems v-'+v}w.dataset.view=v;cur=v;bs.forEach(function(b){b.classList.toggle('on',b.dataset.v===v)})}
  function set(v){if(v===cur)return;if(!cur||calm){apply(v);return}
    var h0=stage.offsetHeight;stage.style.height=h0+'px';stage.classList.add('swap');
    setTimeout(function(){apply(v);stage.style.height='auto';var h1=stage.offsetHeight;stage.style.height=h0+'px';stage.getBoundingClientRect();stage.style.height=h1+'px';stage.classList.remove('swap');setTimeout(function(){stage.style.height=''},450)},230)}
  bs.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.v)})});apply(w.dataset.view||'car')});
/* Swiper hero with fading slides */
document.querySelectorAll('.gmbs').forEach(function(g){var host=g.closest('.hero');if(window.Swiper)new Swiper(g,{effect:'fade',fadeEffect:{crossFade:true},speed:900,autoplay:calm?false:{delay:6000,disableOnInteraction:true,stopOnLastSlide:true},navigation:{prevEl:host.querySelector('.gmbn.prev'),nextEl:host.querySelector('.gmbn.next')},pagination:{el:g.querySelector('.swiper-pagination'),clickable:true},keyboard:{enabled:true}})});
var m=document.createElement('div');m.className='pmodal';m.innerHTML='<div class="pbox"><button class="x" aria-label="Close">&times;</button><h3></h3><div class="pbody"></div></div>';document.body.appendChild(m);
var body=m.querySelector('.pbody');function close(){m.classList.remove('on');setTimeout(function(){body.innerHTML=''},350)}
m.addEventListener('click',function(e){if(e.target===m||e.target.className==='x')close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var fn=0;document.querySelectorAll('.pi').forEach(function(p){p.addEventListener('click',function(){var k=p.dataset.kind,s=p.dataset.src;m.querySelector('h3').textContent=p.dataset.title;body.className='pbody';
  if(k==='img')body.innerHTML='<img alt="" src="'+s+'">';
  else if(k==='flip'){body.className='pbody flip';var id='pf'+(++fn);body.innerHTML='<div class="_df_book" id="df_'+id+'"></div>';window.PCsrc(s).then(function(l){window['option_df_'+id]={source:l,webgl:true,height:520,backgroundColor:'#eef1f5'};return window.PCload()}).then(function(){DFLIP.parseBooks()})}
  else body.innerHTML='<iframe src="'+s+'" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>';
  m.classList.add('on')})});
document.querySelectorAll('.dslider').forEach(function(d){var t=d.querySelectorAll('.dtext article'),im=d.querySelectorAll('.dimgs img'),dt=d.querySelectorAll('.ddots button'),i=0,tm;
  function go(n){[t,im,dt].forEach(function(l){l[i].classList.remove('on')});i=(n+t.length)%t.length;[t,im,dt].forEach(function(l){l[i].classList.add('on')})}
  function run(){clearInterval(tm);if(!calm)tm=setInterval(function(){go(i+1)},5000)}
  dt.forEach(function(b,n){b.addEventListener('click',function(){go(n);run()})});run()});
})();
/* flipbook that opens when scrolled into view */
window.PCsrc=function(v){var p=v.split('|');if(p.length<2)return Promise.resolve(v.split(','));return fetch(p[0],{mode:'cors'}).then(function(r){return r.ok?[p[0]]:p[1].split(',')}).catch(function(){return p[1].split(',')})};
(function(){var a=document.querySelector('.autoflip');if(!a||!window.IntersectionObserver)return;
new IntersectionObserver(function(en,ob){if(!en[0].isIntersecting)return;ob.disconnect();
  window.PCsrc(a.dataset.flip).then(function(list){window['option_df_menu_demo']={source:list,webgl:true,height:560,backgroundColor:'#eef1f5'};
  return window.PCload()}).then(function(){DFLIP.parseBooks()})},{rootMargin:'200px'}).observe(a)})();
