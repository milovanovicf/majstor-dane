/**
 * Every product, category and page URL in the old site's sitemaps (majstordane.com, Yoast,
 * fetched 3 December 2026), and where it goes on the new site. `category` is a category slug;
 * `path` a fixed page. Old products were codes (Žl003…) that don't correspond to the new models,
 * so each goes to its category. Demo posts, "staticblocks" and the empty blog category are left out:
 * they 404.
 */
export type LegacyRedirect = { from: string; category: string } | { from: string; path: string }

const products: [string, string][] = [
  ['muske-decije-md001', 'muske'],
  ['muske-decije-md002', 'muske'],
  ['zenske-decije-zd001', 'zenske'],
  ['zenske-decije-zd002', 'zenske'],
  ['zenske-decije-zd003', 'zenske'],
  ['zenske-decije-zd004', 'zenske'],
  ['gimnastika-gm001', 'gimnastika'],
  ['gimnastika-gm002', 'gimnastika'],
  ['gimnastika-gm003', 'gimnastika'],
  ['mazoret-cizme-mz001', 'mazoretkinje'],
  ['muske-latino-ml001', 'muske'],
  ['muske-latino-ml002', 'muske'],
  ['muske-latino-ml003', 'muske'],
  ['muske-standard-ms001', 'muske'],
  ['muske-standard-ms002', 'muske'],
  ['muske-tango-mt001', 'muske'],
  ['muske-tango-mt002', 'muske'],
  ['zenske-flamenko-zf001', 'zenske'],
  ['zenske-karakterne-zk001', 'zenske'],
  ['zenske-karakterne-zk002', 'zenske'],
  ...Array.from({ length: 12 }, (_, i): [string, string] => [`zenske-latino-zl${String(i + 1).padStart(3, '0')}`, 'zenske-latino']),
  ['tamno-boja-koze-sa-risnim-kaisem', 'zenske-latino'],
  ['zenske-nastavnicke-zn001', 'zenske-nastavnicke'],
  ['zenske-standard-zs001', 'zenske-standard'],
  ['zenske-standard-zs002', 'zenske-standard'],
  // "Ženske standard – Žs003", published without a slug.
  ['20697', 'zenske-standard'],
  ...Array.from({ length: 9 }, (_, i): [string, string] => [`zenske-tango-zt${String(i + 1).padStart(3, '0')}`, 'zenske-tango']),
  ...Array.from({ length: 10 }, (_, i): [string, string] => [`zenske-vencanje-zv${String(i + 1).padStart(3, '0')}`, 'vencanje']),
  ['baletske-patike-kozne-platnene', 'baletske-patike'],
  ['cipele-za-folklor-dzezerice', 'dzez-patike'],
]

const categories: [string, string][] = [
  ['baletske-patike', 'baletske-patike'],
  ['decije/muske', 'muske'],
  ['decije/zenske', 'zenske'],
  ['folklor', 'dzez-patike'],
  ['gimnastika', 'gimnastika'],
  ['mazoretkine-cizme', 'mazoretkinje'],
  ['muske-plesne-cipele', 'muske'],
  ['muske-plesne-cipele/latino-muske', 'muske'],
  ['muske-plesne-cipele/standard-muske', 'muske'],
  ['muske-plesne-cipele/tango-muske', 'muske'],
  ['zenske-plesne-cipele', 'zenske'],
  ['zenske-plesne-cipele/flamenco-zenske', 'zenske'],
  ['zenske-plesne-cipele/latino-zenske', 'zenske-latino'],
  ['zenske-plesne-cipele/tango-zenske', 'zenske-tango'],
  ['zenske-plesne-cipele/vencanje-zenske', 'vencanje'],
  ['zenske-plesne-cipele/standard-zenske', 'zenske-standard'],
  ['zenske-plesne-cipele/nastavnicke-zenske', 'zenske-nastavnicke'],
  ['zenske-plesne-cipele/karakterne-zenske', 'zenske'],
]

const pages: [string, string][] = [
  ['/kategorija-proizvoda/decije', '/katalog'],
  ['/home', '/'],
  ['/prodavnica', '/katalog'],
  ['/contact-us', '/kontakt'],
  ['/stores', '/kontakt'],
  // Shop features the new site doesn't have.
  ['/korpa', '/katalog'],
  ['/placanje', '/katalog'],
  ['/wishlist', '/katalog'],
  ['/moj-nalog', '/katalog'],
  ['/register', '/katalog'],
]

export const legacyRedirects: LegacyRedirect[] = [
  ...products.map(([from, category]) => ({ from: `/proizvod/${from}`, category })),
  ...categories.map(([from, category]) => ({ from: `/kategorija-proizvoda/${from}`, category })),
  ...pages.map(([from, path]) => ({ from, path })),
]
