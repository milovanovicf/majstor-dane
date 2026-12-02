import { notFound } from 'next/navigation'

/**
 * Unmatched URLs land here so they get the site's 404 inside the site layout. Milestone 5 looks up
 * one-off redirects for old URLs here before giving up.
 */
export default function UnknownPage() {
  notFound()
}
