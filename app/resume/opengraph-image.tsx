import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = 'Résumé — ' + site.name
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({ eyebrow: '~/resume', title: 'Résumé', subtitle: site.description })
}
