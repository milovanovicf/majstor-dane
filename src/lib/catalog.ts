import config from '@payload-config'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Category, Media, Shoe } from '@/payload-types'

import { normalizePath, redirectTargets } from './redirects'

const payload = () => getPayload({ config })

export function media(value: number | Media | null | undefined): Media | undefined {
  return typeof value === 'object' && value !== null ? value : undefined
}

export function coverOf(shoe: Shoe): Media | undefined {
  return media(shoe.gallery?.[0])
}

export const topCategories = cache(async () => {
  const { docs } = await (await payload()).find({
    collection: 'categories',
    where: { parent: { exists: false } },
    sort: ['sortOrder', 'name'],
    depth: 1,
    limit: 100,
    pagination: false,
  })
  return docs
})

export const categoryBySlug = cache(async (slug: string) => {
  const { docs } = await (await payload()).find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return docs[0]
})

export const subcategories = cache(async (parentId: number) => {
  const { docs } = await (await payload()).find({
    collection: 'categories',
    where: { parent: { equals: parentId } },
    sort: ['sortOrder', 'name'],
    depth: 1,
    limit: 100,
    pagination: false,
  })
  return docs
})

export async function allCategorySlugs() {
  const { docs } = await (await payload()).find({
    collection: 'categories',
    select: { slug: true },
    limit: 1000,
    pagination: false,
  })
  return docs.map((doc) => doc.slug).filter(Boolean)
}

async function findShoes(where: Where, limit = 200) {
  const { docs } = await (await payload()).find({
    collection: 'shoes',
    where: { and: [where, { _status: { equals: 'published' } }] },
    sort: ['sortOrder', 'name'],
    depth: 1,
    limit,
    pagination: false,
  })
  return docs
}

/**
 * Up to `limit` models from the given categories (by slug), those marked "Istaknut" first, and at
 * most one per category while there are categories left, so a short list shows the range.
 */
export const shoesFromCategories = cache(async (slugs: readonly string[], limit: number) => {
  const { docs: categories } = await (await payload()).find({
    collection: 'categories',
    where: { slug: { in: [...slugs] } },
    depth: 0,
    limit: slugs.length,
    pagination: false,
  })
  const shoes = await findShoes({ categories: { in: categories.map((category) => category.id) } })
  const ordered = [...shoes.filter((shoe) => shoe.featured), ...shoes.filter((shoe) => !shoe.featured)]
  const categoryOf = (shoe: Shoe) =>
    shoe.categories.map((value) => (typeof value === 'object' ? value.id : value)).find((id) => categories.some((category) => category.id === id))

  const picked: Shoe[] = []
  const seen = new Set<number | undefined>()
  for (const shoe of ordered) {
    if (picked.length === limit) break
    if (seen.has(categoryOf(shoe))) continue
    picked.push(shoe)
    seen.add(categoryOf(shoe))
  }
  for (const shoe of ordered) {
    if (picked.length === limit) break
    if (!picked.includes(shoe)) picked.push(shoe)
  }
  return picked
})

/** Models in a category or in any of its subcategories. */
export async function shoesIn(category: Category) {
  const children = await subcategories(category.id)
  return findShoes({ categories: { in: [category.id, ...children.map((child) => child.id)] } })
}

/** Published model, or the latest draft when an editor opened the admin preview. */
export const shoeBySlug = cache(async (slug: string) => {
  const { isEnabled: preview } = await draftMode()
  const { docs } = await (await payload()).find({
    collection: 'shoes',
    where: preview ? { slug: { equals: slug } } : { slug: { equals: slug }, _status: { equals: 'published' } },
    draft: preview,
    // 2: the categories' parents too, for the breadcrumb.
    depth: 2,
    limit: 1,
  })
  return docs[0]
})

export async function allShoeSlugs() {
  const docs = await findShoes({}, 1000)
  return docs.map((doc) => doc.slug).filter(Boolean)
}

/** Photos from the media library by file name without extension, for the fixed photos on pages. */
export const photosByName = cache(async (names: readonly string[]) => {
  const { docs } = await (await payload()).find({
    collection: 'media',
    where: { filename: { in: names.map((name) => `${name}.jpg`) } },
    depth: 0,
    limit: names.length,
    pagination: false,
  })
  const byName = new Map(docs.map((doc) => [doc.filename?.replace(/\.jpg$/, ''), doc]))
  return (name: string) => byName.get(name)
})

/** Where an old address now lives, from the redirects in the admin; undefined when it has none. */
export const redirectFor = cache(async (path: string) => {
  const { docs } = await (await payload()).find({
    collection: 'redirects',
    where: { from: { equals: normalizePath(path) } },
    depth: 1,
    limit: 1,
  })
  const to = docs[0]?.to
  if (!to) return undefined
  if (to.type === 'custom') return to.url || undefined
  const target = to.reference
  if (!target || typeof target.value !== 'object' || !target.value.slug) return undefined
  if ('_status' in target.value && target.value._status !== 'published') return undefined
  return `${redirectTargets[target.relationTo]}/${target.value.slug}`
})

/** The page for an address that matched nothing: a permanent redirect if the admin has one, else 404. */
export async function redirectOrNotFound(path: string): Promise<never> {
  const target = await redirectFor(path)
  if (target && normalizePath(target) !== normalizePath(path)) permanentRedirect(target)
  notFound()
}
