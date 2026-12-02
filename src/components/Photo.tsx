import type { Media } from '@/payload-types'

type Props = {
  image: Media | undefined
  sizes: string
  className?: string
  priority?: boolean
}

/**
 * Serves the sizes Payload already generated on upload, so Vercel's image optimizer (billed per
 * image) isn't needed.
 */
export function Photo({ image, sizes, className = '', priority = false }: Props) {
  if (!image?.url) {
    return <div className={`bg-line ${className}`} role="img" aria-label="Fotografija uskoro" />
  }

  const variants = [image.sizes?.thumbnail, image.sizes?.card, image.sizes?.detail, image]
  const srcSet = variants
    .filter((variant) => variant?.url && variant.width)
    .map((variant) => `${variant!.url} ${variant!.width}w`)
    .join(', ')
  const fallback = image.sizes?.card?.url ?? image.url

  return (
    // eslint-disable-next-line @next/next/no-img-element -- see the comment above the component
    <img
      src={fallback}
      srcSet={srcSet || undefined}
      sizes={sizes}
      alt={image.alt}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={`object-cover ${className}`}
      style={
        image.focalX != null && image.focalY != null
          ? { objectPosition: `${image.focalX}% ${image.focalY}%` }
          : undefined
      }
    />
  )
}
