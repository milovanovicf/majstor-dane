import Link from 'next/link'

import { contact } from '@/content/site'

export function NotFoundMessage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-2xl">Ova stranica ne postoji</h1>
      <p className="mt-4">
        Možda je model premešten ili je adresa pogrešno upisana. Pogledajte <Link href="/katalog">sve modele</Link>{' '}
        ili nas pozovite na <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>.
      </p>
    </div>
  )
}
