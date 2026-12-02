'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { navigation } from '@/content/site'

export function MainNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Glavni meni">
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {navigation.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-block py-2 decoration-2 underline-offset-[0.35em] ${active ? 'underline decoration-accent' : 'no-underline hover:underline'}`}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
