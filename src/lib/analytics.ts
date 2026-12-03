import { track } from '@vercel/analytics'

/**
 * The site's custom events, in one place so the analytics provider can be swapped here alone.
 * See docs/analytics.md.
 */
export type AnalyticsEvent =
  | { name: 'inquiry_submitted'; source: 'model' | 'kontakt' | 'kako-naruciti' }
  | { name: 'phone_click' | 'viber_click' | 'whatsapp_click'; page: string }

export function trackEvent({ name, ...properties }: AnalyticsEvent) {
  track(name, properties)
}

/** The path the visitor was on before the current one, for client-side navigations. */
let previous: string | undefined
let current: string | undefined
export function recordPath(path: string) {
  if (path === current) return
  previous = current
  current = path
}
export const previousPath = () => previous
