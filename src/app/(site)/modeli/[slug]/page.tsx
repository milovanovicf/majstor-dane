import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { allCategorySlugs, allShoeSlugs, categoryBySlug, redirectOrNotFound, shoeBySlug } from '@/lib/catalog'
import { categoryMetadata, shoeMetadata } from '@/lib/seo'

import { CategoryView } from './CategoryView'
import { ShoeView } from './ShoeView'

/**
 * /modeli/<slug> is a category (/modeli/muske) or a model (/modeli/muska-plesna-cipela-crna-koza).
 * The slug fields keep the two from ever sharing a slug.
 */
type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const [categories, shoes] = await Promise.all([allCategorySlugs(), allShoeSlugs()])
  return [...categories, ...shoes].map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = await categoryBySlug(slug)
  if (category) return categoryMetadata(category)
  const shoe = await shoeBySlug(slug)
  if (!shoe) return {}
  const metadata = await shoeMetadata(shoe)
  const { isEnabled: preview } = await draftMode()
  return preview ? { ...metadata, robots: { index: false } } : metadata
}

export default async function ModelsPage({ params }: Props) {
  const { slug } = await params
  const category = await categoryBySlug(slug)
  if (category) return <CategoryView category={category} />
  const shoe = await shoeBySlug(slug)
  if (shoe) return <ShoeView shoe={shoe} />
  return redirectOrNotFound(`/modeli/${slug}`)
}
