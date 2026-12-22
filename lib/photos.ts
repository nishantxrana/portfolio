import photos from '@/content/photos.json'

/** The photographs. Listed once in content/photos.json; `npm run photos` builds the two crops. */
export type PhotoId = keyof typeof photos

export const PHOTO_SIZE = { tall: { width: 1200, height: 2000 }, wide: { width: 1200, height: 900 } } as const
/** Same widths as scripts/make-photos.mjs. */
export const PHOTO_WIDTHS = { tall: [600, 900, 1200], wide: [480, 800, 1200] } as const

export function getPhoto(id: PhotoId) {
  const p = photos[id]
  return {
    alt: p.alt,
    caption: `${p.caption}. ${p.credit}.`,
    src: (kind: 'tall' | 'wide') => `/photos/${id}-${kind}.jpg`,
    srcSet: (kind: 'tall' | 'wide') =>
      PHOTO_WIDTHS[kind].map((w) => `/photos/${id}-${kind}-${w}.avif ${w}w`).join(', '),
  }
}

/** Where the picture sits beside the text. Same width as `--breakpoint-wide` in app/globals.css. */
export const WIDE = '(min-width: 1160px)'
export const NARROW = '(max-width: 1159.98px)'
