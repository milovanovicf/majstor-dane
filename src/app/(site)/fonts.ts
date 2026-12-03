import { Fraunces, Great_Vibes, IBM_Plex_Mono, Work_Sans } from 'next/font/google'

/*
 * Only the heading and text faces are preloaded. Preloading all four (eight files with latin-ext,
 * ~300 KB) held back the largest paint on phones; the script and the mono labels swap in when
 * they arrive.
 */

// Headings. Variable: weight and optical size come from one file per subset.
export const display = Fraunces({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  axes: ['opsz'],
  variable: '--font-fraunces',
})
// The home page's hero line only: a copperplate script in the manner of the workshop's logo.
export const script = Great_Vibes({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  weight: '400',
  variable: '--font-great-vibes',
  preload: false,
})
// Text and interface.
export const body = Work_Sans({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  weight: ['400', '500'],
  variable: '--font-work-sans',
})
// Labels, model numbers and counts only.
export const mono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  weight: ['500'],
  variable: '--font-plex-mono',
  preload: false,
})
