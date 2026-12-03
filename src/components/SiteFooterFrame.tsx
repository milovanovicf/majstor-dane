'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/**
 * Pages that end with their own contact section get only the footer's bottom row, so the phone
 * and the inquiry button don't show twice in a row.
 */
const compactOn = ['/kontakt', '/kako-naruciti']

/**
 * The footer's frame. The full footer has the contact band above the bottom row; the compact one
 * (on the pages above) has the bottom row alone, on the same sand background.
 */
export function SiteFooterFrame({ band, bottom }: { band: ReactNode; bottom: ReactNode }) {
  const compact = compactOn.includes(usePathname())
  return (
    // Below a page that ends in a coloured band, the footer starts right at its edge. The bottom
    // padding on phones is the contact bar's height, so the bar never covers the last row.
    <footer className="mt-24 bg-sand pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0 [main:has(>section.bg-card:last-child)+&]:mt-0">
      {!compact && band}
      <div className={compact ? 'pt-12' : undefined}>{bottom}</div>
    </footer>
  )
}
