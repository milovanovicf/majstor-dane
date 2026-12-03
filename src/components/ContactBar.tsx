'use client'

import { usePathname } from 'next/navigation'

import { contact, viberHref, whatsappHref } from '@/content/site'

/** Fixed to the bottom of the screen on phones; the header and footer cover larger screens. */
export function ContactBar() {
  const onModelPage = usePathname().startsWith('/modeli/')
  const inquiryHref = onModelPage ? '#upit' : '/kontakt#upit'
  const item = 'flex min-h-14 items-center justify-center px-1 text-small font-medium no-underline'
  return (
    <nav
      aria-label="Brz kontakt"
      className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <a href={`tel:${contact.mobile.tel}`} className={item}>
        Pozovi
      </a>
      <a href={viberHref} className={`${item} border-l border-line`}>
        Viber
      </a>
      <a href={whatsappHref} className={`${item} border-l border-line`}>
        WhatsApp
      </a>
      <a href={inquiryHref} className={`${item} bg-accent text-paper`}>
        Pošaljite upit
      </a>
    </nav>
  )
}
