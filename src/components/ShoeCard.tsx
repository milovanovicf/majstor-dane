import Link from 'next/link'

import { coverOf } from '@/lib/catalog'
import { categoriesOf } from '@/lib/seo'
import { mainCategory } from '@/lib/seo-defaults'
import type { Shoe } from '@/payload-types'

import { Photo } from './Photo'
import { formatPrice } from './price'
import { ShoePhotoTransition } from './ShoePhotoTransition'


/**
 * One model in a passe-partout: the same mat and padding around every photo, and the whole photo
 * shown on white, so photos taken on different backgrounds sit together. A large card spans two
 * columns (and two rows on wide screens); its photo area grows to the height of the two rows so
 * the captions beside it stay on the same line.
 */
export function ShoeCard({
  shoe,
  large = false,
  wideOnPhone = false,
  meta = true,
  priority = false,
}: {
  shoe: Shoe
  large?: boolean
  wideOnPhone?: boolean
  /** Loaded first and shown without the fade: the card is the page's largest paint. */
  priority?: boolean
  /**
   * The mono category and price line under the name, for catalog pages. Without it (the home
   * page) only the name shows.
   */
  meta?: boolean
}) {
  const price = formatPrice(shoe.priceFrom)
  const metaLine = [mainCategory(categoriesOf(shoe))?.name, price && `od ${price}`].filter(Boolean).join(' · ')
  const span = large ? 'col-span-2 lg:row-span-2' : wideOnPhone ? 'col-span-2 lg:col-span-1' : ''
  return (
    <li className={`flex flex-col ${span}`}>
      <Link href={`/modeli/${shoe.slug}`} className="group flex flex-1 flex-col no-underline">
        <div className={`border border-line bg-card p-3 lg:p-4 ${large ? 'lg:flex lg:flex-1 lg:flex-col' : ''}`}>
          <ShoePhotoTransition slug={shoe.slug}>
            <Photo
              image={coverOf(shoe)}
              sizes={large ? '(min-width: 64rem) 46vw, 100vw' : wideOnPhone ? '(min-width: 64rem) 22vw, 100vw' : '(min-width: 64rem) 22vw, 46vw'}
              className={`w-full bg-white ${large ? 'aspect-[4/5] lg:aspect-auto lg:min-h-0 lg:flex-1' : 'aspect-[4/5]'}`}
              fit="contain"
              zoom
              priority={priority}
            />
          </ShoePhotoTransition>
        </div>
        {/* Exactly two lines for every name, cut with an ellipsis, so the lines below align in a row. */}
        <span className="mt-3 line-clamp-2 min-h-[2lh] leading-snug font-medium decoration-accent pointer-fine:group-hover:underline">{shoe.name}</span>
        {meta && <span className="label mt-1 block min-h-[1lh] text-muted">{metaLine}</span>}
      </Link>
    </li>
  )
}

type Block = { large?: Shoe; rest: Shoe[]; mirrored: boolean }

/**
 * Splits models into blocks that each fill whole rows of four: modules of one large model (2×2)
 * and four regular ones, and plain rows of four between them. A module takes five models and
 * eight cells, so the number of large models must equal the count modulo 4. Large models are the
 * ones marked "Istaknut", then the first ones. Returns nothing when the count can't fill rows.
 */
function rhythm(shoes: Shoe[]): Block[] | undefined {
  let large = shoes.length % 4
  if (large === 0 && shoes.length >= 20) large = 4
  if (large === 0 || large * 5 > shoes.length) return undefined

  const marked = shoes.filter((shoe) => shoe.featured)
  const picked = [...marked, ...shoes.filter((shoe) => !shoe.featured)].slice(0, large)
  const rest = shoes.filter((shoe) => !picked.includes(shoe))

  const blocks: Block[] = []
  let rows = (rest.length - large * 4) / 4
  picked.forEach((shoe, index) => {
    blocks.push({ large: shoe, rest: rest.splice(0, 4), mirrored: index % 2 === 1 })
    if (rows > 0 && index < picked.length - 1) {
      blocks.push({ rest: rest.splice(0, 4), mirrored: false })
      rows--
    }
  })
  while (rest.length) blocks.push({ rest: rest.splice(0, 4), mirrored: false })
  return blocks
}

type GridProps = {
  shoes: Shoe[]
  meta?: boolean
  /** How many cards, from the top, load first and skip the fade: those in the first screen. */
  eager?: number
}

export function ShoeGrid({ shoes, meta = true, eager = 0 }: GridProps) {
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-12'
  const blocks = rhythm(shoes)

  if (!blocks) {
    // Six fill two rows of three; otherwise four across. On phones an odd count starts with one
    // model across the full width, so the two columns come out even.
    const columns = shoes.length === 6 ? 'lg:grid-cols-3' : ''
    return (
      <ul className={`${grid} ${columns}`}>
        {shoes.map((shoe, index) => (
          <ShoeCard
            key={shoe.id}
            shoe={shoe}
            meta={meta}
            wideOnPhone={index === 0 && shoes.length % 2 === 1}
            priority={index < eager}
          />
        ))}
      </ul>
    )
  }

  // Mirrored: two regular models first, so the large one lands in the right half.
  const cards = blocks.flatMap((block) => {
    const regular = block.rest.map((shoe) => ({ shoe, large: false }))
    if (!block.large) return regular
    const large = { shoe: block.large, large: true }
    return block.mirrored ? [...regular.slice(0, 2), large, ...regular.slice(2)] : [large, ...regular]
  })
  return (
    <ul className={grid}>
      {cards.map(({ shoe, large }, index) => (
        <ShoeCard key={shoe.id} shoe={shoe} meta={meta} large={large} priority={index < eager} />
      ))}
    </ul>
  )
}
