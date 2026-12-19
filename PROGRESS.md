# PanoClick redesign (static HTML, CSS, JS; no backend yet)
Plan doc: https://claude.ai/artifact/C9e1UXvHh4LnijbCZa4ZTD

## Sessions
1. [x] Layout, light/dark theme, Home
2. [x] Page transitions, language switcher (English only), contact footer; Virtual Tours (Real Estate 360, 3D Gaussian Splatting, Aerial 360), then Google & Maps (Street View, My Maps)
3. [x] Studio, Pricing (BDT estimates), About; commitment, compare and sample-tour sections
4. [x] Contact <-> Quotation multi-step form (frontend only: opens email or copies text); sliding menu; bottom-only toast
5. [x] Virtual Tours dropdown (6 sector pages + cost guide), Organizations, Press, sticky sidebar, back arrow
6. [ ] Legal pages, polish, mobile check, then decide backend

## Decisions
- Email: contact@panoclick.com
- Virtual tours get the most enquiries: list them first
- Hide Event Photography and Animated Map until later
- Copy ideas from panorastudio.com (do not copy text); UI reference istiakahmedsourav.com; no "Athlete" mode

## Needed from owner
- (done) Reference design received as screenshots and recording; applied
- Review every red "Keep Y/N!" note (hide all: REVIEW=False in tools/build.py)
- Real WhatsApp number (now a placeholder +880 1700-000000)
- Images load from panoclick.com; a file saved in assets/img under the same name takes over after rebuilding (tools/download-images.sh)
- Check the third-party sample tours play, and replace them with our own
- (done) GitHub repository: naiemofficial/PanoClick, preview on GitHub Pages
- Client logo files, if they are real clients

## How to edit
Pages are generated: change tools/build.py, run `python3 tools/build.py`. Do not edit the .html files by hand.

Not yet brought over: product spin and flipbook demos from the live site.
Organizations and Press hold sample entries (marked Keep Y/N!); replace with real, permitted content.

## Session 6
- [x] Social icons redone with official brand marks and colours (contact page and footer)
- [x] Seven Virtual Tours subpages rebuilt in panorastudio.com block order and item counts
- [ ] Confirm placeholder client names and sample projects (marked "Keep Y/N!")
- [x] Privacy, Payment and Terms pages (rewritten from the live policies; check wording)
- [x] Mobile menu fixed; typical shoot and delivery times added
- [ ] Next: owner review of "Keep Y/N!" notes, then decide the backend
- [x] Picture on top of every numbered card (mapping: CARD_PIC in tools/build.py); owner to review the look
- [x] Poppins (self-hosted); Font Awesome Pro icons as a small subset (assets/css/icons.css; a new icon needs the licensed package); two-column heroes with a full-width strip on Virtual Tour subpages

## Session 7 (feedback list)
- [x] Telenor font (self-hosted via tools/icons.py), handshake SVG, home page fixes, stock photos by title (STOCK/PICMAP in tools/build.py, Wikimedia Commons hotlinks; check licences and fit)

- Session 7 stage 2: Virtual Tours page and subpages (no repeated sections, quotation button only in hero/end, compact Recent views, sector list, 12 applications, contained images).
- Session 7 stage 3: Google & Maps rebuilt (zoom slider hero, Street View Trusted, benefits, applications, My Maps, direct live map, Animated Map section + process).
- Session 7 stage 4: Studio rebuilt (video hero, food-details scroll sample, dflip flipbook demos from local SVG pages, compare table, samples, demo books, Professional Photography section). dflip 2.3.58 lite is vendored in assets/vendor/dflip (GPL).

