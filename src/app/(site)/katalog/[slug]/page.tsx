import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/PageHeading'
import { ShoeGrid } from '@/components/ShoeCard'
import { allCategorySlugs, categoryBySlug, shoesIn, subcategories } from '@/lib/catalog'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await allCategorySlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await categoryBySlug((await params).slug)
  if (!category) return {}
  return {
    title: category.meta?.title || category.name,
    description: category.meta?.description || category.description || undefined,
  }
}

export default async function CategoryPage({ params }: Props) {
  const category = await categoryBySlug((await params).slug)
  if (!category) notFound()

  const parent = typeof category.parent === 'object' ? category.parent : undefined
  const [children, shoes] = await Promise.all([subcategories(category.id), shoesIn(category)])

  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
      <nav aria-label="Putanja" className="mb-4 text-small text-muted">
        <Link href="/katalog">Modeli</Link>
        {parent && (
          <>
            {' / '}
            <Link href={`/katalog/${parent.slug}`}>{parent.name}</Link>
          </>
        )}
      </nav>
      <PageHeading title={category.name}>{category.description && <p>{category.description}</p>}</PageHeading>

      {children.length > 0 && (
        <nav aria-label="Podkategorije" className="mt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {children.map((child) => (
              <li key={child.id}>
                <Link href={`/katalog/${child.slug}`}>{child.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mt-10">
        {shoes.length > 0 ? (
          <ShoeGrid shoes={shoes} />
        ) : (
          <p className="text-muted">
            Ovde još nema modela. <Link href="/kontakt">Javite nam se</Link> i opišite šta vam treba.
          </p>
        )}
      </div>
    </div>
  )
}
