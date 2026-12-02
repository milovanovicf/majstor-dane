/**
 * Imports the workshop's photos into a local catalog:
 *   CATALOG_DIR=/path/to/prepared/photos pnpm payload run src/scripts/import-catalog.ts
 *
 * drive-catalog.json lists the categories, the models with their photos, and extra photos for the
 * pages (workshop, weddings, dancers). Model names describe what the photo shows; the workshop
 * still has to confirm them. Running it again only adds what is missing. Local database only.
 */
import config from '@payload-config'
import { readFileSync } from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import { slugify } from '@/lib/slugify'

type Photo = { file: string; alt: string }
type Manifest = {
  categories: { name: string; slug: string; children: { name: string; slug: string }[] }[]
  models: { name: string; category: string; featured: boolean; photos: Photo[] }[]
  extras: Photo[]
}

const databaseHost = new URL(process.env.DATABASE_URL ?? 'postgres://invalid').hostname
if (!['localhost', '127.0.0.1'].includes(databaseHost)) {
  throw new Error(`The import runs only against a local database, not ${databaseHost}.`)
}
const directory = process.env.CATALOG_DIR ?? ''
if (!directory) throw new Error('Set CATALOG_DIR to the folder with the prepared photos.')

const manifest: Manifest = JSON.parse(readFileSync(new URL('./drive-catalog.json', import.meta.url), 'utf8'))
const payload = await getPayload({ config })
const context = { skipRevalidate: true }

// The example catalog from `pnpm seed` makes way for the real one.
await payload.delete({ collection: 'shoes', where: { slug: { like: '-primer' } }, context })
await payload.delete({ collection: 'media', where: { alt: { like: '[Primer]' } }, context })
const wanted = new Set(manifest.categories.flatMap((parent) => [parent.slug, ...parent.children.map((child) => child.slug)]))
await payload.delete({ collection: 'categories', where: { and: [{ slug: { not_in: [...wanted] } }, { parent: { exists: true } }] }, context })
await payload.delete({ collection: 'categories', where: { slug: { not_in: [...wanted] } }, context })

async function upsertCategory(name: string, slug: string, sortOrder: number, parent?: number) {
  const { docs } = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1 })
  const data = { name, slug, sortOrder, parent: parent ?? null }
  const doc = docs[0]
    ? await payload.update({ collection: 'categories', id: docs[0].id, data, context })
    : await payload.create({ collection: 'categories', data, context })
  return doc.id
}

const categoryIds = new Map<string, number>()
for (const [index, parent] of manifest.categories.entries()) {
  const parentId = await upsertCategory(parent.name, parent.slug, index + 1)
  categoryIds.set(parent.slug, parentId)
  for (const [childIndex, child] of parent.children.entries()) {
    categoryIds.set(child.slug, await upsertCategory(child.name, child.slug, childIndex + 1, parentId))
  }
}

async function media(photo: Photo) {
  const { docs } = await payload.find({ collection: 'media', where: { filename: { equals: photo.file } }, limit: 1 })
  if (docs[0]) return docs[0].id
  const doc = await payload.create({
    collection: 'media',
    data: { alt: photo.alt },
    filePath: path.join(directory, photo.file),
    context,
  })
  return doc.id
}

const coverOfCategory = new Map<number, number>()
let created = 0
for (const [index, model] of manifest.models.entries()) {
  const categoryId = categoryIds.get(model.category)
  if (!categoryId) throw new Error(`Unknown category ${model.category} for ${model.name}`)
  const gallery = []
  for (const photo of model.photos) gallery.push(await media(photo))
  if (!coverOfCategory.has(categoryId)) coverOfCategory.set(categoryId, gallery[0])

  const slug = slugify(model.name) ?? ''
  const { docs } = await payload.find({ collection: 'shoes', where: { slug: { equals: slug } }, limit: 1 })
  if (docs[0]) continue
  await payload.create({
    collection: 'shoes',
    data: {
      name: model.name,
      slug,
      categories: [categoryId],
      gallery,
      featured: model.featured,
      sortOrder: index,
      _status: 'published',
    },
    context,
  })
  created++
}

for (const photo of manifest.extras) await media(photo)

// A category without its own photo shows the cover of its first model, or of its first subcategory.
for (const parent of manifest.categories) {
  const parentId = categoryIds.get(parent.slug)!
  const childCover = parent.children.map((child) => coverOfCategory.get(categoryIds.get(child.slug)!)).find(Boolean)
  const cover = coverOfCategory.get(parentId) ?? childCover
  if (cover) await payload.update({ collection: 'categories', id: parentId, data: { coverImage: cover }, context })
  for (const child of parent.children) {
    const childId = categoryIds.get(child.slug)!
    const childOwn = coverOfCategory.get(childId)
    if (childOwn) await payload.update({ collection: 'categories', id: childId, data: { coverImage: childOwn }, context })
  }
}

payload.logger.info(`Imported ${created} models, ${manifest.extras.length} extra photos, ${wanted.size} categories.`)
process.exit(0)
