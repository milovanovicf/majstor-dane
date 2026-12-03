import { redirectOrNotFound } from '@/lib/catalog'

/**
 * Unmatched URLs land here: an old address (the previous site's /proizvod/… and
 * /kategorija-proizvoda/…, renamed models) gets its permanent redirect from the admin's
 * "Preusmerenja"; anything else gets the site's 404 inside the site layout.
 */
export default async function UnknownPage({ params }: { params: Promise<{ unknown: string[] }> }) {
  const { unknown } = await params
  return redirectOrNotFound(`/${unknown.join('/')}`)
}
