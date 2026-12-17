// Contact and quotation forms. No backend yet: the result opens in the visitor's email app or is copied.
const boot = () => {
const T = x => window.PCI ? PCI.t(x) : x;
const tr = root => { if (document.documentElement.lang !== 'bn') return; const w = document.createTreeWalker(root, 4); let n; while ((n = w.nextNode())) { const m = n.data.trim().replace(/ \*$/, ''); if (m && T(m) !== m) n.data = n.data.replace(m, T(m)); } };
const MAIL = 'contact@panoclick.com';
const sel = (n, l, o) => ({n, l, o});
const num = (n, l) => ({n, l, t:'number'});
const txt = (n, l, t = 'text') => ({n, l, t});
const YN = ['Yes', 'No', 'Not sure'];
const SERVICES = {
  re360: ['Real Estate 360°', [sel('type','Property type',['Apartment','House','Office','Showroom','Hotel or resort','Restaurant','Community centre','Under-construction project','Other']), num('area','Total area (sq ft)'), num('floors','Number of floors'), num('rooms','Rooms or viewpoints'), sel('state','Current state',['Furnished','Empty','Under construction']), sel('plan','2D floor plan needed?',YN)]],
  splat: ['3D Gaussian Splatting', [sel('type','Space type',['Apartment or house','Commercial','Heritage or architecture','Object or vehicle','Other']), sel('where','Indoor or outdoor',['Indoor','Outdoor','Both']), num('area','Area (sq ft)'), txt('rooms','Floors and rooms'), sel('purpose','Purpose',['Sales and marketing','Booking','Documentation','Other']), sel('delivery','Delivery',['Web embed','Video fly-through','Both'])]],
  aerial: ['Aerial 360° (drone)', [sel('type','Site type',['Land or plot','Building or project','Resort','Factory or campus','Event venue','Other']), num('area','Land area'), sel('unit','Area unit',['Katha','Bigha','Acre','Square feet']), num('points','Number of aerial viewpoints'), sel('height','Views wanted',['Low level','High overview','Both','Not sure']), sel('zone','Near an airport or restricted area?',YN), sel('permit','Permission to fly',['Already have it','Need guidance','Not sure'])]],
  street: ['Google Street View', [sel('cover','What to cover',['Inside a business','Outside and entrance','Road or walkway','Inside and outside']), num('length','Route or path length'), sel('unit','Length unit',['Meters','Kilometres']), num('shots','Approximate number of 360° shots'), num('gap','Distance between shots (meters)'), num('area','Indoor area (sq ft)'), sel('gbp','Google Business Profile',['Verified','Not verified','Not created','Not sure']), txt('link','Google Maps link','url')]],
  mymaps: ['Google My Maps', [sel('purpose','Map purpose',['Branch locations','Project sites','Delivery or coverage area','Tour or event route','Visitor guide','Other']), num('points','Number of locations'), num('routes','Number of routes'), num('layers','Categories or layers'), sel('list','Do you have the location list?',['Yes, with addresses or coordinates','Partly','No, please collect']), sel('icons','Custom icons',YN), sel('embed','Embed on your website?',YN), txt('media','Photos or details per location')]],
  product: ['Product 360', [num('count','Number of products'), txt('category','Product category'), txt('size','Largest product size (L × W × H)'), txt('weight','Heaviest product weight'), sel('frames','Frames per product',['24','36','72','Not sure']), sel('bg','Background',['White','Transparent','Styled']), sel('where','Shoot location',['At our premises','We send products to you','Not sure'])]],
  menu: ['Digital Menu & Catalogue', [sel('format','Format',['Web menu','PDF flipbook','Both']), sel('business','Business type',['Restaurant or café','Hotel','Retail or brand','Manufacturer','Other']), num('items','Number of items'), num('pages','Number of pages'), sel('langs','Languages',['English','Bangla','Both']), sel('pdf','Print-ready PDF available?',YN), num('tables','Tables or QR points'), sel('photos','Do items need photography?',YN)]],
  tour3d: ['3D Virtual Tour', [sel('type','Space type',['Apartment or house','Hotel or resort','Showroom or retail','Office','Under construction','Other']), num('area','Total area (sq ft)'), num('floors','Number of floors'), sel('plan','Floor plan needed?',YN), sel('vr','VR viewing needed?',YN)]],
  business: ['Google My Business', [sel('type','Business type',['Restaurant or café','Hotel or resort','Showroom or retail','Clinic or office','Gym or studio','Other']), num('area','Area to cover (sq ft)'), sel('gbp','Do you have a Google Business Profile?',['Yes','No','Not sure'])]],
  animated: ['Animated Map', [num('points','Number of locations'), sel('use','Where will it be used?',['Presentation','Social media','Website','Event or tour','Other']), sel('len','Video length',['Under 30 seconds','30 to 60 seconds','Over 60 seconds','Not sure']), sel('brand','Add logo and brand colours?',YN)]],
  photo: ['Professional Photography', [sel('event','Event type',['Wedding','Corporate event','Product launch','Seminar or conference','Academic event','Other']), txt('date','Event date'), txt('place','Location'), num('hours','Coverage hours'), sel('drone','Drone photography needed?',YN)]]
};
const EXTRAS = ['Custom tour theme or skin','Landing page','2D floor plan','Video fly-through','QR code artwork','Hosting and updates','Google Business Profile help','Bangla and English labels','Dedicated website (Infinitech)'];

const esc = s => s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const field = (f, p = '') => {
  const name = `name="${p}${f.n}" data-label="${esc(f.l)}"`, req = f.r ? ' required' : '';
  const input = f.o ? `<select ${name}${req}><option value="">Select…</option>${f.o.map(o => `<option value="${esc(o)}">${o}</option>`).join('')}</select>`
    : f.t === 'area' ? `<textarea ${name} rows="4"${req}></textarea>`
    : `<input ${name} type="${f.t}"${f.t === 'number' ? ' min="0" step="any" inputmode="decimal"' : ''}${req}>`;
  return `<label${f.t === 'area' ? ' class="full"' : ''}>${f.l}${f.r ? ' *' : ''}${input}</label>`;
};
const grid = (list, p) => `<div class="fields">${list.map(f => field(f, p)).join('')}</div>`;
const PERSON = [{...txt('name','Your name'), r:true}, {...txt('phone','Phone number','tel'), r:true}, txt('email','Email','email'), txt('company','Company')];

const host = document.getElementById('forms');
host.innerHTML = `
<form id="f-contact">
  <fieldset><legend>Send a message</legend>
  ${grid([...PERSON, sel('reason','Reason',['General question','Existing project','Partnership','Support','Other']), {n:'message', l:'Message', t:'area', r:true}])}
  <button class="btn">Prepare message</button></fieldset>
</form>
<form id="f-quote" hidden novalidate>
  <div class="progress"><i></i></div><p class="stepno" aria-live="polite"></p>
  <fieldset><legend>Which services do you need?</legend>
    <div class="picks">${Object.entries(SERVICES).map(([k,[n]]) => `<label class="pick"><input type="checkbox" name="service" value="${k}">${n}</label>`).join('')}</div></fieldset>
  <fieldset><legend>Tell us about the job</legend><div id="details"></div>
    <h4 class="group">Extras (optional)</h4><div class="picks">${EXTRAS.map(x => `<label class="pick"><input type="checkbox" name="extra" value="${x}">${x}</label>`).join('')}</div></fieldset>
  <fieldset><legend>Location and timing</legend>${grid([{...txt('district','District'), r:true}, txt('address','Address or area'), txt('date','Preferred date','date'), sel('flex','Timing',['As soon as possible','Within 2 weeks','Within a month','Flexible']), sel('budget','Budget range (BDT)',['Under 10,000','10,000 – 25,000','25,000 – 50,000','50,000 – 100,000','Above 100,000','Not sure']), sel('access','Site access hours',['Morning','Afternoon','Evening','Any time']), {n:'notes', l:'Anything else we should know?', t:'area'}])}</fieldset>
  <fieldset><legend>Your contact details</legend>${grid([...PERSON, sel('via','Preferred contact',['Phone call','WhatsApp','Email'])])}</fieldset>
  <p class="error" role="alert"></p>
  <div class="nav-row"><button type="button" class="btn alt" data-back>Back</button><button class="btn" data-next>Continue</button></div>
</form>
<div id="result" hidden><h3>Your request is ready</h3><p>Nothing has been sent yet. Send it by email, or copy it.</p><pre class="summary"></pre>
  <div class="nav-row"><button class="btn alt" data-edit>Edit</button><button class="btn alt" data-copy>Copy text</button><a class="btn" data-mail>Open in email</a></div></div>`;

tr(host);
const forms = {contact: host.querySelector('#f-contact'), quote: host.querySelector('#f-quote')};
const result = host.querySelector('#result'), tabs = [...document.querySelectorAll('[data-mode]')];
let mode = 'contact', step = 0, subject = '';
const bnd = n => document.documentElement.lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
const num2 = bnd;
const q = forms.quote, steps = [...q.querySelectorAll('fieldset')], error = q.querySelector('.error');
const chosen = () => [...q.querySelectorAll('[name=service]:checked')].map(c => c.value);

const show = m => {
  mode = m; result.hidden = true;
  for (const k in forms) forms[k].hidden = k !== m;
  tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.mode === m));
};
const go = i => {
  step = i; error.textContent = '';
  steps.forEach((s, n) => s.hidden = n !== i);
  q.querySelector('.progress i').style.width = (i + 1) / steps.length * 100 + '%';
  q.querySelector('.stepno').textContent = T('Step {a} of {b}').replace('{a}', num2(i + 1)).replace('{b}', num2(steps.length));
  q.querySelector('[data-back]').hidden = i === 0;
  q.querySelector('[data-next]').textContent = T(i === steps.length - 1 ? 'Review request' : 'Continue');
};
// Build questions for the chosen services, keeping answers already typed
const details = () => {
  const box = q.querySelector('#details'), want = chosen();
  box.querySelectorAll('[data-service]').forEach(d => { if (!want.includes(d.dataset.service)) d.remove(); });
  want.forEach(k => {
    let d = box.querySelector(`[data-service="${k}"]`);
    if (!d) { d = document.createElement('div'); d.dataset.service = k; d.innerHTML = `<h4 class="group">${SERVICES[k][0]}</h4>${grid(SERVICES[k][1], k + '.')}`; }
    tr(d); box.append(d);
  });
};
const lines = scope => [...scope.querySelectorAll('[data-label]')].filter(e => e.value.trim()).map(e => `${e.dataset.label}: ${e.value.trim()}`);
const finish = (title, body) => {
  subject = title;
  for (const k in forms) forms[k].hidden = true;
  result.hidden = false; result.querySelector('pre').textContent = body;
  result.querySelector('[data-mail]').href = `mailto:${MAIL}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  host.scrollIntoView({block:'nearest'});
};

forms.contact.onsubmit = e => { e.preventDefault(); finish('Website message', lines(forms.contact).join('\n')); };
q.onsubmit = e => {
  e.preventDefault();
  if (step === 0 && !chosen().length) { error.textContent = T('Choose at least one service.'); return; }
  const bad = [...steps[step].querySelectorAll('input,select,textarea')].find(el => !el.checkValidity());
  if (bad) { bad.reportValidity(); return; }
  if (step === 0) details();
  if (step < steps.length - 1) { go(step + 1); host.scrollIntoView({block:'nearest'}); return; }
  const blocks = chosen().map(k => [`— ${SERVICES[k][0]} —`, ...lines(q.querySelector(`[data-service="${k}"]`))].join('\n'));
  const extras = [...q.querySelectorAll('[name=extra]:checked')].map(c => c.value);
  if (extras.length) blocks.push('Extras: ' + extras.join(', '));
  blocks.push(lines(steps[2]).join('\n'), lines(steps[3]).join('\n'));
  finish('Quotation request: ' + chosen().map(k => SERVICES[k][0]).join(', '), blocks.join('\n\n'));
};
q.querySelector('[data-back]').onclick = () => go(step - 1);
result.querySelector('[data-edit]').onclick = () => show(mode);
result.querySelector('[data-copy]').onclick = async e => {
  try { await navigator.clipboard.writeText(result.querySelector('pre').textContent); e.target.textContent = T('Copied'); }
  catch { e.target.textContent = T('Select the text to copy'); }
};
tabs.forEach(t => t.onclick = () => { history.replaceState(null, '', t.dataset.mode === 'quote' ? '#quote' : location.pathname); show(t.dataset.mode); });

const pre = new URLSearchParams(location.search).get('service');
if (SERVICES[pre]) q.querySelector(`[value="${pre}"]`).checked = true;
go(0);
const fromHash = () => show(location.hash === '#quote' ? 'quote' : 'contact');
if (window.__pcHash) removeEventListener('hashchange', window.__pcHash);
window.__pcHash = fromHash; addEventListener('hashchange', fromHash); fromHash();
};
boot();
addEventListener('pclang', boot);
