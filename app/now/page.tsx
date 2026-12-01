import type { Metadata } from 'next'
import { getPage } from '@/lib/content'
import { ProsePage } from '@/components/site/prose-page'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

const page = getPage('now')

export const metadata: Metadata = {
  title: 'Now',
  description: page?.summary,
  alternates: { canonical: '/now', types: { 'text/markdown': '/now.md' } },
}

export default function NowPage() {
  return (
    <ProsePage
      slug="now"
      title={
        <>
          What I&rsquo;m doing <span className="font-serif font-normal text-accent italic">now</span>.
        </>
      }
    />
  )
}
