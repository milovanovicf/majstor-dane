# Analytics

**Vercel Web Analytics** (`@vercel/analytics`): no cookies and no personal data stored, so the site
needs no cookie banner. `<Analytics />` is in `src/app/(site)/layout.tsx`, so the admin isn't
counted. Nothing is sent in development.

## Setup

1. Vercel → project → **Analytics** → *Enable*. Page views start with the next deployment.
2. Custom events (below) need the **Pro** plan; on Hobby, `track()` calls are dropped and only
   page views are recorded. Pro allows 2 properties per event, and every event here has one.

To switch to Plausible instead (custom events on every plan, ~€9/month, EU-hosted): replace
`<Analytics />` with Plausible's script and the body of `trackEvent` in `src/lib/analytics.ts`
with `window.plausible(name, { props })`. Nothing else calls the provider.

## Events

All events go through `trackEvent()` in `src/lib/analytics.ts`.

| Event | Property | When |
| --- | --- | --- |
| `inquiry_submitted` | `source`: `model`, `kontakt` or `kako-naruciti` | The inquiry form was sent successfully (the server accepted it). |
| `phone_click` | `page`: the path | Any `tel:` link: header, footer, bottom bar, Kontakt, model page, mobile menu. |
| `viber_click` | `page` | Any `viber://` link. |
| `whatsapp_click` | `page` | Any `wa.me` link. |

- `source: model`: the form on a model's page.
- `source: kako-naruciti`: Kako naručiti has no form of its own, so this is the Kontakt form sent
  by someone who came to Kontakt straight from Kako naručiti (client-side navigation).
- `source: kontakt`: the Kontakt form otherwise.
- The click events come from one listener (`src/components/AnalyticsEvents.tsx`), so a new phone or
  Viber link anywhere on the site is counted without extra code.
- A tap is counted when the link is followed, not when the call or chat actually happens.
