// Contact form and the visual quotation wizard. No backend: the result opens in the visitor's email app, WhatsApp, or is copied.
(() => {
// Google Maps: paste a Maps JavaScript API key here (enable Maps JavaScript API and Geocoding API, restrict it to your site's domains).
// Leave it empty to use the free OpenStreetMap map instead.
let GMAPS_KEY = '';
let MAIL = 'contact@panoclick.com', WA = 'https://wa.me/8801700000000';
const BASE = (document.querySelector('script[src*="forms.js"]')?.src || '').replace(/assets\/js\/.*$/, '');
const T = x => window.PCI ? PCI.t(x) : x;
const bnd = n => document.documentElement.lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
const tr = root => { if (document.documentElement.lang !== 'bn') return; const w = document.createTreeWalker(root, 4); let n; while ((n = w.nextNode())) { const m = n.data.trim().replace(/ \*$/, ''); if (m && T(m) !== m) n.data = n.data.replace(m, T(m)); } };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/* ---------- data ---------- */
const YN = ['Yes', 'No', 'Not sure'];
const chips = (k, l, o) => ({k, l, t:'chips', o});
const cnt = (k, l) => ({k, l, t:'n'});
const txt = (k, l) => ({k, l, t:'text'});
let SV = [
  ['re360', '360° Virtual Tour', 'rotate', 'Look around a space from any phone', [chips('state', 'Current state', ['Furnished', 'Empty', 'Under construction']), cnt('rooms', 'Rooms or viewpoints')]],
  ['tour3d', '3D Virtual Tour', 'cube', '3D scan with dollhouse view', [chips('vr', 'VR viewing needed?', YN), chips('branding', 'Add your logo and colours?', YN)]],
  ['splat', '3D Gaussian Splatting', 'sparkles', 'Photo-real 3D you can walk through', [chips('where', 'Indoor or outdoor', ['Indoor', 'Outdoor', 'Both']), chips('delivery', 'Delivery', ['Web embed', 'Video fly-through', 'Both'])]],
  ['floorplan', 'Floor plan generation', 'plan', '2D and 3D plans, ready for print', [chips('kind', 'Which plan?', ['2D plan', '3D plan', 'Both']), chips('source', 'Made from', ['A 3D scan by PanoClick', 'My drawings or photos', 'Not sure'])]],
  ['street', 'Google Street View', 'location-dot', 'A walk-through on Google Maps', [chips('cover', 'What to cover', ['Inside a business', 'Outside and entrance', 'Road or walkway', 'Inside and outside']), cnt('shots', 'Approximate number of 360° shots'), chips('gbp', 'Google Business Profile', ['Verified', 'Not verified', 'Not created'])]],
  ['business', 'Google My Business', 'building', 'Be seen on Google Search and Maps', [chips('gbp', 'Do you have a Google Business Profile?', ['Yes', 'No', 'Not sure']), txt('link', 'Google Maps link (if any)')]],
  ['mymaps', 'Google My Maps', 'map', 'A custom map of your places and routes', [chips('purpose', 'Map purpose', ['Branch locations', 'Project sites', 'Delivery or coverage area', 'Tour or event route', 'Visitor guide']), cnt('points', 'Number of locations'), cnt('routes', 'Number of routes')]],
  ['aerial', 'Aerial 360° (drone)', 'drone', 'High views of land, sites and resorts', [chips('type', 'Site type', ['Land or plot', 'Building or project', 'Resort', 'Factory or campus', 'Event venue']), cnt('points', 'Number of aerial viewpoints'), chips('zone', 'Near an airport or restricted area?', YN)]],
  ['animated', 'Animated Map', 'video', 'An animated video of places and routes', [cnt('points', 'Number of locations'), chips('use', 'Where will it be used?', ['Presentation', 'Social media', 'Website', 'Event or tour']), chips('len', 'Video length', ['Under 30 seconds', '30 to 60 seconds', 'Over 60 seconds', 'Not sure'])]],
  ['product', 'Product 360', 'magnifying-glass-plus', 'Spin and zoom product views', [cnt('count', 'Number of products'), chips('bg', 'Background', ['White', 'Transparent', 'Styled']), chips('where', 'Shoot location', ['At our premises', 'We send products to you', 'Not sure'])]],
  ['menu', 'Digital Menu & Catalogue', 'utensils', 'Web menu or flipbook with QR code', [chips('format', 'Format', ['Web menu', 'PDF flipbook', 'Both']), cnt('items', 'Number of items'), chips('langs', 'Languages', ['English', 'Bangla', 'Both'])]],
  ['photo', 'Professional Photography', 'camera', 'Events, launches and conferences', [chips('event', 'Event type', ['Wedding', 'Corporate event', 'Product launch', 'Seminar or conference', 'Academic event']), cnt('hours', 'Coverage hours'), chips('drone', 'Drone photography needed?', YN)]]
];
const SVG = {sparkles: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M10 3l1.8 4.7L16.5 9.5l-4.7 1.8L10 16l-1.8-4.7L3.5 9.5l4.7-1.8z"/><path d="M18 13l.9 2.1 2.1.9-2.1.9L18 19l-.9-2.1-2.1-.9 2.1-.9z"/></svg>', pointer: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M9 3a1.5 1.5 0 013 0v7l1-.3a1.5 1.5 0 011.8.8l.3.1a1.5 1.5 0 011.9.9l.2.1a1.5 1.5 0 011.8 1.5V16c0 3-2 5-5 5h-1.5a5 5 0 01-4-2l-3-4a1.4 1.4 0 012-1.9L9 15z"/></svg>', plan: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h18v18H3z"/><path d="M3 12h7M14 12h7M10 3v5M10 12v9M14 7v5"/></svg>'};
const icon = n => SVG[n] || `<i class="fa-solid fa-${n}" aria-hidden="true"></i>`;
const NAME = Object.fromEntries(SV.map(s => [s[0], s[1]]));
const ALL = SV;
const PLAN_FOR = ['re360', 'tour3d', 'splat', 'floorplan', 'street', 'business'];
let SPACES = ['Apartment', 'House', 'Office', 'Shop or showroom', 'Hotel or resort', 'Restaurant', 'Venue or hall', 'Land or outdoor', 'Other'];
let EXTRAS = ['Custom tour theme or skin', 'Landing page', '2D floor plan', 'Video fly-through', 'QR code artwork', 'Hosting and updates', 'Bangla and English labels', 'Dedicated website (Infinitech)'];
let BUDGETS = ['Under 10,000', '10,000 – 25,000', '25,000 – 50,000', '50,000 – 100,000', 'Above 100,000', 'Not sure'], TIMINGS = ['As soon as possible', 'Within 2 weeks', 'Within a month', 'Flexible'], OPTIONAL = true;
const DIST = 'Bagerhat,Bandarban,Barguna,Barishal,Bhola,Bogura,Brahmanbaria,Chandpur,Chattogram,Chuadanga,Cox’s Bazar,Cumilla,Dhaka,Dinajpur,Faridpur,Feni,Gaibandha,Gazipur,Gopalganj,Habiganj,Jamalpur,Jashore,Jhalokati,Jhenaidah,Joypurhat,Khagrachhari,Khulna,Kishoreganj,Kurigram,Kushtia,Lakshmipur,Lalmonirhat,Madaripur,Magura,Manikganj,Meherpur,Moulvibazar,Munshiganj,Mymensingh,Naogaon,Narail,Narayanganj,Narsingdi,Natore,Netrokona,Nilphamari,Noakhali,Pabna,Panchagarh,Patuakhali,Pirojpur,Rajbari,Rajshahi,Rangamati,Rangpur,Satkhira,Shariatpur,Sherpur,Sirajganj,Sunamganj,Sylhet,Tangail,Thakurgaon'.split(',');
const STEPS = ['Services', 'Location', 'Floor plan', 'Details', 'Timing', 'Contact'];

/* ---------- state (kept across language switches) ---------- */
const KEY = 'pc-quote';
const S = window.__pcS || (window.__pcS = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {} if (typeof d.via === 'string') d.via = [d.via]; return Object.assign({services: [], d: {}, pts: [], extras: []}, d); })());
const P = window.__pcP || (window.__pcP = {url: '', names: [], grid: false, img: null});
const get = p => p.split('.').reduce((o, k) => o?.[k], S);
const set = (p, v) => { const a = p.split('.'), l = a.pop(); a.reduce((o, k) => o[k] ??= {}, S)[l] = v; save(); };
let st; const save = () => { clearTimeout(st); st = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, 300); };

