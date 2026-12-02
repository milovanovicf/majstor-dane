import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/** Admin "preview" button: lets a logged-in editor see a model's latest draft. */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return new Response('Prijavite se u admin panel.', { status: 401 })

  const id = Number(new URL(request.url).searchParams.get('id'))
  const shoe = Number.isInteger(id)
    ? await payload.findByID({ collection: 'shoes', id, draft: true, depth: 0, disableErrors: true })
    : null
  if (!shoe?.slug) return new Response('Model nije pronađen ili nema adresu.', { status: 404 })

  ;(await draftMode()).enable()
  redirect(`/modeli/${shoe.slug}`)
}
