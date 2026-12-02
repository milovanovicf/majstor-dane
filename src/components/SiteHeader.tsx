import Link from 'next/link'

import { contact, navigation } from '@/content/site'

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-5 py-4">
        <Link href="/" className="font-serif text-xl no-underline">
          {contact.name}
        </Link>
        <nav aria-label="Glavni meni">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-2 no-underline hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a href={`tel:${contact.mobile.tel}`} className="hidden no-underline hover:underline lg:block">
          {contact.mobile.display}
        </a>
      </div>
    </header>
  )
}