/* ---------- contact form markup ---------- */
const sel = (n, l, o) => ({n, l, o}), txf = (n, l, t = 'text') => ({n, l, t});
const field = f => {
  const name = `name="${f.n}" data-label="${esc(f.l)}"`, req = f.r ? ' required' : '';
  const input = f.o ? `<select ${name}${req}><option value="">Select…</option>${f.o.map(o => `<option value="${esc(o)}">${o}</option>`).join('')}</select>`
    : f.t === 'area' ? `<textarea ${name} rows="4"${req}></textarea>` : `<input ${name} type="${f.t}"${req}>`;
  return `<label${f.t === 'area' ? ' class="full"' : ''}>${f.l}${f.r ? ' *' : ''}${input}</label>`;
};
const PERSON = [{...txf('name', 'Your name'), r: true}, {...txf('phone', 'Phone number', 'tel'), r: true}, txf('email', 'Email', 'email'), txf('company', 'Company')];

/* ---------- wizard markup ---------- */
const chipHTML = (k, o, multi, cls = '') => `<div class="qz-chips ${cls}" data-k="${k}"${multi ? ' data-multi' : ''}>${o.map(x => `<button type="button" class="qz-chip" data-v="${esc(x)}">${T(x)}</button>`).join('')}</div>`;
const nHTML = (k, l) => `<div class="qz-q"><span>${T(l)}</span><div class="qz-n" data-k="${k}"><button type="button" data-d="-1" aria-label="−">−</button><output>–</output><button type="button" data-d="1" aria-label="+">+</button></div></div>`;
const inp = (k, l, t = 'text', extra = '') => `<label class="qz-f"><span>${T(l)}</span><input data-in="${k}" type="${t}" ${extra}></label>`;
const panels = () => `
<section class="qz-p" data-p="0"><h3>${T('What do you need?')}</h3><p class="qz-sub">${T('Pick everything you are interested in. You can change it later.')}</p>
  <div class="qz-svcs" data-k="services" data-multi>${SV.map(([k, n, ic, h]) => `<button type="button" class="qz-svc" data-v="${k}"><span class="qz-ic">${icon(ic)}</span><b>${T(n)}</b><small>${T(h)}</small><em aria-hidden="true"><i class="fa-solid fa-check"></i></em></button>`).join('')}
  <button type="button" class="qz-svc qz-help" data-v="help"><span class="qz-ic">${icon('pointer')}</span><b>${T('Not sure yet')}</b><small>${T('Tell us about the place and we will suggest')}</small><em aria-hidden="true"><i class="fa-solid fa-check"></i></em></button></div></section>
<section class="qz-p" data-p="1" hidden><h3>${T('Where is the place?')}</h3><p class="qz-sub">${T('Search, tap the map to drop a pin, or just pick a district.')}</p>
  <div class="qz-search"><input type="search" id="qs" placeholder="${esc(T('Search an area, road or landmark'))}" aria-label="${esc(T('Search'))}"><button type="button" class="btn alt" id="qgo">${T('Search')}</button><button type="button" class="btn alt" id="qme">${T('Use my location')}</button></div>
  <div class="qz-map" id="qmap"><p class="qz-note">${T('Loading the map…')}</p></div><p class="qz-note" id="qpin">${T('No pin yet. Tap the map to drop one, and drag it to adjust.')}</p>
  <div class="qz-two"><label class="qz-f"><span>${T('District')}</span><input data-in="district" list="qdist" autocomplete="off" placeholder="${esc(T('e.g. Dhaka'))}"></label>${inp('addr', 'Address or area')}</div>
  <datalist id="qdist">${DIST.map(d => `<option value="${esc(d)}">`).join('')}</datalist>
  <div class="qz-q"><span>${T('Type of place')}</span></div>${chipHTML('space', SPACES)}
  <div class="qz-q"><span>${T('Approximate size')}</span><b class="qz-out" data-out="area"></b></div><input type="range" class="qz-range" data-in="area" min="0" max="12000" step="100" aria-label="${esc(T('Approximate size'))}"><p class="qz-note">${T('A rough size is fine. Drag to the right for larger spaces.')}</p>
  ${nHTML('floors', 'Number of floors')}</section>
<section class="qz-p" data-p="2" hidden><h3>${T('Floor plan and camera points')} <small class="qz-opt">${T('Optional')}</small></h3><p class="qz-sub">${T('Upload a plan, or use a blank grid, then tap to mark where the tripod or camera should stand. Skip it if you do not have one.')}</p>
  <div class="qz-tools"><label class="btn alt qz-up"><i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i> ${T('Upload floor plan')}<input type="file" id="qfile" accept="image/*,.pdf,.dwg,.dxf,.svg" multiple hidden></label><button type="button" class="btn alt" id="qgrid">${T('Use blank grid')}</button><button type="button" class="btn alt" id="qundo">${T('Undo')}</button><button type="button" class="btn alt" id="qclear">${T('Clear points')}</button><button type="button" class="btn alt" id="qdrop">${T('Remove plan')}</button></div>
  <div class="qz-stage" id="qstage"><p class="qz-note" id="qempty">${T('Images (JPG, PNG, SVG) can be marked here. PDF and CAD files (DWG, DXF) cannot be previewed, so mark the points on the blank grid and attach the file to your email.')}</p></div>
  <p class="qz-note" id="qfiles" hidden></p>
  <p class="qz-note"><b id="qcnt">0</b> ${T('points')} · ${T('Tap the plan to add a point. Drag to move it. Tap a point, then × to remove it.')}</p></section>
<section class="qz-p" data-p="3" hidden><h3>${T('A few quick details')}</h3><p class="qz-sub">${T('Just the essentials for each service. Skip anything you are unsure about.')}</p><div id="qdet"></div></section>
<section class="qz-p" data-p="4" hidden><h3>${T('When and how much?')}</h3>
  <div class="qz-q"><span>${T('When do you need it?')}</span></div>${chipHTML('timing', TIMINGS)}
  ${inp('date', 'Preferred date (optional)', 'date')}
  <div class="qz-q"><span>${T('Budget range (BDT)')}</span></div>${chipHTML('budget', BUDGETS)}
  <div class="qz-q"><span>${T('Site access hours')}</span></div>${chipHTML('access', ['Morning', 'Afternoon', 'Evening', 'Any time'])}
  <div class="qz-q"><span>${T('Add-ons')}</span></div>${chipHTML('extras', EXTRAS, true)}
  ${OPTIONAL ? `<details class="qz-opts"><summary>${T('A few optional questions')} <small class="qz-opt">${T('Helps us quote faster')}</small></summary>
    <div class="qz-q"><span>${T('Would you like to see a sample first?')}</span></div>${chipHTML('sample', ['Yes, show me a sample', 'No, not needed'])}
    <div class="qz-q"><span>${T('Do you need a site visit before the quotation?')}</span></div>${chipHTML('visit', ['Yes', 'No', 'Not sure'])}
    <div class="qz-q"><span>${T('How many locations or branches?')}</span></div>${chipHTML('branches', ['One', '2 to 5', '6 or more'])}
    <div class="qz-q"><span>${T('Is the place ready on the shoot day?')}</span></div>${chipHTML('ready', ['Clean and ready', 'Needs some preparation', 'Not sure'])}
    <div class="qz-q"><span>${T('Do we need building or management permission?')}</span></div>${chipHTML('permit', ['Yes', 'No', 'Not sure'])}
    <div class="qz-q"><span>${T('Where will you share it?')}</span></div>${chipHTML('share', ['My website', 'Facebook or Instagram', 'Google listing', 'Property portal', 'Presentations or print', 'WhatsApp'], true)}
    <div class="qz-q"><span>${T('You are the')}</span></div>${chipHTML('role', ['Owner', 'Agent or developer', 'Manager', 'Other'])}
    <div class="qz-q"><span>${T('How did you hear about us?')}</span></div>${chipHTML('heard', ['Google', 'Facebook', 'Friend or referral', 'Existing client', 'Other'])}</details>` : ''}
  <label class="qz-f"><span>${T('Anything else we should know?')}</span><textarea data-in="notes" rows="3"></textarea></label></section>
<section class="qz-p" data-p="5" hidden><h3>${T('How can we reach you?')}</h3>
  <div class="qz-two">${inp('name', 'Your name *')}${inp('phone', 'Phone number *', 'tel', 'inputmode="tel"')}${inp('email', 'Email', 'email')}${inp('company', 'Company')}</div>
  <div class="qz-q"><span>${T('Preferred contact')}</span></div>${chipHTML('via', ['Phone call', 'WhatsApp', 'Email'], true)}
  <p class="qz-note">${T('We use your details only to prepare your quotation. Nothing is sent until you choose to send it.')}</p></section>`;

