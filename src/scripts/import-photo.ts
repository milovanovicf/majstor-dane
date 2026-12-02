/**
 * Adds one photo to the media library: PHOTO=/path/to.jpg ALT="Opis" pnpm payload run src/scripts/import-photo.ts
 * Skips the upload when a file with the same name is already there.
 */
import config from '@payload-config'
import path from 'path'
import { getPayload } from 'payload'

const file = process.env.PHOTO
const alt = process.env.ALT
if (!file || !alt) throw new Error('Set PHOTO (path to the image) and ALT (its description).')

const payload = await getPayload({ config })
const name = path.parse(file).name
const { docs } = await payload.find({ collection: 'media', where: { filename: { like: name } }, limit: 1 })
if (docs[0]) {
  console.log(`Already in the library: ${docs[0].filename} (id ${docs[0].id})`)
} else {
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    filePath: file,
    context: { skipRevalidate: true },
  })
  console.log(`Added ${doc.filename} (id ${doc.id}), ${doc.width}×${doc.height}`)
}
process.exit(0)
