import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeading } from '@/components/PageHeading'
import { about } from '@/content/site'

export const metadata: Metadata = {
  title: 'O radionici',
  description: 'Radionica Majstor Dane u Beogradu: ručna izrada plesne i stilske obuće po meri.',
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10">
      <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <PageHeading title="O radionici" />
          <div className="mt-6 space-y-4">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-8">
            <Link href="/kontakt">Gde se nalazimo i kada radimo</Link>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 flex aspect-[3/2] items-center justify-center bg-line p-4 text-center text-muted">
            [TODO: fotografija majstora za radnim stolom]
          </div>
          <div className="flex aspect-square items-center justify-center bg-line p-4 text-center text-sm text-muted">
            [TODO: detalj izrade]
          </div>
          <div className="flex aspect-square items-center justify-center bg-line p-4 text-center text-sm text-muted">
            [TODO: alat ili kalupi]
          </div>
        </div>
      </div>
    </div>
  )
}
