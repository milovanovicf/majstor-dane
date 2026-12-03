import { type ReactNode, ViewTransition } from 'react'

/**
 * A model's photo in a card and the main photo on its page carry the same name, so on navigation
 * (and back) the browser morphs one into the other while the rest of the page cross-fades.
 * `default="none"`: the photo takes part in no other transition. Browsers without view
 * transitions simply navigate.
 */
export function ShoePhotoTransition({ slug, children }: { slug: string | null | undefined; children: ReactNode }) {
  if (!slug) return children
  return (
    <ViewTransition name={`shoe-${slug}`} share="shoe-photo" default="none">
      {children}
    </ViewTransition>
  )
}
