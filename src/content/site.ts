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
  title: 'Ručno pravljene plesne cipele po meri',
  intro: [
    'Radionica Majstor Dane u Beogradu pravi plesne cipele, baletske patike, obuću za gimnastiku, mažoretkinje i folklor, kao i cipele za venčanje.',
    'Svaki par se pravi po meri vašeg stopala, od materijala koji izaberete. U katalogu su modeli koje smo do sada radili. Izaberite jedan i pošaljite upit, a mi ćemo vam se javiti.',
  ],
  /**
   * The two model grids on the home page, five models each (one large, four regular). Models
   * marked "Istaknut" come first. Category slugs as in the admin.
   */
  grids: {
    dance: ['zenske-latino', 'zenske-tango', 'zenske-standard', 'zenske-nastavnicke'],
    stage: ['baletske-patike', 'gimnastika', 'mazoretkinje', 'dzez-patike', 'muske'],
  },
  /** File names (without .jpg) of the workshop's photos in the media library. */
  photos: {
    /** The hero: dancers' legs in a circle, in the workshop's sandals. */
    hero: 'plesacice-krug',
    wedding: 'mlada-buket-cipele',
    hands: 'radionica-ruke-majstora',
    mark: 'detalj-zlatni-znak',
    heel: 'radionica-potpetice',
  },
  /**
   * Beside "Šta birate vi": the line drawing of a heel, or the close-up photo of heels in the
   * workshop. [TODO: klijent bira crtež ili fotografiju]
   */
  heelVisual: 'drawing' as 'drawing' | 'photo',
  madeToMeasure: [
    { title: 'Visina štikle', text: 'Recite koju visinu želite, ili vas posavetujemo.' },
    { title: 'Materijal i boja', text: 'Saten, velur, koža ili glitter, u boji koju izaberete.' },
    { title: 'Mera', text: 'Mere uzimamo u radionici, kada dođete.' },
  ],
}

/**
 * Every customer comes to the workshop in person: measurements are always taken there, also for
 * customers from other cities and abroad. The site takes no orders and no measurements.
 */
export const orderSteps = [
  {
    title: 'Izaberite model',
    text: 'U katalogu pronađite model koji vam se dopada. Ako nemate određen model na umu, opišite nam šta vam treba.',
  },
  {
    title: 'Javite se',
    text: 'Pošaljite upit, pozovite nas ili pišite na Viber, da dogovorimo termin dolaska.',
  },
  {
    title: 'Dolazite u radionicu',
    text: 'Uzimamo mere i zajedno biramo materijal, visinu štikle i boju.',
  },
  {
    title: 'Izrada i preuzimanje',
    text: '[TODO: rok izrade] [TODO: preuzimanje lično ili slanje, posebno za kupce iz drugih gradova i inostranstva]',
  },
] as const

/** For customers who live outside Belgrade. */
export const travelNote = {
  title: 'Dolazite iz drugog grada ili iz inostranstva?',
  text: 'Dobrodošli ste. Mere uzimamo u radionici, pa nam se javite pre puta da zajedno dogovorimo dolazak.',
  todo: '[TODO: broj dolazaka (mere, proba, preuzimanje?) i da li se gotove cipele šalju poštom]',
}

export const inquiry = {
  // [TODO: za koliko dana radionica odgovara na upit]
  replyTime: 'Javićemo vam se da dogovorimo vaš dolazak u radionicu. [TODO: rok za odgovor]',
  /** Sent to the customer when they leave an email. Fixed text only, so the form can't be used to send spam. */
  confirmation: (modelName: string | undefined) => ({
    subject: modelName ? `Primili smo vaš upit za model ${modelName}` : 'Primili smo vaš upit',
    text: [
      'Dobar dan,',
      '',
      `primili smo vaš upit${modelName ? ` za model ${modelName}` : ''}. Javićemo vam se da dogovorimo vaš dolazak u radionicu. Mere uzimamo kod nas, a tada zajedno biramo i materijal, visinu štikle i boju. [TODO: rok za odgovor]`,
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
  /** File names (without .jpg) of the workshop's photos in the media library. */
  photos: {
    maker: 'radionica-majstor-u-kecelji',
    mark: 'detalj-zlatni-znak',
    insoles: 'detalj-ulosci-sa-znakom',
    newspaper: 'novinski-clanak',
  },
  /** How one pair is made, a photo per step. [TODO: radionica da potvrdi opis koraka] */
  process: [
    { photo: 'radionica-iseceni-delovi', caption: 'Kroj', text: 'Delovi se isecaju čeličnim noževima po kalupu modela.' },
    { photo: 'radionica-saten-na-kalupu', caption: 'Na kalupu', text: 'Gornjište se navlači na kalup i oblikuje.' },
    { photo: 'radionica-kristali', caption: 'Ukrasi', text: 'Kristali i ukrasi se postavljaju ručno, jedan po jedan.' },
    { photo: 'radionica-brusenje', caption: 'Đon', text: 'Đon se lepi i brusi na meru.' },
  ],
  /**
   * The facts from the old site's "O nama" (majstordane.com, December 2026), without its
   * marketing lines ("nesputanost duha", "velikani", "iskustvo"), which the checklist rules out.
   */
  text: {
    intro: 'Firma Majstor Dane se bavi ručnom proizvodnjom unikatne, stilske i plesne obuće.',
    measure: 'Obuća se pravi prema merama vašeg stopala i od materijala po vašoj želji.',
    range:
      'Pravimo plesne cipele za latino, tango i karakterne plesove, baletske patike (meke, za klasični balet, i za džez balet), cipele za venčanje i maturu, i obuću za film i pozorište.',
    schools: 'Radimo za veliki broj plesnih i baletskih škola.',
    story: '[TODO: kratka priča o radionici od klijenta: ko radi, od kada, kako izgleda izrada jednog para]',
  },
}

/**
 * "Česta pitanja" on Kako naručiti. Answers come from the workshop; never fill them in here.
 * In production only answered questions are listed, and the section is left out while none is.
 */
export const faq = [
  { question: 'Koliko traje izrada?', answer: '[TODO: odgovor radionice]' },
  { question: 'Da li treba da zakažem dolazak?', answer: '[TODO: odgovor radionice]' },
  { question: 'Koliko puta treba da dođem?', answer: '[TODO: odgovor radionice]' },
  { question: 'Da li šaljete gotove cipele u drugi grad ili inostranstvo?', answer: '[TODO: odgovor radionice]' },
  { question: 'Kako se plaća?', answer: '[TODO: odgovor radionice]' },
]

export const privacy = {
  updated: '[TODO: datum]',
  sections: [
    {
      title: 'Ko obrađuje podatke',
      text: `${contact.name}, ${contact.street}, ${contact.city}. [TODO: puni naziv firme, PIB i matični broj]`,
    },
    {
      title: 'Koje podatke prikupljamo',
      text: 'Kada pošaljete upit: ime, telefon, e-mail ako ga navedete, željeni model, poruku i fotografije ako ih priložite. Ne koristimo kolačiće za praćenje.',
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
