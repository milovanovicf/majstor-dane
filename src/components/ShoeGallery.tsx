'use client'

import { useState } from 'react'

import type { Media } from '@/payload-types'

import { galleryPhotoSizes, Photo } from './Photo'
import { ShoePhotoTransition } from './ShoePhotoTransition'

export function ShoeGallery({ images, slug }: { images: Media[]; slug: string | null | undefined }) {
  const [current, setCurrent] = useState(0)

  return (
    <div>
      <ShoePhotoTransition slug={slug}>
        <Photo image={images[current]} sizes={galleryPhotoSizes} className="aspect-[4/5] w-full" priority />
      </ShoePhotoTransition>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Slika ${index + 1} od ${images.length}`}
                aria-pressed={index === current}
                className={`block w-full border-2 ${index === current ? 'border-ink' : 'border-transparent hover:border-line'}`}
              >
                <Photo image={image} sizes="120px" className="aspect-square w-full" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
