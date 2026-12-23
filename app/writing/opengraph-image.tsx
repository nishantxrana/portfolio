import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = `Writing by ${site.name}`
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({ title: 'Writing', subtitle: 'Notes on things I’ve fixed or built.', photo: 'amber' })
}
