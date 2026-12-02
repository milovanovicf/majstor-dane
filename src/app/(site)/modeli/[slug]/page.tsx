import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { formatPrice } from '@/components/price'
import { ShoeGallery } from '@/components/ShoeGallery'
import { contact, viberHref, whatsappHref } from '@/content/site'
import { allShoeSlugs, coverOf, media, shoeBySlug } from '@/lib/catalog'
import type { Category, Media } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await allShoeSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shoe = await shoeBySlug((await params).slug)
  if (!shoe) return {}
  const cover = coverOf(shoe)
  return {
    title: shoe.meta?.title || shoe.name,
    description: shoe.meta?.description || shoe.shortDescription || undefined,
    openGraph: cover?.url ? { images: [{ url: cover.sizes?.card?.url ?? cover.url, alt: cover.alt }] } : undefined,
  }
}

function OptionList({ title, values }: { title: string; values: string[] | null | undefined }) {
  if (!values?.length) return null
  return (
    <div>
      <dt className="text-sm text-muted">{title}</dt>
      <dd>{values.join(', ')}</dd>
    </div>
  )
}

export default async function ShoePage({ params }: Props) {
  const shoe = await shoeBySlug((await params).slug)
  if (!shoe) notFound()

  const { isEnabled: preview } = await draftMode()
  const images = (shoe.gallery ?? []).map(media).filter((image): image is Media => Boolean(image))
  const category = shoe.categories?.find((value): value is Category => typeof value === 'object')
  const price = formatPrice(shoe.priceFrom)

  return (
    <article className="mx-auto max-w-6xl px-5 pt-8">
      {preview && (
        <p className="mb-6 border border-accent p-3 text-sm">
          Pregled nacrta: ovako će stranica izgledati posle objave. <Link href="/preview/exit" prefetch={false}>Izađi iz pregleda</Link>
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[11fr_9fr] lg:gap-12">
        <ShoeGallery images={images} />

        <div className="lg:pt-2">
          {category && (
            <p className="text-sm text-muted">
              <Link href={`/katalog/${category.slug}`}>{category.name}</Link>
            </p>
          )}
          <h1 className="mt-1 text-2xl lg:text-3xl">{shoe.name}</h1>
          {price && (
            <p className="mt-3 text-lg">
              od {price}
              {shoe.priceNote && <span className="block text-base text-muted">{shoe.priceNote}</span>}
            </p>
          )}
          {shoe.shortDescription && <p className="mt-4">{shoe.shortDescription}</p>}

          <dl className="mt-6 space-y-3 border-t border-line pt-5">
            <OptionList title="Visina štikle" values={shoe.heelHeights} />
            <OptionList title="Materijali i boje" values={shoe.materials} />
            <div>
              <dt className="text-sm text-muted">Izrada</dt>
              <dd>Po meri vašeg stopala. [TODO: rok izrade od klijenta]</dd>
            </div>
          </dl>

          <p className="mt-6 flex flex-wrap gap-3">
            <a href="#upit" className="button">
              Pošalji upit za ovaj model
            </a>
            <a href={viberHref} className="button button-quiet">
              Viber
            </a>
          </p>

          {shoe.description && (
            <div className="prose-text mt-8 border-t border-line pt-6">
              <RichText data={shoe.description} disableContainer />
            </div>
          )}
        </div>
      </div>

      <section id="upit" aria-labelledby="upit-naslov" className="mt-16 max-w-2xl scroll-mt-6">
        <h2 id="upit-naslov" className="text-xl">
          Upit za model {shoe.name}
        </h2>
        {/* [TODO: M4] Inquiry form prefilled with this model replaces this paragraph. */}
        <p className="mt-3">
          Pozovite nas na <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>, pišite na{' '}
          <a href={viberHref}>Viber</a> ili <a href={whatsappHref}>WhatsApp</a>, ili pošaljite e-mail na{' '}
          <a href={`mailto:${contact.email}?subject=${encodeURIComponent(`Upit: ${shoe.name}`)}`}>{contact.email}</a>.
          Navedite naziv modela, broj, visinu štikle i do kada vam trebaju cipele.
        </p>
      </section>
    </article>
  )
}
