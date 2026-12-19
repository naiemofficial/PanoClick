# Admin feature spec & decisions log

Menu: Dashboard, Tasks, Content (Posts, Pages, Projects, Media), Business (Quotation, Invoices, Accounts, Analytics),
Site (Appearance, SEO, Short links, Translations), System (Users, Settings, Tools).

## Design decisions
- Theme: brand blue `#245fe7`, Inter, light/dark. **Charts use a blue-led muted palette** (`--c1..--c8`: blue,
  periwinkle, sky, indigo, navy, teal-blue, light blue, steel) – no candy colours. Green/red only for meaning
  (income/ok, expense/overdue).
- iOS-style fields: filled inputs, 4px focus ring, round checkboxes/radios, green switches, centred icons.
- Reusable components: `PCC.combo` (searchable select/free text), `PCC.linkSection` (client/quotation/project/invoice
  linking + Sync), `PCC.imgField` (Media/URL, horizontal), `PCC.codeEditor` (CodeMirror + Blade), `PCC.rte`.
- "Paid from" = Accounts → Settings → Money sources. "Invoice theme matches admin theme" = brand accent + Inter.
- Invoice paper stays white for printing; MFS blocks are configurable (bg, border, image, size) in invoice settings.

## Done (design)
Rounds 1–3: image source buttons, project files tabs/preview, short-link alias rule, maintenance designer, invoices,
accounts, clients/portal, GA. Round 4: linking section, invoice rework (ref format, lock/log, tax, MFS, barcode),
upload progress, iOS fields, tab icons, accounts rewrite (sources, verification, reports+export, policy), tasks,
roles/caps (accountant etc.), blue chart palette.

## Remaining design (see PROGRESS.md)
Analytics sources + overview redesign, Templates manager + per-post-type languages, client-form portal tools and
portal preview (replies), role gating on remaining buttons, final visual QA. **Do not start Laravel until the owner
confirms the design is finished.**

## Round 4 additions (done)
- **Analytics sources** (`settings.analytics.sources[id] = {connected, account, vals, freq, dash, lastSync}`): ga4, gtm, gsc, meta, clarity, tiktok, linkedin, bing, youtube, custom webhook/CSV. Tag-only sources (GTM, LinkedIn) just inject IDs. Backend: one queued sync job per source; tokens encrypted.
- **Templates** table + `settings.codeLangs {page,post,project,custom[]}` limits the languages of the raw-code editor per post type; page Template select reads `templates` (kind=page).
- **Client portal**: `clients.portal {enabled,tempPass,mustChange,invited,lastLogin,notify,download}`; actions: enable/disable, reset password, send reset link (60 min), force change, sign out everywhere, view as client.
- **Threads**: `leads.thread[]` and `invoices.thread[] = {by:'staff'|'client', name, t, body}` (table `thread_messages(entity_type, entity_id, ...)` in Laravel). Client replies notify staff if `portal.notify`.
- Gating: `invoices.unlock`, `projects.files`, `clients`, `templates`, `analytics`.

## Round 5 additions (done)
Invoice header/barcode per reference; editor = form left + sticky live preview right; `.tbl` base styles fixed (was unstyled); money-source icons (image/SVG) + global look; collapsible sidebar (state in localStorage), fixed logo ratio, new Tools icon; tinted sub-tabs (child of main tab); Media → Library / Optimization / Optimized files / Settings; Tools → Caching & Cloudflare; alt text in all image pickers; iOS premium layer (glass bars, spring modals/bottom sheets on phones, banner toasts, haptic tick, press states).
