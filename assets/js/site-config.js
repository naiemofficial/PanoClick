// Runtime site settings written by the admin panel (data/settings.json, data/quote.json).
// Missing files are fine: the site then shows its built-in defaults.
(() => {
const BASE = (document.currentScript?.src || '').replace(/assets\/js\/.*$/, '');
const off = /[?&]nocfg=1/.test(location.search);
const get = f => off ? Promise.resolve({}) : fetch(BASE + 'data/' + f + '.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : {}).catch(() => ({}));
window.PCCFG = Promise.all([get('settings'), get('quote')]).then(([settings, quote]) => ({settings, quote}));
const D = {email: 'contact@panoclick.com', phone: '+880 1836-969709', phoneTel: '+8801836969709', wa: 'https://wa.me/8801700000000', waShow: '+880 1700-000000', address: 'BTI Premier Plaza, Suite 11/A, Level 02, Cha-90/A, Dhaka 1212, Bangladesh', map: 'https://maps.google.com/maps?cid=9837885015730556441'};
const digits = s => String(s || '').replace(/\D/g, '');
window.PCCFG.then(({settings: s}) => {
  if (!s || !Object.keys(s).length) return;
  const pairs = [];
  if (s.email && s.email !== D.email) pairs.push([D.email, s.email]);
  if (s.phone && s.phone !== D.phone) { pairs.push([D.phoneTel, '+' + digits(s.phone)], [D.phone, s.phone]); }
  if (s.whatsapp && digits(s.whatsapp) !== '8801700000000') { pairs.push([D.wa, 'https://wa.me/' + digits(s.whatsapp)], [D.waShow, s.whatsappShow || '+' + digits(s.whatsapp)]); }
  if (s.address && s.address !== D.address) pairs.push([D.address, s.address]);
  if (s.mapLink && s.mapLink !== D.map) pairs.push([D.map, s.mapLink]);
  const run = () => {
    if (pairs.length) {
      document.querySelectorAll('a[href]').forEach(a => { let h = a.getAttribute('href'); pairs.forEach(([o, n]) => { if (h.includes(o)) h = h.split(o).join(n); }); a.setAttribute('href', h); });
      const w = document.createTreeWalker(document.body, 4, {acceptNode: n => /SCRIPT|STYLE/.test(n.parentNode.tagName) ? 2 : 1}); let n;
      while ((n = w.nextNode())) pairs.forEach(([o, nw]) => { if (n.data.includes(o)) n.data = n.data.split(o).join(nw); });
    }
    const so = s.social || {}, host = {facebook: 'facebook', youtube: 'youtube', x: 'x', instagram: 'instagram'};
    Object.keys(host).forEach(k => {
      const url = so[k]; if (!url) return;
      document.querySelectorAll(`.social.i-${k}`).forEach(c => {
        c.querySelector('.keep')?.remove();
        const h = c.querySelector('small'); if (h) h.textContent = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
        if (c.tagName !== 'A') { const a = document.createElement('a'); a.className = c.className; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = c.innerHTML; c.replaceWith(a); } else c.href = url;
      });
      document.querySelectorAll(`footer a[href*="${k === 'x' ? 'twitter.com' : k + '.com'}"]`).forEach(a => a.href = url);
    });
    const t = s.theme || {};
    if (t.accent) document.documentElement.style.setProperty('--accent', t.accent);
    if (t.accent2) document.documentElement.style.setProperty('--accent2', t.accent2);
    const an = s.announce;
    if (an && an.on && an.text) {
      const d = document.createElement('div'); d.className = 'pc-announce'; d.setAttribute('role', 'status');
      d.append(Object.assign(document.createElement('span'), {textContent: an.text}));
      if (an.link) d.append(Object.assign(document.createElement('a'), {href: an.link, textContent: an.linkText || 'Learn more'}));
      const x = Object.assign(document.createElement('button'), {type: 'button', textContent: '×', ariaLabel: 'Close'}); x.onclick = () => { d.remove(); try { sessionStorage.setItem('pc-ann', an.text); } catch {} }; d.append(x);
      let seen = ''; try { seen = sessionStorage.getItem('pc-ann'); } catch {}
      if (seen !== an.text) { document.body.prepend(d); if (!document.getElementById('pc-ann-css')) { const st = document.createElement('style'); st.id = 'pc-ann-css'; st.textContent = '.pc-announce{display:flex;gap:12px;justify-content:center;align-items:center;padding:9px 40px 9px 16px;background:linear-gradient(135deg,var(--accent2),var(--accent));color:#fff;font-size:.85rem;font-weight:600;text-align:center;position:relative;z-index:30}.pc-announce a{color:#fff;text-decoration:underline}.pc-announce button{position:absolute;right:10px;top:50%;translate:0 -50%;border:0;background:none;color:#fff;font-size:1.3rem;cursor:pointer}'; document.head.append(st); } }
    }
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
});
})();
