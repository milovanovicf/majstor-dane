# Majstor Dane — website rebuild

## Context
Majstor Dane (current site: https://majstordane.com) is a small workshop in Serbia that hand-makes custom shoes: dance shoes (tango, Latin, standard, flamenco, character, teacher's shoes), ballet shoes, gymnastics shoes, majorette boots, folklore shoes, wedding shoes, plus men's and children's lines.

Every pair is made to order. There is no stock and no online payment. The website is a **catalog of models with photos** where a visitor picks a model and **sends an inquiry** (size, heel, colour/material, deadline). The workshop then contacts them.

The current site is an outdated WordPress + WooCommerce (WooPress theme, Slider Revolution) build. It shows a cart and "Add to cart" buttons, which is misleading because nothing is sold online. We are replacing it completely.

This is a paid client project that I (the developer) will also maintain long-term and use as a portfolio piece, so code quality, simplicity and low maintenance matter more than clever features.

## Goals
1. A modern, fast, mobile-first catalog site in **Serbian (Latin script)**.
2. A simple admin where **non-technical workshop staff** add and edit shoes, photos, prices and categories, and read and handle inquiries.
3. A good inquiry flow on every product page, plus quick-contact via phone, Viber and WhatsApp.
4. Keep the existing Google rankings. Every old URL gets a 301 redirect to its new equivalent.
5. Low running cost and low maintenance.

## Non-goals (do NOT build)
- No cart, checkout, online payments or customer accounts.
- No multi-language support for now. Keep strings centralized so English could be added later.
- No heavy animation libraries, page builders or sliders.

## Stack (decided)
- **Next.js** (App Router, TypeScript, strict mode)
- **Payload CMS 3** inside the same Next.js app (`/admin`)
- **Postgres on Neon**, region Frankfurt (`@payloadcms/db-postgres`)
- **Cloudflare R2** for media through `@payloadcms/storage-s3`, with **client-side uploads enabled** (Vercel has a request body size limit)
- **Resend** for transactional email
- **Vercel Pro**, functions region `fra1` (same region as the DB)
- Styling: Tailwind CSS. No component library unless clearly justified.
- Validation: zod
- Package manager: pnpm

Keep dependencies minimal. Before adding any package, say why and what the alternative is.

## Data model (Payload)
Admin labels in Serbian. Code, field names and slugs in English.

**Users**
- roles: `admin` | `staff`
- `staff` can: CRUD Shoes, Categories and Media; read and update Inquiries; nothing else (no users, no globals).
- `admin` can do everything.

**Categories**
- name, slug, parent (self-relation for e.g. Ženske → Tango), description (short), cover image, sortOrder

**Shoes**
- name, slug (auto from name, editable), categories (relation, many)
- gallery (array of Media, first image = cover), required alt text on Media
- shortDescription, description (rich text)
- priceFrom (EUR, number, optional), priceNote (e.g. "cena zavisi od materijala")
- options shown to the customer in the inquiry form: available heel heights, materials/colours (simple arrays the staff can edit)
- featured (boolean), sortOrder, status draft/published
- SEO: meta title, meta description (with sensible defaults)

**Inquiries** (created only by the public form, never by the public API directly)
- shoe (relation, optional, since there is also a general inquiry), name, phone, email, preferred contact (phone / Viber / WhatsApp / email)
- EU size, foot length (cm), foot width (optional), heel height, material/colour, needed-by date, message
- attachments (optional images, e.g. a foot tracing or inspiration photo; size/type limited)
- privacy consent (required), status (`new` / `in_progress` / `done` / `spam`), internal notes, createdAt
- Default admin list view: newest first, filter by status.

**Media**
- Image sizes for thumbnail, card and detail. Resize originals on upload to a sane max (~2400px long edge). Staff will upload 8 MB phone photos.

**Globals**
- SiteSettings: phone, email, address, Viber and WhatsApp numbers, working hours, social links, default SEO
- Pages content for "O nama", "Kako naručiti" (order process + how to measure feet), "Politika privatnosti". Use a simple Pages collection or globals, whichever is simpler for staff.

**Redirects**
- Use `@payloadcms/plugin-redirects` (or an equivalent simple table) and apply the redirects in Next.js middleware or `next.config`.

## Public pages
- Home: short intro to the workshop, main categories, featured models, "how ordering works" in 3–4 steps, contact CTA
- Category listing, with subcategories and a model grid
- Shoe detail: gallery, description, "cena od", inquiry form prefilled with the model, Viber/WhatsApp/phone buttons
- Kako naručiti / how to measure your feet
- O nama / radionica (workshop story, photos of the craft)
- Kontakt (map embed optional), general inquiry form
- Politika privatnosti, 404

Catalog pages are statically generated with on-demand revalidation triggered by Payload `afterChange` hooks, so the public site stays fast even if the DB is slow.

## Inquiry flow
- Server action or route handler, validated with zod on the server.
- Anti-spam: honeypot field + Cloudflare Turnstile (or a simple rate limit). No annoying captcha.
- On success: save to Payload, email the workshop (model, all fields, link to the inquiry in admin), send a short confirmation email to the customer if they gave an email.
- Clear success and error states in Serbian. The form must work well on mobile.
- Data retention: a scheduled job anonymizes or deletes inquiries older than 24 months.

## SEO
- Before launch, crawl the old site and produce a list of all old URLs → map each one to a new URL → seed the redirects.
- Metadata per page, Open Graph images, `sitemap.xml`, `robots.txt`, canonical URLs.
- JSON-LD: LocalBusiness/Organization site-wide, Product on shoe pages (no fake offers or reviews).
- Proper `alt` text everywhere. Lighthouse ≥ 90 on mobile is the target.

## Design direction
- **Modest, warm, honest craftsman workshop.** Not luxury, not chic or fashion-brand, not flashy. Should feel like a trustworthy local workshop with real skill.
- Photo-first: the shoes are the content. Generous whitespace, clean grid, consistent image aspect ratios.
- Calm neutral palette (off-white or warm light background, dark grey text) with one muted accent colour. No gradients, no glassmorphism.
- One readable sans-serif (optionally a modest serif for headings). Good contrast, large tap targets.
- Subtle interactions only (hover states, simple transitions). Respect `prefers-reduced-motion`.
- Mobile-first. Most visitors will come from phones and from Instagram/Facebook.
- Accessible: semantic HTML, keyboard navigable, labelled form fields, WCAG AA contrast.
- Headings and all copy are real text that staff can edit in the admin. No text baked into images or SVGs.
- No hero carousel. Use one strong photo.
- A sticky bottom contact bar on mobile (Pozovi · Viber · WhatsApp · Pošalji upit).

### Inspiration references (structure and content, NOT to copy visually)
- **https://www.spica-inc.jp/** (Tokyo bespoke shoemaker): same business model. Take the *structure*: a "first-time customer" guide explaining the order steps, a consistent section pattern (large heading + small label + short paragraph + link), customer stories and a gallery of finished work, photos of the craftsman at work, multiple contact channels with clear working hours, and a sticky contact bar. Do NOT take its dark, premium, moody palette, its SVG-image headings or its hero slideshow. The workshop does not do repairs, so there is no repair section.
- **https://www.crowndanceshoes.com/?p=3743** (custom dance shoes): a good model for the "Kako naručiti / how to measure your feet" page. Step-by-step, foot tracing for length and width, a reference photo, a material/colour swatch image, and an invitation to call for help. Modest, practical tone. Ignore the rest of the site (it has template leftovers).
- **https://internationaldanceshoes.com/bespoke**: a short narrative page explaining what can be customised (width, heel height, colour), with photos of custom work and a clear contact CTA. Also a good example of stating plainly that made-to-order shoes are non-returnable.
- **https://thesurgeon.com/pages/custom-shoes**: a good layout for the inquiry page. Intro → "please read" terms as bullets → form → grid of past work for ideas. Ignore its luxury positioning.
- Buenos Aires tango makers (Comme il Faut, Madreselva, Percanta): look only at product photography consistency (same background, same angle, close-ups of material). Not at their tone.

### Avoid the "AI-generated" look — this is a hard requirement
The site must look and read like it was made by a person for a specific local workshop, not generated from a template.

**Before designing anything, research this.** Search for recent discussions (design communities, Reddit, Hacker News, X/Twitter, design blogs) on what people currently perceive as "AI-generated", "AI slop" or "vibe-coded" website design and copywriting. Write a short checklist of concrete tells in `docs/anti-ai-checklist.md` with sources, show it to me, and then check every page against it before calling the page done.

Known tells to avoid as a starting point (extend this from your research):
- *Visual:* purple/indigo/blue gradients, gradient text, glassmorphism, glowing blobs; the default shadcn/Tailwind look (every element in `rounded-2xl` cards with soft shadows); a centered hero with a big headline + subheadline + two buttons; the "three feature cards with icons" row; bento grids; a decorative icon next to every heading (sparkles, generic Lucide icons); emoji in headings; identical padding and rhythm on every section; generic stock-style illustrations; fake testimonials or fake stats ("500+ happy customers") that the client never gave us.
- *Copy:* buzzwords like "elevate", "unlock", "seamless", "crafted with passion", "experience the difference", "your journey"; the "It's not just X, it's Y" construction; triplets of adjectives; overuse of em dashes; vague, inflated claims; English-style marketing copy translated into Serbian.
- *Instead:* plain, specific, slightly understated Serbian, the way the workshop owner would talk to a customer in person. Concrete facts (how long a pair takes to make, what can be customised, how to measure). Real photos of real shoes and the real workshop. Layout driven by the content and the photos, with some intentional asymmetry and variation between sections. A restrained, slightly old-fashioned craft feel is fine. Generic and polished is not.
- Do not invent any content (prices, lead times, years in business, testimonials, number of customers). Use clearly marked placeholders like `[TODO: rok izrade od klijenta]` and list them for me.

## Ops
- `.env.example` documenting every variable.
- Nightly GitHub Action: `pg_dump` → compress → upload to a separate R2 bucket. Keep 30 days. Document the restore procedure in the README and test it once.
- Sentry (or Vercel's built-in monitoring) for errors. Uptime monitor on the homepage.
- Renovate or Dependabot for dependency updates.
- README: local setup, seeding, deploy, backup and restore, how to add an admin user.
- Seed script with a few example categories and shoes for local development.

## How to work with me
- Before writing code for a milestone, propose a short plan (files, data shapes, trade-offs) and wait for my OK.
- Work in small, reviewable steps. Explain non-obvious decisions in 1–2 sentences, not essays.
- If something in this document is a bad idea, say so directly and suggest an alternative.
- If I say **"review mode"**: don't write the implementation. Give hints and point out problems, and review the code I write.
- Never commit secrets. Ask before adding paid services.

## Milestones
1. Project scaffold: Next.js + Payload + Neon + R2 working locally; Users with roles; deploy a skeleton to Vercel.
2. Collections: Categories, Shoes, Media, Globals; admin UX tuned for staff (field order, descriptions, previews).
3. Public catalog: first the anti-AI research and checklist (`docs/anti-ai-checklist.md`) and a short design direction proposal for my approval; then home, category, shoe detail, static pages and the design system (colours, type, spacing, components). Check every page against the checklist.
4. Inquiry flow: form, validation, anti-spam, emails, Inquiries admin view.
5. SEO and migration: old URL crawl, redirects, metadata, sitemap, JSON-LD; import of existing products and photos.
6. Ops: backups, monitoring, README, staff video-guide checklist; launch checklist (DNS, redirects test, Search Console).
