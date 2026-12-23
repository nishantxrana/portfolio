import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = `Uses, ${site.name}`
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({ title: 'Uses', subtitle: 'The platforms and tools I work with.', photo: 'qutb' })
}
