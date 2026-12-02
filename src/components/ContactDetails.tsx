import { contact, viberHref, whatsappHref } from '@/content/site'

export function ContactDetails() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <dl className="space-y-3">
        <div>
          <dt className="text-sm text-muted">Telefon</dt>
          <dd>
            <a href={`tel:${contact.mobile.tel}`}>{contact.mobile.display}</a>
            <br />
            <a href={`tel:${contact.landline.tel}`}>{contact.landline.display}</a>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Viber i WhatsApp</dt>
          <dd>
            <a href={viberHref}>Viber</a> · <a href={whatsappHref}>WhatsApp</a>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">E-mail</dt>
          <dd>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </dd>
        </div>
      </dl>
      <dl className="space-y-3">
        <div>
          <dt className="text-sm text-muted">Radionica</dt>
          <dd>
            {contact.street}
            <br />
            {contact.city}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Radno vreme</dt>
          <dd>
            {contact.hours.map((row) => (
              <span key={row.days} className="block">
                {row.days}: {row.time}
              </span>
            ))}
          </dd>
        </div>
      </dl>
    </div>
  )
}
