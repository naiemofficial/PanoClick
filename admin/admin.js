/* PanoClick admin: edits small JSON files and uploads in the site's GitHub repository (no server needed). */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 00-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 00-2 1.2l-2.3-1-2 3.4 2 1.5a7 7 0 000 2.4l-2 1.5 2 3.4 2.3-1a7 7 0 002 1.2l.4 2.7h4l.4-2.7a7 7 0 002-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/></svg>',
  form: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  text: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h16"/></svg>',
  lang: '<svg viewBox="0 0 24 24"><path d="M3 5h12M9 3v2M5 5c1 5 4 8 8 10M13 5c-1 5-4 8-8 10M13 21l4-10 4 10M14.5 18h5"/></svg>',
  img: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/></svg>'
};
const NAV = [['dashboard', 'Dashboard', 'home'], ['--', 'Manage'], ['settings', 'Site settings', 'gear'], ['quote', 'Quotation form', 'form'], ['content', 'Page content', 'text'], ['translations', 'Translations', 'lang'], ['seo', 'SEO', 'search'], ['media', 'Media', 'img'], ['--', 'Site'], ['publish', 'Publish', 'up'], ['help', 'Help', 'help']];
const PAGES = [['index.html', 'Home'], ['virtual-tours.html', 'Virtual Tours'], ['tour-3d.html', '3D Virtual Tour'], ['tour-aerial.html', 'Aerial 360°'], ['tour-hotels.html', 'Hotels'], ['tour-real-estate.html', 'Real estate'], ['tour-businesses.html', 'Businesses'], ['tour-showrooms.html', 'Showrooms'], ['tour-venues.html', 'Venues'], ['tour-river-cruises.html', 'River cruises'], ['tour-cost.html', 'Tour cost'], ['google-maps.html', 'Google & Maps'], ['google-street-view.html', 'Street View'], ['google-business-view.html', 'My Business'], ['google-my-maps.html', 'My Maps'], ['animated-map.html', 'Animated Map'], ['studio.html', 'Studio'], ['product-360.html', 'Product 360'], ['digital-menu.html', 'Digital Menu'], ['professional-photography.html', 'Photography'], ['pricing.html', 'Pricing'], ['about.html', 'About'], ['organizations.html', 'Organizations'], ['press.html', 'Press'], ['contact.html', 'Contact'], ['privacy.html', 'Privacy'], ['terms.html', 'Terms'], ['payment.html', 'Payment']];
const QSERV = [['re360', '360° Virtual Tour'], ['tour3d', '3D Virtual Tour'], ['splat', '3D Gaussian Splatting'], ['floorplan', 'Floor plan generation'], ['street', 'Google Street View'], ['business', 'Google My Business'], ['mymaps', 'Google My Maps'], ['aerial', 'Aerial 360° (drone)'], ['animated', 'Animated Map'], ['product', 'Product 360'], ['menu', 'Digital Menu & Catalogue'], ['photo', 'Professional Photography']];
const QDEF = {budgets: ['Under 10,000', '10,000 – 25,000', '25,000 – 50,000', '50,000 – 100,000', 'Above 100,000', 'Not sure'], timings: ['As soon as possible', 'Within 2 weeks', 'Within a month', 'Flexible'], extras: ['Custom tour theme or skin', 'Landing page', '2D floor plan', 'Video fly-through', 'QR code artwork', 'Hosting and updates', 'Bangla and English labels', 'Dedicated website (Infinitech)'], spaces: ['Apartment', 'House', 'Office', 'Shop or showroom', 'Hotel or resort', 'Restaurant', 'Venue or hall', 'Land or outdoor', 'Other']};
// Map providers. needsKey drives the API key field in the Quotation form settings.
const MAPS = [
  {id: 'osm', name: 'OpenStreetMap', tag: 'Free', desc: 'No account or API key needed. Good default.', needsKey: false},
  {id: 'google', name: 'Google Maps', tag: 'API key required', desc: 'Familiar to visitors, with Google search and satellite view. Needs a Maps JavaScript API key (billing must be enabled; there is a monthly free credit).', needsKey: true, keyLabel: 'Google Maps API key', keyHelp: ['Open Google Cloud Console and create or select a project, then turn on billing.', 'Enable <b>Maps JavaScript API</b> and <b>Geocoding API</b>.', 'Credentials → Create credentials → API key.', 'Restrict the key to <b>Websites</b> and add your domains, for example <code>panoclick.com/*</code> and <code>naiemofficial.github.io/*</code>.', 'Paste the key here and publish.']}
];

/* ---------- session and GitHub ---------- */
let A = null; // {repo, branch, token, user}
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: k => { try { localStorage.removeItem(k); } catch {} } };
const ss = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, del: k => { try { sessionStorage.removeItem(k); } catch {} } };
const gh = async (path, opt = {}) => {
  const r = await fetch('https://api.github.com' + path, {...opt, headers: {Authorization: 'Bearer ' + A.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? {'Content-Type': 'application/json'} : {}), ...opt.headers}});
  if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch {} const e = new Error(m || r.statusText); e.status = r.status; throw e; }
  return r.status === 204 ? null : r.json();
};
const dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), c => c.charCodeAt(0)));
const R = p => `/repos/${A.repo}/${p}`;
const cache = {}, pending = {};
const readText = async path => {
  if (pending[path]) return pending[path].text ?? null;
  if (path in cache) return cache[path];
  try { const j = await gh(R(`contents/${path}?ref=${A.branch}`)); cache[path] = j.content ? dec(j.content) : await (await fetch(j.download_url)).text(); }
  catch (e) { if (e.status === 404) cache[path] = null; else throw e; }
  return cache[path];
};
const readJSON = async (path, def) => { try { const t = await readText(path); return t ? JSON.parse(t) : def; } catch { return def; } };
const savePending = () => { const t = {}; for (const k in pending) if (pending[k].text != null && k.length) t[k] = pending[k].text; if (A) ls.set('pcadmin-pending:' + A.repo, JSON.stringify(t)); badge(); };
const stage = (path, text) => { pending[path] = {text}; savePending(); };
const badge = () => { const n = Object.keys(pending).length; $('#pcount').textContent = n; $('#pubb').classList.toggle('zero', !n); const b = $('#snav a[href="#publish"] b'); if (b) b.textContent = n || ''; if (b) b.hidden = !n; };
const toast = (m, k = '') => { const t = document.createElement('div'); t.className = 'toast ' + k; t.textContent = m; $('#toasts').append(t); setTimeout(() => t.remove(), 3800); };

