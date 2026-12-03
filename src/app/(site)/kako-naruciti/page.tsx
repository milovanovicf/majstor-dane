import type { Metadata } from 'next'
import Link from 'next/link'

import { Stitch } from '@/components/marks'
import { PageHeading } from '@/components/PageHeading'
import { contact, orderSteps, travelNote } from '@/content/site'

export const metadata: Metadata = {
  title: 'Kako naručiti',
  description: 'Kako izgleda porudžbina obuće po meri, od izbora modela do preuzimanja.',
}

export default function HowToOrderPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
      <PageHeading title="Kako naručiti" label="Porudžbina u četiri koraka">
        <p>Sve pravimo po porudžbini, a mere uzimamo u radionici. Sajt ne prima porudžbine; ovde vidite modele i javljate nam se. Ovo su koraci.</p>
      </PageHeading>

      <Stitch className="mt-14 text-line" />
      <ol>
        {orderSteps.map((step, index) => (
          <li key={step.title} className="grid gap-4 border-b border-line py-10 sm:grid-cols-[8rem_1fr] lg:grid-cols-[12rem_5fr_6fr] lg:gap-10">
            <span aria-hidden className="font-display font-medium text-display leading-none text-accent">
              {index + 1}
            </span>
            <h2 className="text-h2">{step.title}</h2>
            <p className="text-body-lg text-muted sm:col-start-2 lg:col-start-auto">{step.text}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="iz-drugog-grada" className="mt-14 max-w-3xl border-l-2 border-accent pl-6">
        <h2 id="iz-drugog-grada" className="text-h3">
          {travelNote.title}
        </h2>
        <p className="mt-3 text-body-lg">{travelNote.text}</p>
        <p className="mt-2 text-small text-muted">{travelNote.todo}</p>
      </section>

      <section aria-labelledby="pitanja" className="mt-16 grid gap-8 bg-card p-6 lg:grid-cols-[5fr_7fr] lg:items-center lg:p-12">
        <h2 id="pitanja" className="text-h2">
          Niste sigurni koji model?
        </h2>
        <div>
          <p className="text-body-lg">
            Pozovite nas na <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a> ili pošaljite upit, pa ćemo
            zajedno izabrati.
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/kontakt#upit" className="button">
              Pošaljite upit
            </Link>
            <a href={`tel:${contact.mobile.tel}`} className="button button-secondary">
              Dogovorite dolazak
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}
