import type { Metadata } from 'next'

import { Stitch } from '@/components/marks'
import { PageHeading } from '@/components/PageHeading'
import { faq, orderSteps, travelNote } from '@/content/site'

export const metadata: Metadata = {
  title: 'Kako naručiti',
  description: 'Kako izgleda porudžbina obuće po meri, od izbora modela do preuzimanja.',
}

// Unanswered questions are shown everywhere but on the live site, so the client can see what's missing.
const answered = faq.filter((item) => !item.answer.startsWith('[TODO'))
const questions = process.env.VERCEL_ENV === 'production' ? answered : faq

export default function HowToOrderPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
      <PageHeading title="Kako naručiti" label="Porudžbina u četiri koraka">
        <p>Sve pravimo po porudžbini, a mere uzimamo u radionici. Sajt ne prima porudžbine; ovde vidite modele i javljate nam se. Ovo su koraci.</p>
      </PageHeading>

      <Stitch className="mt-14 text-line" />
      {/* The number in the narrow column, title and text together beside it. */}
      <ol>
        {orderSteps.map((step, index) => (
          <li key={step.title} className="grid gap-4 border-b border-line py-10 sm:grid-cols-[6rem_1fr] sm:gap-8 lg:grid-cols-[10rem_1fr] lg:py-14">
            <span aria-hidden className="font-display font-medium text-display leading-none text-accent">
              {index + 1}
            </span>
            <div className="max-w-2xl">
              <h2 className="text-h2">{step.title}</h2>
              <p className="mt-3 text-body-lg text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <section aria-labelledby="iz-drugog-grada" className="mt-14 max-w-3xl border-l-2 border-accent pl-6 lg:ml-[calc(10rem+2rem)]">
        <h2 id="iz-drugog-grada" className="text-h3">
          {travelNote.title}
        </h2>
        <p className="mt-3 text-body-lg">{travelNote.text}</p>
        <p className="mt-2 text-small text-muted">{travelNote.todo}</p>
      </section>

      {questions.length > 0 && (
        <section aria-labelledby="cesta-pitanja" className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[4fr_7fr] lg:gap-16">
          <h2 id="cesta-pitanja" className="text-h2">
            Česta pitanja
          </h2>
          <div className="border-t border-line">
            {questions.map((item) => (
              <details key={item.question} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-medium text-body-lg [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <svg aria-hidden viewBox="0 0 12 12" className="size-3.5 shrink-0 transition-transform group-open:rotate-180">
                    <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </summary>
                <p className="pb-6 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
