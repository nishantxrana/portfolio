import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = 'Writing — ' + site.name
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({ eyebrow: '~/writing', title: 'Writing', subtitle: site.description })
}
