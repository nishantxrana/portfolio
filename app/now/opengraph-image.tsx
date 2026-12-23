import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = `Now, ${site.name}`
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({ title: 'Now', subtitle: 'What I’m focused on right now.', photo: 'imambara' })
}
