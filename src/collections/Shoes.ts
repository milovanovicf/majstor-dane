import {
  BoldFeature,
  FixedToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import { loggedIn, publishedOrLoggedIn } from '@/access/roles'
import { nameSlugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidateSite'

export const Shoes: CollectionConfig = {
  slug: 'shoes',
  labels: { singular: 'Model', plural: 'Modeli' },
  access: {
    read: publishedOrLoggedIn,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  versions: { drafts: true, maxPerDoc: 10 },
  defaultSort: ['sortOrder', 'name'],
  admin: {
    group: 'Katalog',
    useAsTitle: 'name',
    defaultColumns: ['name', 'gallery', 'categories', 'priceFrom', 'featured', '_status'],
    listSearchableFields: ['name'],
    preview: (doc) => (doc.id ? `/preview?id=${doc.id}` : null),
  },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Osnovno',
          fields: [
            { name: 'name', type: 'text', label: 'Naziv modela', required: true },
            {
              name: 'categories',
              type: 'relationship',
              relationTo: 'categories',
              hasMany: true,
              required: true,
              label: 'Kategorije',
              admin: { description: 'Model može biti u više kategorija, npr. „Tango" i „Venčane".' },
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Kratak opis',
              maxLength: 200,
              admin: { description: 'Jedna rečenica koja se vidi ispod slike u listi modela.' },
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Opis',
              editor: lexicalEditor({
                features: [
                  ParagraphFeature(),
                  BoldFeature(),
                  ItalicFeature(),
                  UnorderedListFeature(),
                  OrderedListFeature(),
                  LinkFeature(),
                  FixedToolbarFeature(),
                ],
              }),
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'priceFrom',
                  type: 'number',
                  label: 'Cena od (RSD)',
                  min: 0,
                  admin: {
                    step: 1,
                    width: '50%',
                    description: 'Najniža cena u dinarima, samo broj (npr. 9500). Prazno = cena se ne prikazuje.',
                  },
                },
                {
                  name: 'priceNote',
                  type: 'text',
                  label: 'Napomena uz cenu',
                  admin: { width: '50%', description: 'Npr. „cena zavisi od materijala".' },
                },
              ],
            },
          ],
        },
        {
          label: 'Slike',
          fields: [
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              label: 'Slike',
              admin: {
                description:
                  'Prva slika je naslovna. Redosled menjate prevlačenjem. Najbolje izgledaju slike snimljene na istoj pozadini i iz istog ugla.',
              },
            },
          ],
        },
        {
          label: 'Opcije za upit',
          description: 'Kupac bira ove vrednosti u formularu za upit na stranici modela.',
          fields: [
            {
              name: 'heelHeights',
              type: 'text',
              hasMany: true,
              label: 'Visine štikle',
              admin: { description: 'Upišite jednu vrednost i pritisnite Enter, npr. „5 cm".' },
            },
            {
              name: 'materials',
              type: 'text',
              hasMany: true,
              label: 'Materijali i boje',
              admin: {
                description: 'Upišite jednu vrednost i pritisnite Enter, npr. „crni satin".',
              },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          description: 'Nije obavezno. Ako ostavite prazno, koriste se naziv i kratak opis.',
          fields: [
            { name: 'title', type: 'text', label: 'Naslov za Google', maxLength: 70 },
            { name: 'description', type: 'textarea', label: 'Opis za Google', maxLength: 160 },
          ],
        },
      ],
    },
    nameSlugField(),
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Istaknut',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Istaknut model je prikazan veći u listi modela i ima prednost na početnoj strani.',
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: 'Redosled',
      defaultValue: 0,
      admin: { position: 'sidebar', step: 1, description: 'Manji broj se prikazuje ranije.' },
    },
  ],
}
