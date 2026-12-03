# Decisions

Changes to `brief.md` agreed with the client developer. Newest last.

## 2026-12-02: before Milestone 1

1. **Media uploads.** Client-side uploads to R2 stay on. Payload 3.94 downloads a client-uploaded file back from storage and runs `sharp` on it, so the 2400px resize and the image sizes still happen. To be confirmed with a real 8 MB phone photo on Vercel. Fallback: shrink to 2400px in the browser before upload and turn client uploads off.
2. **Inquiry attachments** hit the same 4.5 MB Vercel body limit. Solve in M4: browser-side shrinking or direct-to-R2 signed upload.
3. **Redirects.** Not looked up in middleware (a DB query per request). Old WordPress URL patterns become 301 rules in `next.config`; one-off redirects live in the redirects table and are checked only when a route would 404 (`permanentRedirect`, a 308, which Google treats like a 301).
4. **Backups** also copy the R2 media bucket nightly, not only the database.
5. **Migrations.** Local dev uses Payload's schema push. Production runs `payload migrate` during the Vercel build over the direct (unpooled) Neon connection; the app uses the pooled one.
6. **Static pages** (O nama, Kako naručiti, Politika privatnosti) are globals, not a Pages collection. To confirm in M2.

## Milestone 1

- The first user ever created becomes `admin` automatically; after that only an admin can set roles. The last admin can't be demoted or deleted.
- `NEXT_PUBLIC_SERVER_URL` becomes Payload's `serverURL`, and the admin then accepts its login cookie only from that exact origin. Locally: leave it empty. Production: the canonical domain, with `www` redirected to it in Vercel. Previews: leave it empty, since preview URLs change per deploy.
- Node is pinned per project through pnpm `devEngines.runtime` (24.23.0, as Payload 3.94 needs ≥ 24.22.3). pnpm downloads it; no system Node change needed.

## Milestone 2

- **Staff edit only the catalog** (models, categories, photos; inquiries from M4). Page copy, contact details and default SEO are changed by the developer in code. This replaces decision 6 and the brief's SiteSettings and page globals: there are no globals.
- **Shoes use Payload drafts** (Sačuvaj nacrt / Objavi), max 10 versions per model, instead of a `status` field. The public API sees published models only. A model can be saved as a draft without photos or a category, but not published.
- **Gallery** is one sortable `upload` field with `hasMany`; the first image is the cover. Heel heights and materials are `text` fields with `hasMany` (type, Enter).
- **Categories** have at most two levels. A parent must be top-level, and a category with subcategories can't get a parent.
- **Slugs** use Payload's built-in `slugField` with our own transliteration (č/ć→c, š→s, ž→z, đ→dj); the default drops those letters.
- **SEO** is a plain `meta` group (title, description), no plugin. Empty means the page falls back to name and short description.
- **Prices are stored in RSD** (whole dinars in `priceFrom`), not EUR. A conversion rate for showing other currencies comes later; the stored value stays RSD.
- The admin "preview" button waits for M3, when the public URLs exist.

## Milestone 3

- **Design direction** approved: warm off-white `#F5F1E8`, text `#2B2824`, secondary `#6B635A`, one oxblood accent `#7A3B2A`, `#D9D1C3` lines instead of shadows, no dark mode. Source Sans 3 for text, Literata for headings, self-hosted via `next/font`. Corners 0–2px. Every page is checked against `docs/anti-ai-checklist.md`.
- **URLs:** `/modeli` (all categories), `/modeli/<slug>` (a category, subcategory or model), `/kako-naruciti`, `/o-nama`, `/kontakt`, `/politika-privatnosti`. Categories and models share one prefix so the address matches the menu ("Modeli"); models stay flat, not under their category, because a model can be in several categories and its address must not change when it moves. A slug is therefore unique across both collections (checked in `src/fields/slug.ts`). Until 2026-12-03 categories were at `/katalog/<slug>`; those 308 to `/modeli/<slug>` (`next.config.ts`).
- **Contact details** come from the old site's Kontakt page. Viber and WhatsApp use the mobile number until the client confirms.
- **Revalidation:** catalog pages are prerendered. Any published change to a model, category or image calls `revalidatePath('/', 'layout')`, so every page rebuilds on its next visit. Draft-only saves don't. Simpler than tracking which page shows which model, and cheap at this catalog size.
- **Images** use the sizes Payload makes on upload (`<img srcset>`), not `next/image`, so there are no Vercel image-optimization charges.
- **Admin preview** (`/preview?id=…`) checks the Payload login cookie instead of a shared secret, then turns on Next.js draft mode.
- **Unknown URLs** go to a catch-all route that returns the site's 404. M5 adds the redirect lookup there.

