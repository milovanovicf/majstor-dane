import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * The catalog is small and changes a few times a week, so any change rebuilds every public page
 * on its next visit instead of tracking which pages show which model.
 * Pass `context: { skipRevalidate: true }` when writing outside Next.js (seed, scripts).
 */
function revalidateSite(context: Record<string, unknown>) {
  if (context.skipRevalidate) return
  revalidatePath('/', 'layout')
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc, context, collection }) => {
  const draftOnly =
    collection.versions?.drafts && doc._status !== 'published' && previousDoc?._status !== 'published'
  if (!draftOnly) revalidateSite(context)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, context }) => {
  revalidateSite(context)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, context }) => {
  revalidateSite(context)
  return doc
}
