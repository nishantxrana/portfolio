import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = `Résumé of ${site.name}`
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({ title: 'Résumé', subtitle: `${site.name}, ${site.title}.`, photo: 'humayuns-tomb' })
}
