import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook } from 'payload'

/** Pages a redirect can point at, and where each lives on the site. */
export const redirectTargets = { shoes: '/modeli', categories: '/modeli' } as const
type TargetCollection = keyof typeof redirectTargets

/**
 * "https://majstordane.com/Proizvod/zenske-latino-zl003/?x=1" → "/proizvod/zenske-latino-zl003".
 * Redirects are stored and looked up in this form, so a trailing slash, the domain or the case of
 * an old link don't matter.
 */
export function normalizePath(value: string) {
  let path = value.trim()
  try {
    path = new URL(path, 'http://x').pathname
  } catch {
    return path
  }
  try {
    path = decodeURIComponent(path)
  } catch {}
  path = path.toLowerCase().replace(/\/{2,}/g, '/')
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export const normalizeFrom: CollectionBeforeValidateHook = ({ data }) => {
  if (typeof data?.from === 'string') data.from = normalizePath(data.from)
  return data
}

/**
 * When a published page's slug changes, its old address keeps working: a redirect from the old
 * path to the document itself, so it follows any later slug change too and never chains.
 */
export const redirectOldSlug =
  (collection: TargetCollection): CollectionBeforeChangeHook =>
  async ({ context, data, operation, originalDoc, req }) => {
    if (context.skipRedirect || operation !== 'update' || !originalDoc?.id || typeof data.slug !== 'string') return data
    // A model's address is live only once published; saving a draft doesn't move it yet.
    if ('_status' in data && data._status !== 'published') return data

    const live = await req.payload.findByID({ collection, id: originalDoc.id, depth: 0, draft: false, req, disableErrors: true })
    if (!live?.slug || live.slug === data.slug) return data
    if ('_status' in live && live._status !== 'published') return data

    const oldPath = `${redirectTargets[collection]}/${live.slug}`
    const newPath = `${redirectTargets[collection]}/${data.slug}`
    // A redirect from the new address would never be reached; it only confuses the list.
    await req.payload.delete({ collection: 'redirects', where: { from: { equals: newPath } }, req })
    const existing = await req.payload.find({ collection: 'redirects', where: { from: { equals: oldPath } }, limit: 1, depth: 0, req })
    const redirect = { from: oldPath, to: { type: 'reference' as const, reference: { relationTo: collection, value: originalDoc.id } } }
    if (existing.docs[0]) {
      await req.payload.update({ collection: 'redirects', id: existing.docs[0].id, data: redirect, req })
    } else {
      await req.payload.create({ collection: 'redirects', data: redirect, req })
    }
    return data
  }
