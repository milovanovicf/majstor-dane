@AGENTS.md

## Design direction

Chosen 2026-12-02 (home page direction "D": the workshop, with a dance heel drawing). Decisions and
reasons are in `docs/decisions.md`; every public page is still checked against
`docs/anti-ai-checklist.md`.

**Colours** (`src/app/(site)/globals.css`): page `paper #f3eee4`, raised `card #fbf8f2`, text
`ink #2a2521`, secondary `muted #6d6359`, one accent `accent #8e4b55` (stara ruža, a muted dusty
rose; `accent-strong #7a3d47` for its hover), rules `line #d6ccbb`, the footer background
`sand #dfd5cc`. The accent is used for small text accents (eyebrows, numerals, the active-nav
underline, the stitch, the heel drawing) and as the primary button's fill; nowhere else, and never
hardcoded. Rose on paper and paper on rose are 5.5:1 (AA). Dark bands use `ink`. No gradients, no
shadows, corners 0–2px.

**Fonts** (`src/app/(site)/fonts.ts`, `next/font/google`, `latin` + `latin-ext`,
`display: 'swap'`). Only these four families exist on the site:

- `font-script`: **Great Vibes** 400, a copperplate script in the manner of the logo (the logo
  itself is an image, probably Edwardian Script ITC). Only for the home hero line (`h1` with
  `font-script`); the `.font-script` rule at the end of `globals.css` sets weight, no tracking and
  `font-size-adjust`. Never for other headings, body, buttons or navigation, and not for the
  Modeli category names: its capital Ž (and Š, Č) carons sit too high. No second script.
- `font-display`: **Fraunces** for every heading except the hero line, list terms and big numerals. Variable,
  `opsz` axis only (SOFT at its default 0; no WONK, no italics); every `font-display` element uses
  weight 500 and `opsz` 72.
- `font-body`: **Work Sans** 400 and 500. Use `font-medium` for emphasis; never `font-semibold` or
  `font-bold` (those weights aren't loaded and would be faked).
- `font-mono`: **IBM Plex Mono** 500 only, through the `.label` class (small, uppercase,
  letter-spaced). Sparingly: an eyebrow above some section headings (not all), model meta lines
  (category · od price), category counts. The header phone number is a small secondary button.

**Buttons:** one set of classes in `globals.css`. `.button` is the primary (rose fill, paper text,
`accent-strong` on hover) and is always the stronger of the two on a page;
`.button button-secondary` is outlined in ink; `.button-sm` is the smaller size. No one-off
button styles.

**Focus:** one ring for every link, button and field, `:focus-visible` only (never `:focus`): rose,
2px, offset 2px; paper on `bg-ink` bands.

**Type scale** (Tailwind tokens; use only these, no `text-[…]` sizes):

| Token | Size | Line height | Use |
| --- | --- | --- | --- |
| `text-display` | clamp(2.75rem → 5.5rem) | 1.03, tracking −0.012em | home h1, big numerals (order steps, phone) |
| `text-h1` | clamp(2.2rem → 3.5rem) | 1.07, −0.008em | page h1, feature headings |
| `text-h2` | clamp(1.75rem → 2.6rem) | 1.12, −0.004em | section headings |
| `text-h3` | clamp(1.3rem → 1.55rem) | 1.2 | sub-headings, list terms |
| `text-body-lg` | 1.25rem | 1.55 | intros, lead paragraphs |
| `text-body` | 17px → 18px | 1.6 | running text (the default) |
| `text-small` | 0.9375rem | 1.5 | captions, hints, breadcrumbs |
| `text-label` | 0.75rem | 1.4, +0.09em | via `.label` only |

Paragraphs are capped at 65ch in the base styles.

**Logo:** the client's original copperplate PNG (`public/logo.png`, 485×104, no vector exists),
shown through `<Logo>` as a CSS mask so it takes the text colour; header and footer only. No
script font, no stamp.

**Patterns:** the saddle-stitch seam between sections (`Stitch`) and the
heel line drawing (`HeelProfile`) in `src/components/marks.tsx`; models on `card` plates with the
name in Work Sans 500 and a mono meta line; links underlined with an offset; the active navigation
item underlined, never boxed; the header is sticky; product photos (model cards,
category thumbnails) zoom to 1.03 on mouse hover inside their frame (`<Photo zoom>`), and a card's
name underlines in rose; other photos don't zoom.

**Motion** (all of it; add nothing else): photos fade in on load (300ms, not the priority photo);
the card hover above; the mobile menu and the bottom bar slide and fade in (200ms); a model's photo
morphs between its card and its page (view transition, 300ms ease-out, `ShoePhotoTransition`). No
scroll-triggered reveals, parallax, counters or animation libraries. With reduced motion there are
no transforms and no morph: content just appears.
