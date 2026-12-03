'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { navigation } from '@/content/site'

export type MenuCategory = { name: string; slug: string; children: { name: string; slug: string }[] }

const linkClass = 'inline-block py-2 decoration-2 underline-offset-[0.35em]'
const itemClass = 'block py-2.5 tracking-[0.04em] uppercase no-underline hover:text-accent'

function Chevron({ up }: { up: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className={`size-3 transition-transform ${up ? 'rotate-180' : ''}`}>
      <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function isActive(href: string, pathname: string) {
  if (pathname === href || pathname.startsWith(`${href}/`)) return true
  return href === '/katalog' && pathname.startsWith('/modeli/')
}

export function MainNav({ categories }: { categories: MenuCategory[] }) {
  const pathname = usePathname()
  // The menu belongs to the page it was opened on, so it closes by itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const [expanded, setExpanded] = useState<string | null>(null)
  const itemRef = useRef<HTMLLIElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  // A short delay before a hover closes the menu, so the pointer can cross the gap down to it.
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hoverOpen = () => {
    clearTimeout(closeTimer.current)
    setOpenOn(pathname)
  }
  const hoverClose = () => {
    closeTimer.current = setTimeout(() => setOpenOn(null), 200)
  }

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!itemRef.current?.contains(event.target as Node)) setOpenOn(null)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return (
    <nav aria-label="Glavni meni" className="hidden md:block">
      <ul className="flex gap-x-5 whitespace-nowrap lg:gap-x-6">
        {navigation.map((item) => {
          const active = isActive(item.href, pathname)
          const link = (
            <Link
              href={item.href}
              // The page changes but the link keeps focus, and the first key pressed after a mouse
              // click (an arrow to scroll, say) would show its focus ring. Keyboard users (detail 0)
              // keep their place.
              onClick={(event) => event.detail > 0 && event.currentTarget.blur()}
              aria-current={active ? 'page' : undefined}
              className={`${linkClass} ${active ? 'underline decoration-accent' : 'no-underline hover:underline'}`}
            >
              {item.label}
            </Link>
          )
          if (item.href !== '/katalog' || categories.length === 0) return <li key={item.href}>{link}</li>

          return (
            <li
              key={item.href}
              ref={itemRef}
              className="flex items-center lg:relative"
              onPointerEnter={(event) => event.pointerType === 'mouse' && hoverOpen()}
              onPointerLeave={(event) => event.pointerType === 'mouse' && hoverClose()}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                  setOpenOn(null)
                  toggleRef.current?.focus()
                }
              }}
            >
              {link}
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={open}
                aria-controls="meni-modeli"
                aria-label="Kategorije modela"
                onClick={() => setOpenOn(open ? null : pathname)}
                className="flex size-7 items-center justify-center lg:ml-1 lg:size-8"
              >
                <Chevron up={open} />
              </button>
              {/* Under "Modeli" on wide screens; below that, against the header's left edge. */}
              <div
                id="meni-modeli"
                hidden={!open}
                className="absolute top-full left-5 z-10 w-[min(19rem,calc(100%-2.5rem))] whitespace-normal lg:-left-8 lg:w-80 lg:pt-3"
              >
                <ul className="border border-line bg-card px-6 py-5 lg:px-8 lg:py-6">
                  {categories.map((category) => {
                    const hasChildren = category.children.length > 0
                    const isExpanded = expanded === category.slug
                    return (
                      <li key={category.slug}>
                        <div className="flex items-center justify-between gap-3">
                          <Link href={`/katalog/${category.slug}`} className={itemClass}>
                            {category.name}
                          </Link>
                          {hasChildren && (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-controls={`meni-${category.slug}`}
                              aria-label={`Podkategorije: ${category.name}`}
                              onClick={() => setExpanded(isExpanded ? null : category.slug)}
                              className="-mr-2 flex size-9 shrink-0 items-center justify-center text-muted hover:text-accent"
                            >
                              <Chevron up={isExpanded} />
                            </button>
                          )}
                        </div>
                        {hasChildren && (
                          <ul id={`meni-${category.slug}`} hidden={!isExpanded} className="mb-2 ml-1 border-l border-line pl-4">
                            {category.children.map((child) => (
                              <li key={child.slug}>
                                <Link href={`/katalog/${child.slug}`} className={`${itemClass} text-small text-muted`}>
                                  {child.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
