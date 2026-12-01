import type { Metadata } from 'next'
import { site } from '@/content/site'
import { WritingIndex } from '@/components/sections/writing-index'

// Guarantee: this route is fully prerendered (no request-time rendering). Posts come from dev.to
// through a day-long cache, so the page refreshes in the background at most once a day.
export const ensureStatic = 'navigation'

export const metadata: Metadata = {
  title: 'Writing',
  description: `Notes by ${site.name} on Azure, Kubernetes, CI/CD, and giving AI agents safe access to infrastructure.`,
  alternates: { canonical: '/writing', types: { 'text/markdown': '/writing.md', 'application/rss+xml': '/rss.xml' } },
}

export default function WritingPage() {
  return <WritingIndex n={1} />
}
