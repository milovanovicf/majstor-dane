import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeading } from '@/components/PageHeading'
import { Photo } from '@/components/Photo'
import { media, subcategories, topCategories } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Modeli',
  description: 'Svi modeli obuće koju pravimo po meri, po kategorijama.',
}

export default async function CatalogPage() {
  const categories = await topCategories()
  const children = await Promise.all(categories.map((category) => subcategories(category.id)))

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10">
      <PageHeading title="Modeli">
        <p>Izaberite vrstu obuće. Svaki model možemo prilagoditi vašoj meri, visini štikle i materijalu.</p>
      </PageHeading>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {categories.map((category, index) => (
          <li key={category.id} className="grid grid-cols-[6rem_1fr] gap-5 py-5 sm:grid-cols-[9rem_1fr]">
            <Link href={`/katalog/${category.slug}`} tabIndex={-1} aria-hidden>
              <Photo image={media(category.coverImage)} sizes="9rem" className="aspect-square w-full" />
            </Link>
            <div>
              <h2 className="text-lg">
                <Link href={`/katalog/${category.slug}`}>{category.name}</Link>
              </h2>
              {category.description && <p className="mt-1 text-muted">{category.description}</p>}
              {children[index].length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {children[index].map((child) => (
                    <li key={child.id}>
                      <Link href={`/katalog/${child.slug}`}>{child.name}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
