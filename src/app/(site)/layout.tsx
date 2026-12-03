import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AnalyticsEvents } from '@/components/AnalyticsEvents'
import { ContactBar } from '@/components/ContactBar'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { siteUrl } from '@/lib/site-url'

import { body, display, mono, script } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Majstor Dane, Beograd', template: '%s · Majstor Dane, Beograd' },
  description:
    'Plesne cipele, baletske patike, obuća za gimnastiku, mažoretkinje i folklor. Pravimo po meri u radionici u Beogradu.',
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn" className={`${display.variable} ${body.variable} ${mono.variable} ${script.variable}`}>
      <body className="min-h-screen">
        <a href="#sadrzaj" className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:z-40 focus-visible:bg-paper focus-visible:p-3">
          Preskoči na sadržaj
        </a>
        <SiteHeader />
        <main id="sadrzaj">{children}</main>
        <SiteFooter />
        <ContactBar />
        <Analytics />
        <AnalyticsEvents />
      </body>
    </html>
  )
}
