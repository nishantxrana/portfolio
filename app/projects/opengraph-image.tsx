import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = `Projects by ${site.name}`
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({
    title: 'Projects',
    subtitle: `${site.projectsNote} How each one works, and why it was built that way.`,
    photo: 'beechwood',
  })
}
