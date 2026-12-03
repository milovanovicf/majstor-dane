import config from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import { cache } from 'react'

import { contact, home } from '@/content/site'
import type { FixedPage } from '@/globals/PageSeo'
import type { Category, Media, Shoe } from '@/payload-types'

import { coverOf, media, photosByName } from './catalog'
import { categoryTitle, fallback, mainCategory, titleSuffix } from './seo-defaults'
import { absoluteUrl, siteUrl } from './site-url'

const pageSeo = cache(async () => (await getPayload({ config })).findGlobal({ slug: 'page-seo', depth: 1 }))

/** The photo that stands for the site when a page has none of its own: the dancers on the home page. */
export const sitePhoto = cache(async () => (await photosByName([home.photos.hero]))(home.photos.hero))

function imageUrl(image: Media | undefined) {
  const url = image?.sizes?.detail?.url ?? image?.url
  return url ? absoluteUrl(url) : undefined
}

type Seo = { title: string; absoluteTitle?: string | null; description: string; path: string; image?: Media }

/**
 * Title, description, canonical URL and the Open Graph card for one page. `absoluteTitle` (from the
 * admin) is used as the whole title; `title` goes through the layout's "%s · Majstor Dane, Beograd".
 */
async function metadata({ title, absoluteTitle, description, path, image }: Seo): Promise<Metadata> {
  const photo = image ?? (await sitePhoto())
  const url = imageUrl(photo)
  const fullTitle = absoluteTitle || title + titleSuffix
  return {
    // The layout's template doesn't reach the home page (same route segment), so it gets the whole title.
    title: absoluteTitle || path === '/' ? { absolute: fullTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'sr_RS',
      siteName: contact.name,
      url: path,
      title: fullTitle,
      description,
      images: url ? [{ url, alt: photo?.alt, width: photo?.sizes?.detail?.width ?? photo?.width ?? undefined, height: photo?.sizes?.detail?.height ?? photo?.height ?? undefined }] : undefined,
    },
    twitter: { card: url ? 'summary_large_image' : 'summary', title: fullTitle, description },
  }
}

/** A fixed page: the admin's SEO fields for it ("Stranice (SEO)"), or the defaults written here. */
export async function fixedPageMetadata(page: FixedPage, defaults: { title: string; description: string; path: string }) {
  const seo = (await pageSeo())[page]
  return metadata({
    title: defaults.title,
    absoluteTitle: seo?.title,
    description: seo?.description || defaults.description,
    path: defaults.path,
    image: media(seo?.image),
  })
}

export function shoeMetadata(shoe: Shoe) {
  const category = mainCategory(categoriesOf(shoe))
  return metadata({
    title: fallback.shoeTitle(shoe.name, category?.name),
    absoluteTitle: shoe.meta?.title,
    description: shoe.meta?.description || shoe.shortDescription || fallback.shoeDescription(shoe.name, category?.name),
    path: `/modeli/${shoe.slug}`,
    image: media(shoe.meta?.image) ?? coverOf(shoe),
  })
}

export function categoryMetadata(category: Category) {
  const title = categoryTitle(category, parentOf(category))
  return metadata({
    title,
    absoluteTitle: category.meta?.title,
    description: category.meta?.description || category.description || fallback.categoryDescription(title),
    path: `/katalog/${category.slug}`,
    image: media(category.meta?.image) ?? media(category.coverImage),
  })
}

export function categoriesOf(shoe: Shoe) {
  return (shoe.categories ?? []).filter((value): value is Category => typeof value === 'object')
}

export function parentOf(category: Category) {
  return typeof category.parent === 'object' && category.parent !== null ? category.parent : undefined
}

/* ---------- JSON-LD ---------- */

type Thing = Record<string, unknown>

export async function shoeStoreJsonLd(): Promise<Thing> {
  const photo = imageUrl(await sitePhoto())
  return {
    '@context': 'https://schema.org',
    '@type': 'ShoeStore',
    '@id': `${siteUrl}/#radionica`,
    name: contact.name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/logo.png'),
    image: photo ? [photo] : absoluteUrl('/logo.png'),
    telephone: contact.mobile.tel,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.street,
      addressLocality: contact.city,
      addressCountry: 'RS',
    },
    geo: { '@type': 'GeoCoordinates', latitude: contact.location.lat, longitude: contact.location.lon },
    openingHoursSpecification: contact.hours.map((row) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: row.dayOfWeek,
      opens: row.opens,
      closes: row.closes,
    })),
  }
}

/** "Modeli" → parent category → category → (model). */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Modeli', path: '/katalog' }, ...trail].map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function categoryTrail(category: Category) {
  const parent = parentOf(category)
  return [...(parent ? [{ name: parent.name, path: `/katalog/${parent.slug}` }] : []), { name: category.name, path: `/katalog/${category.slug}` }]
}

/** Only what the catalog really holds: no offers without a price, no ratings or reviews. */
export function productJsonLd(shoe: Shoe, images: Media[]): Thing {
  const category = mainCategory(categoriesOf(shoe))
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: shoe.name,
    url: absoluteUrl(`/modeli/${shoe.slug}`),
    image: images.map(imageUrl).filter(Boolean),
    brand: { '@type': 'Brand', name: contact.name },
    ...(category && { category: category.name }),
    description: shoe.shortDescription || fallback.shoeDescription(shoe.name, category?.name),
    ...(shoe.priceFrom != null && {
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: shoe.priceFrom,
        priceCurrency: 'RSD',
        availability: 'https://schema.org/MadeToOrder',
        seller: { '@type': 'ShoeStore', name: contact.name },
      },
    }),
  }
}
