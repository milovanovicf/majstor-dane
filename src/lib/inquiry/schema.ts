import { z } from 'zod'

export const contactMethods = {
  phone: 'Telefon',
  viber: 'Viber',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
} as const

export const MAX_PHOTOS = 3
/** Vercel rejects request bodies over 4.5 MB; this leaves room for the other fields. */
export const MAX_PHOTOS_BYTES = 3.5 * 1024 * 1024

const text = (max: number) => z.string().trim().max(max, `Najviše ${max} znakova.`)

const optionalNumber = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .refine((value) => {
      if (value === '') return true
      const number = Number(value.replace(',', '.'))
      return Number.isFinite(number) && number >= min && number <= max
    }, message)

function todayMinusOneDay() {
  return new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export function inquirySchema({ messageRequired }: { messageRequired: boolean }) {
  return z
    .object({
      name: text(100).min(2, 'Upišite ime i prezime.'),
      phone: text(30).regex(/^\+?[\d\s/-]{6,}$/, 'Upišite broj telefona, npr. 063 123 4567.'),
      email: z.union([z.literal(''), z.email('E-mail adresa nije ispravna.').max(200)]),
      contactMethod: z.enum(Object.keys(contactMethods) as [keyof typeof contactMethods], 'Izaberite način.'),
      size: z
        .string()
        .trim()
        .regex(/^(\d{2}([.,]5)?)?$/, 'Upišite broj, npr. 38 ili 38,5.'),
      footLength: optionalNumber(8, 35, 'Upišite dužinu u centimetrima, npr. 24,5.'),
      footWidth: optionalNumber(4, 15, 'Upišite širinu u centimetrima, npr. 9,5.'),
      heelHeight: text(60),
      material: text(120),
      neededBy: z
        .string()
        .refine((value) => value === '' || (/^\d{4}-\d{2}-\d{2}$/.test(value) && value >= todayMinusOneDay()), {
          message: 'Izaberite datum koji još nije prošao.',
        }),
      message: messageRequired ? text(2000).min(1, 'Napišite nam šta vam treba.') : text(2000),
      consent: z.literal('on', 'Bez saglasnosti ne možemo da odgovorimo na upit.'),
    })
    .refine((data) => data.contactMethod !== 'email' || data.email !== '', {
      path: ['email'],
      message: 'Upišite e-mail ako želite da vam odgovorimo e-mailom.',
    })
}

export type Inquiry = z.infer<ReturnType<typeof inquirySchema>>
export type InquiryField = keyof Inquiry | 'photos'

export type InquiryState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: Partial<Record<InquiryField, string>> }
  | { status: 'failed' }
  | { status: 'sent' }
