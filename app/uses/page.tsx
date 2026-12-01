import type { Metadata } from 'next'
import { getPage } from '@/lib/content'
import { ProsePage } from '@/components/site/prose-page'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

const page = getPage('uses')

export const metadata: Metadata = {
  title: 'Uses',
  description: page?.summary,
  alternates: { canonical: '/uses', types: { 'text/markdown': '/uses.md' } },
}

export default function UsesPage() {
  return (
    <ProsePage
      slug="uses"
      title={
        <>
          The <span className="font-serif font-normal text-accent italic">toolbox</span>.
        </>
      }
    />
  )
}
