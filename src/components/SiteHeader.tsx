import Link from 'next/link'

import { contact } from '@/content/site'

import { MainNav } from './MainNav'

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-5 py-4">
        <Link href="/" className="font-serif text-xl no-underline">
          {contact.name}
        </Link>
        <MainNav />
        <a href={`tel:${contact.mobile.tel}`} className="hidden no-underline hover:underline lg:block">
          {contact.mobile.display}
        </a>
      </div>
    </header>
  )
}
