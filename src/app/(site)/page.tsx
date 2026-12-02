import Link from 'next/link'

import { Photo } from '@/components/Photo'
import { ShoeGrid } from '@/components/ShoeCard'
import { home, orderSteps } from '@/content/site'
import { featuredShoes, media, topCategories } from '@/lib/catalog'

export default async function HomePage() {
  const [categories, featured] = await Promise.all([topCategories(), featuredShoes()])

  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-8 px-5 pt-8 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-12 lg:pt-12">
        <div
          className="flex aspect-[4/3] items-center justify-center bg-line p-6 text-center text-muted"
          role="img"
          aria-label="Fotografija radionice"
        >
          {home.heroPhotoNote}
        </div>
        <div className="lg:pb-4">
          <h1 className="text-2xl lg:text-3xl">{home.title}</h1>
          {home.intro.map((paragraph) => (
            <p key={paragraph} className="mt-4">
              {paragraph}
            </p>
          ))}
          <p className="mt-6">
            <Link href="/katalog" className="button">
              Pogledajte modele
            </Link>
          </p>
        </div>
      </section>

      {categories.length > 0 && (
        <section aria-labelledby="kategorije" className="mx-auto mt-20 max-w-6xl px-5">
          <h2 id="kategorije" className="text-xl">
            Šta pravimo
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <li key={category.id}>
                <Link href={`/katalog/${category.slug}`} className="group block no-underline">
                  <Photo
                    image={media(category.coverImage)}
                    sizes="(min-width: 64rem) 22vw, (min-width: 48rem) 30vw, 46vw"
                    className="aspect-square w-full transition-opacity group-hover:opacity-90"
                  />
                  <span className="mt-2 block font-serif text-lg group-hover:underline">{category.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {featured.length > 0 && (
        <section aria-labelledby="izdvojeno" className="mx-auto mt-20 max-w-6xl px-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="izdvojeno" className="text-xl">
              Iz radionice
            </h2>
            <Link href="/katalog">Svi modeli</Link>
          </div>
          <div className="mt-6">
            <ShoeGrid shoes={featured} />
          </div>
        </section>
      )}

      <section aria-labelledby="porucivanje" className="mt-20 border-y border-line bg-white/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="porucivanje" className="text-xl">
              Kako se naručuje
            </h2>
            <p className="mt-3 text-muted">Nema korpe ni plaćanja preko sajta. Sve dogovaramo direktno.</p>
            <p className="mt-4">
              <Link href="/kako-naruciti">Detaljnije, i kako da izmerite stopalo</Link>
            </p>
          </div>
          <ol className="grid gap-6 sm:grid-cols-2">
            {orderSteps.map((step, index) => (
              <li key={step.title}>
                <p className="font-serif text-lg">
                  {index + 1}. {step.title}
                </p>
                <p className="mt-1">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
