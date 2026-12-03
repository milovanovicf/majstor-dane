import Link from 'next/link'

import { JsonLd } from '@/components/JsonLd'
import { PageHeading } from '@/components/PageHeading'
import { ShoeGrid } from '@/components/ShoeCard'
import { shoesIn, subcategories } from '@/lib/catalog'
import { breadcrumbJsonLd, categoryTrail } from '@/lib/seo'
import type { Category } from '@/payload-types'

/** A category or subcategory: its models, and links to its subcategories. */
export async function CategoryView({ category }: { category: Category }) {
  const parent = typeof category.parent === 'object' ? category.parent : undefined
  const [children, shoes] = await Promise.all([subcategories(category.id), shoesIn(category)])

  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
      <JsonLd data={breadcrumbJsonLd(categoryTrail(category))} />
      <nav aria-label="Putanja" className="mb-4 text-small text-muted">
        <Link href="/modeli">Modeli</Link>
        {parent && (
          <>
            {' / '}
            <Link href={`/modeli/${parent.slug}`}>{parent.name}</Link>
          </>
        )}
      </nav>
      <PageHeading title={category.name}>{category.description && <p>{category.description}</p>}</PageHeading>

      {children.length > 0 && (
        <nav aria-label="Podkategorije" className="mt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {children.map((child) => (
              <li key={child.id}>
                <Link href={`/modeli/${child.slug}`}>{child.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mt-10">
        {shoes.length > 0 ? (
          <ShoeGrid shoes={shoes} eager={2} />
        ) : (
          <p className="text-muted">
            Ovde još nema modela. <Link href="/kontakt">Javite nam se</Link> i opišite šta vam treba.
          </p>
        )}
      </div>
    </div>
  )
}
