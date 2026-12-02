'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { getPayload } from 'payload'
import sharp from 'sharp'
import { z } from 'zod'

import { contact, inquiry as copy } from '@/content/site'
import { sendEmail } from '@/lib/email'

import {
  contactMethods,
  type Inquiry,
  type InquiryField,
  inquirySchema,
  type InquiryState,
  MAX_PHOTOS,
  MAX_PHOTOS_BYTES,
} from './schema'

/** Faster than a person can fill in the form. Only measured when the browser ran our script. */
const MIN_FILL_MS = 3000

const fields = [
  'name',
  'phone',
  'email',
  'contactMethod',
  'size',
  'footLength',
  'footWidth',
  'heelHeight',
  'material',
  'neededBy',
  'message',
  'consent',
] as const satisfies (keyof Inquiry)[]

type Model = { name: string; slug: string }

async function publishedModel(id: number | null): Promise<Model | undefined> {
  if (id === null) return undefined
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'shoes',
    where: { id: { equals: id }, _status: { equals: 'published' } },
    select: { name: true, slug: true },
    depth: 0,
    limit: 1,
  })
  const shoe = docs[0]
  return shoe?.slug ? { name: shoe.name, slug: shoe.slug } : undefined
}

/** Re-encodes each photo, which also proves it is an image and strips location data. */
async function preparePhotos(files: File[]) {
  return Promise.all(
    files.map(async (file, index) => ({
      filename: `fotografija-${index + 1}.jpg`,
      content: await sharp(Buffer.from(await file.arrayBuffer()))
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer(),
    })),
  )
}

function workshopEmailText(data: Inquiry, model: Model | undefined, siteUrl: string, photoCount: number) {
  const rows: [string, string][] = [
    ['Model', model ? `${model.name}\n${siteUrl}/modeli/${model.slug}` : 'Opšti upit, bez modela'],
    ['Ime', data.name],
    ['Telefon', data.phone],
    ['E-mail', data.email],
    ['Javiti se', contactMethods[data.contactMethod]],
    ['Broj (EU)', data.size],
    ['Dužina stopala', data.footLength && `${data.footLength} cm`],
    ['Širina stopala', data.footWidth && `${data.footWidth} cm`],
    ['Visina štikle', data.heelHeight],
    ['Materijal i boja', data.material],
    ['Potrebno do', data.neededBy && data.neededBy.split('-').reverse().join('.') + '.'],
    ['Fotografije', photoCount ? `${photoCount} u prilogu` : ''],
  ]
  return [
    ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
    '',
    'Poruka:',
    data.message || '(bez poruke)',
  ].join('\n')
}

export async function sendInquiry(shoeId: number | null, _previous: InquiryState, form: FormData): Promise<InquiryState> {
  // Bots fill the hidden field or submit instantly. They get the success message and nothing is sent.
  const elapsed = Number(form.get('elapsed'))
  if (form.get('website') || (elapsed > 0 && elapsed < MIN_FILL_MS)) return { status: 'sent' }

  const model = await publishedModel(shoeId)
  const parsed = inquirySchema({ messageRequired: !model }).safeParse(
    Object.fromEntries(fields.map((field) => [field, String(form.get(field) ?? '')])),
  )
  const errors: Partial<Record<InquiryField, string>> = {}
  if (!parsed.success) {
    for (const [field, messages] of Object.entries(z.flattenError(parsed.error).fieldErrors)) {
      if (messages?.[0]) errors[field as InquiryField] = messages[0]
    }
  }

  const files = form.getAll('photos').filter((value): value is File => value instanceof File && value.size > 0)
  if (files.length > MAX_PHOTOS) errors.photos = `Možete priložiti najviše ${MAX_PHOTOS} fotografije.`
  else if (files.reduce((sum, file) => sum + file.size, 0) > MAX_PHOTOS_BYTES)
    errors.photos = 'Fotografije su prevelike. Pošaljite manje ili ih pošaljite na Viber.'

  let photos: Awaited<ReturnType<typeof preparePhotos>> = []
  if (!errors.photos) {
    try {
      photos = await preparePhotos(files)
    } catch {
      errors.photos = 'Jednu od fotografija nismo mogli da otvorimo. Pošaljite je kao JPG ili PNG.'
    }
  }

  if (!parsed.success || Object.keys(errors).length > 0) return { status: 'invalid', errors }
  const data = parsed.data

  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL || (await headers()).get('origin') || ''
  try {
    await sendEmail({
      to: process.env.INQUIRY_EMAIL_TO || contact.email,
      subject: ['Upit', model?.name ?? 'opšti', data.size && `br. ${data.size}`, data.name].filter(Boolean).join(', '),
      text: workshopEmailText(data, model, siteUrl, photos.length),
      replyTo: data.email || undefined,
      attachments: photos,
    })
  } catch (error) {
    console.error('Inquiry email failed', error)
    return { status: 'failed' }
  }

  if (data.email) {
    after(async () => {
      try {
        await sendEmail({ to: data.email, replyTo: contact.email, ...copy.confirmation(model?.name) })
      } catch (error) {
        console.error('Inquiry confirmation email failed', error)
      }
    })
  }

  return { status: 'sent' }
}
