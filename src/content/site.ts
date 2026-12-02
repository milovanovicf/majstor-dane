/**
 * Contact details and fixed page copy. Changed by the developer, not by staff.
 * Contact details are taken from the old site (majstordane.com/contact-us, December 2026).
 * Anything marked [TODO: …] still needs an answer from the workshop.
 */

export const contact = {
  name: 'Majstor Dane',
  street: 'Albanske spomenice 6',
  city: 'Beograd',
  /** OpenStreetMap, building at Albanske spomenice 6. */
  location: { lat: 44.81063, lon: 20.48051 },
  email: 'office@majstordane.com',
  landline: { display: '011 6 754 315', tel: '+381116754315' },
  mobile: { display: '063 77 33 971', tel: '+381637733971' },
  // [TODO: potvrditi da su Viber i WhatsApp na mobilnom broju]
  messaging: '381637733971',
  hours: [
    { days: 'Radnim danima', time: '10–19 h' },
    { days: 'Subotom', time: '10–14 h' },
  ],
} as const

export const viberHref = `viber://chat?number=%2B${contact.messaging}`
export const whatsappHref = `https://wa.me/${contact.messaging}`

export const navigation = [
  { href: '/katalog', label: 'Modeli' },
  { href: '/kako-naruciti', label: 'Kako naručiti' },
  { href: '/o-nama', label: 'O radionici' },
  { href: '/kontakt', label: 'Kontakt' },
] as const

export const home = {
  title: 'Ručno pravljena obuća po meri',
  intro: [
    'Radionica Majstor Dane u Beogradu pravi plesne cipele, baletske patike, obuću za gimnastiku, mažoretkinje i folklor, kao i cipele za venčanje.',
    'Svaki par se pravi po meri vašeg stopala, od materijala koji izaberete. U katalogu su modeli koje smo do sada radili. Izaberite jedan i pošaljite upit, a mi ćemo vam se javiti.',
  ],
  // [TODO: prava fotografija radionice ili majstora za početnu stranu]
  heroPhotoNote: '[TODO: fotografija radionice]',
}

export const orderSteps = [
  {
    title: 'Izaberite model',
    text: 'U katalogu pronađite model koji vam se dopada. Ako nemate određen model na umu, opišite nam šta vam treba.',
  },
  {
    title: 'Pošaljite upit',
    text: 'Upišite broj, visinu štikle, materijal ili boju i do kada vam trebaju cipele. Možete i da nas pozovete ili pišete na Viber.',
  },
  {
    title: 'Dogovaramo detalje',
    text: 'Javljamo vam se da proverimo mere, cenu i rok izrade. [TODO: da li je potrebno doći u radionicu na uzimanje mere?]',
  },
  {
    title: 'Preuzimanje',
    text: '[TODO: rok izrade od klijenta] [TODO: lično preuzimanje ili slanje poštom, i kako se plaća]',
  },
] as const

export const measuring = {
  intro:
    'Ako ne možete da dođete u radionicu, mere stopala možete uzeti i sami. Treba vam list papira, olovka i metar. [TODO: potvrditi postupak sa radionicom]',
  steps: [
    'Stanite bosi na papir, oslonjeni na celo stopalo, najbolje uveče jer je stopalo tada malo veće.',
    'Neka vam neko olovkom, držeći je uspravno, ocrta stopalo.',
    'Izmerite dužinu od pete do najdužeg prsta i širinu na najširem delu, u centimetrima.',
    'Isto uradite i za drugo stopalo. Pošaljite nam obe mere, a ako želite i fotografiju crteža.',
  ],
  help: 'Ako niste sigurni, pozovite nas pa ćemo vas provesti kroz merenje.',
} as const

export const inquiry = {
  // [TODO: za koliko dana radionica odgovara na upit]
  replyTime: 'Javićemo vam se čim pogledamo upit. [TODO: rok za odgovor]',
  /** Sent to the customer when they leave an email. Fixed text only, so the form can't be used to send spam. */
  confirmation: (modelName: string | undefined) => ({
    subject: modelName ? `Primili smo vaš upit za model ${modelName}` : 'Primili smo vaš upit',
    text: [
      'Dobar dan,',
      '',
      `primili smo vaš upit${modelName ? ` za model ${modelName}` : ''}. Javićemo vam se na način koji ste izabrali. [TODO: rok za odgovor]`,
      '',
      `Ako želite nešto da dodate, odgovorite na ovu poruku ili nas pozovite na ${contact.mobile.display}.`,
      `Radno vreme: ${contact.hours.map((row) => `${row.days.toLowerCase()} ${row.time}`).join(', ')}.`,
      '',
      contact.name,
      `${contact.street}, ${contact.city}`,
    ].join('\n'),
  }),
}

export const about = {
  paragraphs: [
    'Firma Majstor Dane se bavi ručnom proizvodnjom unikatne, stilske i plesne obuće.',
    'Obuća se pravi prema merama vašeg stopala i od materijala po vašoj želji.',
    '[TODO: kratka priča o radionici od klijenta: ko radi, od kada, kako izgleda izrada jednog para]',
  ],
}

export const privacy = {
  updated: '[TODO: datum]',
  sections: [
    {
      title: 'Ko obrađuje podatke',
      text: `${contact.name}, ${contact.street}, ${contact.city}. [TODO: puni naziv firme, PIB i matični broj]`,
    },
    {
      title: 'Koje podatke prikupljamo',
      text: 'Kada pošaljete upit: ime, telefon, e-mail ako ga navedete, mere stopala, željeni model, poruku i fotografije ako ih priložite. Ne koristimo kolačiće za praćenje.',
    },
    {
      title: 'Zašto',
      text: 'Samo da bismo odgovorili na upit i dogovorili izradu obuće. Podatke ne prodajemo i ne dajemo drugima.',
    },
    {
      title: 'Gde se čuvaju',
      text: `Sajt ne čuva upite. Upit stiže kao e-poruka na ${contact.email}, a šalje se preko servisa Resend (Resend, Inc., SAD). [TODO: pravni pregled, prenos podataka van Srbije]`,
    },
    {
      title: 'Koliko dugo',
      text: 'E-poruke sa upitima brišemo posle 24 meseca. [TODO: potvrditi sa radionicom]',
    },
    {
      title: 'Vaša prava',
      text: `Možete tražiti uvid, ispravku ili brisanje svojih podataka na ${contact.email}. [TODO: pravni pregled teksta]`,
    },
  ],
} as const
