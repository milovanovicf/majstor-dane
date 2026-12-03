'use client'

import { type ReactNode, useCallback, useEffect, useState } from 'react'

import type { MenuCategory } from './MainNav'
import { MobileMenu } from './MobileMenu'

/**
 * The sticky header. On phones it slides away while the page scrolls down and comes back as soon
 * as it scrolls up, but never while the menu is open or a keyboard user is in the header.
 */
export function SiteHeaderFrame({ categories, children }: { categories: MenuCategory[]; children: ReactNode }) {
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const onMenuChange = useCallback((open: boolean) => setMenuOpen(open), [])

  useEffect(() => {
    const phone = window.matchMedia('(max-width: 47.999rem)')
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - lastY) < 4) return
      const header = document.getElementById('zaglavlje')
      const keepShown = !phone.matches || y < 80 || header?.querySelector(':focus-visible')
      setHidden(!keepShown && y > lastY)
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      id="zaglavlje"
      // Only a hidden header gets a transform: a transformed header would become the frame of the
      // menu's fixed panel and squeeze it into the header row.
      className={`sticky top-0 z-30 border-b border-line bg-paper transition-[translate] duration-200 ${hidden && !menuOpen ? '-translate-y-full' : ''}`}
    >
      <div className="mx-auto flex h-15 max-w-[88rem] items-center justify-between gap-x-8 px-5 md:h-auto md:py-3 lg:px-10">
        {children}
        <MobileMenu categories={categories} onOpenChange={onMenuChange} />
      </div>
    </header>
  )
}
