import type { Media } from '@/payload-types'

type Props = {
  image: Media | undefined
  sizes: string
  className?: string
  priority?: boolean
  /** Zoom in slightly on hover; for product photos only. */
  zoom?: boolean
  /**
   * `contain` shows the whole photo inside the frame instead of filling it. The frame then needs
   * its own size (an aspect ratio or a height); the photo doesn't set it.
   */
  fit?: 'cover' | 'contain'
  /** Which part of a cropped photo stays in view, as CSS object-position; wins over the focal point. */
  position?: string
  /** Replaces the alt text stored with the photo. */
  alt?: string
}

/**
 * Serves the sizes Payload already generated on upload, so Vercel's image optimizer (billed per
 * image) isn't needed. `className` sizes the frame. With `zoom`, the photo grows slightly inside it
 * when it, or the link around it (`group`), is hovered with a mouse.
 */
const zoomClass =
  'transition-[scale,opacity] duration-300 ease-out motion-safe:pointer-fine:group-hover:scale-[1.03] motion-safe:pointer-fine:hover:scale-[1.03]'

/** The main photo on a model's page; the page preloads it with the same sizes. */
export const galleryPhotoSizes = '(min-width: 64rem) 55vw, 100vw'

/** The generated sizes as a srcset, and the file for browsers without srcset support. */
export function sourcesOf(image: Media) {
  const variants = [image.sizes?.thumbnail, image.sizes?.card, image.sizes?.detail, image]
  const srcSet = variants
    .filter((variant) => variant?.url && variant.width)
    .map((variant) => `${variant!.url} ${variant!.width}w`)
    .join(', ')
  return { srcSet, fallback: image.sizes?.card?.url ?? image.url ?? '' }
}

export function Photo({ image, sizes, className = '', priority = false, zoom = false, fit = 'cover', position, alt }: Props) {
  if (!image?.url) {
    return <div className={`bg-line ${className}`} role="img" aria-label="Fotografija uskoro" />
  }

  const { srcSet, fallback } = sourcesOf(image)

  return (
    <span className={`block overflow-hidden ${fit === 'contain' ? 'relative' : ''} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- see the comment above the component */}
      <img
        src={fallback}
        srcSet={srcSet || undefined}
        sizes={sizes}
        alt={alt ?? image.alt}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        // Fades in once loaded (globals.css); the priority photo is the largest paint and doesn't wait.
        data-fade={priority ? undefined : ''}
        // The layout's script marks the photo as loaded before React hydrates it.
        suppressHydrationWarning
        className={`block size-full ${fit === 'contain' ? 'absolute inset-0 object-contain' : 'object-cover'} ${zoom ? zoomClass : ''}`}
        style={
          position
            ? { objectPosition: position }
            : image.focalX != null && image.focalY != null
              ? { objectPosition: `${image.focalX}% ${image.focalY}%` }
              : undefined
        }
      />
    </span>
  )
}
