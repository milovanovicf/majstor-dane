import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { absoluteUrl } from '@/lib/site-url'

const fixedPages = ['/', '/katalog', '/kako-naruciti', '/o-nama', '/kontakt', '/politika-privatnosti']

/** Every public page; models and categories with the date they last changed in the admin. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const [categories, shoes] = await Promise.all([
    payload.find({ collection: 'categories', select: { slug: true, updatedAt: true }, pagination: false, depth: 0 }),
    payload.find({
      collection: 'shoes',
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
      pagination: false,
      depth: 0,
    }),
  ])
  const latest = [...categories.docs, ...shoes.docs].map((doc) => doc.updatedAt).sort().at(-1)

  return [
    ...fixedPages.map((path) => ({
      url: absoluteUrl(path),
      // The model lists change whenever the catalog does; the other pages are code.
      lastModified: path === '/' || path === '/katalog' ? latest : undefined,
    })),
    ...categories.docs.map((doc) => ({ url: absoluteUrl(`/katalog/${doc.slug}`), lastModified: doc.updatedAt })),
    ...shoes.docs.map((doc) => ({ url: absoluteUrl(`/modeli/${doc.slug}`), lastModified: doc.updatedAt })),
  ]
}
