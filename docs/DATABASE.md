# PanoClick Admin – Database design (for the Laravel backend)

Source of truth for the mock DB is `admin/js/store.js` (`seed()`); the preview stores it in
localStorage key `pcadmin-db-v3`. Every collection below becomes a table. IDs are auto-increment
unless noted. All tables get `created_at`, `updated_at`; soft-delete (`deleted_at`) on content, clients,
invoices, txns. Money is stored as integer **paisa** (BDT ×100) in the real DB (the preview uses whole BDT).

## Content
| Table | Key fields / notes |
|---|---|
| pages | title, slug, status(draft/publish/scheduled), content (html), excerpt, template (FK templates.key), parent_id, order, seo_* (title, desc, focus kw, canonical, robots, og_image, schema json), **is_service**, **service_price**, image, revisions (see `revisions`) |
| posts | like pages + category_id, tags (pivot), author_id, publish_at |
| categories / tags | name, slug, desc |
| projects | title, slug, status, client_id, progress(0-100), stage, client_note (shown in portal), client(text), type, services json, location, completed, tags, tour_url, image, content, seo_* |
| project_files | project_id, path, is_dir, content (text) or storage_path, size, mime – a virtual file system per project (index order from `settings.projects.indexOrder`) |
| media / media_folders | file, url, folder_id, user_id, alt, caption, credit, desc, tags, noindex, size, w, h, exif json |
| menus / menu_items | location(header/footer), label, url, parent_id, order |
| testimonials, faqs | simple content tables |
| revisions | polymorphic (type,id), user_id, content snapshot, note – Git-style history, real git or table |
| templates | key, name, description, kind(page/post/project), language(blade/html/php), content, preview_image |
| redirects, log404 | from, to, code, hits, on; url, hits, last, ref |
| translations | locale, key, value |

## CRM / billing
| Table | Key fields |
|---|---|
| clients | name, url, logo, email, phone, address, notes; portal: enabled, password_hash, must_change, invited_at, last_login_at, preferred_contact |
| leads (quotation requests) | client_id?, name, email, phone, location, business, services json, status(new/contacted/quoted/won/lost), budget, timing, notes, assigned_to |
| lead_replies / invoice_replies | entity_id, author_type(staff/client), author_id, body, created_at (client portal conversation threads) |
| invoices | no (see ref format), client_id?, lead_id?, project_id?, bill_name, bill_addr, bill_tax_no, issue, due, currency, rate, items json[{name,desc,price,qty}], discount, disc_type, tax_mode(none/add_vat/add_tax/vat_incl/tax_incl), tax_rate, notes, terms, status, sent_at, **edit_log json[{at,uid,note}]**, locked |
| payments | invoice_id, date, amount, method, wallet_id, ref, kind(payment/refund) |
| messages | contact-form inbox |

**Linking rule:** quotation(lead), invoice, project and client reference each other through nullable FKs
(`lead.client_id`, `invoice.client_id/lead_id/project_id`, `project.client_id`). `linkSync()` fills the others
when one is chosen (client → bill-to name/address; invoice → its client+project+lead; project → client, first invoice).

## Accounts
| Table | Key fields |
|---|---|
| wallets ("Money sources" / Paid-from) | name, type(cash/bank/mfs/card/owner/other), opening, color, active, owner_id (users) |
| txns | date, type(income/expense/refund/transfer/investment/withdrawal), amount, wallet_id, to_wallet_id, category, party, note, receipt_path, invoice_id, project_id, client_id, recurring, **created_by, owner_id (handled-by user, must have txn_link), reviewer_id (txn_review), status(pending/verified/flagged/void), verified_by/at/note, voided** |
| tasks | title, note, type(general/txn_review/txn_verify), assignee_id, created_by, due, status(open/done), priority, txn_id, done_at |
| settings.accounts | catIn/catOut, budgets per category, recurring, **policy**: lockBefore (books closed), requireReceiptOver, requireVerifyOver, requireVerifyTypes, allowNegative, selfVerify, voidNeedsNote, payees, defaults |

## Users & access
| Table | Key fields |
|---|---|
| users | name, email, password_hash, role, avatar, status, 2fa, **txn_link, txn_review, can_verify** (booleans), extra_caps json, last_login |
| roles | key, label, caps json (`*` = all). Seed: administrator, manager, accountant, auditor, project_manager, photographer, support, editor, seo, sales, author |
| activity | t, user_id, type(security/content/settings/billing…), action, ip, ua, location, details json (before/after) |

### Capability list (`caps`)
pages, pages.publish, posts, posts.publish, media, media.delete, projects, projects.files, leads, leads.delete,
clients, portal, invoices, invoices.edit, invoices.unlock, accounts, accounts.edit, accounts.verify,
accounts.reports, accounts.export, accounts.settings, tasks, tasks.assign, analytics, seo, redirects, menus,
templates, activity, users, settings, tools. Enforce with Laravel Policies/Gates mirroring `PCA.can()`.

## Marketing / system
shortlinks (slug, url, domain_id, clicks, utm, expiry, password), short_clicks (ref, device, country, ts),
domains (host, primary, status, ssl, note), keywords, competitors, ga (cached analytics snapshots per source),
analytics_sources (see ADMIN-SPEC §Analytics), preloader, maintenance (page designer json), and singleton
`settings` groups: general, reading, permalinks, contact, integrations, email, privacy, branding, hf, invoice
(refFormat, seqReset, seqPeriod, next, tax{mode,rate,label}, lockAfterSent, mfsList[blocks], accent, bank, footer),
accounts, portal, analytics, shortener, domainSeo, ai(llms), projects, quote-form (services, budgets, questions…),
seo (general, templates, org, social, schema, sitemap, robots, breadcrumbs).
Settings = `settings(group, json)` table, one row per group (REST: GET/PUT `/api/admin/settings/{group}`).

## Round 5 additions
- **optimized** (media derivatives): media_id (FK), format(webp/avif/jpeg), w, h, size, quality, status, created_at. **Fallback rule:** the public URL helper returns the optimized file if a row exists and the file is present, otherwise the parent `media.url` (original). Deleting a row/file never breaks pages.
- **wallets**: + `icon_url`, `icon_svg` (sanitised on save). `settings.accounts.srcStyle {border,bw,pad,radius,bg,accent,iconSize}` styles all source cards.
- **media.alt** is edited in the media modal and in every image picker (writes to the media row; external URLs store `<field>Alt`).
- **settings.media**: `opt` (on, auto, formats, qWebp/qAvif/qJpeg, maxW, strip, lazy, serve picture|rewrite|cdn, keepOriginal, sizes[], skipBelowKb, skipFolders), `sec` (names keep|hash|random|enc, hashLen, paths folders|date|hash|enc, pathSalt, secret, hotlink, hotlinkAllow, signed, dedupe, svgClean), `up` (maxMb, types, dir pattern, lower, slugify, heic, exifCopyright, altFromName, disk).
- **settings.cache**: `page` (on, ttl, mobile, loggedOut, purgePublish, exclude, query), `assets` (minify, combine, defer, gzip, brotli, browserTtl, htmlTtl), `obj` (driver file|redis|memcached, host, port, prefix), `preload`, `cf` (connected, zone, account, token(encrypted), email, purgePublish, devMode, level, edgeTtl, polish, webp, minify, rocket, always, https, brotli, bypass), `last` purge time.
