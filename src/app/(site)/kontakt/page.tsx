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
    <>
      <div className="mx-auto max-w-6xl px-5 pt-10">
        <PageHeading title="Kontakt">
          <p>Pošaljite upit ovde, ili nas pozovite i pišite na Viber. U radionicu možete doći u radno vreme.</p>
        </PageHeading>

        <div className="mt-10 grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <section id="upit" aria-labelledby="upit-naslov" className="scroll-mt-6 lg:order-2">
            <h2 id="upit-naslov" className="sr-only">
              Pošaljite upit
            </h2>
            <InquiryForm />
          </section>

          <aside className="lg:order-1" aria-label="Telefon i adresa">
            <p className="text-sm text-muted">Najbrže je telefonom</p>
            <p className="mt-1 font-serif text-2xl">
              <a href={`tel:${contact.mobile.tel}`} className="no-underline hover:underline">
                {contact.mobile.display}
              </a>
            </p>
            <p className="mt-1">
              <a href={`tel:${contact.landline.tel}`}>{contact.landline.display}</a> (fiksni)
            </p>
            <p className="mt-4 flex flex-wrap gap-3">
              <a href={viberHref} className="button button-quiet">
                Viber
              </a>
              <a href={whatsappHref} className="button button-quiet">
                WhatsApp
              </a>
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-line pt-6">
              <div>
                <dt className="text-sm text-muted">Radno vreme</dt>
                <dd>
                  {contact.hours.map((row) => (
                    <span key={row.days} className="block">
                      {row.days}: {row.time}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">E-mail</dt>
                <dd className="break-words">
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </dd>
              </div>
            </dl>

            <div
              className="mt-8 flex aspect-[4/3] items-center justify-center bg-line p-6 text-center text-muted"
              role="img"
              aria-label={`Ulaz u radionicu, ${contact.street}`}
            >
              [TODO: fotografija ulaza u radionicu]
            </div>
          </aside>
        </div>
      </div>

      <section aria-labelledby="adresa" className="mt-20 border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-0 lg:grid-cols-[1fr_2fr]">
          <div className="px-5 py-8 lg:py-12">
            <h2 id="adresa" className="text-xl">
              Radionica
            </h2>
            <p className="mt-3 text-lg">
              {contact.street}
              <br />
              {contact.city}
            </p>
            <p className="mt-4">
              <a href={mapLink}>Otvori u Google mapama</a>
            </p>
          </div>
          <iframe
            title={`Mapa: ${contact.street}, ${contact.city}`}
            src={mapEmbed}
            loading="lazy"
            className="h-80 w-full border-0 lg:h-[26rem]"
          />
        </div>
      </section>
    </>
  )
}
