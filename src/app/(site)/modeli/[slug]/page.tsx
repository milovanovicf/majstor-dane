import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { InquiryForm } from '@/components/InquiryForm'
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
      <dt className="text-small text-muted">{title}</dt>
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
    <article className="mx-auto max-w-[88rem] px-5 pt-10 lg:px-10 lg:pt-14">
      {preview && (
        <p className="mb-6 border border-accent p-3 text-small">
          Pregled nacrta: ovako će stranica izgledati posle objave. <Link href="/preview/exit" prefetch={false}>Izađi iz pregleda</Link>
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[11fr_9fr] lg:gap-12">
        <ShoeGallery images={images} />

        <div className="lg:pt-2">
          {category && (
            <p className="text-small text-muted">
              <Link href={`/katalog/${category.slug}`}>{category.name}</Link>
            </p>
          )}
          <h1 className="mt-1 text-h1">{shoe.name}</h1>
          {price && (
            <p className="mt-3 text-body-lg">
              od {price}
              {shoe.priceNote && <span className="block text-body text-muted">{shoe.priceNote}</span>}
            </p>
          )}
          {shoe.shortDescription && <p className="mt-4">{shoe.shortDescription}</p>}

          <dl className="mt-6 space-y-3 border-t border-line pt-5">
            <OptionList title="Visina štikle" values={shoe.heelHeights} />
            <OptionList title="Materijali i boje" values={shoe.materials} />
            <div>
              <dt className="text-small text-muted">Izrada</dt>
              <dd>Po meri: mere uzimamo u radionici. [TODO: rok izrade od klijenta]</dd>
            </div>
          </dl>

          <p className="mt-6 flex flex-wrap gap-3">
            <a href="#upit" className="button">
              Pošaljite upit
            </a>
            <a href={`tel:${contact.mobile.tel}`} className="button button-secondary">
              Dogovorite dolazak
            </a>
          </p>

          {shoe.description && (
            <div className="prose-text mt-8 border-t border-line pt-6">
              <RichText data={shoe.description} disableContainer />
            </div>
          )}
        </div>
      </div>

      {/* Heading beside the form, in the same columns as the contact page. */}
      <section
        id="upit"
        aria-labelledby="upit-naslov"
        className="mt-20 grid scroll-mt-6 gap-8 border-t border-line pt-12 lg:grid-cols-[4fr_7fr] lg:gap-16"
      >
        <div>
          <h2 id="upit-naslov" className="text-h2">
            Upit za model {shoe.name}
          </h2>
          <p className="mt-3 text-muted">
            Ili nas pozovite na <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>, pišite na{' '}
            <a href={viberHref}>Viber</a> ili <a href={whatsappHref}>WhatsApp</a>.
          </p>
        </div>
        <div>
          <InquiryForm shoe={{ id: shoe.id, name: shoe.name }} />
        </div>
      </section>
    </article>
  )
}
