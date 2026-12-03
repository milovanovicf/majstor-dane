import { slugField, type TextFieldSingleValidation } from 'payload'

import { slugify } from '@/lib/slugify'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Models and categories share /modeli/<slug>, so a slug may be used only once across both. */
const validateSlug: TextFieldSingleValidation = async (value, { req, collectionSlug }) => {
  if (!value) return true
  if (!slugPattern.test(value)) return 'Samo mala slova bez kvačica, brojevi i crtice, npr. „zenske-tango".'
  const other = collectionSlug === 'shoes' ? 'categories' : 'shoes'
  const { totalDocs } = await req.payload.count({ collection: other, where: { slug: { equals: value } }, req })
  if (totalDocs > 0) {
    return other === 'shoes'
      ? 'Ovu adresu već ima jedan model. Kategorija i model ne mogu imati istu adresu.'
      : 'Ovu adresu već ima jedna kategorija. Model i kategorija ne mogu imati istu adresu.'
  }
  return true
}

/** Payload's slug field, generated from `name` with Serbian letters transliterated. */
export const nameSlugField = () =>
  slugField({
    useAsSlug: 'name',
    slugify: ({ valueToSlugify }) => slugify(valueToSlugify),
    overrides: (row) => {
      const slug = row.fields[1]
      if (slug?.type === 'text') {
        slug.label = 'Adresa (slug)'
        slug.admin = {
          ...slug.admin,
          description:
            'Deo adrese stranice: mala slova, brojevi i crtice, bez č, ć, š, ž, đ. Pravi se sam od naziva. Ako ga promenite posle objave, stara adresa se sama preusmerava na novu.',
        }
        slug.validate = validateSlug
      }
      return row
    },
  })
