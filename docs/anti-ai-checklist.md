# Anti-AI checklist

Every public page is checked against this list before it is called done. A single
item is weak evidence on its own (all sources agree on that); what reads as
"generated" is several of them together, so the goal is zero, not "few".

Researched 2026-12-02. Sources at the bottom; numbers in brackets point to them.

## Layout

- [ ] No centred hero with headline + subheadline + two buttons. The home page
      opens on one real photo with text set beside or below it, left-aligned. [2][4][5]
- [ ] No pill/capsule badge above a heading ("Ručni rad · od 19XX"). [2][4]
- [ ] No row of three (or six) identical cards with an icon, a title and two
      lines of text. [2][4][5]
- [ ] No bento grid.
- [ ] Not every section in a rounded box. Most sections sit on the page
      background; a box only where it groups something (the inquiry form). [3][5][7]
- [ ] Section rhythm varies: not the same padding, width and heading size every
      time. Photos decide the layout of a section. [6]
- [ ] No statistics banner ("500+ zadovoljnih kupaca", "20 godina iskustva")
      unless the client gave the number. [2]
- [ ] Numbered steps only where the content really is a sequence (ordering,
      measuring feet), and then as plain text, not as icon cards. [2]
- [ ] No uppercase letter-spaced labels on every section. One small label style
      at most, used sparingly. [2]

## Visual style

- [ ] No gradients anywhere: backgrounds, text, buttons. [2][4][5][7]
- [ ] No glass/blur panels, glowing blobs, coloured or glowing shadows. [2][7]
- [ ] No purple, indigo or violet. The accent is one muted warm colour. [2][4]
- [ ] Not dark mode by default. [2]
- [ ] Border radius is small (0–4px) and consistent with the photos, not
      `rounded-2xl` everywhere. Shadows: none, or one flat border instead. [3][5][7]
- [ ] No coloured accent stripe on cards. [2]
- [ ] Fonts are not the generated-site defaults: Inter, Geist, Space Grotesk,
      Instrument Serif, Syne, Fraunces. [2][4][5][7]
      *Exception: Fraunces was chosen deliberately on 2026-12-02 (weight 500,
      soft, no italics); see `docs/decisions.md`.*
- [ ] Type sizes come from a deliberate scale, not Tailwind's default steps
      used one after another. [1]
- [ ] No decorative icon next to every heading; no Lucide "sparkles", no emoji in
      headings, navigation or buttons. Icons only where they carry meaning (phone,
      Viber, WhatsApp). [2][7]
- [ ] No stock photos, no AI images, no generic illustrations. Only the
      workshop's own photos; a missing photo is a marked placeholder, not a stock
      fill-in. [5][8]
- [ ] Product photos share one aspect ratio and crop; text is never baked into
      images.

## Copy (Serbian)

- [ ] No puffery or "significance" words: *jedinstven*, *vrhunski*,
      *savršen*, *besprekoran*, *nezaboravan*, *spoj tradicije i modernog*,
      *svedočanstvo*, *ključnu ulogu*. Serbian equivalents of the English list in [6]. *(Serbian list: own judgement, no source found for Serbian marketing copy.)*
- [ ] No translated English marketing: *Dobrodošli u svet…*, *Otkrijte…*,
      *vaše putovanje*, *iskustvo*, *strast prema…*, *kreirano sa ljubavlju*,
      *podignite na viši nivo*. [6][9]
- [ ] No "Nije samo X, već Y" / "Ne radi se o X, nego o Y". [6][10]
- [ ] No reflexive triplets of adjectives or nouns ("udobne, elegantne i
      izdržljive"). Two, or one, or a concrete fact instead. [6]
- [ ] Em dash (—) rare. Serbian uses the spaced en dash ( – ) anyway; prefer a
      full stop. [6][10][11]
- [ ] Serbian typography: quotes „ovako", sentence case in headings (not English
      Title Case), decimal comma, `15.000 RSD`. [6]
- [ ] No vague claims or vague attributions ("kupci kažu", "stručnjaci
      preporučuju"). Every claim is something the workshop can back up. [6][8]
- [ ] No hedging filler ("može vam pomoći da…", "potencijalno"). [3][9]
- [ ] Headings say what the section contains ("Kako se meri stopalo"), not a
      slogan ("Savršeno pristajanje počinje ovde"). [3]
- [ ] Copy sounds like the owner talking to a customer at the counter: short
      sentences, *vi* form, concrete facts (what can be changed, how to measure,
      how long it takes).
- [ ] Nothing invented: no prices, lead times, years, counts or testimonials
      the client did not give. Missing facts are `[TODO: …]` placeholders and are
      listed in the PR.
- [ ] No chatbot leftovers: "Nadamo se da vam je ovo pomoglo!", "Slobodno nas
      kontaktirajte za bilo kakva pitanja!" as a reflexive sign-off. [6]

## Quality (generated sites tend to skip these) [8]

- [ ] Text contrast meets WCAG AA, including grey secondary text and text on
      photos.
- [ ] Visible focus states, real `<label>`s, keyboard order makes sense.
- [ ] Hover/transition effects are small and turned off under
      `prefers-reduced-motion`.

## Sources

1. "How to detect AI slop in your design", ux-skill wiki (GitHub). https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design
2. Adrian Krebs, analysis of 500 Show HN landing pages (Apr 2026): gradients 28%, default shadcn 23.5%, centred title 23.5%, always-dark 20.3%, icon-card grid 20.1%, glass 17.1%, "AI fonts" 15.8%, stats banner 12.2%, purple CTAs 10.7%… https://www.adriankrebs.ch/blog/design-slop/ , summarised by GIGAZINE: https://www.gigazine.net/gsc_news/en/20260423-design-slop
3. 925 Studios, "AI Slop Web Design: Complete Guide…" (2026; agency blog, its statistics not verified). https://www.925studios.co/blog/ai-slop-web-design-guide
4. 925 Studios, "AI Slop Fonts and Gradients". https://www.925studios.co/blog/ai-slop-design-tells
5. "Ask HN: How can you tell a site/app is vibe coded?" https://news.ycombinator.com/item?id=49290499
6. Wikipedia, "Signs of AI writing" (WikiProject AI Cleanup advice page): puffery, rule of three, negative parallelisms, em dashes, title case, vague attributions, -ing analyses. https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
7. "How to Stop Your Vibe Coded Website From Looking AI Generated" (Notion guide). https://app.notion.com/p/How-to-Stop-Your-Vibe-Coded-Website-From-Looking-AI-Generated-3a264170dad0804eb2f2ef31591e60ab
8. thoughtbot, "Your vibe coded website is going to get you fined" (contrast and accessibility failures). https://thoughtbot.com/blog/your-vibe-coded-website-is-going-to-get-you-fined ; on photos and trust: BrightLocal, https://www.brightlocal.com/guides/local-content (note: NN/g found no trust drop from AI hero images in one test, https://nngroup.com/articles/ai-generated-images ; we avoid them anyway because the brief requires real photos)
9. InfoMedia, "Dangers of using AI photos & copy on your website" (generic, unspecific copy). https://infomedia.com/blog/dangers-of-using-ai-photos-copy-on-your-website/
10. Vreme, "Test modernog doba: kako da prepoznate ChatGPT tekst" (fraze, klišei, izbegavanje stava, ublažavanje). https://vreme.com/mozaik/test-modernog-doba-kako-da-prepoznate-chatgpt-tekst/
11. Rolling Stone, "Are em dashes really a sign of AI writing?" (weak signal alone). https://www.rollingstone.com/culture/culture-features/chatgpt-hypen-em-dash-ai-writing-1235314945/
