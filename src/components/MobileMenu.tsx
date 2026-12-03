'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { contact, navigation, viberHref, whatsappHref } from '@/content/site'

import { isActive, type MenuCategory } from './MainNav'

const focusable = 'a[href], button:not([disabled])'

/**
 * Phones only: the menu (burger) button in the header and the full-screen panel it opens below the
 * header row. The panel holds the main links, the model categories under "Modeli", and the
 * phone, Viber, WhatsApp, address and hours.
 */
export function MobileMenu({ categories, onOpenChange }: { categories: MenuCategory[]; onOpenChange: (open: boolean) => void }) {
  const pathname = usePathname()
  // The menu belongs to the page it was opened on, so it closes by itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const [modelsOpen, setModelsOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = (returnFocus: boolean) => {
    setOpenOn(null)
    if (returnFocus) buttonRef.current?.focus()
  }

  useEffect(() => onOpenChange(open), [open, onOpenChange])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    // Tab and Shift+Tab stay between the button and the panel's links.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenOn(null)
        buttonRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || !buttonRef.current || !panelRef.current) return
      const items = [buttonRef.current, ...panelRef.current.querySelectorAll<HTMLElement>(focusable)].filter(
        (item) => item.offsetParent !== null || item === buttonRef.current,
      )
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      } else if (!items.includes(document.activeElement as HTMLElement)) {
        event.preventDefault()
        first.focus()
      }
    }

    // The panel is for phones; if the screen grows past the breakpoint, the desktop nav takes over.
    const wide = window.matchMedia('(min-width: 48rem)')
    const onWide = () => wide.matches && setOpenOn(null)

    document.addEventListener('keydown', onKeyDown)
    wide.addEventListener('change', onWide)
    return () => {
      root.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const linkClick = () => close(false)

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobilni-meni"
        onClick={() => {
          if (open) return close(false)
          setModelsOpen(isActive('/katalog', pathname))
          setOpenOn(pathname)
        }}
        aria-label={open ? 'Zatvori meni' : 'Meni'}
        className="-mr-2.5 flex size-11 items-center justify-center"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5">
          {open ? <path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5" /> : <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />}
        </svg>
      </button>

      <div
        ref={panelRef}
        id="mobilni-meni"
        hidden={!open}
        className="fixed inset-x-0 top-[calc(3.75rem+1px)] bottom-0 overflow-y-auto overscroll-contain bg-paper transition-[opacity,translate] duration-200 ease-out starting:-translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0"
      >
        <div className="flex min-h-full flex-col px-5 pt-6 pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
          <nav aria-label="Glavni meni">
            <ul>
              {navigation.map((item) => {
                const active = isActive(item.href, pathname)
                const link = (
                  <Link
                    href={item.href}
                    onClick={linkClick}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-block py-2 font-display font-medium text-h2 decoration-2 underline-offset-[0.25em] ${active ? 'underline decoration-accent' : 'no-underline'}`}
                  >
                    {item.label}
                  </Link>
                )
                if (item.href !== '/katalog' || categories.length === 0) {
                  return (
                    <li key={item.href} className="border-b border-line py-1">
                      {link}
                    </li>
                  )
                }
                return (
                  <li key={item.href} className="border-b border-line py-1">
                    <div className="flex items-center justify-between gap-4">
                      {link}
                      <button
                        type="button"
                        aria-expanded={modelsOpen}
                        aria-controls="mobilni-meni-modeli"
                        aria-label="Kategorije modela"
                        onClick={() => setModelsOpen(!modelsOpen)}
                        className="-mr-3 flex size-12 items-center justify-center"
                      >
                        <svg aria-hidden viewBox="0 0 12 12" className={`size-4 transition-transform ${modelsOpen ? 'rotate-180' : ''}`}>
                          <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </button>
                    </div>
                    <ul id="mobilni-meni-modeli" hidden={!modelsOpen} className="mb-4 ml-1 border-l border-line pl-4">
                      {categories.map((category) => (
                        <li key={category.slug}>
                          <Link
                            href={`/katalog/${category.slug}`}
                            onClick={linkClick}
                            aria-current={pathname === `/katalog/${category.slug}` ? 'page' : undefined}
                            className="inline-block py-2 text-body-lg no-underline aria-[current=page]:underline aria-[current=page]:decoration-accent"
                          >
                            {category.name}
                          </Link>
                          {category.children.length > 0 && (
                            <ul className="mb-2 flex flex-wrap gap-x-5 text-muted">
                              {category.children.map((child) => (
                                <li key={child.slug}>
                                  <Link
                                    href={`/katalog/${child.slug}`}
                                    onClick={linkClick}
                                    aria-current={pathname === `/katalog/${child.slug}` ? 'page' : undefined}
                                    className="inline-block py-1.5 no-underline aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-accent"
                                  >
                                    {child.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="mt-auto pt-12">
            <p className="font-display font-medium text-h1">
              <a href={`tel:${contact.mobile.tel}`} onClick={linkClick} className="no-underline">
                {contact.mobile.display}
              </a>
            </p>
            <p className="mt-3 flex gap-6 font-medium">
              <a href={viberHref}>Viber</a>
              <a href={whatsappHref}>WhatsApp</a>
            </p>
            <div className="mt-6 text-small text-muted">
              <p>
                {contact.street}, {contact.city}
              </p>
              {contact.hours.map((row) => (
                <p key={row.days}>
                  {row.days}: {row.time}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
