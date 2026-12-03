import type { Metadata } from 'next'

import { PageHeading } from '@/components/PageHeading'
import { privacy } from '@/content/site'
import { fixedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return fixedPageMetadata('privatnost', {
    title: 'Politika privatnosti',
    description: 'Koje podatke radionica Majstor Dane prikuplja kada pošaljete upit, zašto, koliko dugo ih čuva i kako možete tražiti njihovo brisanje.',
    path: '/politika-privatnosti',
  })
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-5 pt-12 lg:px-10 lg:pt-16"><div className="max-w-2xl">
      <PageHeading title="Politika privatnosti">
        <p>Poslednja izmena: {privacy.updated}</p>
      </PageHeading>
      <div className="mt-10 space-y-8">
        {privacy.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-h3">{section.title}</h2>
            <p className="mt-2">{section.text}</p>
          </section>
        ))}
      </div>
      </div>
    </div>
  )
}