const boot = () => {
const host = document.getElementById('forms');
host.innerHTML = `
<form id="f-contact"><fieldset><legend>${T('Send a message')}</legend>
  <div class="fields">${[...PERSON, sel('reason', 'Reason', ['General question', 'Existing project', 'Partnership', 'Support', 'Other']), {n:'message', l:'Message', t:'area', r:true}].map(field).join('')}</div>
  <button class="btn">${T('Prepare message')}</button></fieldset></form>
<div id="wiz" hidden>
  <div class="qz-top"><div class="qz-prog"><i></i></div><ol class="qz-steps">${STEPS.map((s, i) => `<li data-s="${i}"><i>${bnd(i + 1)}</i><span>${T(s)}</span></li>`).join('')}</ol></div>
  <div class="qz-sum" id="qsum" aria-live="polite"></div>
  ${panels()}
  <p class="error" role="alert"></p>
  <div class="nav-row"><button type="button" class="btn alt" data-back>${T('Back')}</button><span class="qz-gap"></span><button type="button" class="btn alt" data-skip hidden>${T('Skip')}</button><button type="button" class="btn" data-next>${T('Continue')}</button></div>
  <p class="qz-draft" id="qdraft" hidden>${T('We kept your earlier answers.')} <button type="button" id="qreset">${T('Start over')}</button></p>
</div>
<div id="result" hidden><h3>${T('Your request is ready')}</h3><p>${T('Nothing has been sent yet. Choose how to send it.')}</p><pre class="summary"></pre>
  <p class="qz-note" id="qattach" hidden>${T('Email cannot carry files from this page. Please attach the marked plan below (and your original plan or PDF) to your email.')}</p>
  <div class="nav-row"><button class="btn alt" data-edit>${T('Edit')}</button><button class="btn alt" data-copy>${T('Copy text')}</button><button class="btn alt" data-dl hidden>${T('Download marked plan')}</button><a class="btn alt" data-wa target="_blank" rel="noopener">${T('WhatsApp')}</a><a class="btn" data-mail>${T('Open in email')}</a></div></div>`;
tr(host);

/* ---------- wiring ---------- */
const forms = {contact: host.querySelector('#f-contact'), quote: host.querySelector('#wiz')};
const wiz = forms.quote, result = host.querySelector('#result'), tabs = [...document.querySelectorAll('[data-mode]')];
const pan = [...wiz.querySelectorAll('.qz-p')], error = wiz.querySelector('.error'), q = s => wiz.querySelector(s);
let mode = 'contact', step = 0;
const wrap = host.closest('.contact');
const show = m => {
  mode = m; result.hidden = true;
  for (const k in forms) forms[k].hidden = k !== m;
  tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.mode === m));
  wrap?.classList.toggle('wide', m === 'quote');
  if (m === 'quote') go(step);
};
const svcs = () => S.services.filter(k => k !== 'help');
const needsPlan = () => svcs().some(k => PLAN_FOR.includes(k)) || S.services.includes('help');
const hasDet = () => svcs().length > 0;
const skipped = i => (i === 2 && !needsPlan()) || (i === 3 && !hasDet());
const names = () => svcs().map(k => NAME[k]);

