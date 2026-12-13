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
  <nav id="nav">${links}</nav>
  <button class="icon" id="theme" aria-label="Switch between light and dark theme"></button>
  <button class="icon menu" id="menu" aria-label="Menu" aria-expanded="false">☰</button>
</div></header>`;

document.getElementById('site-footer').outerHTML = `<footer><div class="wrap grid">
  <div><strong>PanoClick</strong><p>360° virtual tours, Google visibility and visual content for businesses in Bangladesh.</p></div>
  <div>${links}</div>
  <div><a href="mailto:${SITE.email}">${SITE.email}</a><a>${SITE.phone}</a><a>${SITE.address}</a></div>
</div><p class="wrap">© ${new Date().getFullYear()} PanoClick. All rights reserved.</p></footer>`;

const root = document.documentElement, themeBtn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '☀' : '☾'; };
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
