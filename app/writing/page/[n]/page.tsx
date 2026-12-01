import type { Metadata } from 'next'
import { getPostPage, getPostPageCount, writingPagePath } from '@/lib/content'
import { site } from '@/content/site'
import { WritingIndex } from '@/components/sections/writing-index'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export async function generateStaticParams() {
  // Pages 2..N. Cache Components needs at least one param; '2' renders 404 until there is a page 2.
  const count = await getPostPageCount()
  return count > 1 ? Array.from({ length: count - 1 }, (_, i) => ({ n: String(i + 2) })) : [{ n: '2' }]
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const n = Number((await params).n)
  const page = await getPostPage(n)
  if (!page || n < 2) return {}
  const path = writingPagePath(n)
  return {
    title: `Writing · page ${n}`,
    description: `Articles by ${site.name}, page ${n} of ${page.pageCount}.`,
    alternates: { canonical: path, types: { 'text/markdown': `${path}.md`, 'application/rss+xml': '/rss.xml' } },
  }
}

export default async function WritingPageN({ params }: { params: Promise<{ n: string }> }) {
  const raw = (await params).n
  // Page 1 lives at /writing; reject "1", "01" and non-numbers so each page has exactly one URL.
  const n = /^[1-9]\d*$/.test(raw) ? Number(raw) : NaN
  return <WritingIndex n={n >= 2 ? n : NaN} />
}
