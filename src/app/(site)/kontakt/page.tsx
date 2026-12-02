import type { Metadata } from 'next'

import { ContactDetails } from '@/components/ContactDetails'
import { PageHeading } from '@/components/PageHeading'
import { contact } from '@/content/site'

export const metadata: Metadata = {
  title: 'Kontakt',
  description: `Telefon, Viber, WhatsApp i adresa radionice: ${contact.street}, ${contact.city}.`,
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10">
      <PageHeading title="Kontakt">
        <p>Najbrže je da nas pozovete ili pišete na Viber. U radionicu možete doći u radno vreme.</p>
      </PageHeading>
      <div className="mt-10 max-w-3xl">
        <ContactDetails />
      </div>

      <section id="upit" aria-labelledby="upit-naslov" className="mt-16 max-w-2xl scroll-mt-6 border-t border-line pt-10">
        <h2 id="upit-naslov" className="text-xl">
          Pošaljite upit
        </h2>
        {/* [TODO: M4] General inquiry form replaces this paragraph. */}
        <p className="mt-3">
          Dok ne postavimo formular, pišite nam na <a href={`mailto:${contact.email}`}>{contact.email}</a>. Navedite
          šta vam treba, broj obuće i do kada.
        </p>
      </section>
    </div>
  )
}