## Session 8 (panoclick screenshots, videos)
- New pages: tour-3d, tour-aerial, google-street-view, google-business-view (Google My Business), google-my-maps, animated-map, product-360, digital-menu, professional-photography.
- Google & Maps and Studio are hub pages with dropdowns; Virtual Tours dropdown gets 3D, Aerial, Street View.
- Components: tools/svc_parts.py (video hero, grid/list/carousel viewer, project popup, hub blocks, text slider); pages in tools/services.py; content notes in tools/CONTENT_NOTES.md.
- Home: new hero text/image, What we do (carousel/grid), Built for Different Businesses, Why virtual tour matters, Why choose us.
- TODO user: drop demo PDF into assets/demo/demo-restaurant-food-menu.pdf to show it in the flipbook (otherwise sample SVG pages); replace sample project names; Product 360 side video and samples are placeholders.

## Session 9
- Swiper carousels (vendored 11.1.14) with smooth grid/list/carousel switch, arrows and dots.
- Hero videos via YouTube API (`data-ytp`), container-query cover sizing, Ken Burns on image heroes, lighter overlays, full-width white header on hero pages.
- Circle-check ticks, redesigned tag tiles / feature + timeline boxes / "Why work with us for X" cards.
- Home: old hero image, 3 cards removed, commitment removed, duotone icons, new built-for images.
- Per-page fixes (3D, Aerial, GSV, GMB swiper hero + Benefits, Product 360 Sketchfab, Digital Menu PDF with CORS fallback, Photography images).
- TODO: crawl exact FAQ text for Aerial, GSV/GMB, My Maps, Animated, Product 360 (3D, Photography, Menu done).

## Session 10: fonts, About, Bangla
- Fonts: Exo 2 (Latin) and Noto Serif Bengali (Bangla), self-hosted in assets/fonts. Telenor removed.
- About page is now a text article (`.doc` / `.prose`).
- Bangla: `assets/js/i18n.js` swaps text at runtime using `assets/i18n/bn.json` (English text -> Bangla). The EN/বাং switch stores `pc-lang`. Dev placeholder strings (Client name N, etc.) are left in English on purpose.
- forms.js rebuilds on the `pclang` event; the emailed summary stays English for the team.
- To add or change a translation, edit bn.json (key = exact English text, same `<n>` tags).

## Session 11: visual quotation wizard
- forms.js: 6-step wizard (Services cards, Location with Leaflet/OpenStreetMap pin + search + district, optional floor plan upload or blank grid with numbered tripod points, per-service quick details as chips/steppers in tabs, timing/budget/add-ons, contact). Draft saved in localStorage `pc-quote`. Result: email, WhatsApp, copy, download marked plan (PNG). Files cannot be attached to mailto, so the visitor attaches them.
- Leaflet 1.9.4 vendored in assets/vendor/leaflet. Tiles from tile.openstreetmap.org, search via Nominatim (needs internet; not testable in the sandbox).
- New service: Floor plan generation (quote option + section on tour-3d.html).

## Session 12: admin panel, SEO, local images
- admin/ (index.html, admin.css, admin.js): WordPress-style panel in the site's look. Signs in with a GitHub fine-grained token (Contents: Read and write), edits data/*.json, assets/i18n/bn.json and assets/uploads/, publishes everything as one commit. Sections: Dashboard, Site settings, Quotation form (services, map provider + API key field only for providers that need one, option lists, recipients), Page content (text overrides via PCI.units in an iframe), Translations, Media, Publish, Help.
- Runtime config: assets/js/site-config.js (settings, theme, announcement, PCCFG promise), i18n.js applies data/content.json overrides, forms.js reads data/quote.json.
- SEO: canonical, Open Graph, Twitter, JSON-LD (Organization, WebSite, Service, FAQPage, BreadcrumbList), sitemap.xml, robots.txt, skip link; SITE and INDEXABLE constants in build.py. Placeholder text in build "Keep Y/N" notes still shows (REVIEW flag).
- Images: build.py localize() rewrites external images to assets/img/ext when saved; tools/fetch_images.py + .github/workflows/fetch-images.yml download them (the sandbox cannot reach those hosts). One dead image remains (i.ibb.co.com on Home).

