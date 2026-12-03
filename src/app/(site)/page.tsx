import type { Metadata } from 'next'
import Link from 'next/link'
import { preload } from 'react-dom'

import { HeelProfile, Stitch } from '@/components/marks'
import { Photo, sourcesOf } from '@/components/Photo'
import { PhotoCarousel } from '@/components/PhotoCarousel'
import { ShoeGrid } from '@/components/ShoeCard'
import { about, contact, home, orderSteps } from '@/content/site'
import { JsonLd } from '@/components/JsonLd'
import { media, photosByName, shoesFromCategories } from '@/lib/catalog'
import { fixedPageMetadata, shoeStoreJsonLd } from '@/lib/seo'

const photoNames = Object.values(home.photos)

export function generateMetadata(): Promise<Metadata> {
  return fixedPageMetadata('home', {
    title: home.title,
    description:
      'Radionica Majstor Dane u Beogradu ručno pravi plesne cipele, baletske patike i obuću za gimnastiku, mažoretkinje, folklor i venčanje, po meri stopala.',
    path: '/',
  })
}

export default async function HomePage() {
  const [dance, stage, wedding, photo, store] = await Promise.all([
    shoesFromCategories(home.grids.dance, 5),
    shoesFromCategories(home.grids.stage, 5),
    shoesFromCategories(['vencanje'], 6),
    photosByName(photoNames),
    shoeStoreJsonLd(),
  ])

  // Up to four photos of each wedding model, model after model.
  const weddingSlides = wedding.flatMap((shoe) =>
    shoe.gallery
      .slice(0, 4)
      .map(media)
      .filter((image) => image !== undefined)
      .map((image) => ({ image, label: shoe.name, href: `/modeli/${shoe.slug}` })),
  )

  // The hero photo is the largest thing on first view: start loading it before the stylesheet.
  const hero = photo(home.photos.hero)
  if (hero) {
    const { srcSet, fallback } = sourcesOf(hero)
    preload(fallback, { as: 'image', imageSrcSet: srcSet, imageSizes: '100vw', fetchPriority: 'high' })
  }

  return (
    <>
      <JsonLd data={store} />
      {/* Text on paper, and the dancers in the workshop's sandals beside it. */}
      {/* The text first, over one photo of dancers in the workshop's sandals. */}
      <section data-hero className="relative isolate overflow-hidden bg-ink text-white">
        <Photo image={hero} sizes="100vw" className="absolute inset-0 -z-10 grayscale" priority />
        {/* A flat tint, not a gradient, so white text reads on the light floor. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-ink/50" />
        <div className="mx-auto flex min-h-[max(100svh,40rem)] max-w-[88rem] flex-col justify-center px-5 py-24 lg:px-10">
          <div className="max-w-2xl">
            <p className="label text-white/85">
              Radionica obuće · {contact.street}, {contact.city}
            </p>
            <h1 className="mt-6 font-script text-display">{home.title}</h1>
            <p className="mt-6 text-body-lg text-white/90">{home.intro[0]}</p>
            <p className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/katalog" className="button">
                Pogledajte modele
              </Link>
              <Link href="/kako-naruciti" className="font-medium text-white">
                Kako se naručuje
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Dense, then open, then dense again: a grid, the wedding section, a second grid. */}
      {dance.length > 0 && (
        <section aria-labelledby="modeli" className="mx-auto max-w-[88rem] px-5 pt-20 pb-24 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-accent">Iz kataloga</p>
              <h2 id="modeli" className="mt-3 text-h2">
                Plesne cipele
              </h2>
              <p className="mt-2 text-muted">Za latino, tango i standard.</p>
            </div>
            <Link href="/katalog/zenske" className="font-medium">
              Sve ženske plesne
            </Link>
          </div>
          <div className="mt-10">
            <ShoeGrid shoes={dance} meta={false} />
          </div>
        </section>
      )}

      {/* A bride's photo, and the wedding models themselves in a carousel beside it. */}
      <section aria-labelledby="vencanje" className="grid bg-card lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:aspect-auto">
          <Photo image={photo(home.photos.wedding)} sizes="(min-width: 64rem) 50vw, 100vw" className="absolute inset-0" position="50% 85%" />
        </div>
        {/* The carousel starts at the text's edge and runs to the right edge of the screen. */}
        <div className="flex min-w-0 flex-col justify-center py-14 lg:py-20">
          <div className="px-5 lg:px-16">
            <h2 id="vencanje" className="text-h1">
              Cipele za venčanje
            </h2>
            <p className="mt-5 text-body-lg">Pravimo ih po meri, kao i plesne. Materijal, boju i ukrase dogovaramo sa vama.</p>
          </div>
          {weddingSlides.length > 0 && (
            <div className="mt-10">
              <PhotoCarousel
                slides={weddingSlides}
                label="Modeli za venčanje"
                sizes="(min-width: 64rem) 21vw, (min-width: 40rem) 44vw, 72vw"
                inset="ml-5 lg:ml-16"
              />
            </div>
          )}
          <p className="mt-8 px-5 lg:px-16">
            <Link href="/katalog/vencanje" className="font-medium">
              Pogledajte venčane modele
            </Link>
          </p>
        </div>
      </section>

      {stage.length > 0 && (
        <section aria-labelledby="nastupi" className="mx-auto max-w-[88rem] px-5 pt-20 pb-24 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-accent">Iz kataloga</p>
              <h2 id="nastupi" className="mt-3 text-h2">
                Obuća za scenu
              </h2>
              <p className="mt-2 text-muted">Za balet, folklor, gimnastiku i heels dance.</p>
            </div>
            <Link href="/katalog" className="font-medium">
              Svi modeli
            </Link>
          </div>
          <div className="mt-10">
            <ShoeGrid shoes={stage} meta={false} />
          </div>
        </section>
      )}

      {/* Ordering: the one numbered sequence on the page. */}
      <section aria-labelledby="porucivanje">
        <div className="mx-auto max-w-[88rem] px-5 pb-24 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="porucivanje" className="text-h2">
              Kako se naručuje
            </h2>
            <Link href="/kako-naruciti" className="font-medium">
              Detaljnije o naručivanju
            </Link>
          </div>
          <Stitch className="mt-8 text-line" />
          <ol className="grid gap-x-10 gap-y-12 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {orderSteps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden className="block font-display font-medium text-display text-accent">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-h3">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Stitch className="text-accent" />

      {/* The years, beside the maker's hands. */}
      <section
        aria-labelledby="tradicija"
        className="mx-auto grid max-w-[88rem] items-center gap-10 px-5 py-20 lg:grid-cols-[6fr_5fr] lg:gap-16 lg:px-10 lg:py-24"
      >
        <Photo
          image={photo(home.photos.hands)}
          sizes="(min-width: 64rem) 52vw, 100vw"
          className="aspect-[4/3] w-full lg:aspect-[5/4]"
        />
        <div>
          <p className="label text-accent">Radionica</p>
          <p className="mt-6 flex items-end gap-4">
            <span className="font-display font-medium text-display text-accent">20</span>
            <span className="pb-2 leading-snug">
              godina
              <br />u radionici
            </span>
          </p>
          <h2 id="tradicija" className="mt-8 text-h2">
            Ručna izrada, par po par
          </h2>
          <p className="mt-5 text-body-lg">{about.text.intro}</p>
          <figure className="mt-8 flex items-center gap-4">
            <Photo image={photo(home.photos.mark)} sizes="6rem" className="aspect-square w-20 shrink-0" />
            <figcaption className="text-small text-muted">Znak radionice, utisnut u uložak.</figcaption>
          </figure>
          <p className="mt-8">
            <Link href="/o-nama" className="font-medium">
              Kako nastaje jedan par
            </Link>
          </p>
        </div>
      </section>

      {/* What is made to measure: a list beside the heel drawing, not another row of numbers. */}
      <section aria-labelledby="po-meri" className="bg-card">
        <div className="mx-auto grid max-w-[88rem] gap-12 px-5 py-20 lg:grid-cols-[5fr_7fr] lg:gap-20 lg:px-10 lg:py-24">
          <div>
            <h2 id="po-meri" className="text-h2">
              Šta birate vi
            </h2>
            <p className="mt-4 text-muted">Svaki model iz kataloga pravimo iznova, za vas.</p>
            {home.heelVisual === 'photo' ? (
              <Photo image={photo(home.photos.heel)} sizes="(min-width: 64rem) 30vw, 100vw" className="mt-10 aspect-[4/3] w-full max-w-md" />
            ) : (
              <HeelProfile className="mt-12 h-auto w-full max-w-sm text-accent" />
            )}
          </div>
          <dl className="divide-y divide-line self-start border-y border-line">
            {home.madeToMeasure.map((item) => (
              <div key={item.title} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
                <dt className="font-display font-medium text-h3">{item.title}</dt>
                <dd className="text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

    </>
  )
}
