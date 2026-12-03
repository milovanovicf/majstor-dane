import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { ContactBar } from '@/components/ContactBar'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'

import { body, display, mono, script } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SERVER_URL ? new URL(process.env.NEXT_PUBLIC_SERVER_URL) : undefined,
  title: { default: 'Majstor Dane · ručno pravljene plesne cipele po meri', template: '%s · Majstor Dane' },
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
      </body>
    </html>
  )
}