// reflect state into controls
const sync = (root = wiz) => {
  root.querySelectorAll('[data-k]').forEach(g => {
    const k = g.dataset.k, v = get(k);
    if (g.classList.contains('qz-n')) { g.querySelector('output').textContent = v == null ? '–' : bnd(v); return; }
    g.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', Array.isArray(v) ? v.includes(b.dataset.v) : v === b.dataset.v));
  });
  root.querySelectorAll('[data-in]').forEach(i => { const v = get(i.dataset.in); if (document.activeElement !== i) i.value = v ?? (i.type === 'range' ? 0 : ''); });
  const a = q('[data-out=area]'); if (a) a.textContent = S.area ? `${bnd(S.area)} ${T('sq ft')}` + (S.area >= 12000 ? '+' : '') : T('Not set');
  summary();
};
const summary = () => {
  const c = [...names().map(n => T(n))];
  if (S.services.includes('help')) c.push(T('Not sure yet'));
  if (S.district) c.push(S.district); else if (S.lat) c.push(T('Map pin'));
  if (S.pts.length) c.push(`${bnd(S.pts.length)} ${T('points')}`);
  if (S.area) c.push(`${bnd(S.area)} ${T('sq ft')}`);
  q('#qsum').innerHTML = c.length ? c.map(x => `<span>${esc(x)}</span>`).join('') : `<em>${T('Your request will appear here as you go.')}</em>`;
};

