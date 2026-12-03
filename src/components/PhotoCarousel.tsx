'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { Media } from '@/payload-types'

import { Photo } from './Photo'

export type Slide = { image: Media; label: string; href?: string }

/**
 * A row of product photos, two and a bit in view, moved by swiping or scrolling sideways; it
 * snaps to one photo at a time and the line under it shows where you are. `inset` is a left margin:
 * the row starts there, cut off at the text's edge, and runs out to the right edge of the screen.
 */
export function PhotoCarousel({
  slides,
  label,
  sizes,
  inset = '',
}: {
  slides: Slide[]
  label: string
  sizes: string
  inset?: string
}) {
  const [progress, setProgress] = useState({ start: 0, size: 1 })
  const rowRef = useRef<HTMLUListElement>(null)
  const measure = (row: HTMLUListElement) => {
    const { scrollLeft, scrollWidth, clientWidth } = row
    setProgress({ start: scrollLeft / scrollWidth, size: clientWidth / scrollWidth })
  }

  // Measured on load and whenever the row changes size (photos arriving, a resized window), not
  // only on scroll: until then the bar would show the whole row as in view.
  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    const observer = new ResizeObserver(() => measure(row))
    observer.observe(row)
    for (const item of row.children) observer.observe(item)
    return () => observer.disconnect()
  }, [slides])

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={inset}
    >
      <ul
        ref={rowRef}
        onScroll={(event) => measure(event.currentTarget)}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth lg:gap-6"
      >
        {slides.map((slide, index) => (
          <li
            key={`${slide.image.id}-${index}`}
            aria-roledescription="slide"
            aria-label={`${index + 1} od ${slides.length}`}
            className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-[42%]"
          >
            <Link href={slide.href ?? '#'} aria-label={slide.label} className="group block border border-line bg-paper p-2.5 lg:p-3">
              <Photo image={slide.image} sizes={sizes} className="aspect-[4/5] w-full bg-white" fit="contain" zoom />
            </Link>
          </li>
        ))}
      </ul>
      {slides.length > 1 && (
        <div aria-hidden className="relative mt-6 mr-5 h-0.5 bg-line lg:mr-16">
          <div
            className="absolute inset-y-0 bg-ink transition-[left] duration-300"
            style={{ left: `${progress.start * 100}%`, width: `${Math.min(progress.size, 1) * 100}%` }}
          />
        </div>
      )}
    </section>
  )
}
