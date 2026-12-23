import { site } from '@/content/site'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = `${site.name}, ${site.title}`
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({
    title: site.name,
    subtitle: `${site.title} in ${site.location.city}, ${site.location.country}. I look after production systems on Azure, and build open-source tools for Azure DevOps.`,
  })
}