wiz.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const g = b.closest('[data-k]');
  if (g && b.dataset.v != null) {
    const k = g.dataset.k, v = b.dataset.v;
    if (g.hasAttribute('data-multi')) { const a = [...(get(k) || [])], i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); set(k, a); }
    else set(k, get(k) === v ? undefined : v);
    sync(); error.textContent = ''; return;
  }
  if (g?.classList.contains('qz-n') && b.dataset.d) { set(g.dataset.k, Math.max(0, (get(g.dataset.k) || 0) + +b.dataset.d)); sync(); return; }
  if (b.dataset.tab) { tab(b.dataset.tab); }
});
wiz.addEventListener('input', e => {
  const i = e.target.closest('[data-in]'); if (!i) return;
  set(i.dataset.in, i.type === 'range' ? (+i.value || undefined) : i.value);
  if (i.type === 'range') sync(); else summary();
  if (i.dataset.in === 'district') geoDistrict();
});

// per-service details, one tab at a time
let curTab = '';
const tab = k => {
  curTab = k;
  q('#qdet').querySelectorAll('[data-svc]').forEach(d => d.hidden = d.dataset.svc !== k);
  q('#qdet').querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
};
const details = () => {
  const list = SV.filter(s => S.services.includes(s[0]));
  if (!list.some(s => s[0] === curTab)) curTab = list[0]?.[0] || '';
  q('#qdet').innerHTML = (list.length > 1 ? `<div class="qz-tabs">${list.map(s => `<button type="button" data-tab="${s[0]}">${T(s[1])}</button>`).join('')}</div>` : `<h4 class="group">${T(list[0][1])}</h4>`)
    + list.map(([k,,, , qs]) => `<div data-svc="${k}">${qs.map(x => x.t === 'chips' ? `<div class="qz-q"><span>${T(x.l)}</span></div>${chipHTML(`d.${k}.${x.k}`, x.o)}` : x.t === 'n' ? nHTML(`d.${k}.${x.k}`, x.l) : inp(`d.${k}.${x.k}`, x.l)).join('')}</div>`).join('');
  tab(curTab); sync();
};

