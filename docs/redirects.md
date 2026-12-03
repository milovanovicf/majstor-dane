# Redirects

Old addresses keep working through **Preusmerenja** in the admin (`@payloadcms/plugin-redirects`).
An address that matches no page is looked up there (`src/app/(site)/[...unknown]/page.tsx`, and the
model and category pages for unknown slugs) and answered with a permanent redirect; anything else
gets the 404 page.

- **Status code.** Next.js answers a permanent redirect from a page with **308**, not 301. Google
  treats 308 exactly like 301 (permanent, passes signals). A literal 301 would need the lookup in
  `proxy.ts` on every request, which isn't worth it for this.
- **Trailing slash.** The old site's URLs end in `/`. Next first redirects `/x/` to `/x` (308), then
  the lookup sends `/x` to its page: two hops, both permanent.
- **Stored form.** `from` is saved as a lowercase path without domain or trailing slash
  (`normalizePath` in `src/lib/redirects.ts`), so staff can paste a full old link.
- **Slug changes.** Changing the slug of a *published* model or category creates
  `/modeli/<old> → that model` (or `/modeli/<old>`). The redirect points at the document, not the
  new slug, so it follows later renames and never chains. Saving a draft creates nothing.

## The old site (majstordane.com)

Taken from its Yoast sitemaps on 3 December 2026 (`post`, `page`, `product`, `product_cat`,
`category`, `staticblocks`). Loaded with:

```bash
pnpm payload run src/scripts/import-legacy-redirects.ts
```

The data is in `src/scripts/legacy-redirects.ts`; running the script again updates the same rows.

**Products go to their category, not to a model.** Old products were codes (Žl003, Zt005…) and the
new catalog's models are named from the photos, so no old product can be matched to a new model
without the workshop. If the workshop says e.g. "Žl003 is *Latino sandala, zlatni glitter*", change
that row in the admin to point at the model.

Left out on purpose (they 404): the theme's demo posts (`/2014/12/05/demo-post/`,
`/2014/12/05/demo-fashion/`), `/category/nekategorizovano/`, `/staticblocks/…`.

### To review

- `folklor` and *cipele za folklor – džezerice* → **Džez patike**: the only folklore product was the
  jazz shoe; there is no folklore category now.
