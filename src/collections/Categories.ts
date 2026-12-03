import type { CollectionConfig, RelationshipFieldSingleValidation, Where } from 'payload'

import { anyone, loggedIn } from '@/access/roles'
import { nameSlugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidateSite'
import { redirectOldSlug } from '@/lib/redirects'

const validateParent: RelationshipFieldSingleValidation = async (value, { id, req }) => {
  if (!value) return true
  const parentId = typeof value === 'object' ? value.value : value
  if (parentId === id) return 'Kategorija ne može biti sama sebi nadređena.'

  const parent = await req.payload.findByID({
    collection: 'categories',
    id: parentId,
    depth: 0,
    req,
  })
  if (parent.parent) return 'Dozvoljena su samo dva nivoa: izaberite glavnu kategoriju.'

  if (id) {
    const { totalDocs } = await req.payload.count({
      collection: 'categories',
      where: { parent: { equals: id } },
      req,
    })
    if (totalDocs > 0) {
      return 'Ova kategorija ima svoje podkategorije, pa ne može i sama biti podkategorija.'
    }
  }
  return true
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategorija', plural: 'Kategorije' },
  access: {
    read: anyone,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  defaultSort: ['sortOrder', 'name'],
  admin: {
    group: 'Katalog',
    useAsTitle: 'name',
    defaultColumns: ['name', 'parent', 'sortOrder'],
    listSearchableFields: ['name'],
  },
  hooks: {
    beforeChange: [redirectOldSlug('categories')],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  // The SEO tab is added by the SEO plugin (payload.config.ts).
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Osnovno',
          fields: [
            { name: 'name', type: 'text', label: 'Naziv', required: true },
            {
              name: 'parent',
              type: 'relationship',
              relationTo: 'categories',
              label: 'Nadređena kategorija',
              admin: {
                description:
                  'Ostavite prazno za glavnu kategoriju (npr. „Ženske"). Za podkategoriju izaberite glavnu (npr. „Tango" pod „Ženske").',
              },
              filterOptions: ({ id }) => {
                const topLevel: Where = { parent: { exists: false } }
                return id ? { and: [topLevel, { id: { not_equals: id } }] } : topLevel
              },
              validate: validateParent,
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Kratak opis',
              maxLength: 300,
              admin: { description: 'Jedna do dve rečenice iznad liste modela.' },
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Naslovna slika',
              admin: { description: 'Prikazuje se na početnoj strani i u listi kategorija.' },
            },
          ],
        },
      ],
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: 'Redosled',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        step: 1,
        description: 'Manji broj se prikazuje ranije.',
      },
    },
    nameSlugField(),
  ],
}