/* ---------- map: Google Maps when a key is set, otherwise OpenStreetMap (Leaflet) ---------- */
let map, marker;
const G = !!GMAPS_KEY;
const loadScript = (src, ok) => new Promise(res => {
  if (ok()) return res(true);
  const s = document.createElement('script'); s.src = src; s.async = true; s.onload = () => res(ok()); s.onerror = () => res(false); document.head.append(s);
});
const loadMapLib = () => G
  ? new Promise(res => { if (window.google?.maps) return res(true); window.__pcgm = () => res(true); window.gm_authFailure = () => res(false); loadScript(`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GMAPS_KEY)}&callback=__pcgm&loading=async&region=BD&language=${document.documentElement.lang === 'bn' ? 'bn' : 'en'}`, () => false).then(ok => ok || res(false)); })
  : (() => { if (!document.querySelector('link[href*="leaflet.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'assets/vendor/leaflet/leaflet.css'; document.head.append(l); } return loadScript(BASE + 'assets/vendor/leaflet/leaflet.js', () => !!window.L); })();
const pinNote = () => { q('#qpin').textContent = S.lat ? `${T('Pin set')}: ${bnd(S.lat.toFixed(5))}, ${bnd(S.lng.toFixed(5))}` : T('No pin yet. Tap the map to drop one, and drag it to adjust.'); };
const setPin = (lat, lng, fly) => {
  S.lat = lat; S.lng = lng; save(); pinNote(); summary();
  if (!map) return;
  if (G) {
    if (!marker) { marker = new google.maps.Marker({position: {lat, lng}, map, draggable: true}); marker.addListener('dragend', () => { const p = marker.getPosition(); setPin(p.lat(), p.lng()); }); }
    else marker.setPosition({lat, lng});
    if (fly) { map.panTo({lat, lng}); map.setZoom(Math.max(map.getZoom(), 17)); }
    return;
  }
  if (!marker) { marker = L.marker([lat, lng], {draggable: true, icon: L.divIcon({className: 'qz-pin', html: '<i></i>', iconSize: [30, 40], iconAnchor: [15, 40]})}).addTo(map); marker.on('dragend', () => { const p = marker.getLatLng(); setPin(p.lat, p.lng); }); }
  else marker.setLatLng([lat, lng]);
  if (fly) map.flyTo([lat, lng], Math.max(map.getZoom(), 16));
};
const initMap = async () => {
  if (map) { if (!G) setTimeout(() => map.invalidateSize(), 50); return; }
  if (!await loadMapLib()) { q('#qmap').innerHTML = `<p class="qz-note">${T('The map could not load. Please type your district and address instead.')}</p>`; return; }
  q('#qmap').innerHTML = '';
  if (G) {
    map = new google.maps.Map(q('#qmap'), {center: S.lat ? {lat: S.lat, lng: S.lng} : {lat: 23.78, lng: 90.41}, zoom: S.lat ? 17 : 11, streetViewControl: false, fullscreenControl: false, gestureHandling: 'greedy'});
    map.addListener('click', e => setPin(e.latLng.lat(), e.latLng.lng()));
    if (S.lat) setPin(S.lat, S.lng);
    return;
  }
  map = L.map(q('#qmap'), {scrollWheelZoom: false}).setView(S.lat ? [S.lat, S.lng] : [23.78, 90.41], S.lat ? 16 : 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, attribution: '© OpenStreetMap'}).addTo(map);
  map.on('click', e => setPin(e.latlng.lat, e.latlng.lng));
  if (S.lat) setPin(S.lat, S.lng);
  setTimeout(() => map.invalidateSize(), 80);
};
const geocode = async (text, pin) => {
  try {
    let lat, lng;
    if (G) {
      const r = await new google.maps.Geocoder().geocode({address: text, region: 'BD', componentRestrictions: {country: 'BD'}});
      const l = r.results[0]?.geometry.location; if (l) { lat = l.lat(); lng = l.lng(); }
    } else {
      const r = await (await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=bd&q=' + encodeURIComponent(text))).json();
      if (r[0]) { lat = +r[0].lat; lng = +r[0].lon; }
    }
    if (lat == null) { q('#qpin').textContent = T('Nothing found. Try a nearby landmark, or tap the map.'); return; }
    if (pin) setPin(lat, lng, true); else if (map) { if (G) { map.panTo({lat, lng}); map.setZoom(12); } else map.flyTo([lat, lng], 12); }
  } catch { q('#qpin').textContent = T('Search is not available right now. Tap the map instead.'); }
};
let gt; const geoDistrict = () => { clearTimeout(gt); gt = setTimeout(() => { if (DIST.includes(S.district) && !S.lat) geocode(S.district + ', Bangladesh', false); }, 500); };
q('#qgo').onclick = () => { const v = q('#qs').value.trim(); if (v) geocode(v + ', Bangladesh', true); };
q('#qs').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); q('#qgo').click(); } };
q('#qme').onclick = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => setPin(p.coords.latitude, p.coords.longitude, true), () => { q('#qpin').textContent = T('Location permission was not given. Tap the map instead.'); }) : 0;

