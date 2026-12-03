'use client'

import Link from 'next/link'
import { type FormEvent, type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from 'react'

import { contact, inquiry as copy, viberHref } from '@/content/site'
import {
  type InquiryField,
  MAX_PHOTOS,
  MAX_PHOTOS_BYTES,
} from '@/lib/inquiry/schema'
import { previousPath, trackEvent } from '@/lib/analytics'
import { sendInquiry } from '@/lib/inquiry/send'
import { shrinkImage } from '@/lib/inquiry/shrinkImage'

type Props = {
  /** Omit for a general inquiry. */
  shoe?: { id: number; name: string }
}

function Field({
  name,
  label,
  hint,
  error,
  className = '',
  children,
}: {
  name: InquiryField
  label: string
  hint?: ReactNode
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={`upit-${name}`} className="block font-medium">
        {label}
      </label>
      {hint && (
        <p id={`upit-${name}-hint`} className="text-small text-muted">
          {hint}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`upit-${name}-error`} className="mt-1 text-small font-medium text-accent">
          {error}
        </p>
      )}
    </div>
  )
}

/** id, aria-describedby and aria-invalid for the control inside a Field. */
function control(name: InquiryField, error: string | undefined, hasHint = false) {
  const describedBy = [hasHint && `upit-${name}-hint`, error && `upit-${name}-error`].filter(Boolean).join(' ')
  return {
    id: `upit-${name}`,
    name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  } as const
}

