import type { CollectionConfig, TextFieldSingleValidation } from 'payload'

import { loggedIn } from '@/access/roles'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidateSite'

/**
 * A description, not a label: at least four words, and not a file name. Words can't tell a model
 * name from a description, so the field's help text asks for model, material and colour.
 */
const validateAlt: TextFieldSingleValidation = (value) => {
  const text = value?.trim() ?? ''
  if (!text) return 'Opišite šta se vidi na slici.'
  if (/\.(jpe?g|png|webp)$/i.test(text) || /^(img|dsc|image|photo)[\s_-]*\d/i.test(text)) {
    return 'Ovo je naziv fajla. Opišite rečima šta se vidi: model, materijal i boju.'
  }
  const words = text.split(/\s+/).filter((word) => /\p{L}{2,}/u.test(word))
  if (words.length < 4) return 'Opis je prekratak. Navedite model, materijal i boju, npr. „Latino sandala od zlatnog glittera, pogled spreda".'
  return true
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Slika', plural: 'Slike' },
  admin: { group: 'Katalog' },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  access: {
    read: () => true,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Opis slike',
      required: true,
      validate: validateAlt,
      admin: {
        description:
          'Obavezno. Jednom rečenicom opišite šta se vidi: model, materijal i boju, npr. „Tango sandala od crnog satena sa kristalima, štikla 7 cm, pogled sa strane". Sam naziv modela nije dovoljan. Čitaju ga pretraživači i slabovidi posetioci.',
      },
    },
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 900, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'detail', width: 1600, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
  },
}
