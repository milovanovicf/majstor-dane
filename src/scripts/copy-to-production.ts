/**
 * Copies the local catalog (photos, categories, published models) to the live site:
 *
 *   pnpm dev   # in another terminal: the local site is read through its API
 *   DATABASE_URL=<production> BLOB_READ_WRITE_TOKEN=<production> \
 *     pnpm payload run src/scripts/copy-to-production.ts            # shows what it would do
 *   ... COPY=yes pnpm payload run src/scripts/copy-to-production.ts  # does it
 *
 * Move ./media aside first (mv media media.local) and set PHOTO_DIR=media.local, or Payload
 * renames every photo because the name is taken locally. Photos are uploaded again from there, so the live site makes its own sizes in its own storage.
 * Running it again only adds what is missing (photos by file name, the rest by slug).
 */
import config from '@payload-config'
import path from 'path'
import { getPayload } from 'payload'

import type { Category, Media, Shoe } from '@/payload-types'

const source = process.env.SOURCE_URL ?? 'http://localhost:3001'
const write = process.env.COPY === 'yes'
// Payload renames an upload (photo-1.jpg) when a file of that name is in the local media folder,
// even when it goes to Blob. Move ./media aside for the run and point PHOTO_DIR at it.
const photoDir = process.env.PHOTO_DIR ?? 'media'

const target = new URL(process.env.DATABASE_URL ?? 'postgres://invalid').hostname
if (['localhost', '127.0.0.1'].includes(target)) throw new Error('DATABASE_URL points at the local database.')
if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Set BLOB_READ_WRITE_TOKEN, or the photos would not reach the live site.')

async function all<T>(collection: string): Promise<T[]> {
  const response = await fetch(`${source}/api/${collection}?limit=1000&depth=0&sort=createdAt`)
  if (!response.ok) throw new Error(`${source}/api/${collection}: ${response.status}`)
  return (await response.json()).docs
}

const [media, categories, shoes] = await Promise.all([all<Media>('media'), all<Category>('categories'), all<Shoe>('shoes')])
const payload = await getPayload({ config })
// A fresh object for every call: the storage plugin keeps flags on it, and a shared one made it
// skip every upload after the first.
const context = () => ({ skipRevalidate: true })
const count = async (collection: 'media' | 'categories' | 'shoes') => (await payload.count({ collection })).totalDocs

console.log(`Local:      ${media.length} photos, ${categories.length} categories, ${shoes.length} models`)
console.log(`Production: ${await count('media')} photos, ${await count('categories')} categories, ${await count('shoes')} models (${target})`)
if (!write) {
  console.log('Nothing written. Run again with COPY=yes to copy.')
  process.exit(0)
}

const mediaId = new Map<number, number>()
for (const [index, photo] of media.entries()) {
  const { docs } = await payload.find({ collection: 'media', where: { filename: { equals: photo.filename } }, limit: 1 })
  const doc =
    docs[0] ??
    (await payload.create({
      collection: 'media',
      data: { alt: photo.alt, focalX: photo.focalX, focalY: photo.focalY },
      filePath: path.resolve(photoDir, photo.filename!),
      context: context(),
    }))
  mediaId.set(photo.id, doc.id)
  if ((index + 1) % 10 === 0) console.log(`  photos ${index + 1}/${media.length}`)
}

const mapMedia = (id: unknown) => (typeof id === 'number' ? mediaId.get(id) : undefined)

// Parents first, so every child can point at its parent's new id.
const categoryId = new Map<number, number>()
const ordered = [...categories].sort((a, b) => Number(Boolean(a.parent)) - Number(Boolean(b.parent)))
for (const category of ordered) {
  const { docs } = await payload.find({ collection: 'categories', where: { slug: { equals: category.slug } }, limit: 1 })
  const data = {
    name: category.name,
    slug: category.slug,
    generateSlug: false,
    description: category.description,
    sortOrder: category.sortOrder,
    meta: category.meta,
    parent: typeof category.parent === 'number' ? categoryId.get(category.parent) : null,
    coverImage: mapMedia(category.coverImage),
  }
  const doc = docs[0] ?? (await payload.create({ collection: 'categories', data, context: context() }))
  categoryId.set(category.id, doc.id)
}

let created = 0
for (const shoe of shoes) {
  const { docs } = await payload.find({ collection: 'shoes', where: { slug: { equals: shoe.slug } }, limit: 1, draft: true })
  if (docs[0]) continue
  await payload.create({
    collection: 'shoes',
    data: {
      name: shoe.name,
      slug: shoe.slug,
      generateSlug: false,
      categories: (shoe.categories ?? []).map((id) => categoryId.get(id as number)).filter((id) => id !== undefined),
      shortDescription: shoe.shortDescription,
      description: shoe.description,
      priceFrom: shoe.priceFrom,
      priceNote: shoe.priceNote,
      gallery: (shoe.gallery ?? []).map(mapMedia).filter((id) => id !== undefined),
      heelHeights: shoe.heelHeights,
      materials: shoe.materials,
      meta: shoe.meta,
      featured: shoe.featured,
      sortOrder: shoe.sortOrder,
      _status: 'published',
    },
    context: context(),
  })
  created++
}

console.log(`Copied. Production now has ${await count('media')} photos, ${await count('categories')} categories, ${await count('shoes')} models (${created} new).`)
process.exit(0)