export function InquiryForm({ shoe }: Props) {
  const [state, formAction, sending] = useActionState(sendInquiry.bind(null, shoe?.id ?? null), { status: 'idle' })
  const [preparing, setPreparing] = useState(false)
  const [photoError, setPhotoError] = useState<string>()
  const [photoNames, setPhotoNames] = useState<string[]>([])
  const openedAt = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    openedAt.current = performance.now()
  }, [])

  useEffect(() => {
    if (state.status === 'invalid') formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    if (state.status === 'sent' || state.status === 'failed') resultRef.current?.focus()
    if (state.status === 'sent') {
      // Kako naručiti has no form of its own; its visitors send the one on Kontakt.
      const source = shoe ? 'model' : previousPath() === '/kako-naruciti' ? 'kako-naruciti' : 'kontakt'
      trackEvent({ name: 'inquiry_submitted', source })
    }
  }, [state, shoe])

  const errors: Partial<Record<InquiryField, string>> = state.status === 'invalid' ? { ...state.errors } : {}
  if (photoError) errors.photos = photoError
  const busy = preparing || sending

  // Submitting through onSubmit instead of letting React submit the form keeps the filled-in
  // fields after an error, and lets us shrink photos first. Without JavaScript the form still
  // posts to the same action.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const files = data.getAll('photos').filter((value): value is File => value instanceof File && value.size > 0)
    if (files.length > MAX_PHOTOS) {
      setPhotoError(`Možete priložiti najviše ${MAX_PHOTOS} fotografije.`)
      return
    }
    setPhotoError(undefined)
    setPreparing(true)
    const shrunk = await Promise.all(files.map((file) => shrinkImage(file)))
    setPreparing(false)
    if (shrunk.reduce((sum, file) => sum + file.size, 0) > MAX_PHOTOS_BYTES) {
      setPhotoError('Fotografije su prevelike. Pošaljite manje ili ih pošaljite na Viber.')
      return
    }
    data.delete('photos')
    shrunk.forEach((file) => data.append('photos', file))
    data.set('elapsed', String(Math.round(performance.now() - openedAt.current)))
    startTransition(() => formAction(data))
  }

  if (state.status === 'sent') {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="border border-line bg-white p-5 sm:p-7">
        <p className="font-display font-medium text-h3">Upit je poslat. Hvala.</p>
        <p className="mt-2">{copy.replyTime}</p>
        <p className="mt-2 text-muted">
          {state.confirmed && 'Poslali smo vam potvrdu na e-mail. '}Hitno? Pozovite{' '}
          <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>.
        </p>
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="border border-line bg-white p-5 sm:p-7"
      aria-describedby={state.status === 'idle' ? undefined : 'upit-rezultat'}
    >
      <div id="upit-rezultat" ref={resultRef} tabIndex={-1} aria-live="polite">
        {state.status === 'invalid' && (
          <p className="mb-6 border-l-4 border-accent pl-3 font-medium">Proverite označena polja.</p>
        )}
        {state.status === 'failed' && (
          <p className="mb-6 border-l-4 border-accent pl-3">
            <strong>Upit nije poslat</strong> zbog greške kod nas. Pokušajte ponovo za par minuta, ili nas pozovite na{' '}
            <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>, pišite na <a href={viberHref}>Viber</a>{' '}
            ili na <a href={`mailto:${contact.email}`}>{contact.email}</a>.
          </p>
        )}
      </div>

      {/* Hidden from people; bots that fill every field fill this one too. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Ne popunjavajte ovo polje
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="font-display font-medium text-h3">Vaši podaci</legend>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field name="name" label="Ime i prezime" error={errors.name} className="sm:col-span-2">
            <input {...control('name', errors.name)} type="text" autoComplete="name" required className="field-input" />
          </Field>
          <Field name="phone" label="Telefon" error={errors.phone}>
            <input {...control('phone', errors.phone)} type="tel" autoComplete="tel" required className="field-input" />
          </Field>
          <Field name="email" label="E-mail (nije obavezno)" error={errors.email}>
            <input {...control('email', errors.email)} type="email" autoComplete="email" className="field-input" />
          </Field>
        </div>
      </fieldset>

      <div className="mt-8 grid gap-5 border-t border-line pt-6">
        <Field name="model" label={shoe ? 'Model' : 'Model (nije obavezno)'} error={errors.model}>
          <input
            {...control('model', errors.model)}
            type="text"
            defaultValue={shoe?.name}
            readOnly={Boolean(shoe)}
            className={`field-input ${shoe ? 'bg-paper' : ''}`}
          />
        </Field>
        <Field
          name="message"
          label={shoe ? 'Vaše pitanje (nije obavezno)' : 'Vaše pitanje'}
          hint="Npr. za koju priliku su vam cipele, šta vas zanima o modelu ili kada biste mogli da dođete."
          error={errors.message}
        >
          <textarea {...control('message', errors.message, true)} rows={5} required={!shoe} className="field-input py-2" />
        </Field>
        <Field
          name="photos"
          label="Fotografije (nije obavezno)"
          hint={`Do ${MAX_PHOTOS}, npr. model ili ukras koji vam se dopada.`}
          error={errors.photos}
        >
          {/* The browser's own file button shows the phone's language; this one is always Serbian. */}
          <input
            {...control('photos', errors.photos, true)}
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => setPhotoNames(Array.from(event.currentTarget.files ?? [], (file) => file.name))}
            className="peer sr-only"
          />
          <label
            htmlFor="upit-photos"
            className="button button-secondary cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
          >
            {photoNames.length ? 'Izaberite druge' : 'Izaberite fotografije'}
          </label>
          {photoNames.length > 0 && (
            <ul className="mt-2 text-small text-muted">
              {photoNames.map((name) => (
                <li key={name} className="break-all">
                  {name}
                </li>
              ))}
            </ul>
          )}
        </Field>
        <div>
          <label className="flex gap-3">
            <input
              type="checkbox"
              name="consent"
              required
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? 'upit-consent-error' : undefined}
              className="mt-1 size-5 shrink-0 accent-accent"
            />
            <span>
              Slažem se da {contact.name} koristi ove podatke da bi odgovorio na upit.{' '}
              <Link href="/politika-privatnosti">Politika privatnosti</Link>
            </span>
          </label>
          {errors.consent && (
            <p id="upit-consent-error" className="mt-1 text-small font-medium text-accent">
              {errors.consent}
            </p>
          )}
        </div>
      </div>

      <button type="submit" disabled={busy} className="button mt-8 w-full sm:w-auto">
        {preparing ? 'Pripremam fotografije…' : sending ? 'Šaljem…' : 'Pošaljite upit'}
      </button>
    </form>
  )
}