## Milestone 4

- **Inquiries are sent by email only, not saved.** No Inquiries collection, admin view or 24-month deletion job. This replaces the brief's Inquiries model; the workshop answers by phone and Viber anyway, and the site holds no personal data. The email to the workshop is sent before the success message shows; if Resend fails, the customer sees the phone, Viber and email instead. `Reply-To` is the customer's address, and the subject names the model and size.
- **Photos go in the email as attachments**, never stored. The browser shrinks them to 1600px before upload (Vercel's 4.5 MB request limit, server-action limit set to 4 MB); the server re-encodes them with `sharp`, which also removes location data. At most 3.
- **Anti-spam:** a hidden honeypot field and a minimum fill time. Bots get the success message and nothing is sent. No Turnstile and no rate limit until spam shows up; a rate limit would need storage we no longer have.
- **Customer confirmation** is fixed text plus the model name, sent after the response (`after()`), so the form can't be used to send spam to other addresses. Its failure is only logged.
- **Resend** through its HTTP API with `fetch`, no SDK. Without `RESEND_API_KEY` emails are printed to the console, except in Vercel production, where that would lose inquiries. Before launch the client's domain needs Resend's DNS records; until then tests use `onboarding@resend.dev`, which delivers only to the Resend account's own address.
- **Map** on Kontakt is an OpenStreetMap embed, not Google Maps, which sets cookies the privacy page says we don't use.

## Redesign (2026-12-02)

- **Home page direction "D"** chosen from four drafts: the workshop look (paper, ink, oxblood, the stamp and stitched seams) with the dance heel drawing. Order: models and weddings first, then how the shoes are made, the newspaper story, what is made to measure, and ordering. The category grid was dropped from the home page because the models section already shows the range.
- **Fonts replace Source Sans 3 and Literata:** Fraunces (headings, variable with `opsz` and `SOFT`), Work Sans 400/500 (text), IBM Plex Mono 500 (labels). Fraunces is on the anti-AI checklist's list of generated-site defaults; the client chose it anyway, used at weight 500 with a soft setting and no italics. Rules and the type scale are in `CLAUDE.md`.
- **Font payload:** about 324 KB downloaded on the home page (Fraunces ≈ 221 KB of that, because the variable file carries the whole weight range plus both axes). Work Sans 400 and 500 are the same file, downloaded once.
- **No self-measuring.** The workshop doesn't take measurements customers make themselves, so the "Kako se meri stopalo" section and the foot length/width fields in the inquiry form are removed. The form asks for the shoe size (EU) only.
- **"20 godina u radionici"** on the home page is the client's own "about 20 years"; the founding year is still a TODO.
- **Photos on the home page** are picked by file name in `src/content/site.ts` (`home.photos`, `home.process`) and loaded from the media library. On a database without those files the page shows grey placeholders.
- **Footer** is the oxblood contact band on every page (phone, Viber, WhatsApp, address, hours, email, inquiry button); `ContactDetails` is gone.
- **Header** is sticky, and "Modeli" opens a menu of categories and subcategories (on hover with a mouse, on the arrow button for touch and keyboard; Escape closes it).
- **Logo and headings, revised:** no vector logo exists (the Drive export has only a 485×104 PNG), so the wordmark is set in Pinyon Script, chosen over Great Vibes and Imperial Script. Fraunces loses its soft setting and uses higher optical sizes for a finer, more formal look. Cormorant Garamond was compared on the home page; the client picks.
- **Logo, final:** the client's original logo PNG replaces the Pinyon Script wordmark and the round stamp in header and footer; the script font is no longer loaded. All headings use one weight and optical size. The home hero text goes back to the full-width padding, and the wedding section (now "Sandale za venčanje") gets a photo carousel.
- **Script headings:** the client found Fraunces too modern and asked for the logo's style in the main headings. h1/h2 are set in Great Vibes (Pinyon Script is closer to the logo but breaks on Š, Č, Ž). The wedding section keeps one bride photo on the left; the carousel of wedding models moved to the right.
- **Script, narrowed:** the client's rule: script only for the logo (an image) and the home hero line; all other headings in Fraunces. The Modeli category names stay in Fraunces because the script's Ž caron floats too high.
- **Photo storage for now: Vercel Blob** (2026-12-03). R2 needs a card on Cloudflare, so the photos live in a public Vercel Blob store (free on the Hobby plan) until launch. The adapter switches on with `BLOB_READ_WRITE_TOKEN`; setting `S3_BUCKET` switches to R2 instead. `src/scripts/copy-to-production.ts` copies the local catalog to the live site.
- **Accent and buttons** (2026-12-03): the client dropped the brick red for a dusty rose, #8E4B55, picked from three variants (#9A5560 lighter, #8A5259 more muted); it passes AA both ways on paper. The primary button is a rose fill with light text (the sand fill looked disabled); the secondary is outlined in ink.
- **Inquiry form, required fields** (2026-12-03): the phone is required and comes first; the e-mail is optional, and the confirmation is sent only when one is given. Inquiries are still only emailed, so there is no collection or migration to change.
- **Kontakt** (2026-12-03): the footer there is only the bottom row, since the page already shows the phone large. The map is drawn with Leaflet so only its tiles are toned; the iframe could only be filtered as a whole.
- **Mobile header** (2026-12-03): below 768px the header is one 60px row, the logo and a burger-icon menu button (labelled "Meni" for screen readers) that opens a full-screen panel (links, the model categories under "Modeli", phone, Viber, WhatsApp, address, hours). The header slides away while scrolling down and comes back on scrolling up. The desktop nav is unchanged from 768px up.
- **Bottom bar on phones** (2026-12-03): two buttons, "Pozovi" and "Pošaljite upit" (the model's own form on a model page, Kontakt elsewhere). Viber and WhatsApp moved to the mobile menu, the footer and Kontakt. The bar appears after the home hero (300px elsewhere), steps aside while the footer or the model page's form is on screen, and is not shown on Kontakt.
- **Kako naručiti** (2026-12-03): the steps are text only (photos beside some steps were tried and dropped as inconsistent). "Česta pitanja" lists five questions whose answers are TODOs for the client; on the live site (`VERCEL_ENV=production`) only answered questions show, so the section stays hidden until one is answered. The "Niste sigurni koji model?" box is removed, since the footer already has the phone, Viber, WhatsApp and the inquiry button, and so is the out-of-town note, since the questions cover the number of visits and shipping.
- **One footer** (2026-12-03): every page, Kontakt included, has the same full footer; the compact footer is gone.

## SEO, transitions and motion (2026-12-03)

- **Titles:** "%s · Majstor Dane, Beograd" from the layout. A title written in the admin is the whole title (the counter measures what Google shows). Fallbacks: a model is "Naziv · Kategorija", a subcategory "Latino, ženske".
- **SEO fields** come from `@payloadcms/plugin-seo` (title, description, image, with its length counter and "generate" buttons that fill in the fallback). Models and categories get an SEO tab; the fixed pages, whose text is code, get one global, "Stranice (SEO)". The old `meta.title`/`meta.description` columns are the plugin's, so nothing written there was lost.
- **No SiteSettings global:** the workshop's name, address, hours and phone stay in `src/content/site.ts`, and the ShoeStore JSON-LD reads them from there. Hours there now also carry `opens`/`closes`/`dayOfWeek`.
- **Product JSON-LD** has an `AggregateOffer` only when "Cena od" is filled in; no ratings or reviews.
- **Redirects:** see `docs/redirects.md`. They are 308, the status Next.js gives a permanent redirect from a page; Google treats it like 301.
- **Analytics:** Vercel Web Analytics, see `docs/analytics.md`. Custom events need the Pro plan.
- **Fonts:** Great Vibes (the home hero line only) is no longer preloaded, so it doesn't compete with the largest paint on other pages. IBM Plex Mono stays preloaded: left out, its late swap shifted the home hero text.
- **Motion:** photo fade-in, card hover (1.03, rose underline, mouse only), menu and bottom bar entrance, and the photo morph; the rules are in `CLAUDE.md`. Browser back doesn't morph (React renders a popstate navigation synchronously to keep the scroll position).
