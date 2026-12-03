'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { contact } from '@/content/site'

/** Without a hero ([data-hero]), the bar appears after this much scrolling. */
const SHOW_AFTER = 300

/**
 * Fixed to the bottom of the screen on phones; the header and footer cover larger screens. It
 * shows once the page is scrolled past its hero, and steps aside while the footer or the page's
 * own inquiry form (#upit) is on screen. Kontakt is the form and the phone already, so not there.
 */
/** A model's page has its own form; the button goes there instead of Kontakt's. */
function toOwnForm(event: React.MouseEvent<HTMLAnchorElement>) {
  if (!document.getElementById('upit')) return
  event.preventDefault()
  window.location.hash = 'upit'
}

export function ContactBar() {
  const pathname = usePathname()
  const [scrolledIn, setScrolledIn] = useState(false)
  const [covered, setCovered] = useState(false)

  useEffect(() => {
    const hero = document.querySelector('[data-hero]')
    const onScroll = () => {
      const past = hero ? hero.getBoundingClientRect().bottom <= 0 : window.scrollY > SHOW_AFTER
      setScrolledIn(past)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const inView = new Set<Element>()
    const onChange = (entries: IntersectionObserverEntry[]) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target)
        else inView.delete(entry.target)
      }
      setCovered(inView.size > 0)
    }
    const footer = new IntersectionObserver(onChange)
    // The form counts as in view once it reaches the upper 60% of the screen; a form just peeking
    // in at the bottom would otherwise hide the bar on short model pages almost at once.
    const form = new IntersectionObserver(onChange, { rootMargin: '0px 0px -40% 0px' })
    const footerElement = document.querySelector('footer')
    if (footerElement) footer.observe(footerElement)
    const formElement = document.getElementById('upit')
    if (formElement) form.observe(formElement)

    return () => {
      window.removeEventListener('scroll', onScroll)
      footer.disconnect()
      form.disconnect()
    }
  }, [pathname])

  if (pathname === '/kontakt') return null
  const shown = scrolledIn && !covered

  return (
    <nav
      aria-label="Brz kontakt"
      aria-hidden={!shown}
      inert={!shown}
      className={`fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 gap-3 border-t border-line bg-paper px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-[translate,opacity,visibility] duration-200 ease-out motion-reduce:translate-y-0 lg:hidden ${shown ? '' : 'invisible translate-y-full opacity-0'}`}
    >
      <a href={`tel:${contact.mobile.tel}`} className="button button-secondary whitespace-nowrap">
        Pozovi
      </a>
      <Link href="/kontakt#upit" onClick={toOwnForm} className="button whitespace-nowrap">
        Pošaljite upit
      </Link>
    </nav>
  )
}
