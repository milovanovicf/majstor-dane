import { slugField } from 'payload'

import { slugify } from '@/lib/slugify'

/** Payload's slug field, generated from `name` with Serbian letters transliterated. */
export const nameSlugField = () =>
  slugField({
    useAsSlug: 'name',
    slugify: ({ valueToSlugify }) => slugify(valueToSlugify),
    overrides: (row) => {
      const slug = row.fields[1]
      if (slug && 'label' in slug) {
        slug.label = 'Adresa (slug)'
        slug.admin = {
          ...slug.admin,
          description: 'Deo adrese stranice. Pravi se sam od naziva; posle objave ga ne menjajte.',
        }
      }
      return row
    },
  })
