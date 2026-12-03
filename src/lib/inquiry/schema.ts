import { z } from 'zod'

export const MAX_PHOTOS = 3
/** Vercel rejects request bodies over 4.5 MB; this leaves room for the other fields. */
export const MAX_PHOTOS_BYTES = 3.5 * 1024 * 1024

const text = (max: number) => z.string().trim().max(max, `Najviše ${max} znakova.`)

export function inquirySchema({ messageRequired }: { messageRequired: boolean }) {
  return z.object({
    name: text(100).min(2, 'Upišite ime i prezime.'),
    phone: text(30).regex(/^\+?[\d\s/-]{6,}$/, 'Upišite broj telefona, npr. 063 123 4567.'),
    email: z.union([z.literal(''), z.email('E-mail adresa nije ispravna, npr. ime@primer.com.').max(200)]),
    model: text(120),
    message: messageRequired ? text(2000).min(1, 'Napišite nam svoje pitanje.') : text(2000),
    consent: z.literal('on', 'Bez saglasnosti ne možemo da odgovorimo na upit.'),
  })
}

export type Inquiry = z.infer<ReturnType<typeof inquirySchema>>
export type InquiryField = keyof Inquiry | 'photos'

export type InquiryState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: Partial<Record<InquiryField, string>> }
  | { status: 'failed' }
  /** `confirmed`: a confirmation went to the customer's e-mail (only when they gave one). */
  | { status: 'sent'; confirmed: boolean }
