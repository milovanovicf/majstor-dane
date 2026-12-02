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
- **URLs:** `/katalog` (all categories), `/katalog/<slug>` (category or subcategory), `/modeli/<slug>`, `/kako-naruciti`, `/o-nama`, `/kontakt`, `/politika-privatnosti`.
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
