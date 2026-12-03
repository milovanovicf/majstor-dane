'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { recordPath, trackEvent } from '@/lib/analytics'

const kinds = [
  ['phone_click', (href: string) => href.startsWith('tel:')],
  ['viber_click', (href: string) => href.startsWith('viber:')],
  ['whatsapp_click', (href: string) => /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)],
] as const

/** Counts taps on every phone, Viber and WhatsApp link on the site, wherever it sits. */
export function AnalyticsEvents() {
  const pathname = usePathname()

  useEffect(() => recordPath(pathname), [pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]')
      const href = link?.getAttribute('href')
      if (!href) return
      const kind = kinds.find(([, matches]) => matches(href))
      if (kind) trackEvent({ name: kind[0], page: window.location.pathname })
    }
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])

  return null
}
