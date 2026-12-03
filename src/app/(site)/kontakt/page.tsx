import type { Metadata } from 'next'

import { InquiryForm } from '@/components/InquiryForm'
import { PageHeading } from '@/components/PageHeading'
import { contact, viberHref, whatsappHref } from '@/content/site'

export const metadata: Metadata = {
  title: 'Kontakt',
  description: `Pošaljite upit, pozovite ili dođite u radionicu: ${contact.street}, ${contact.city}.`,
}

const { lat, lon } = contact.location
const mapEmbed = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.006}%2C${lat - 0.0025}%2C${lon + 0.006}%2C${lat + 0.0025}&layer=mapnik&marker=${lat}%2C${lon}`
const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${contact.street}, ${contact.city}`)}`

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
      <PageHeading title="Kontakt">
        <p>Pošaljite upit ovde, ili nas pozovite i pišite na Viber. U radionicu možete doći u radno vreme.</p>
      </PageHeading>

      {/* The form gets the wide column; phone, hours and the map beside it fill the narrow one. */}
      <div className="mt-12 grid gap-14 lg:grid-cols-[4fr_7fr] lg:gap-16">
        <section id="upit" aria-labelledby="upit-naslov" className="scroll-mt-6 lg:order-2">
          <h2 id="upit-naslov" className="sr-only">
            Pošaljite upit
          </h2>
          <InquiryForm />
        </section>

        <aside className="flex flex-col lg:order-1" aria-label="Telefon, radno vreme i adresa">
          <p className="text-small text-muted">Najbrže je telefonom</p>
          <p className="mt-1 font-display font-medium text-h2">
            <a href={`tel:${contact.mobile.tel}`} className="no-underline hover:underline">
              {contact.mobile.display}
            </a>
          </p>
          <p className="mt-1">
            <a href={`tel:${contact.landline.tel}`}>{contact.landline.display}</a> (fiksni)
          </p>
          <p className="mt-5 flex flex-wrap gap-3">
            <a href={viberHref} className="button button-secondary">
              Viber
            </a>
            <a href={whatsappHref} className="button button-secondary">
              WhatsApp
            </a>
          </p>

          <dl className="mt-10 grid gap-5 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div>
              <dt className="text-small text-muted">Radno vreme</dt>
              <dd>
                {contact.hours.map((row) => (
                  <span key={row.days} className="block">
                    {row.days}: {row.time}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="text-small text-muted">E-mail</dt>
              <dd className="break-words">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </dd>
            </div>
          </dl>

          {/* [TODO: fotografija ulaza u radionicu, ispod adrese] */}
          <section aria-labelledby="adresa" className="mt-10 flex flex-1 flex-col border-t border-line pt-6">
            <h2 id="adresa" className="font-body text-small font-normal text-muted">
              Radionica
            </h2>
            <p className="mt-1 text-body-lg">
              {contact.street}, {contact.city}
            </p>
            {/* The map in the page's colours: muted, a little warm, framed like the photos. */}
            <iframe
              title={`Mapa: ${contact.street}, ${contact.city}`}
              src={mapEmbed}
              loading="lazy"
              className="mt-4 min-h-80 w-full flex-1 border border-line [filter:grayscale(0.6)_sepia(0.2)]"
            />
            <p className="mt-3">
              <a href={mapLink}>Otvori u Google mapama</a>
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
