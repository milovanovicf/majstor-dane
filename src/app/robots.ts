import type { MetadataRoute } from 'next'

import { absoluteUrl } from '@/lib/site-url'

/**
 * /admin isn't blocked here on purpose: a blocked page can still be indexed from links, without
 * its content. It answers with `X-Robots-Tag: noindex` instead (next.config.ts), which crawlers
 * only see if they may fetch it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/api/', '/preview'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
