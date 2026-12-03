import type { Metadata } from 'next'
import Link from 'next/link'

import { Stitch } from '@/components/marks'
import { Photo } from '@/components/Photo'
import { about } from '@/content/site'
import { photosByName } from '@/lib/catalog'
import { fixedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return fixedPageMetadata('oNama', {
    title: 'O radionici',
    description:
      'Radionica Majstor Dane u Beogradu ručno pravi plesnu, baletsku i stilsku obuću po meri. Pogledajte kako nastaje jedan par, od kroja do đona.',
    path: '/o-nama',
  })
}

const photoNames = [...Object.values(about.photos), ...about.process.map((step) => step.photo)]

export default async function AboutPage() {
  const photo = await photosByName(photoNames)

  return (
    <>
      {/* The maker, and what the workshop does. */}
      <section className="mx-auto grid max-w-[88rem] gap-10 px-5 pt-12 lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-16 lg:px-10 lg:pt-16">
        <div>
          <h1 className="text-h1">O radionici</h1>
          <p className="mt-6 text-body-lg">{about.text.intro}</p>
          <p className="mt-4">{about.text.measure}</p>
          <p className="mt-4">{about.text.range}</p>
          <p className="mt-4">{about.text.schools}</p>
          <p className="mt-4 text-small text-muted">{about.text.story}</p>
          <p className="mt-10 flex items-end gap-4">
            <span className="font-display font-medium text-display text-accent">20</span>
            <span className="pb-2 leading-snug">
              godina
              <br />u radionici
            </span>
          </p>
        </div>
        <Photo
          image={photo(about.photos.maker)}
          sizes="(min-width: 64rem) 52vw, 100vw"
          className="aspect-[4/5] w-full lg:aspect-[5/6]"
          priority
        />
      </section>

      {/* One pair, step by step. */}
      <section aria-labelledby="izrada" className="mt-24 bg-ink text-paper">
        <div className="mx-auto max-w-[88rem] px-5 pt-16 pb-10 lg:px-10">
          <p className="label text-paper/70">Izrada</p>
          <h2 id="izrada" className="mt-3 text-h2">
            Kako nastaje jedan par
          </h2>
        </div>
        <ol className="mx-auto grid max-w-[88rem] grid-cols-2 gap-x-4 gap-y-10 px-5 pb-16 lg:grid-cols-4 lg:gap-x-6 lg:px-10">
          {about.process.map((step, index) => (
            <li key={step.photo}>
              <Photo image={photo(step.photo)} sizes="(min-width: 64rem) 22vw, 46vw" className="aspect-[3/4] w-full" />
              <p className="label mt-4 text-paper/70">
                {String(index + 1).padStart(2, '0')} · {step.caption}
              </p>
              <p className="mt-2 text-small text-paper/90 lg:text-body">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* The mark in every pair. */}
      <section aria-labelledby="znak" className="mx-auto grid max-w-[88rem] gap-10 px-5 py-20 lg:grid-cols-[4fr_7fr] lg:items-end lg:gap-16 lg:px-10 lg:py-24">
        <div className="lg:pb-4">
          <h2 id="znak" className="text-h2">
            Znak radionice
          </h2>
          <p className="mt-5 text-body-lg">Svaki par nosi znak sa balerinom, utisnut u uložak.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:gap-6">
          <Photo image={photo(about.photos.mark)} sizes="(min-width: 64rem) 28vw, 50vw" className="aspect-[4/5] w-full" />
          <Photo image={photo(about.photos.insoles)} sizes="(min-width: 64rem) 28vw, 50vw" className="aspect-[4/5] w-full" />
        </div>
      </section>

      <Stitch className="text-accent" />

      {/* The newspaper story, pinned on paper. */}
      <section aria-labelledby="novine" className="mx-auto grid max-w-[88rem] items-center gap-10 px-5 py-20 lg:grid-cols-[5fr_6fr] lg:gap-20 lg:px-10 lg:py-24">
        <div className="border border-line bg-card p-4 lg:p-6">
          <Photo image={photo(about.photos.newspaper)} sizes="(min-width: 64rem) 40vw, 100vw" className="aspect-[4/5] w-full -rotate-1" />
        </div>
        <div>
          <p className="label text-accent">Pisali su o nama</p>
          <h2 id="novine" className="mt-4 text-h1">
            „Dva majstora za tri kontinenta“
          </h2>
          <p className="mt-5 text-muted">[TODO: naziv novina, godina i jedna rečenica iz članka]</p>
          <p className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/katalog" className="button">
              Pogledajte modele
            </Link>
            <Link href="/kontakt" className="font-medium">
              Gde se nalazimo
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}
