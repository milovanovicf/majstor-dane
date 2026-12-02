'use client'

import Link from 'next/link'
import { type FormEvent, type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from 'react'

import { contact, inquiry as copy, viberHref } from '@/content/site'
import {
  contactMethods,
  type InquiryField,
  MAX_PHOTOS,
  MAX_PHOTOS_BYTES,
} from '@/lib/inquiry/schema'
import { sendInquiry } from '@/lib/inquiry/send'
import { shrinkImage } from '@/lib/inquiry/shrinkImage'

type Props = {
  /** Omit for a general inquiry. */
  shoe?: { id: number; name: string; heelHeights?: string[] | null; materials?: string[] | null }
}

const UNSURE = 'Ne znam još, posavetujte me'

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
      <label htmlFor={`upit-${name}`} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`upit-${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`upit-${name}-error`} className="mt-1 text-sm font-semibold text-accent">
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

function OptionSelect({ name, values, error }: { name: 'heelHeight' | 'material'; values: string[]; error?: string }) {
  return (
    <select {...control(name, error)} className="field-input" defaultValue="">
      <option value="">Izaberite</option>
      {values.map((value) => (
        <option key={value}>{value}</option>
      ))}
      <option>{UNSURE}</option>
    </select>
  )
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
  }, [state])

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
        <p className="font-serif text-lg">Upit je poslat. Hvala.</p>
        <p className="mt-2">{copy.replyTime}</p>
        <p className="mt-2 text-muted">
          Ako ste naveli e-mail, poslali smo vam potvrdu. Hitno? Pozovite{' '}
          <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>.
        </p>
      </div>
    )
  }

  const heelHeights = shoe?.heelHeights ?? []
  const materials = shoe?.materials ?? []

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
          <p className="mb-6 border-l-4 border-accent pl-3 font-semibold">Proverite označena polja.</p>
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
        <legend className="font-serif text-lg">Vaši podaci</legend>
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
        <fieldset className="mt-5" aria-describedby={errors.contactMethod ? 'upit-contactMethod-error' : undefined}>
          <legend className="font-semibold">Kako da vam se javimo?</legend>
          <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1">
            {Object.entries(contactMethods).map(([value, label]) => (
              <label key={value} className="flex min-h-11 items-center gap-2">
                <input type="radio" name="contactMethod" value={value} defaultChecked={value === 'phone'} className="size-5 accent-accent" />
                {label}
              </label>
            ))}
          </div>
          {errors.contactMethod && (
            <p id="upit-contactMethod-error" className="mt-1 text-sm font-semibold text-accent">
              {errors.contactMethod}
            </p>
          )}
        </fieldset>
      </fieldset>

      <fieldset className="mt-8 border-t border-line pt-6">
        <legend className="float-left w-full font-serif text-lg">{shoe ? 'Mere i želje' : 'Mere, ako ih znate'}</legend>
        <p className="clear-left pt-1 text-sm text-muted">
          Ništa od ovoga nije obavezno. <Link href="/kako-naruciti#merenje">Kako se meri stopalo</Link>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3">
          <Field name="size" label="Broj (EU)" error={errors.size}>
            <input {...control('size', errors.size)} type="text" inputMode="decimal" className="field-input" />
          </Field>
          <Field name="footLength" label="Dužina stopala, cm" error={errors.footLength}>
            <input {...control('footLength', errors.footLength)} type="text" inputMode="decimal" className="field-input" />
          </Field>
          <Field name="footWidth" label="Širina stopala, cm" error={errors.footWidth}>
            <input {...control('footWidth', errors.footWidth)} type="text" inputMode="decimal" className="field-input" />
          </Field>
          <Field name="heelHeight" label="Visina štikle" error={errors.heelHeight}>
            {heelHeights.length ? (
              <OptionSelect name="heelHeight" values={heelHeights} error={errors.heelHeight} />
            ) : (
              <input {...control('heelHeight', errors.heelHeight)} type="text" className="field-input" />
            )}
          </Field>
          <Field name="material" label="Materijal i boja" error={errors.material} className="col-span-2 sm:col-span-1">
            {materials.length ? (
              <OptionSelect name="material" values={materials} error={errors.material} />
            ) : (
              <input {...control('material', errors.material)} type="text" className="field-input" />
            )}
          </Field>
          <Field name="neededBy" label="Potrebno do" error={errors.neededBy} className="col-span-2 sm:col-span-1">
            <input {...control('neededBy', errors.neededBy)} type="date" className="field-input" />
          </Field>
        </div>
      </fieldset>

      <div className="mt-8 grid gap-5 border-t border-line pt-6">
        <Field name="message" label={shoe ? 'Poruka (nije obavezno)' : 'Šta vam treba?'} error={errors.message}>
          <textarea {...control('message', errors.message)} rows={5} required={!shoe} className="field-input py-2" />
        </Field>
        <Field
          name="photos"
          label="Fotografije (nije obavezno)"
          hint={`Do ${MAX_PHOTOS}, npr. ocrtano stopalo ili model koji vam se dopada.`}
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
            className="button button-quiet cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent"
          >
            {photoNames.length ? 'Izaberite druge' : 'Izaberite fotografije'}
          </label>
          {photoNames.length > 0 && (
            <ul className="mt-2 text-sm text-muted">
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
            <p id="upit-consent-error" className="mt-1 text-sm font-semibold text-accent">
              {errors.consent}
            </p>
          )}
        </div>
      </div>

      <button type="submit" disabled={busy} className="button mt-8 w-full sm:w-auto">
        {preparing ? 'Pripremam fotografije…' : sending ? 'Šaljem…' : 'Pošalji upit'}
      </button>
    </form>
  )
}
