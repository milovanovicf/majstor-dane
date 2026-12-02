import Link from 'next/link'

import { coverOf } from '@/lib/catalog'
import type { Shoe } from '@/payload-types'

import { Photo } from './Photo'
import { formatPrice } from './price'

export function ShoeCard({ shoe }: { shoe: Shoe }) {
  const price = formatPrice(shoe.priceFrom)
  return (
    <li>
      <Link href={`/modeli/${shoe.slug}`} className="group block no-underline">
        <Photo
          image={coverOf(shoe)}
          sizes="(min-width: 64rem) 22vw, (min-width: 40rem) 30vw, 46vw"
          className="aspect-[4/5] w-full transition-opacity group-hover:opacity-90"
        />
        <span className="mt-3 block leading-snug group-hover:underline">{shoe.name}</span>
        {price && <span className="block text-sm text-muted">od {price}</span>}
      </Link>
    </li>
  )
}

export function ShoeGrid({ shoes }: { shoes: Shoe[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {shoes.map((shoe) => (
        <ShoeCard key={shoe.id} shoe={shoe} />
      ))}
    </ul>
  )
}
