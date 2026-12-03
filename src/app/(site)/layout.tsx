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

/**
 * Runs before the page's images start loading, so it sees every load: marks each photo as loaded
 * for its fade-in (globals.css). Without JavaScript the class is never set and nothing is hidden.
 */
const markLoadedPhotos = `document.documentElement.classList.add('fade-photos');
['load', 'error'].forEach(function (type) {
  document.addEventListener(type, function (event) {
    if (event.target.tagName === 'IMG') event.target.setAttribute('data-loaded', '');
  }, true);
});`

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    // The script below adds `fade-photos` to the class list before React hydrates.
    <html lang="sr-Latn" className={`${display.variable} ${body.variable} ${mono.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: markLoadedPhotos }} />
      </head>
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
