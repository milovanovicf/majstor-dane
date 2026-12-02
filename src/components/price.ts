const dinars = new Intl.NumberFormat('sr-Latn-RS', { maximumFractionDigits: 0 })

export function formatPrice(value: number | null | undefined) {
  return value ? `${dinars.format(value)} RSD` : undefined
}
