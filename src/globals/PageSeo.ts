import { MetaDescriptionField, MetaImageField, MetaTitleField } from '@payloadcms/plugin-seo/fields'
import type { GlobalConfig, Tab } from 'payload'

import { loggedIn } from '@/access/roles'
import { revalidateGlobal } from '@/hooks/revalidateSite'

/** The fixed pages, whose text lives in code; staff edit only how they show up in search. */
export const fixedPages = {
  home: 'Početna',
  katalog: 'Modeli',
  kakoNaruciti: 'Kako naručiti',
  oNama: 'O radionici',
  kontakt: 'Kontakt',
  privatnost: 'Politika privatnosti',
} as const

export type FixedPage = keyof typeof fixedPages

const seoTab = (name: FixedPage): Tab => ({
  name,
  label: fixedPages[name],
  fields: [
    MetaTitleField({
      overrides: {
        localized: false,
        label: 'Naslov za Google',
        admin: { description: 'Ceo naslov u rezultatima pretrage. Prazno: naslov stranice i „· Majstor Dane, Beograd".' },
      },
    }),
    MetaDescriptionField({
      overrides: { localized: false, label: 'Opis za Google', admin: { description: 'Prazno: opis koji je napisan uz stranicu.' } },
    }),
    MetaImageField({
      relationTo: 'media',
      overrides: { localized: false, label: 'Slika za deljenje', admin: { description: 'Kada se link podeli na Viberu, Fejsbuku… Prazno: logo.' } },
    }),
  ],
})

export const PageSeo: GlobalConfig = {
  slug: 'page-seo',
  label: 'Stranice (SEO)',
  admin: {
    group: 'Podešavanja',
    description: 'Kako se stalne stranice sajta prikazuju u Google pretrazi i kada se podele. Sve je neobavezno.',
  },
  access: { read: () => true, update: loggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [{ type: 'tabs', tabs: (Object.keys(fixedPages) as FixedPage[]).map(seoTab) }],
}
