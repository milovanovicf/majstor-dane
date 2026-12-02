import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeading } from '@/components/PageHeading'
import { contact, measuring, orderSteps } from '@/content/site'

export const metadata: Metadata = {
  title: 'Kako naručiti',
  description: 'Kako izgleda porudžbina obuće po meri i kako da sami izmerite stopalo.',
}

export default function HowToOrderPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10">
      <PageHeading title="Kako naručiti">
        <p>Sve se pravi po porudžbini, pa nema korpe ni plaćanja preko sajta. Ovo su koraci.</p>
      </PageHeading>

      <ol className="mt-10 max-w-2xl space-y-8">
        {orderSteps.map((step, index) => (
          <li key={step.title} className="grid grid-cols-[2.5rem_1fr]">
            <span className="font-serif text-xl text-accent" aria-hidden>
              {index + 1}
            </span>
            <div>
              <h2 className="text-lg">{step.title}</h2>
              <p className="mt-1">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <section aria-labelledby="merenje" className="mt-20 grid gap-8 border-t border-line pt-12 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 id="merenje" className="text-xl">
            Kako se meri stopalo
          </h2>
          <p className="mt-4">{measuring.intro}</p>
          <ol className="mt-6 list-decimal space-y-3 pl-5">
            {measuring.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-6">
            {measuring.help} <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>
          </p>
        </div>
        <div
          className="flex aspect-[4/3] items-center justify-center bg-line p-6 text-center text-muted"
          role="img"
          aria-label="Primer ocrtanog stopala sa označenom dužinom i širinom"
        >
          [TODO: fotografija ocrtanog stopala sa označenom dužinom i širinom]
        </div>
      </section>

      <p className="mt-16">
        <Link href="/katalog" className="button">
          Pogledajte modele
        </Link>
      </p>
    </div>
  )
}
