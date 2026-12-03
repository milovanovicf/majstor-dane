import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // The dev badge sits over the bottom-left corner and covers text in screenshots.
  devIndicators: false,
  experimental: {
    // Inquiry photos are shrunk in the browser to stay under this; Vercel's own cap is 4.5 MB.
    serverActions: { bodySizeLimit: '4mb' },
  },
  // Categories lived under /katalog until December 2026; models and categories now share /modeli.
  async redirects() {
    return [
      { source: '/katalog', destination: '/modeli', permanent: true },
      { source: '/katalog/:slug', destination: '/modeli/:slug', permanent: true },
    ]
  },
  // The admin stays out of search results; robots.ts explains why it isn't blocked there.
  async headers() {
    return [{ source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
