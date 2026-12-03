import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeading } from '@/components/PageHeading'
import { Photo } from '@/components/Photo'
import { media, shoesIn, subcategories, topCategories } from '@/lib/catalog'
import { fixedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return fixedPageMetadata('katalog', {
    title: 'Modeli plesne i scenske obuće',
    description:
      'Katalog modela: ženske i muške plesne cipele, baletske i džez patike, obuća za gimnastiku i mažoretkinje. Svaki model pravimo po meri u Beogradu.',
    path: '/katalog',
  })
}

function modelCount(count: number) {
  return count % 10 === 1 && count % 100 !== 11 ? `${count} model` : `${count} modela`
}

export default async function CatalogPage() {
  const categories = await topCategories()
  const [children, shoes] = await Promise.all([
    Promise.all(categories.map((category) => subcategories(category.id))),
    Promise.all(categories.map((category) => shoesIn(category))),
  ])

  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
      <PageHeading title="Modeli" label="Katalog">
        <p>Izaberite vrstu obuće. Svaki model možemo prilagoditi vašoj meri, visini štikle i materijalu.</p>
      </PageHeading>

      <ol className="mt-14 border-t-2 border-ink">
        {categories.map((category, index) => (
          <li key={category.id} className="border-b border-line">
            <div className="grid grid-cols-[7rem_1fr] gap-5 py-6 sm:grid-cols-[3rem_12rem_1fr_auto] sm:items-center sm:gap-8">
              <span aria-hidden className="label hidden text-muted sm:block">
                {String(index + 1).padStart(2, '0')}
              </span>
              <Link href={`/katalog/${category.slug}`} tabIndex={-1} aria-hidden className="block self-start bg-card p-2">
                <Photo image={media(category.coverImage)} sizes="12rem" className="aspect-[4/3] w-full" zoom />
              </Link>
              <div>
                <h2 className="text-h2">
                  <Link href={`/katalog/${category.slug}`} className="no-underline hover:underline">
                    {category.name}
                  </Link>
                </h2>
                <p className="label mt-2 text-muted sm:hidden">{modelCount(shoes[index].length)}</p>
                {category.description && <p className="mt-2 text-muted">{category.description}</p>}
                {children[index].length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                    {children[index].map((child) => (
                      <li key={child.id}>
                        <Link href={`/katalog/${child.slug}`}>{child.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <span className="label hidden text-muted sm:block">{modelCount(shoes[index].length)}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
