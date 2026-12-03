import Link from 'next/link'

import { contact } from '@/content/site'
import { subcategories, topCategories } from '@/lib/catalog'

import { MainNav, type MenuCategory } from './MainNav'
import { Logo } from './Logo'
import { SiteHeaderFrame } from './SiteHeaderFrame'

export async function SiteHeader() {
  const categories = await topCategories()
  const menu: MenuCategory[] = await Promise.all(
    categories.map(async (category) => ({
      name: category.name,
      slug: category.slug ?? '',
      children: (await subcategories(category.id)).map((child) => ({ name: child.name, slug: child.slug ?? '' })),
    })),
  )

  return (
    <SiteHeaderFrame categories={menu}>
      <Link href="/" className="block py-1 no-underline">
        <Logo className="h-9 md:h-10 lg:h-12" />
      </Link>
      <MainNav categories={menu} />
      <a href={`tel:${contact.mobile.tel}`} className="button button-secondary button-sm hidden whitespace-nowrap lg:inline-flex">
        {contact.mobile.display}
      </a>
    </SiteHeaderFrame>
  )
}