## Session 13 – Admin panel (design only)
- Old GitHub-token admin removed. New front-end-only admin in `admin/` (open `admin/index.html`, any sample login, e.g. contact@panoclick.com).
- All data goes through `window.API` in `admin/js/store.js` (localStorage mock). **Laravel swap point:** replace `call()` with fetch to `/api/admin/{res}` (REST: list/get/create/update/delete + singleton GET/PUT). Resource names match the data keys (pages, posts, media, leads, users, roles, redirects, seo, settings, quote, menus...).
- Screens: dashboard, pages/posts editor (rich text + Yoast-style SEO/readability/social/advanced/schema tabs, SERP preview, JSON-LD), categories/tags, tours/clients/testimonials/FAQs, media, quotation inbox (+detail, messages, reports), quotation form settings (services, map provider with API-key field only when needed, options, notifications), menus drag builder, branding, header/footer, announcement, SEO (overview, templates, webmaster tools, local business, social, schema, sitemap + robots, redirects, 404, keywords, competitors, tools), translations, users/roles/profile, settings (7 pages), tools.
- `tools/make_admin_seed.py` regenerates `admin/data/seed-pages.js` from built pages.
- TODO: main-site SEO overhaul (keyword-driven titles/descriptions, richer JSON-LD), dead ibb.co image on home, crawl remaining service-page FAQs.

## Session 14 — admin design round 2
- Admin font Inter + self-hosted Font Awesome Free; CodeMirror (Dracula/Light), JSZip, exifr, lottie, qrcode vendored in `admin/vendor/`.
- Pages/posts: Text + Code editor, extensionless URLs, git-style revisions (compare/restore), dashed child pages, password field with eye.
- Projects (replaces Tours): file manager sandboxed to project folder, URL modes (folder/subdomain), Quotation linking both ways.
- Media: folders, bulk select, filters, upload (original/optimised), detail modal with EXIF/map. `PCC.imgField` (Media/URL) used everywhere.
- Quotation merged (All requests + Settings tabs); multi-level menu builder; avatars; Activity log; Link domains; AI integration; email test; site-health accordion; competitor fields; preloader; short links (dashboard, dedicated domains).
- DB key `pcadmin-db-v2`. `tools/build.py` now emits Yoast-style `sitemap_index.xml`, `page-sitemap.xml`, `main-sitemap.xsl`.
- Laravel backend NOT started: waiting for user confirmation that design is finished.

## Session 15 — admin round 3
- Fixes: image source buttons, project Files > Upload/Preview, client select, full-width layout, Blade code mode + auto indent, maintenance page designer, short-link alias works on every domain (/go/ on main/linked, none on dedicated).
- New: Invoices (editable template from a reference layout, payments/refunds sync to Accounts, link to project/quotation), Accounts (dashboard, transactions, wallets, reports, budgets), Clients + client portal (auto temp password when assigned, preview as client, optional features), Google Analytics connection + overview. DB key now `pcadmin-db-v3`.
- Laravel still NOT started: waiting for user confirmation.


## Session 16 (round 4 – design)
- Blue-led chart palette (--c1..--c8); green/red only for meaning.
- Accounts rewritten (money sources, verification policy, reports + export), Tasks page, roles/caps (accountant etc.), user flags.
- Analytics: multi-platform Sources & sync (GA4, GTM, Search Console, Meta, Clarity, TikTok, LinkedIn, Bing, YouTube, custom), redesigned overview, shared `PCC.rankList`.
- Appearance → Templates manager (+ Languages per post type); page Template field is fed from it.
- Client form: Profile / Portal access (enable, reset password, reset link, force change, sign out) / Linked items / Notes.
- Quotation and invoice conversation threads (client replies in portal preview, staff replies in lead/invoice pages).
- Role gating: invoices.unlock, projects.files, clients.
- docs/ folder: DATABASE.md, WORKFLOW.md, ADMIN-SPEC.md (keep updated every round).
- Waiting for owner confirmation that design is finished before starting Laravel.
