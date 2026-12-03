import Link from 'next/link'

import { contact, viberHref, whatsappHref } from '@/content/site'

import { Logo } from './Logo'
import { SiteFooterFrame } from './SiteFooterFrame'

export function SiteFooter() {
  const band = (
    <section aria-labelledby="pozovite">
      <div className="mx-auto grid max-w-[88rem] gap-10 px-5 pt-24 pb-20 lg:grid-cols-[7fr_5fr] lg:items-end lg:px-10">
        <div>
          <h2 id="pozovite" className="text-h2">
            Najlakše je da nas pozovete
          </h2>
          <p className="mt-3 font-display font-medium text-display">
            <a href={`tel:${contact.mobile.tel}`} className="no-underline hover:underline">
              {contact.mobile.display}
            </a>
          </p>
          <p className="mt-4 flex gap-6 font-medium">
            <a href={viberHref}>
              Viber
            </a>
            <a href={whatsappHref}>
              WhatsApp
            </a>
          </p>
        </div>
        <div>
          <p>
            {contact.street}, {contact.city}
          </p>
          {contact.hours.map((row) => (
            <p key={row.days} className="text-ink/80">
              {row.days}: {row.time}
            </p>
          ))}
          <p className="mt-2">
            <a href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>
          <p className="mt-6">
            <Link
              href="/kontakt#upit"
              className="button"
            >
              Pošaljite upit
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
  const bottom = (
    <div className="mx-auto flex max-w-[88rem] flex-wrap items-center justify-between gap-6 px-5 pb-12 text-small text-ink/75 lg:px-10">
      <span className="flex items-end gap-3">
        <Logo className="h-8 text-ink" /> <span className="pb-0.5">{contact.city}</span>
      </span>
      <Link href="/politika-privatnosti">Politika privatnosti</Link>
    </div>
  )
  return <SiteFooterFrame band={band} bottom={bottom} />
}
