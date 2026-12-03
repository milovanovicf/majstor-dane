import { postgresAdapter } from '@payloadcms/db-postgres'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { rsLatin } from '@payloadcms/translations/languages/rsLatin'
import path from 'path'
import { buildConfig, type Field } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Shoes } from './collections/Shoes'
import { Users } from './collections/Users'
import { PageSeo } from './globals/PageSeo'
import { loggedIn } from './access/roles'
import { revalidateAfterChange, revalidateAfterDelete } from './hooks/revalidateSite'
import { normalizeFrom } from './lib/redirects'
import { seoDefaults } from './lib/seo-defaults'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || undefined,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Majstor Dane' },
  },
  i18n: {
    supportedLanguages: { 'rs-latin': rsLatin },
    fallbackLanguage: 'rs-latin',
  },
  collections: [Shoes, Categories, Media, Users],
  globals: [PageSeo],
  editor: lexicalEditor(),
  graphQL: { disable: true },
  secret: process.env.PAYLOAD_SECRET ?? '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
  }),
  sharp,
  plugins: [
    // Meta title, description and image on models and categories, with a length counter and a
    // "generate" button that fills in what the site would show anyway.
    seoPlugin({
      collections: ['shoes', 'categories'],
      uploadsCollection: 'media',
      tabbedUI: true,
      fields: ({ defaultFields }) =>
        defaultFields.map((field) => {
          if (!('name' in field)) return field
          const labels: Record<string, [string, string]> = {
            title: ['Naslov za Google', 'Ceo naslov u rezultatima pretrage. Prazno: naziv, kategorija i „· Majstor Dane, Beograd".'],
            description: ['Opis za Google', 'Prazno: kratak opis, ili naziv i kategorija sa „ručna izrada po meri, Beograd".'],
            image: ['Slika za deljenje', 'Kada se link podeli na Viberu, Fejsbuku… Prazno: prva (naslovna) slika.'],
          }
          const label = labels[field.name]
          if (!label) return field
          return { ...field, localized: false, label: label[0], admin: { ...field.admin, description: label[1] } } as typeof field
        }),
      generateTitle: ({ doc, collectionConfig, req }) => seoDefaults.title(doc, collectionConfig?.slug, req),
      generateDescription: ({ doc, collectionConfig, req }) => seoDefaults.description(doc, collectionConfig?.slug, req),
      generateImage: ({ doc, collectionConfig }) => seoDefaults.image(doc, collectionConfig?.slug),
      generateURL: ({ doc, collectionConfig }) => seoDefaults.url(doc, collectionConfig?.slug),
    }),
    // Old addresses (the previous site, renamed models) answered with a permanent redirect.
    redirectsPlugin({
      collections: ['shoes', 'categories'],
      overrides: {
        labels: { singular: 'Preusmerenje', plural: 'Preusmerenja' },
        access: { read: () => true, create: loggedIn, update: loggedIn, delete: loggedIn },
        admin: {
          group: 'Podešavanja',
          useAsTitle: 'from',
          defaultColumns: ['from', 'to', 'updatedAt'],
          description:
            'Stare adrese koje vode na nove stranice. Kada promenite adresu (slug) objavljenog modela ili kategorije, preusmerenje se pravi samo.',
        },
        hooks: {
          beforeValidate: [normalizeFrom],
          afterChange: [revalidateAfterChange],
          afterDelete: [revalidateAfterDelete],
        },
        fields: ({ defaultFields }) =>
          defaultFields.map((field): Field => {
            if (!('name' in field)) return field
            if (field.name === 'from' && field.type === 'text') {
              return {
                ...field,
                label: 'Stara adresa',
                admin: { description: 'Putanja bez domena, npr. /proizvod/zenske-latino-zl003. Kosa crta na kraju i velika slova nisu bitni.' },
              }
            }
            if (field.name === 'to' && field.type === 'group') {
              return {
                ...field,
                fields: field.fields.map((sub): Field => {
                  if (!('name' in sub)) return sub
                  if (sub.name === 'type' && sub.type === 'radio') {
                    return {
                      ...sub,
                      label: 'Vodi na',
                      options: [
                        { label: 'Model ili kategoriju', value: 'reference' },
                        { label: 'Drugu adresu', value: 'custom' },
                      ],
                    }
                  }
                  if (sub.name === 'reference' && sub.type === 'relationship') return { ...sub, label: 'Model ili kategorija' }
                  if (sub.name === 'url' && sub.type === 'text') {
                    return { ...sub, label: 'Adresa', admin: { ...sub.admin, description: 'Npr. /kontakt ili /katalog.' } }
                  }
                  return sub
                }),
              } as Field
            }
            return field
          }),
      },
    }),
    // For now the photos live in Vercel Blob (free on the Hobby plan, no card); Vercel sets the
    // token on the deployed site. Without it (local dev) uploads go to the local /media folder.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN) && !process.env.S3_BUCKET,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      alwaysInsertFields: true,
      clientUploads: true,
      collections: { media: { disablePayloadAccessControl: true } },
    }),
    // Cloudflare R2, for later: setting S3_BUCKET and the other S3_* variables switches to it.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      alwaysInsertFields: true,
      clientUploads: true,
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            [process.env.S3_PUBLIC_URL, prefix, filename].filter(Boolean).join('/'),
        },
      },
      bucket: process.env.S3_BUCKET ?? '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
        },
        // R2 rejects the checksum headers the AWS SDK adds by default to presigned uploads.
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
      },
    }),
  ],
})
