import type { Metadata } from 'next'

import { PageHeading } from '@/components/PageHeading'
import { privacy } from '@/content/site'

export const metadata: Metadata = {
  title: 'Politika privatnosti',
  description: 'Koje podatke prikupljamo kada pošaljete upit i šta radimo s njima.',
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-10">
      <PageHeading title="Politika privatnosti">
        <p>Poslednja izmena: {privacy.updated}</p>
      </PageHeading>
      <div className="mt-10 space-y-8">
        {privacy.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg">{section.title}</h2>
            <p className="mt-2">{section.text}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
