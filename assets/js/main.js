const root = document.documentElement, themeBtn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; themeBtn.firstElementChild.textContent = t === 'dark' ? '☾' : '☀'; };
setTheme(root.dataset.theme);
themeBtn.onclick = () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('theme', t); } catch {}
};
const menu = document.getElementById('menu');
menu.onclick = () => menu.setAttribute('aria-expanded', document.getElementById('nav').classList.toggle('open'));

// Language switcher: Bangla text comes after the English draft is final
document.querySelector('[data-lang=bn]').onclick = () => {
  document.querySelector('.toast')?.remove();
  const t = Object.assign(document.createElement('div'), {className:'toast', textContent:'Bangla version is coming soon'});
  t.setAttribute('role','status'); document.body.append(t); setTimeout(() => t.remove(), 2600);
};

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
