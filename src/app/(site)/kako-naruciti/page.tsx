import type { Metadata } from 'next'
import Link from 'next/link'

import { Stitch } from '@/components/marks'
import { PageHeading } from '@/components/PageHeading'
import { Photo } from '@/components/Photo'
import { contact, faq, orderPhotos, orderSteps, travelNote, viberHref, whatsappHref } from '@/content/site'
import { photosByName } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Kako naručiti',
  description: 'Kako izgleda porudžbina obuće po meri, od izbora modela do preuzimanja.',
}

const photoNames = [orderPhotos.visit.photo, ...orderPhotos.making.map((step) => step.photo)]

// Unanswered questions are shown everywhere but on the live site, so the client can see what's missing.
const answered = faq.filter((item) => !item.answer.startsWith('[TODO'))
const questions = process.env.VERCEL_ENV === 'production' ? answered : faq

export default async function HowToOrderPage() {
  const photo = await photosByName(photoNames)
  const [choose, getInTouch, visit, making] = orderSteps

  // The number in the narrow column, title and text together beside it.
  const step = (index: number, content: { title: string; text: string }) => (
    <>
      <span aria-hidden className="font-display font-medium text-display leading-none text-accent">
        {index + 1}
      </span>
      <div className="max-w-2xl">
        <h2 className="text-h2">{content.title}</h2>
        <p className="mt-3 text-body-lg text-muted">{content.text}</p>
      </div>
    </>
  )
  const row = 'grid gap-4 border-b border-line py-10 sm:grid-cols-[6rem_1fr] sm:gap-8 lg:py-14'
  const twoColumns = `${row} lg:grid-cols-[10rem_1fr]`

  return (
    <>
      <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16">
        <PageHeading title="Kako naručiti" label="Porudžbina u četiri koraka">
          <p>Sve pravimo po porudžbini, a mere uzimamo u radionici. Sajt ne prima porudžbine; ovde vidite modele i javljate nam se. Ovo su koraci.</p>
        </PageHeading>

        <Stitch className="mt-14 text-line" />
        <ol>
          <li className={twoColumns}>{step(0, choose)}</li>
          <li className={twoColumns}>{step(1, getInTouch)}</li>

          {/* The visit, with the cut pieces of a pair beside it on wide screens. */}
          <li className={`${row} lg:grid-cols-[10rem_minmax(0,6fr)_minmax(0,5fr)]`}>
            {step(2, visit)}
            <Photo
              image={photo(orderPhotos.visit.photo)}
              sizes="(min-width: 64rem) 38vw, (min-width: 40rem) 75vw, 100vw"
              className="aspect-[4/3] w-full sm:col-start-2 lg:col-start-auto lg:ml-8 lg:w-auto"
            />
          </li>

          {/* Making and pick-up, with the making in three photos under it. */}
          <li className={twoColumns}>
            {step(3, making)}
            <ul className="grid grid-cols-3 gap-3 sm:col-start-2 lg:max-w-4xl lg:gap-6">
              {orderPhotos.making.map((item) => (
                <li key={item.photo}>
                  <Photo image={photo(item.photo)} sizes="(min-width: 64rem) 20vw, 30vw" className="aspect-[3/4] w-full" />
                  <p className="mt-2 text-small text-muted">{item.caption}</p>
                </li>
              ))}
            </ul>
          </li>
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

      {/* The page's one closing call; the compact footer follows, so the contact details aren't repeated. */}
      <section data-contact aria-labelledby="niste-sigurni" className="mt-24 bg-card">
        <div className="mx-auto grid max-w-[88rem] gap-8 px-5 py-16 lg:grid-cols-[4fr_7fr] lg:gap-16 lg:px-10 lg:py-24">
          <div>
            <h2 id="niste-sigurni" className="text-h2">
              Niste sigurni koji model?
            </h2>
            <p className="mt-4 text-body-lg text-muted">Pozovite nas ili pošaljite upit, pa ćemo zajedno izabrati.</p>
          </div>
          <div>
            <p className="font-display font-medium text-h1">
              <a href={`tel:${contact.mobile.tel}`} className="no-underline hover:underline">
                {contact.mobile.display}
              </a>
            </p>
            <p className="mt-3 flex gap-6 font-medium">
              <a href={viberHref}>Viber</a>
              <a href={whatsappHref}>WhatsApp</a>
            </p>
            <p className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/kontakt#upit" className="button">
                Pošaljite upit
              </Link>
              <a href={`tel:${contact.mobile.tel}`} className="button button-secondary">
                Dogovorite dolazak
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
