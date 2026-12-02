/**
 * Example catalog for local development: `pnpm seed`.
 * Runs only against a local database and only when it has no categories yet.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

import { slugify } from './lib/slugify'
import type { Shoe } from './payload-types'

const databaseHost = new URL(process.env.DATABASE_URL ?? 'postgres://invalid').hostname
if (!['localhost', '127.0.0.1'].includes(databaseHost)) {
  throw new Error(`Seed runs only against a local database, not ${databaseHost}.`)
}

const payload = await getPayload({ config })
const context = { skipRevalidate: true }

const { totalDocs } = await payload.count({ collection: 'categories' })
if (totalDocs > 0) {
  payload.logger.info('Categories already exist, nothing seeded. Reset with: docker compose down -v')
  process.exit(0)
}

async function category(name: string, sortOrder: number, parent?: number) {
  const doc = await payload.create({
    collection: 'categories',
    context,
    data: { name, slug: slugify(name) ?? '', sortOrder, parent },
  })
  return doc.id
}

const zenske = await category('Ženske', 1)
const tango = await category('Tango', 1, zenske)
const latino = await category('Latino', 2, zenske)
const muske = await category('Muške', 2)
const decije = await category('Dečije', 3)

async function placeholderImage(name: string, colour: string) {
  const data = await sharp({
    create: { width: 1600, height: 1200, channels: 3, background: colour },
  })
    .jpeg()
    .toBuffer()
  const doc = await payload.create({
    collection: 'media',
    context,
    data: { alt: `[Primer] ${name}` },
    file: { data, mimetype: 'image/jpeg', name: `${name}.jpg`, size: data.length },
  })
  return doc.id
}

function paragraph(text: string): Shoe['description'] {
  return {
    root: {
      type: 'root',
      version: 1,
      direction: null,
      format: '',
      indent: 0,
      children: [
        {
          type: 'paragraph',
          version: 1,
          direction: null,
          format: '',
          indent: 0,
          textFormat: 0,
          children: [{ type: 'text', version: 1, text, format: 0, style: '', mode: 'normal', detail: 0 }],
        },
      ],
    },
  }
}

const shoes = [
  {
    name: 'Tango štikla Primer',
    categories: [tango],
    colours: ['#2b2b2b', '#6b4f3a'],
    heelHeights: ['5 cm', '7 cm', '9 cm'],
    materials: ['crni satin', 'bež koža'],
    featured: true,
  },
  {
    name: 'Latino sandala Primer',
    categories: [latino],
    colours: ['#c9a27e'],
    heelHeights: ['6 cm', '7,5 cm'],
    materials: ['zlatni brokat'],
    featured: true,
  },
  {
    name: 'Muška plesna cipela Primer',
    categories: [muske],
    colours: ['#1f1f1f'],
    heelHeights: ['2,5 cm'],
    materials: ['crni lak', 'crna koža'],
    featured: false,
  },
  {
    name: 'Dečija baletanka Primer',
    categories: [decije],
    colours: ['#e8c7c8'],
    heelHeights: [],
    materials: ['roze platno'],
    featured: false,
  },
]

for (const [index, shoe] of shoes.entries()) {
  const gallery = []
  for (const [n, colour] of shoe.colours.entries()) {
    gallery.push(await placeholderImage(`${shoe.name} ${n + 1}`, colour))
  }
  await payload.create({
    collection: 'shoes',
    context,
    data: {
      name: shoe.name,
      slug: slugify(shoe.name) ?? '',
      categories: shoe.categories,
      gallery,
      shortDescription: '[Primer] Kratak opis modela za lokalni razvoj.',
      description: paragraph('[Primer] Opis modela. Pravi tekst unosi radionica.'),
      priceFrom: 9000 + index * 1000,
      priceNote: '[Primer] cena zavisi od materijala',
      heelHeights: shoe.heelHeights,
      materials: shoe.materials,
      featured: shoe.featured,
      sortOrder: index,
      _status: 'published',
    },
  })
}

payload.logger.info(`Seeded 5 categories and ${shoes.length} shoes.`)
process.exit(0)