/* ---------- floor plan with camera points ---------- */
const stage = q('#qstage');
const drawStage = () => {
  const has = P.url || P.grid;
  stage.classList.toggle('has', !!has);
  stage.querySelectorAll('.qz-plan,.qz-dot').forEach(n => n.remove());
  q('#qempty').hidden = !!has;
  const fl = q('#qfiles'), np = P.names.length && !P.url; fl.hidden = !P.names.length; fl.textContent = P.names.length ? `${T('Files')}: ${P.names.join(', ')}` + (np ? ` · ${T('No preview for this file type. Mark the points on the grid and attach the file to your email.')}` : '') : '';
  if (!has) { q('#qcnt').textContent = bnd(S.pts.length); return; }
  const plan = document.createElement('div'); plan.className = 'qz-plan' + (P.grid ? ' grid' : '');
  if (P.url) { const im = document.createElement('img'); im.src = P.url; im.alt = T('Your floor plan'); im.draggable = false; plan.append(im); }
  else plan.style.aspectRatio = '4/3';
  stage.append(plan);
  S.pts.forEach((p, i) => {
    const d = document.createElement('div'); d.className = 'qz-dot'; d.style.cssText = `left:${p.x}%;top:${p.y}%`; d.dataset.i = i;
    d.innerHTML = `<b>${bnd(i + 1)}</b><i class="x" role="button" aria-label="${esc(T('Remove point'))}">×</i>`; stage.append(d);
  });
  q('#qcnt').textContent = bnd(S.pts.length);
  summary();
};
let drag = null;
stage.addEventListener('pointerdown', e => {
  const d = e.target.closest('.qz-dot');
  if (e.target.classList.contains('x') && d) { S.pts.splice(+d.dataset.i, 1); save(); drawStage(); return; }
  if (d) { drag = {d, i: +d.dataset.i, x: e.clientX, y: e.clientY, moved: false}; d.setPointerCapture(e.pointerId); e.preventDefault(); return; }
  const plan = e.target.closest('.qz-plan'); if (!plan) return;
  const r = plan.getBoundingClientRect();
  S.pts.push({x: +((e.clientX - r.left) / r.width * 100).toFixed(1), y: +((e.clientY - r.top) / r.height * 100).toFixed(1)}); save(); drawStage();
});
stage.addEventListener('pointermove', e => {
  if (!drag) return;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
  if (!drag.moved) return;
  const r = stage.querySelector('.qz-plan').getBoundingClientRect(), p = S.pts[drag.i];
  p.x = +Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)).toFixed(1); p.y = +Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100)).toFixed(1);
  drag.d.style.left = p.x + '%'; drag.d.style.top = p.y + '%';
});
const endDrag = () => { if (!drag) return; const {d, moved} = drag; drag = null; if (moved) save(); else { stage.querySelectorAll('.qz-dot.sel').forEach(n => n !== d && n.classList.remove('sel')); d.classList.toggle('sel'); } };
stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
q('#qfile').onchange = e => {
  const fs = [...e.target.files]; if (!fs.length) return;
  fs.forEach(f => {
    if (!P.names.includes(f.name)) P.names.push(f.name);
    if (f.type.startsWith('image/') && !P.url) { P.url = URL.createObjectURL(f); P.grid = false; S.pts = []; const im = new Image(); im.onload = () => P.img = im; im.src = P.url; }
  });
  if (!P.url) { P.grid = true; P.img = null; }
  save(); drawStage(); e.target.value = '';
};
q('#qgrid').onclick = () => { if (P.url) { URL.revokeObjectURL(P.url); P.url = ''; P.img = null; } P.grid = true; drawStage(); };
q('#qundo').onclick = () => { S.pts.pop(); save(); drawStage(); };
q('#qclear').onclick = () => { S.pts = []; save(); drawStage(); };
q('#qdrop').onclick = () => { if (P.url) URL.revokeObjectURL(P.url); Object.assign(P, {url: '', names: [], grid: false, img: null}); S.pts = []; save(); drawStage(); };
const markedPlan = () => new Promise(res => {
  const w = Math.min(1600, P.img?.naturalWidth || 1200), h = P.img ? Math.round(w * P.img.naturalHeight / P.img.naturalWidth) : Math.round(w * .75);
  const c = Object.assign(document.createElement('canvas'), {width: w, height: h}), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  if (P.img) x.drawImage(P.img, 0, 0, w, h); else { x.strokeStyle = '#d6dcea'; for (let i = 0; i <= w; i += w / 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i <= h; i += w / 24) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }
  const r = w * .017; x.font = `700 ${r * 1.1}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  S.pts.forEach((p, i) => { x.beginPath(); x.arc(p.x / 100 * w, p.y / 100 * h, r, 0, 7); x.fillStyle = '#2563eb'; x.fill(); x.lineWidth = r * .18; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.fillText(String(i + 1), p.x / 100 * w, p.y / 100 * h + 1); });
  c.toBlob(res, 'image/png');
});

/* ---------- steps ---------- */
const go = (i, dir = 1) => {
  while (skipped(i) && i > 0 && i < pan.length - 1) i += dir;
  step = i; error.textContent = '';
  pan.forEach((p, n) => p.hidden = n !== i);
  wiz.querySelectorAll('.qz-steps li').forEach((li, n) => { li.classList.toggle('on', n === i); li.classList.toggle('done', n < i); li.classList.toggle('skip', skipped(n)); });
  q('.qz-prog i').style.width = (i + 1) / pan.length * 100 + '%';
  q('[data-back]').hidden = i === 0;
  q('[data-skip]').hidden = !(i === 2);
  q('[data-next]').textContent = T(i === pan.length - 1 ? 'Review request' : 'Continue');
  if (i === 1) initMap(); if (i === 2) drawStage(); if (i === 3) details();
  sync();
};
const check = () => {
  const ph = (S.phone || '').replace(/\D/g, '');
  if (step === 0 && !S.services.length) return 'Choose at least one service.';
  if (step === 1 && !(S.district || S.lat || S.addr)) return 'Add a district, an address, or drop a pin on the map.';
  if (step === 5 && !(S.name || '').trim()) return 'Please tell us your name.';
  if (step === 5 && ph.length < 8) return 'Please enter a phone number we can reach.';
  return '';
};
const next = () => {
  const m = check(); if (m) { error.textContent = T(m); return; }
  if (step < pan.length - 1) { go(step + 1, 1); host.scrollIntoView({block: 'nearest'}); return; }
  finish();
};
q('[data-next]').onclick = next;
q('[data-skip]').onclick = () => { go(step + 1, 1); host.scrollIntoView({block: 'nearest'}); };
q('[data-back]').onclick = () => go(step - 1, -1);
wiz.querySelectorAll('.qz-steps li').forEach((li, n) => li.onclick = () => { if (n < step) go(n, -1); });

/* ---------- result ---------- */
let body = '', subject = '';
const lines = () => {
  const out = [], add = (k, v) => v && out.push(`${k}: ${v}`);
  add('Services', S.services.map(k => k === 'help' ? 'Not sure yet (needs advice)' : NAME[k]).join(', '));
  out.push('');
  add('District', S.district); add('Address or area', S.addr);
  if (S.lat) add('Map pin', `https://www.google.com/maps?q=${S.lat.toFixed(6)},${S.lng.toFixed(6)}`);
  add('Type of place', S.space); add('Approximate size', S.area ? S.area + ' sq ft' : ''); add('Floors', S.floors);
  if (P.names.length || P.grid || S.pts.length) { out.push(''); add('Floor plan files', P.names.length ? P.names.join(', ') + ' (please attach)' : ''); if (P.grid && !P.url) add('Floor plan', 'Blank grid sketch'); if (S.pts.length) { add('Camera or tripod points', S.pts.length); out.push(S.pts.map((p, i) => `  #${i + 1} (${p.x}%, ${p.y}%)`).join('\n')); } }
  SV.filter(s => S.services.includes(s[0])).forEach(([k, n,,, qs]) => { const rows = qs.map(x => { const v = get(`d.${k}.${x.k}`); return v != null && v !== '' ? `  ${x.l}: ${v}` : ''; }).filter(Boolean); if (rows.length) out.push('', `— ${n} —`, ...rows); });
  out.push(''); add('Timing', S.timing); add('Preferred date', S.date); add('Budget (BDT)', S.budget); add('Site access', S.access); add('Add-ons', (S.extras || []).join(', ')); add('Sample first', S.sample); add('Site visit before quote', S.visit); add('Locations', S.branches); add('Place ready on shoot day', S.ready); add('Permission needed', S.permit); add('Will share on', (S.share || []).join(', ')); add('Role', S.role); add('Heard about us', S.heard); add('Notes', S.notes);
  out.push(''); add('Name', S.name); add('Phone', S.phone); add('Email', S.email); add('Company', S.company); add('Preferred contact', [].concat(S.via || []).join(', '));
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};
const sendScreen = (title, text) => {
  subject = title; body = text;
  for (const k in forms) forms[k].hidden = true;
  result.hidden = false; result.querySelector('pre').textContent = text;
  result.querySelector('[data-mail]').href = `mailto:${MAIL}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`;
  result.querySelector('[data-wa]').href = `${WA}?text=${encodeURIComponent(title + '\n\n' + text)}`;
  result.querySelector('[data-wa]').hidden = text.length > 3500;
  const plan = S.pts.length || P.url || P.grid || P.names.length;
  result.querySelector('[data-dl]').hidden = !(S.pts.length && (P.img || P.grid));
  result.querySelector('#qattach').hidden = !plan;
  wrap?.classList.toggle('wide', mode === 'quote');
  host.scrollIntoView({block: 'nearest'});
};
const finish = () => sendScreen('Quotation request: ' + (names().join(', ') || 'Advice needed'), lines());

forms.contact.onsubmit = e => { e.preventDefault(); const l = [...forms.contact.querySelectorAll('[data-label]')].filter(x => x.value.trim()).map(x => `${x.dataset.label}: ${x.value.trim()}`); sendScreen('Website message', l.join('\n')); };
result.querySelector('[data-edit]').onclick = () => show(mode);
result.querySelector('[data-copy]').onclick = async e => { try { await navigator.clipboard.writeText(body); e.target.textContent = T('Copied'); } catch { e.target.textContent = T('Select the text to copy'); } };
result.querySelector('[data-dl]').onclick = async () => { const b = await markedPlan(), a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(b), download: 'panoclick-marked-plan.png'}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
q('#qreset').onclick = () => { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, {services: [], d: {}, pts: [], extras: []}); if (P.url) URL.revokeObjectURL(P.url); Object.assign(P, {url: '', names: [], grid: false, img: null}); try { localStorage.removeItem(KEY); } catch {} marker?.remove(); marker = null; pinNote(); q('#qdraft').hidden = true; go(0); };
tabs.forEach(t => t.onclick = () => { history.replaceState(null, '', t.dataset.mode === 'quote' ? '#quote' : location.pathname); show(t.dataset.mode); });