/* ---------- login ---------- */
const connect = async (repo, branch, token, remember) => {
  A = {repo, branch, token};
  const [me, rp] = await Promise.all([gh('/user'), gh(`/repos/${repo}`)]);
  if (!rp.permissions?.push) throw new Error('This token can read the repository but cannot write to it. Give it "Contents: Read and write".');
  A.user = me; A.site = `https://${repo.split('/')[0]}.github.io/${repo.split('/')[1]}/`;
  if (remember) ls.set('pcadmin', JSON.stringify({repo, branch, token})); else ss.set('pcadmin', JSON.stringify({repo, branch, token}));
  try { Object.assign(pending, Object.fromEntries(Object.entries(JSON.parse(ls.get('pcadmin-pending:' + repo) || '{}')).map(([k, v]) => [k, {text: v}]))); } catch {}
  $('#login').hidden = true; $('#app').hidden = false;
  $('#user').innerHTML = `<img src="${esc(me.avatar_url)}" alt=""><span class="small">${esc(me.login)}</span><button id="lo">Sign out</button>`;
  $('#viewsite').href = A.site; $('#lo').onclick = signOut;
  $('#snav').innerHTML = NAV.map(([id, n, ic]) => id === '--' ? `<div class="sep">${n}</div>` : `<a href="#${id}">${I[ic]}${n}${id === 'publish' ? '<b hidden></b>' : ''}</a>`).join('');
  badge(); route();
};
const signOut = () => { ls.del('pcadmin'); ss.del('pcadmin'); location.hash = ''; location.reload(); };
$('#lf').onsubmit = async e => {
  e.preventDefault(); const f = new FormData(e.target), b = $('#lgo'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Connecting'; $('#lerr').textContent = '';
  try { await connect(f.get('repo').trim(), f.get('branch').trim(), f.get('token').trim(), f.get('remember') === 'on'); }
  catch (er) { $('#lerr').textContent = er.status === 401 ? 'That token was not accepted. Check it and try again.' : er.status === 404 ? 'Repository not found, or the token has no access to it.' : er.message; }
  b.disabled = false; b.textContent = 'Connect';
};
(async () => { const s = JSON.parse(ls.get('pcadmin') || ss.get('pcadmin') || 'null'); if (s) { try { await connect(s.repo, s.branch, s.token, !!ls.get('pcadmin')); } catch { $('#login').hidden = false; } } })();

/* ---------- shell ---------- */
$('#themeb').onclick = () => { const d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = d; ls.set('theme', d); };
$('#burger').onclick = () => { $('#sb').classList.toggle('open'); $('#scrim').classList.toggle('on'); };
$('#scrim').onclick = () => { $('#sb').classList.remove('open'); $('#scrim').classList.remove('on'); };
addEventListener('hashchange', () => A && route());
addEventListener('beforeunload', e => { if (Object.keys(pending).length && A) { e.preventDefault(); } });
let view = $('#view');
const head = (t, p, extra = '') => `<div class="page-head"><div><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>${extra}</div>`;
const set = (o, path, v) => { const a = path.split('.'), l = a.pop(); a.reduce((x, k) => x[k] ??= {}, o)[l] = v; };
const getp = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
const sw = (path, on) => `<label class="switch"><input type="checkbox" data-m="${path}" ${on ? 'checked' : ''}><i></i></label>`;
const input = (label, path, v, o = {}) => `<label>${label}${o.hint ? ` <span class="hint">${o.hint}</span>` : ''}<input data-m="${path}" type="${o.type || 'text'}" value="${esc(v)}" placeholder="${esc(o.ph || '')}"></label>`;
const bindModel = (model, file, after) => {
  view.oninput = view.onchange = e => {
    const t = e.target.closest('[data-m]'); if (!t) return;
    let v = t.type === 'checkbox' ? t.checked : t.type === 'radio' ? t.value : t.value;
    if (t.type === 'radio' && !t.checked) return;
    set(model, t.dataset.m, v); stage(file, JSON.stringify(model, null, 2)); after?.(t);
  };
};
const routes = {};
const route = async () => {
  const id = (location.hash.slice(1) || 'dashboard').split('/')[0]; const r = routes[id] || routes.dashboard;
  $$('#snav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  $('#ptitle').textContent = (NAV.find(n => n[0] === id) || NAV[0])[1];
  $('#sb').classList.remove('open'); $('#scrim').classList.remove('on');
  const nv = view.cloneNode(false); view.replaceWith(nv); view = nv;
  view.innerHTML = '<p class="muted"><span class="spin"></span> Loading…</p>';
  try { await r(); } catch (e) { view.innerHTML = `<div class="notice bad">${esc(e.message)}</div>`; }
  scrollTo(0, 0);
};

/* ---------- dashboard ---------- */
routes.dashboard = async () => {
  const [content, bn, commits, media] = await Promise.all([readJSON('data/content.json', {}), readJSON('assets/i18n/bn.json', {}), gh(R(`commits?sha=${A.branch}&per_page=6`)).catch(() => []), gh(R(`contents/assets/uploads?ref=${A.branch}`)).catch(() => [])]);
  let pages = null; try { pages = await gh(R('pages/builds/latest')); } catch {}
  const n = Object.keys(pending).length;
  view.innerHTML = head('Dashboard', `Welcome, ${esc(A.user.name || A.user.login)}. This is the control room for panoclick.com.`, `<a class="btn primary" href="${esc(A.site)}" target="_blank" rel="noopener">Open the live site</a>`) +
  `<div class="grid g4"><div class="card stat"><b>${Object.keys(content).length}</b><span>Edited texts</span></div><div class="card stat"><b>${Object.keys(bn).length}</b><span>Bangla translations</span></div><div class="card stat"><b>${Array.isArray(media) ? media.filter(m => m.type === 'file').length : 0}</b><span>Uploaded media</span></div><div class="card stat"><b>${n}</b><span>Unpublished changes</span></div></div>` +
  `<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Quick actions</h3><p class="muted">Jump straight to common jobs.</p><div class="list">${[['settings', 'Update phone, email or address'], ['quote', 'Change quotation form options or map'], ['content', 'Edit text on a page'], ['media', 'Upload an image'], ['publish', n ? `Review and publish ${n} change${n > 1 ? 's' : ''}` : 'Publish']].map(([h, t]) => `<a class="item" href="#${h}"><b>${t}</b><span class="muted">→</span></a>`).join('')}</div></div>
  <div class="card"><h3>Site status</h3><p class="muted">Repository <b>${esc(A.repo)}</b>, branch <b>${esc(A.branch)}</b>.</p>
    <p><span class="stat"><span><i class="dot" style="background:${pages?.status === 'errored' ? 'var(--bad)' : pages?.status === 'building' ? 'var(--warn)' : 'var(--ok)'}"></i>${pages ? 'Latest deployment: ' + esc(pages.status) : 'Connected'}</span></span></p>
    <h3 style="margin-top:18px">Latest changes</h3>${(Array.isArray(commits) ? commits : []).map(c => `<div class="commit"><div><b>${esc(c.commit.message.split('\n')[0])}</b><br><span>${esc(c.commit.author.name)} · ${new Date(c.commit.author.date).toLocaleString()}</span></div></div>`).join('') || '<p class="muted">No history to show.</p>'}</div></div>`;
};

/* ---------- site settings ---------- */
routes.settings = async () => {
  const m = await readJSON('data/settings.json', {}); m.social ??= {}; m.announce ??= {}; m.theme ??= {};
  view.innerHTML = head('Site settings', 'Contact details, social links, the announcement bar and brand colours. These apply across every page.') +
  `<div class="card"><h3>Business details</h3><p class="muted">Leave a field empty to keep the built-in value.</p><div class="form"><div class="row2">${input('Email', 'email', m.email, {ph: 'contact@panoclick.com'})}${input('Phone', 'phone', m.phone, {ph: '+880 1836-969709'})}</div>
    <div class="row2">${input('WhatsApp number', 'whatsapp', m.whatsapp, {ph: '8801700000000', hint: '(digits with country code)'})}${input('WhatsApp number as shown', 'whatsappShow', m.whatsappShow, {ph: '+880 1700-000000'})}</div>
    ${input('Address', 'address', m.address, {ph: 'BTI Premier Plaza, Suite 11/A…'})}${input('Google Maps link for the address', 'mapLink', m.mapLink, {type: 'url'})}</div></div>
  <div class="card"><h3>Social links</h3><p class="muted">The Contact page cards become links once you add the address.</p><div class="form"><div class="row2">${input('Facebook', 'social.facebook', m.social.facebook, {type: 'url', ph: 'https://facebook.com/…'})}${input('YouTube', 'social.youtube', m.social.youtube, {type: 'url'})}</div><div class="row2">${input('X (Twitter)', 'social.x', m.social.x, {type: 'url'})}${input('Instagram', 'social.instagram', m.social.instagram, {type: 'url'})}</div></div></div>
  <div class="card"><h3>Announcement bar</h3><p class="muted">A slim banner at the top of every page. Visitors can close it.</p><div class="form">
    <label class="check" style="display:flex;gap:12px;align-items:center">${sw('announce.on', m.announce.on)} Show the announcement bar</label>
    ${input('Message', 'announce.text', m.announce.text, {ph: 'Free sample tour for new clients this month'})}<div class="row2">${input('Link (optional)', 'announce.link', m.announce.link, {ph: 'contact.html#quote'})}${input('Link text', 'announce.linkText', m.announce.linkText, {ph: 'Get a quotation'})}</div>
    <div id="annprev"></div></div></div>
  <div class="card"><h3>Brand colours</h3><p class="muted">Changes buttons, links and highlights in light and dark themes.</p><div class="row2"><label>Main colour<span class="keyrow"><input type="color" data-m="theme.accent" value="${esc(m.theme.accent || '#245fe7')}"><button class="btn sm" data-reset="theme.accent">Reset</button></span></label><label>Lighter colour<span class="keyrow"><input type="color" data-m="theme.accent2" value="${esc(m.theme.accent2 || '#3b82f6')}"><button class="btn sm" data-reset="theme.accent2">Reset</button></span></label></div></div>`;
  const prev = () => { $('#annprev').innerHTML = m.announce.text ? `<div class="notice">Preview: <b>${esc(m.announce.text)}</b> ${m.announce.link ? `<u>${esc(m.announce.linkText || 'Learn more')}</u>` : ''}</div>` : ''; }; prev();
  bindModel(m, 'data/settings.json', prev);
  view.onclick = e => { const b = e.target.closest('[data-reset]'); if (!b) return; set(m, b.dataset.reset, ''); stage('data/settings.json', JSON.stringify(m, null, 2)); routes.settings(); };
};

/* ---------- quotation form ---------- */
routes.quote = async () => {
  const m = await readJSON('data/quote.json', {});
  m.services ??= QSERV.map(s => s[0]); m.provider ??= 'osm';
  const orderAll = () => [...m.services, ...QSERV.map(s => s[0]).filter(k => !m.services.includes(k))];
  const lines = k => (m[k] && m[k].length ? m[k] : QDEF[k]).join('\n');
  const save = () => stage('data/quote.json', JSON.stringify(m, null, 2));
  const draw = () => {
    const prov = MAPS.find(x => x.id === m.provider) || MAPS[0];
    view.innerHTML = head('Quotation form', 'Choose which services visitors can request, how the map works, and the choices on each step.') +
    `<div class="card"><h3>Services offered</h3><p class="muted">Switch off a service to hide it from the form. Use the arrows to reorder.</p><div class="list" id="svl">${orderAll().map((k, i, a) => { const on = m.services.includes(k); return `<div class="item ${on ? '' : 'off'}"><label class="switch"><input type="checkbox" data-sv="${k}" ${on ? 'checked' : ''}><i></i></label><b>${esc(QSERV.find(s => s[0] === k)[1])}</b><button class="btn sm" data-mv="${k}:-1" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn sm" data-mv="${k}:1" ${i === a.length - 1 ? 'disabled' : ''}>↓</button></div>`; }).join('')}</div></div>
    <div class="card"><h3>Location map</h3><p class="muted">The map visitors use to drop a pin on the location step.</p>
      <div class="opts">${MAPS.map(x => `<label class="opt ${x.id === m.provider ? 'on' : ''}"><input type="radio" name="prov" value="${x.id}" data-m="provider" ${x.id === m.provider ? 'checked' : ''}><b>${x.name}</b><em>${x.tag}</em><span>${x.desc}</span></label>`).join('')}</div>
      ${prov.needsKey ? `<div class="reveal"><label>${prov.keyLabel}<span class="keyrow"><input data-m="gmapsKey" id="gk" type="password" autocomplete="off" value="${esc(m.gmapsKey)}" placeholder="AIza…"><button class="btn" id="gshow" type="button">Show</button><button class="btn" id="gtest" type="button">Test key</button></span></label><div id="gres"></div>
        <details><summary>How to get this key</summary><ol>${prov.keyHelp.map(x => `<li>${x}</li>`).join('')}</ol></details>${!m.gmapsKey ? '<div class="notice warn">No key yet, so visitors will see OpenStreetMap until you add one.</div>' : ''}</div>` : ''}</div>
    <div class="card"><h3>Choices on the form</h3><p class="muted">One option per line. Empty or reset means the built-in list.</p><div class="row2">
      ${[['budgets', 'Budget ranges (BDT)'], ['timings', 'Timing options'], ['extras', 'Add-ons'], ['spaces', 'Types of place']].map(([k, l]) => `<label>${l} <button class="btn sm" data-rl="${k}" type="button" style="justify-self:start">Reset</button><textarea data-ta="${k}" rows="7">${esc(lines(k))}</textarea></label>`).join('')}</div>
      <label class="check" style="display:flex;gap:12px;align-items:center;margin-top:16px">${sw('optional', m.optional !== false)} Show the "A few optional questions" box</label></div>
    <div class="card"><h3>Where requests go</h3><p class="muted">The finished request opens in the visitor's email app or WhatsApp, addressed to these.</p><div class="row2">${input('Email address', 'email', m.email, {type: 'email', ph: 'contact@panoclick.com'})}${input('WhatsApp number', 'whatsapp', m.whatsapp, {ph: '8801700000000', hint: '(digits with country code)'})}</div></div>`;
  };
  draw();
  bindModel(m, 'data/quote.json', t => { if (t.dataset.m === 'provider') draw(); });
  view.addEventListener('input', e => { const t = e.target.closest('[data-ta]'); if (t) { const a = t.value.split('\n').map(x => x.trim()).filter(Boolean); m[t.dataset.ta] = JSON.stringify(a) === JSON.stringify(QDEF[t.dataset.ta]) ? [] : a; save(); } });
  view.addEventListener('change', e => { const t = e.target.closest('[data-sv]'); if (!t) return; const k = t.dataset.sv; m.services = t.checked ? [...m.services, k] : m.services.filter(x => x !== k); save(); draw(); });
  view.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mv) { const [k, d] = b.dataset.mv.split(':'); const a = orderAll(), i = a.indexOf(k), j = i + +d; [a[i], a[j]] = [a[j], a[i]]; m.services = a.filter(x => m.services.includes(x)); save(); draw(); }
    if (b.dataset.rl) { m[b.dataset.rl] = []; save(); draw(); }
    if (b.id === 'gshow') { const i = $('#gk'); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Show' : 'Hide'; }
    if (b.id === 'gtest') testGoogle($('#gk').value.trim());
  });
};
const testGoogle = key => {
  const out = $('#gres'); if (!key) { out.innerHTML = '<div class="notice warn">Enter a key first.</div>'; return; }
  out.innerHTML = '<div class="notice"><span class="spin"></span> Testing…</div>';
  const old = $('#gtest-s'); old?.remove(); delete window.google;
  let done = false; const fin = (ok, msg) => { if (done) return; done = true; out.innerHTML = `<div class="notice ${ok ? 'ok' : 'bad'}">${msg}</div>`; };
  window.gm_authFailure = () => fin(false, 'Google rejected this key. Check that Maps JavaScript API is enabled, billing is on, and the key allows this website address (an admin page on another domain may be blocked by your restriction, which is normal).');
  window.__pctest = async () => { try { const r = await new google.maps.Geocoder().geocode({address: 'Dhaka, Bangladesh'}); fin(true, 'The key works for maps' + (r.results.length ? ' and search.' : '.')); } catch (e) { fin(false, 'The map loads, but the Geocoding API is not usable with this key: ' + esc(e.code || e.message || e)); } };
  const s = document.createElement('script'); s.id = 'gtest-s'; s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__pctest&loading=async`; s.onerror = () => fin(false, 'Could not reach Google Maps. Check your connection.'); document.head.append(s);
  setTimeout(() => fin(false, 'No answer from Google. The key may be restricted to other websites.'), 9000);
};

/* ---------- page content ---------- */
routes.content = async () => {
  const ov = await readJSON('data/content.json', {}), bn = await readJSON('assets/i18n/bn.json', {});
  const keep = () => { for (const k of Object.keys(ov)) if (!ov[k].en && !ov[k].bn) delete ov[k]; stage('data/content.json', JSON.stringify(ov, null, 2)); };
  view.innerHTML = head('Page content', 'Pick a page, then change any heading, paragraph or button text. Leave a box empty to keep the original.') +
  `<div class="notice" style="margin-bottom:16px">Edits are matched by their exact original text, so a sentence used on several pages changes everywhere. Keep tags like <code>&lt;1&gt;…&lt;/1&gt;</code> in place: they mark highlighted words or links.</div>
  <div class="toolbar"><select id="pg">${PAGES.map(([f, n]) => `<option value="${f}">${n}</option>`).join('')}</select><input id="q" type="search" placeholder="Search text on this page"><span class="muted small" id="cnt"></span></div><div class="card" id="rows"><p class="muted"><span class="spin"></span> Reading the page…</p></div>`;
  const fr = document.createElement('iframe'); fr.style.cssText = 'position:absolute;width:1200px;height:800px;left:-9999px;visibility:hidden'; fr.setAttribute('aria-hidden', 'true'); document.body.append(fr);
  let units = [];
  const render = () => {
    const q = $('#q').value.toLowerCase(), rows = units.filter(u => !q || u.key.toLowerCase().includes(q) || (ov[u.key]?.en || '').toLowerCase().includes(q));
    $('#cnt').textContent = `${rows.length} of ${units.length} texts`;
    $('#rows').innerHTML = rows.slice(0, 150).map((u, i) => `<div class="crow ${ov[u.key] ? 'dirty' : ''}" data-k="${esc(u.key)}"><div><small>Original ${u.shared ? '· header or footer' : ''}</small><div class="orig">${esc(u.key)}</div></div><div><small>English</small><textarea data-l="en" placeholder="Same as original">${esc(ov[u.key]?.en || '')}</textarea></div><div><small>Bangla</small><textarea data-l="bn" placeholder="${esc(bn[u.key] || 'Not translated yet')}">${esc(ov[u.key]?.bn || '')}</textarea></div><div><button class="btn sm" data-rs="1">Reset</button></div></div>`).join('') + (rows.length > 150 ? `<p class="muted small" style="margin-top:10px">Showing the first 150. Use search to narrow down.</p>` : '') || '<p class="muted">Nothing matches.</p>';
  };
  const load = () => new Promise(res => { fr.onload = () => { const tries = () => { const w = fr.contentWindow; if (w?.PCI) { const seen = new Set(); units = []; w.PCI.units(w.document.body).forEach(u => { if (u.text) return; const k = u.key; if (!k || seen.has(k) || k.length < 2) return; seen.add(k); units.push({key: k, shared: !!u.el.closest('header,footer')}); }); res(); } else setTimeout(tries, 200); }; tries(); }; fr.src = `../${$('#pg').value}?nocfg=1`; });
  await load(); render();
  $('#pg').onchange = async () => { $('#rows').innerHTML = '<p class="muted"><span class="spin"></span> Reading the page…</p>'; await load(); render(); };
  $('#q').oninput = render;
  view.oninput = e => { const t = e.target.closest('[data-l]'); if (!t) return; const row = t.closest('.crow'), k = row.dataset.k; (ov[k] ??= {})[t.dataset.l] = t.value; row.classList.toggle('dirty', !!(ov[k].en || ov[k].bn)); keep(); };
  view.onclick = e => { const b = e.target.closest('[data-rs]'); if (!b) return; delete ov[b.closest('.crow').dataset.k]; keep(); render(); };
  const stop = () => { fr.remove(); removeEventListener('hashchange', stop); }; addEventListener('hashchange', stop);
};

/* ---------- translations ---------- */
routes.translations = async () => {
  const bn = await readJSON('assets/i18n/bn.json', {}); const keys = Object.keys(bn).sort((a, b) => a.localeCompare(b));
  const save = () => stage('assets/i18n/bn.json', JSON.stringify(bn));
  view.innerHTML = head('Translations', 'Every English text on the site and its Bangla version. Edit a Bangla text here and publish.') +
  `<div class="toolbar"><input id="q" type="search" placeholder="Search English or Bangla"><select id="f"><option value="">All</option><option value="empty">Missing Bangla</option></select><span class="muted small" id="cnt"></span><button class="btn" id="add">Add a translation</button></div><div class="card" id="rows"></div>`;
  let page = 0; const per = 40;
  const draw = () => {
    const q = $('#q').value.toLowerCase(), f = $('#f').value, list = keys.filter(k => (!q || k.toLowerCase().includes(q) || (bn[k] || '').toLowerCase().includes(q)) && (f !== 'empty' || !bn[k]));
    if (page * per >= list.length) page = 0; $('#cnt').textContent = `${list.length} texts`;
    $('#rows').innerHTML = list.slice(page * per, page * per + per).map(k => `<div class="crow" style="grid-template-columns:1fr 1fr" data-k="${esc(k)}"><div><small>English</small><div class="orig">${esc(k)}</div></div><div><small>Bangla</small><textarea>${esc(bn[k])}</textarea></div></div>`).join('') + (list.length > per ? `<div class="toolbar" style="margin:14px 0 0"><button class="btn sm" id="pv" ${page ? '' : 'disabled'}>Previous</button><span class="muted small">Page ${page + 1} of ${Math.ceil(list.length / per)}</span><button class="btn sm" id="nx" ${(page + 1) * per >= list.length ? 'disabled' : ''}>Next</button></div>` : '') || '<p class="muted">Nothing matches.</p>';
  };
  draw(); $('#q').oninput = () => { page = 0; draw(); }; $('#f').onchange = () => { page = 0; draw(); };
  view.oninput = e => { const t = e.target.closest('textarea'); if (!t) return; bn[t.closest('.crow').dataset.k] = t.value; save(); };
  view.onclick = e => {
    if (e.target.id === 'pv') { page--; draw(); } if (e.target.id === 'nx') { page++; draw(); }
    if (e.target.id === 'add') { const en = prompt('English text (exactly as it appears on the site):'); if (!en) return; const b = prompt('Bangla text:'); if (b == null) return; bn[en.trim()] = b; if (!keys.includes(en.trim())) keys.push(en.trim()); save(); $('#q').value = en.trim(); draw(); }
  };
};

/* ---------- media ---------- */
routes.media = async () => {
  let files = []; try { const j = await gh(R(`contents/assets/uploads?ref=${A.branch}`)); files = j.filter(x => x.type === 'file').map(x => ({name: x.name, size: x.size, sha: x.sha})); } catch (e) { if (e.status !== 404) throw e; }
  const up = Object.entries(pending).filter(([p]) => p.startsWith('assets/uploads/'));
  const draw = () => {
    const items = [...files.map(f => ({...f, path: 'assets/uploads/' + f.name, del: pending['assets/uploads/' + f.name]?.del})), ...up.map(([p, v]) => ({name: p.split('/').pop(), path: p, size: v.size, neu: true, url: v.url}))].filter((x, i, a) => a.findIndex(y => y.path === x.path) === i);
    $('#mg').innerHTML = items.map(x => `<div class="mi" ${x.del ? 'style="opacity:.4"' : ''}><img src="${x.url || '../' + x.path}" alt="" loading="lazy"><div><b>${esc(x.name)}</b><span class="muted">${(x.size / 1024).toFixed(0)} KB ${x.neu ? '<span class="tag">new</span>' : ''}${x.del ? '<span class="tag del">deleting</span>' : ''}</span><span style="display:flex;gap:6px"><button class="btn sm" data-cp="${esc(x.path)}">Copy path</button><button class="btn sm danger" data-rm="${esc(x.path)}" data-sha="${x.sha || ''}">Delete</button></span></div></div>`).join('') || '<p class="muted">No uploads yet.</p>';
  };
  view.innerHTML = head('Media', 'Upload images for the site. Use the copied path in Page content or anywhere an image address is needed.') + `<div class="drop" id="drop"><b>Click to choose images</b> or drop them here<br><span class="small">JPG, PNG, WebP, SVG, PDF · up to 20 MB each</span><input type="file" id="fi" multiple accept="image/*,.pdf" hidden></div><div class="card" style="margin-top:16px"><div class="media" id="mg"></div></div>`; draw();
  const add = async list => { for (const f of list) { if (f.size > 20e6) { toast(f.name + ' is over 20 MB', 'bad'); continue; } const name = f.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-'); const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(f); }); const path = 'assets/uploads/' + name; pending[path] = {b64, size: f.size, url: URL.createObjectURL(f)}; up.push([path, pending[path]]); } badge(); draw(); toast('Added. Publish to make it live.', 'ok'); };
  $('#drop').onclick = () => $('#fi').click(); $('#fi').onchange = e => add([...e.target.files]);
  ['dragover', 'dragleave', 'drop'].forEach(ev => $('#drop').addEventListener(ev, e => { e.preventDefault(); $('#drop').classList.toggle('over', ev === 'dragover'); if (ev === 'drop') add([...e.dataTransfer.files]); }));
  view.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cp) { navigator.clipboard?.writeText(b.dataset.cp); toast('Copied ' + b.dataset.cp, 'ok'); }
    if (b.dataset.rm) { const p = b.dataset.rm; if (pending[p] && !pending[p].del) { delete pending[p]; const i = up.findIndex(x => x[0] === p); if (i > -1) up.splice(i, 1); } else if (b.dataset.sha) pending[p] = {del: true}; badge(); draw(); } };
};

/* ---------- SEO ---------- */
routes.seo = async () => {
  const m = await readJSON('data/seo.json', {}); m.global ??= {}; m.pages ??= {};
  const g = m.global, save = () => stage('data/seo.json', JSON.stringify(m, null, 2));
  const built = {}; // current title/description of each built page
  await Promise.all(PAGES.map(async ([f]) => { try { const h = await (await fetch('../' + f, {cache: 'no-cache'})).text(); const d = new DOMParser().parseFromString(h, 'text/html'); built[f] = {title: d.title, desc: d.querySelector('meta[name=description]')?.content || '', noindex: /noindex/.test(d.querySelector('meta[name=robots]')?.content || '')}; } catch { built[f] = {title: '', desc: ''}; } }));
  const st = (n, lo, hi) => !n ? 'bad' : n < lo || n > hi ? 'warn' : 'ok';
  const tag = (n, lo, hi) => `<span class="tag ${st(n, lo, hi) === 'ok' ? 'ok' : st(n, lo, hi) === 'bad' ? 'del' : ''}" style="${st(n, lo, hi) === 'warn' ? 'color:var(--warn)' : ''}">${n}</span>`;
  let cur = PAGES[0][0];
  const ov = f => m.pages[f] ??= {};
  const tidy = () => { for (const f in m.pages) { const o = m.pages[f]; Object.keys(o).forEach(k => { if (o[k] === '' || o[k] === false) delete o[k]; }); if (!Object.keys(o).length) delete m.pages[f]; } };
  const draw = () => {
    const o = m.pages[cur] || {}, b = built[cur] || {}, t = o.title ?? b.title, d = o.description ?? b.desc, site = (g.site || 'https://panoclick.com').replace(/\/$/, '');
    view.innerHTML = head('SEO', 'Search appearance for every page, plus site-wide settings. Saving rebuilds the pages, so changes appear about two minutes after you publish.') +
    `<div class="card"><h3>Pages</h3><p class="muted">Choose a page to edit its search title, description and sharing image. Green is a good length.</p>
      <div class="toolbar"><select id="pg">${PAGES.map(([f, n]) => `<option value="${f}" ${f === cur ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="grid g2"><div class="form">
        <label>Search title <span class="hint">best 30–60 characters</span><input data-p="title" value="${esc(o.title)}" placeholder="${esc(b.title)}"></label>
        <label>Meta description <span class="hint">best 70–160 characters</span><textarea data-p="description" rows="4" placeholder="${esc(b.desc)}">${esc(o.description)}</textarea></label>
        <label>Sharing image <span class="hint">path or full address, 1200×630 works best</span><input data-p="ogImage" value="${esc(o.ogImage)}" placeholder="${esc(g.ogImage || 'assets/img/og-default.png')}"></label>
        <label>Canonical address <span class="hint">leave empty to use the page's own address</span><input data-p="canonical" value="${esc(o.canonical)}" placeholder="${site}/${cur === 'index.html' ? '' : cur}"></label>
        <label class="check" style="display:flex;gap:12px;align-items:center"><span class="switch"><input type="checkbox" data-p="noindex" ${o.noindex ? 'checked' : ''}><i></i></span> Hide this page from search engines</label></div>
      <div><p class="muted small" style="margin-bottom:8px">Google preview</p><div class="card" style="box-shadow:none;background:var(--bg)"><div class="small" style="color:var(--ok)">${esc(site.replace(/^https?:\/\//, ''))} › ${cur === 'index.html' ? '' : esc(cur.replace('.html', ''))}</div><div style="color:var(--accent);font-size:1.1rem;font-weight:600;margin:2px 0">${esc((t || '').slice(0, 62))}${(t || '').length > 62 ? '…' : ''}</div><div class="small muted">${esc((d || '').slice(0, 160))}${(d || '').length > 160 ? '…' : ''}</div></div>
        <p class="small muted" style="margin-top:10px">Title ${tag((t || '').length, 30, 62)} · Description ${tag((d || '').length, 70, 165)}</p></div></div></div>
    <div class="card"><h3>All pages</h3><table><thead><tr><th>Page</th><th>Title</th><th>Description</th><th></th></tr></thead><tbody>${PAGES.map(([f, n]) => { const x = m.pages[f] || {}, bb = built[f] || {}, tt = (x.title ?? bb.title) || '', dd = (x.description ?? bb.desc) || ''; return `<tr><td><a href="#seo" data-go="${f}"><b>${n}</b></a> ${(x.noindex || bb.noindex) ? '<span class="tag del">hidden</span>' : ''}${m.pages[f] ? ' <span class="tag">edited</span>' : ''}</td><td>${tag(tt.length, 30, 62)}</td><td>${tag(dd.length, 70, 165)}</td><td style="text-align:right"><button class="btn sm" data-go="${f}">Edit</button></td></tr>`; }).join('')}</tbody></table></div>
    <div class="card"><h3>Whole site</h3><p class="muted">These apply to every page.</p><div class="form">
      <div class="row2"><label>Website address <span class="hint">used for canonical links and the sitemap</span><input data-g="site" value="${esc(g.site)}" placeholder="https://panoclick.com"></label><label>Default sharing image<input data-g="ogImage" value="${esc(g.ogImage)}" placeholder="assets/img/og-default.png"></label></div>
      <div class="row2"><label>Google Search Console code <span class="hint">content of the verification tag</span><input data-g="googleVerification" value="${esc(g.googleVerification)}"></label><label>Bing Webmaster code<input data-g="bingVerification" value="${esc(g.bingVerification)}"></label></div>
      <div class="row2"><label>Google Analytics 4 ID<input data-g="ga4" value="${esc(g.ga4)}" placeholder="G-XXXXXXXXXX"></label><label>Twitter / X handle<input data-g="twitter" value="${esc(g.twitter)}" placeholder="@panoclick"></label></div>
      <label>Business description for search results<textarea data-g="orgDescription" rows="2" placeholder="360° virtual tours, 3D tours and smart mapping for businesses across Bangladesh.">${esc(g.orgDescription)}</textarea></label>
      <div class="row2"><label>Business email (structured data)<input data-g="email" value="${esc(g.email)}" placeholder="contact@panoclick.com"></label><label>Business phone (structured data)<input data-g="phone" value="${esc(g.phone)}" placeholder="+8801836969709"></label></div>
      <label>Social profile links <span class="hint">one per line, helps Google connect your profiles</span><textarea data-g="sameAs" rows="3">${esc((g.sameAs || []).join('\n'))}</textarea></label>
      <label class="check" style="display:flex;gap:12px;align-items:center"><span class="switch"><input type="checkbox" data-g="indexable" ${g.indexable !== false ? 'checked' : ''}><i></i></span> Let search engines index the site</label>
      ${g.indexable === false ? '<div class="notice warn">The whole site is hidden from search engines right now.</div>' : ''}</div></div>
    <div class="card"><h3>Sitemap and robots</h3><p class="muted">Both files are created automatically on every rebuild.</p><p><a href="${site}/sitemap.xml" target="_blank" rel="noopener">${esc(site)}/sitemap.xml</a><br><a href="${site}/robots.txt" target="_blank" rel="noopener">${esc(site)}/robots.txt</a></p><p class="small muted">After the live site is on your own domain, submit the sitemap in Google Search Console.</p></div>`;
  };
  draw();
  view.addEventListener('input', e => { const t = e.target.closest('[data-p],[data-g]'); if (!t) return; const v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.dataset.p) { ov(cur)[t.dataset.p] = v; tidy(); } else if (t.dataset.g === 'sameAs') g.sameAs = v.split('\n').map(x => x.trim()).filter(Boolean); else g[t.dataset.g] = v;
    save(); if (t.type === 'checkbox' || e.target.matches('[data-p=title],[data-p=description]')) { const y = scrollY, a = document.activeElement.dataset.p, pos = document.activeElement.selectionStart; draw(); scrollTo(0, y); if (a && !t.type.startsWith('check')) { const n = $(`[data-p=${a}]`); n?.focus(); n?.setSelectionRange?.(pos, pos); } } });
  view.addEventListener('change', e => { if (e.target.id === 'pg') { cur = e.target.value; draw(); } });
  view.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; e.preventDefault(); cur = b.dataset.go; draw(); scrollTo(0, 0); });
};

