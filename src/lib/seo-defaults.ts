import type { PayloadRequest } from 'payload'

import type { Category, Media, Shoe } from '@/payload-types'

import { absoluteUrl } from './site-url'

/** Added to every title by the layout's template; a title written in the admin replaces it all. */
export const titleSuffix = ' · Majstor Dane, Beograd'

type Named = Pick<Category, 'name'> & { parent?: Category['parent'] }

/** "Latino, ženske" for a subcategory, "Gimnastika" for a top-level one. */
export function categoryTitle(category: Named, parent?: Named) {
  return parent ? `${category.name}, ${parent.name.toLowerCase()}` : category.name
}

/** The most specific category a model is in: "Tango" rather than "Ženske". */
export function mainCategory(categories: Category[]) {
  return categories.find((category) => category.parent) ?? categories[0]
}

export const fallback = {
  shoeTitle: (name: string, category?: string) => (category ? `${name} · ${category}` : name),
  shoeDescription: (name: string, category?: string) =>
    `${name}${category ? ` (${category.toLowerCase()})` : ''}: ručna izrada po meri, Beograd. Mere uzimamo u radionici, a materijal i boju birate vi.`,
  categoryDescription: (title: string) =>
    `${title}: modeli koje pravimo po meri u radionici u Beogradu. Izaberite model i pošaljite upit ili nas pozovite.`,
}

function idOf(value: unknown): number | undefined {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'number') return value.id
  return undefined
}

async function categoriesOf(doc: Partial<Shoe>, req: PayloadRequest) {
  const ids = (doc.categories ?? []).map(idOf).filter((id) => id !== undefined)
  if (!ids.length) return []
  const { docs } = await req.payload.find({ collection: 'categories', where: { id: { in: ids } }, depth: 0, req, pagination: false })
  return docs
}

async function parentOf(doc: Partial<Category>, req: PayloadRequest) {
  const id = idOf(doc.parent)
  return id ? req.payload.findByID({ collection: 'categories', id, depth: 0, req, disableErrors: true }) : undefined
}

/** What the site shows when an SEO field is left empty; the admin's "generate" buttons fill these in. */
export const seoDefaults = {
  async title(doc: Record<string, unknown>, collection: string | undefined, req: PayloadRequest) {
    if (collection === 'shoes') {
      const shoe = doc as Partial<Shoe>
      const category = mainCategory(await categoriesOf(shoe, req))
      return fallback.shoeTitle(shoe.name ?? '', category?.name) + titleSuffix
    }
    if (collection === 'categories') {
      const category = doc as Partial<Category>
      const parent = await parentOf(category, req)
      return categoryTitle({ name: category.name ?? '' }, parent ?? undefined) + titleSuffix
    }
    return ''
  },
  async description(doc: Record<string, unknown>, collection: string | undefined, req: PayloadRequest) {
    if (collection === 'shoes') {
      const shoe = doc as Partial<Shoe>
      if (shoe.shortDescription) return shoe.shortDescription
      return fallback.shoeDescription(shoe.name ?? '', mainCategory(await categoriesOf(shoe, req))?.name)
    }
    if (collection === 'categories') {
      const category = doc as Partial<Category>
      if (category.description) return category.description
      const parent = await parentOf(category, req)
      return fallback.categoryDescription(categoryTitle({ name: category.name ?? '' }, parent ?? undefined))
    }
    return ''
  },
  image(doc: Record<string, unknown>, collection: string | undefined) {
    const value = collection === 'shoes' ? (doc as Partial<Shoe>).gallery?.[0] : (doc as Partial<Category>).coverImage
    return (idOf(value as number | Media | undefined) ?? '') as number | ''
  },
  url(doc: Record<string, unknown>, collection: string | undefined) {
    const path = collection === 'shoes' ? '/modeli/' : '/katalog/'
    return absoluteUrl(`${path}${typeof doc.slug === 'string' ? doc.slug : ''}`)
  },
}
