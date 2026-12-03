/**
 * Adds the old site's addresses to "Preusmerenja" (see legacy-redirects.ts). Running it again
 * updates the same rows; redirects added by hand are left alone.
 *   pnpm payload run src/scripts/import-legacy-redirects.ts
 * Against production: run it with production's DATABASE_URL, as copy-to-production.ts does.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { normalizePath } from '@/lib/redirects'

import { legacyRedirects } from './legacy-redirects'

const payload = await getPayload({ config })
const context = { skipRevalidate: true }

const { docs: categories } = await payload.find({ collection: 'categories', depth: 0, pagination: false, select: { slug: true } })
const categoryId = new Map(categories.map((category) => [category.slug, category.id]))

let created = 0
let updated = 0
for (const redirect of legacyRedirects) {
  const from = normalizePath(redirect.from)
  let to: { type: 'reference'; reference: { relationTo: 'categories'; value: number } } | { type: 'custom'; url: string }
  if ('category' in redirect) {
    const id = categoryId.get(redirect.category)
    if (!id) throw new Error(`No category "${redirect.category}" for ${from}`)
    to = { type: 'reference', reference: { relationTo: 'categories', value: id } }
  } else {
    to = { type: 'custom', url: redirect.path }
  }

  const { docs } = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, depth: 0 })
  if (docs[0]) {
    await payload.update({ collection: 'redirects', id: docs[0].id, data: { from, to }, context })
    updated++
  } else {
    await payload.create({ collection: 'redirects', data: { from, to }, context })
    created++
  }
}

payload.logger.info(`Redirects from the old site: ${created} added, ${updated} updated, ${legacyRedirects.length} in all.`)
process.exit(0)
