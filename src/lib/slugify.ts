const serbianLatin: Record<string, string> = { č: 'c', ć: 'c', š: 's', ž: 'z', đ: 'dj' }

/** "Ženske cipele za tango" → "zenske-cipele-za-tango". Payload's default would drop č, ć, š, ž and đ. */
export function slugify(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const slug = value
    .toLowerCase()
    .replace(/[čćšžđ]/g, (letter) => serbianLatin[letter])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || undefined
}