/* ---------- publish ---------- */
routes.publish = async () => {
  const ent = Object.entries(pending);
  const log = await gh(R(`commits?sha=${A.branch}&per_page=8`)).catch(() => []);
  view.innerHTML = head('Publish', 'Review what will change, then publish. The live site updates in a minute or two.') +
  `<div class="card"><h3>${ent.length ? `${ent.length} unpublished change${ent.length > 1 ? 's' : ''}` : 'Nothing to publish'}</h3>${ent.length ? `<table><thead><tr><th>File</th><th>Change</th><th></th></tr></thead><tbody>${ent.map(([p, v]) => `<tr><td><code>${esc(p)}</code></td><td>${v.del ? '<span class="tag del">delete</span>' : v.b64 ? `<span class="tag">upload ${(v.size / 1024).toFixed(0)} KB</span>` : `<span class="tag">edit ${(v.text.length / 1024).toFixed(1)} KB</span>`}</td><td style="text-align:right"><button class="btn sm" data-d="${esc(p)}">Discard</button></td></tr>`).join('')}</tbody></table>
    <div class="form" style="margin-top:18px"><label>Note for the history <span class="hint">(optional)</span><input id="msg" placeholder="Updated phone number and quotation options"></label><div><button class="btn primary" id="go">Publish ${ent.length} change${ent.length > 1 ? 's' : ''}</button></div></div>` : '<p class="muted">Make changes in the other sections. They collect here until you publish.</p>'}</div>
  <div class="card"><h3>History</h3>${(Array.isArray(log) ? log : []).map(c => `<div class="commit"><div><b>${esc(c.commit.message.split('\n')[0])}</b><br><span>${esc(c.commit.author.name)} · ${new Date(c.commit.author.date).toLocaleString()}</span></div></div>`).join('') || '<p class="muted">No history to show.</p>'}</div>`;
  view.onclick = async e => {
    const d = e.target.closest('[data-d]'); if (d) { delete pending[d.dataset.d]; savePending(); routes.publish(); return; }
    if (e.target.id !== 'go') return; const b = e.target; b.disabled = true; b.innerHTML = '<span class="spin"></span> Publishing';
    try {
      const ref = await gh(R(`git/ref/heads/${A.branch}`)), base = (await gh(R(`git/commits/${ref.object.sha}`))).tree.sha, tree = [];
      for (const [p, v] of ent) {
        if (v.del) tree.push({path: p, mode: '100644', type: 'blob', sha: null});
        else if (v.b64) tree.push({path: p, mode: '100644', type: 'blob', sha: (await gh(R('git/blobs'), {method: 'POST', body: JSON.stringify({content: v.b64, encoding: 'base64'})})).sha});
        else tree.push({path: p, mode: '100644', type: 'blob', content: v.text});
      }
      const nt = await gh(R('git/trees'), {method: 'POST', body: JSON.stringify({base_tree: base, tree})});
      const c = await gh(R('git/commits'), {method: 'POST', body: JSON.stringify({message: ($('#msg').value.trim() || 'Update from admin panel') + '\n\nPublished from the PanoClick admin panel.', tree: nt.sha, parents: [ref.object.sha]})});
      await gh(R(`git/refs/heads/${A.branch}`), {method: 'PATCH', body: JSON.stringify({sha: c.sha})});
      for (const k in pending) { if (pending[k].text != null) cache[k] = pending[k].text; delete pending[k]; } savePending();
      view.innerHTML = head('Published', '') + `<div class="notice ok"><b>Done.</b> Your changes were saved. The live site updates in a minute or two. Refresh the site if you do not see them yet.</div><p style="margin-top:16px"><a class="btn primary" href="${esc(A.site)}" target="_blank" rel="noopener">Open the live site</a> <a class="btn" href="#dashboard">Back to dashboard</a></p>`;
    } catch (er) { toast(er.message, 'bad'); b.disabled = false; b.textContent = 'Try again'; }
  };
};