- *Dečije* (children's) → **Muške** / **Ženske**, and the parent `/decije/` → **/modeli**: there is
  no children's category.
- *Flamenko* and *Karakterne* → **Ženske**: no such subcategories now.
- Men's *Latino / Standard / Tango* → **Muške**: one men's category now.
- Shop pages (korpa, plaćanje, moj nalog, wishlist, register) → **/modeli**.

| Old URL | New page | Category |
| --- | --- | --- |
| `/proizvod/muske-decije-md001/` | `/modeli/muske` | Muške |
| `/proizvod/muske-decije-md002/` | `/modeli/muske` | Muške |
| `/proizvod/zenske-decije-zd001/` | `/modeli/zenske` | Ženske |
| `/proizvod/zenske-decije-zd002/` | `/modeli/zenske` | Ženske |
| `/proizvod/zenske-decije-zd003/` | `/modeli/zenske` | Ženske |
| `/proizvod/zenske-decije-zd004/` | `/modeli/zenske` | Ženske |
| `/proizvod/gimnastika-gm001/` | `/modeli/gimnastika` | Gimnastika |
| `/proizvod/gimnastika-gm002/` | `/modeli/gimnastika` | Gimnastika |
| `/proizvod/gimnastika-gm003/` | `/modeli/gimnastika` | Gimnastika |
| `/proizvod/mazoret-cizme-mz001/` | `/modeli/mazoretkinje` | Mažoretkinje |
| `/proizvod/muske-latino-ml001/` | `/modeli/muske` | Muške |
| `/proizvod/muske-latino-ml002/` | `/modeli/muske` | Muške |
| `/proizvod/muske-latino-ml003/` | `/modeli/muske` | Muške |
| `/proizvod/muske-standard-ms001/` | `/modeli/muske` | Muške |
| `/proizvod/muske-standard-ms002/` | `/modeli/muske` | Muške |
| `/proizvod/muske-tango-mt001/` | `/modeli/muske` | Muške |
| `/proizvod/muske-tango-mt002/` | `/modeli/muske` | Muške |
| `/proizvod/zenske-flamenko-zf001/` | `/modeli/zenske` | Ženske |
| `/proizvod/zenske-karakterne-zk001/` | `/modeli/zenske` | Ženske |
| `/proizvod/zenske-karakterne-zk002/` | `/modeli/zenske` | Ženske |
| `/proizvod/zenske-latino-zl001/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl002/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl003/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl004/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl005/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl006/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl007/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl008/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl009/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl010/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl011/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-latino-zl012/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/tamno-boja-koze-sa-risnim-kaisem/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/proizvod/zenske-nastavnicke-zn001/` | `/modeli/zenske-nastavnicke` | Ženske › Nastavničke |
| `/proizvod/zenske-standard-zs001/` | `/modeli/zenske-standard` | Ženske › Standard |
| `/proizvod/zenske-standard-zs002/` | `/modeli/zenske-standard` | Ženske › Standard |
| `/proizvod/20697/` | `/modeli/zenske-standard` | Ženske › Standard |
| `/proizvod/zenske-tango-zt001/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt002/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt003/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt004/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt005/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt006/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt007/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt008/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-tango-zt009/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/proizvod/zenske-vencanje-zv001/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv002/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv003/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv004/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv005/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv006/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv007/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv008/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv009/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/zenske-vencanje-zv010/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/proizvod/baletske-patike-kozne-platnene/` | `/modeli/baletske-patike` | Baletske patike |
| `/proizvod/cipele-za-folklor-dzezerice/` | `/modeli/dzez-patike` | Džez patike |
| `/kategorija-proizvoda/baletske-patike/` | `/modeli/baletske-patike` | Baletske patike |
| `/kategorija-proizvoda/decije/muske/` | `/modeli/muske` | Muške |
| `/kategorija-proizvoda/decije/zenske/` | `/modeli/zenske` | Ženske |
| `/kategorija-proizvoda/folklor/` | `/modeli/dzez-patike` | Džez patike |
| `/kategorija-proizvoda/gimnastika/` | `/modeli/gimnastika` | Gimnastika |
| `/kategorija-proizvoda/mazoretkine-cizme/` | `/modeli/mazoretkinje` | Mažoretkinje |
| `/kategorija-proizvoda/muske-plesne-cipele/` | `/modeli/muske` | Muške |
| `/kategorija-proizvoda/muske-plesne-cipele/latino-muske/` | `/modeli/muske` | Muške |
| `/kategorija-proizvoda/muske-plesne-cipele/standard-muske/` | `/modeli/muske` | Muške |
| `/kategorija-proizvoda/muske-plesne-cipele/tango-muske/` | `/modeli/muske` | Muške |
| `/kategorija-proizvoda/zenske-plesne-cipele/` | `/modeli/zenske` | Ženske |
| `/kategorija-proizvoda/zenske-plesne-cipele/flamenco-zenske/` | `/modeli/zenske` | Ženske |
| `/kategorija-proizvoda/zenske-plesne-cipele/latino-zenske/` | `/modeli/zenske-latino` | Ženske › Latino |
| `/kategorija-proizvoda/zenske-plesne-cipele/tango-zenske/` | `/modeli/zenske-tango` | Ženske › Tango |
| `/kategorija-proizvoda/zenske-plesne-cipele/vencanje-zenske/` | `/modeli/vencanje` | Ženske › Venčanje |
| `/kategorija-proizvoda/zenske-plesne-cipele/standard-zenske/` | `/modeli/zenske-standard` | Ženske › Standard |
| `/kategorija-proizvoda/zenske-plesne-cipele/nastavnicke-zenske/` | `/modeli/zenske-nastavnicke` | Ženske › Nastavničke |
| `/kategorija-proizvoda/zenske-plesne-cipele/karakterne-zenske/` | `/modeli/zenske` | Ženske |
| `/kategorija-proizvoda/decije/` | `/modeli` |  |
| `/home/` | `/` |  |
| `/prodavnica/` | `/modeli` |  |
| `/contact-us/` | `/kontakt` |  |
| `/stores/` | `/kontakt` |  |
| `/korpa/` | `/modeli` |  |
| `/placanje/` | `/modeli` |  |
| `/wishlist/` | `/modeli` |  |
| `/moj-nalog/` | `/modeli` |  |
| `/register/` | `/modeli` |  |
