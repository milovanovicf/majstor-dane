import { slugField } from 'payload'

import { slugify } from '@/lib/slugify'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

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
          description:
            'Deo adrese stranice: mala slova, brojevi i crtice, bez č, ć, š, ž, đ. Pravi se sam od naziva. Ako ga promenite posle objave, stara adresa se sama preusmerava na novu.',
        }
        if (slug.type === 'text') {
          slug.validate = (value: string | null | undefined) =>
            !value || slugPattern.test(value) || 'Samo mala slova bez kvačica, brojevi i crtice, npr. „zenske-tango".'
        }
      }
      return row
    },
  })