const pre = new URLSearchParams(location.search).get('service');
if (pre && NAME[pre] && !S.services.includes(pre)) S.services.push(pre);
q('#qdraft').hidden = !(S.services.length && !pre);
pinNote();
const fromHash = () => show(location.hash === '#quote' ? 'quote' : 'contact');
if (window.__pcHash) removeEventListener('hashchange', window.__pcHash);
window.__pcHash = fromHash; addEventListener('hashchange', fromHash); fromHash();
};
Promise.resolve(window.PCCFG).then(c => {
  const Q = c?.quote || {}, list = a => Array.isArray(a) && a.length ? a : null;
  if (Q.provider === 'google' && Q.gmapsKey) GMAPS_KEY = Q.gmapsKey;
  if (Q.email) MAIL = Q.email;
  if (Q.whatsapp) WA = 'https://wa.me/' + String(Q.whatsapp).replace(/\D/g, '');
  if (list(Q.services)) { SV = Q.services.map(k => ALL.find(x => x[0] === k)).filter(Boolean); S.services = S.services.filter(k => k === 'help' || SV.some(x => x[0] === k)); }
  if (list(Q.budgets)) BUDGETS = Q.budgets; if (list(Q.timings)) TIMINGS = Q.timings; if (list(Q.extras)) EXTRAS = Q.extras; if (list(Q.spaces)) SPACES = Q.spaces;
  if (Q.optional === false) OPTIONAL = false;
  boot(); addEventListener('pclang', boot);
});
})();
