import Link from 'next/link'

import { contact } from '@/content/site'

import { ContactDetails } from './ContactDetails'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line pb-24 lg:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="font-serif text-xl">{contact.name}</p>
          <p className="mt-2 text-muted">Ručno pravljena obuća po meri, Beograd.</p>
        </div>
        <ContactDetails />
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-8 text-sm text-muted">
        <Link href="/politika-privatnosti">Politika privatnosti</Link>
      </div>
    </footer>
  )
}
