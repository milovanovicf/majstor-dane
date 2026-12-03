/**
 * The site's public origin, for canonical URLs, the sitemap and JSON-LD. Preview deployments point
 * at production, so search engines never treat a preview URL as the original.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString()
}
