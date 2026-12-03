'use client'

import 'leaflet/dist/leaflet.css'

import type { Map as LeafletMap } from 'leaflet'
import { useEffect, useRef } from 'react'

/**
 * The workshop on an OpenStreetMap map. Leaflet draws it, so the page's muted tone goes on the map
 * tiles only (.workshop-map-tiles in globals.css); the pin, the attribution and the zoom buttons
 * keep their own colours. The wheel doesn't zoom, so scrolling the page past the map still works.
 */
export function WorkshopMap({ lat, lon, label, className = '' }: { lat: number; lon: number; label: string; className?: string }) {
  const element = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let map: LeafletMap | undefined
    let cancelled = false
    // Leaflet touches `window` on import, so it loads in the browser only.
    import('leaflet').then((L) => {
      if (cancelled || !element.current) return
      map = L.map(element.current, { center: [lat, lon], zoom: 16, scrollWheelZoom: false })
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        className: 'workshop-map-tiles',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map)
      const pin = L.divIcon({
        className: '',
        html: '<svg viewBox="0 0 24 32" width="28" height="38" aria-hidden="true"><path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 19 12 31 12 31s10.5-12 10.5-19.8C22.5 5.4 18 1 12 1Z" fill="var(--color-accent)" stroke="var(--color-paper)" stroke-width="1.5"/><circle cx="12" cy="11" r="3.6" fill="var(--color-paper)"/></svg>',
        iconSize: [28, 38],
        iconAnchor: [14, 38],
      })
      L.marker([lat, lon], { icon: pin, title: label, alt: label, keyboard: false }).addTo(map)
    })
    return () => {
      cancelled = true
      map?.remove()
    }
  }, [lat, lon, label])

  return <div ref={element} role="region" aria-label={`Mapa: ${label}`} className={`isolate ${className}`} />
}
