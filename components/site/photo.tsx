import { getPhoto, NARROW, PHOTO_SIZE, WIDE, type PhotoId } from '@/lib/photos'

// The picture always fills its frame, so its width follows the frame's height as often as its width.
const sizes = { tall: 'max(40vw, 58vh)', wide: '(min-width: 700px) 660px, 100vw' }
const media = { tall: WIDE, wide: NARROW }

/**
 * A photograph from content/photos.json, prebuilt by `npm run photos`. Both crops are in the HTML, and
 * `media` keeps a phone from downloading the desktop crop (and the reverse).
 * `first`: the picture on screen when the page opens; it loads at once, the rest when they're needed.
 */
export function Photo({ id, kind, first = false }: { id: PhotoId; kind: 'tall' | 'wide'; first?: boolean }) {
  const photo = getPhoto(id)
  return (
    <picture className="contents">
      <source type="image/avif" media={media[kind]} srcSet={photo.srcSet(kind)} sizes={sizes[kind]} />
      <source type="image/jpeg" media={media[kind]} srcSet={photo.src(kind)} />
      <img
        src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
        alt={photo.alt}
        {...PHOTO_SIZE[kind]}
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  )
}