/* ---------- help ---------- */
routes.help = async () => {
  view.innerHTML = head('Help', 'How this admin panel works.') +
  `<div class="card"><h3>How saving works</h3><p>This site has no server. Every change you make is collected under <a href="#publish">Publish</a>. When you publish, the panel saves all changes to the site's GitHub repository in a single step, and the website updates itself within a minute or two.</p></div>
  <div class="card"><h3>What you can manage</h3><div class="list">${[['Site settings', 'phone, email, WhatsApp, address, social links, announcement bar, brand colours'], ['Quotation form', 'services, map provider and API key, budget and timing choices, where requests go'], ['Page content', 'any heading, paragraph or button text, in English and Bangla'], ['Translations', 'the full Bangla dictionary'], ['SEO', 'search title, description and sharing image for every page, plus site-wide search settings'], ['Media', 'images and PDFs for the site']].map(([a, b]) => `<div class="item"><b>${a}</b><span class="muted">${b}</span></div>`).join('')}</div></div>
  <div class="card"><h3>Access token</h3><p>Your token acts like a password for the repository, so keep it private. It is stored only in this browser, and <b>Sign out</b> removes it. To create or replace one: GitHub → Settings → Developer settings → Fine-grained tokens, limited to this repository with <b>Contents: Read and write</b>. Set an expiry date and make a new token when it ends.</p></div>
  <div class="card"><h3>Good to know</h3><ul style="padding-left:20px;display:grid;gap:6px"><li>New sections, layouts and pages are developer changes. Ask your developer to edit the build files.</li><li>Edited texts show on the live site only after publishing.</li><li>Unpublished changes are kept in this browser if you close the tab.</li><li>This admin page is hidden from search engines.</li></ul></div>`;
};
})();
