import { getProject, projects } from '@/lib/content'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = 'Case study'
export const size = ogSize
export const contentType = ogContentType

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug)
  return renderOg({ eyebrow: `case study / ${p?.slug ?? ''}`, title: p?.title ?? 'Case study', subtitle: p?.summary })
}
