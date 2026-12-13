const SITE = {
  email: 'contact@panoclick.com',
  phone: '+880 1XXX-XXXXXX', // TODO: real phone / WhatsApp
  address: 'BTI Premier Plaza, Suite 11/A, Level 02, Cha-90/A, Dhaka 1212',
  logo: 'https://panoclick.com/wp-content/uploads/2026/03/PanoClick-Logo-Only.png'
};
const PAGES = [['virtual-tours.html','Virtual Tours'],['google-maps.html','Google & Maps'],['studio.html','Studio'],['pricing.html','Pricing'],['contact.html','Contact']];
const here = location.pathname.split('/').pop() || 'index.html';
const links = PAGES.map(([u,n]) => `<a href="${u}"${u===here?' aria-current="page"':''}>${n}</a>`).join('');

document.getElementById('site-header').outerHTML = `<header><div class="wrap bar">
  <a class="brand" href="index.html"><img src="${SITE.logo}" alt="">PanoClick</a>
  <nav id="nav"><a href="index.html"${here==='index.html'?' aria-current="page"':''}>Home</a>${links}</nav>
  <div class="tools"><button class="switch" id="theme" aria-label="Switch between light and dark theme"><i></i></button>
  <button class="menu" id="menu" aria-label="Menu" aria-expanded="false">☰</button></div>
</div></header>`;

document.getElementById('site-footer').outerHTML = `<footer><div class="wrap"><div class="grid">
  <div><a class="brand" href="index.html"><img src="${SITE.logo}" alt="">PanoClick</a><p>360° virtual tours, Google visibility and visual content for businesses in Bangladesh.</p>
  <a href="mailto:${SITE.email}">${SITE.email}</a><a>${SITE.phone}</a><a>${SITE.address}</a></div>
  <div><h3>Navigation</h3>${links}</div>
  <div><h3>Latest update</h3><a class="card" href="virtual-tours.html"><span class="tag">New</span><h3>3D Gaussian Splatting</h3><p>Photorealistic 3D spaces you can move through freely.</p></a></div>
</div><p class="copy">© ${new Date().getFullYear()} PanoClick. All rights reserved.</p></div></footer>`;

const root = document.documentElement, themeBtn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; themeBtn.firstChild.textContent = t === 'dark' ? '☾' : '☀'; };
setTheme(root.dataset.theme);
themeBtn.onclick = () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('theme', t); } catch {}
};
const menu = document.getElementById('menu');
menu.onclick = () => menu.setAttribute('aria-expanded', document.getElementById('nav').classList.toggle('open'));

// Heavy embeds load only on click
document.querySelectorAll('[data-embed]').forEach(box => box.querySelector('button').onclick = () => {
  box.innerHTML = `<iframe src="${box.dataset.embed}" title="${box.dataset.title}" allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer" allowfullscreen></iframe>`;
});

const header = document.querySelector('header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Fade in on scroll, and count numbers up
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target); e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(n => {
    const end = +n.dataset.count, t0 = performance.now();
    const step = t => { const k = Math.min(1,(t-t0)/1100); n.textContent = Math.round(end*k) + (n.dataset.suffix||''); if (k<1) requestAnimationFrame(step); };
    if (!still) requestAnimationFrame(step);
  });
}), {threshold:.12});
document.querySelectorAll('main .card, main .head, .demo').forEach(el => { el.classList.add('reveal'); seen.observe(el); });
