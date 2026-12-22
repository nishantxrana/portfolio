import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { site } from '@/content/site'
import { getPost, getPostContent, getPosts, PRERENDER_POSTS } from '@/lib/content'
import { postGraph } from '@/lib/jsonld'
import { curly, formatDate } from '@/lib/utils'
import { JsonLd } from '@/components/site/json-ld'
import { PageHeader } from '@/components/site/page-header'
import { PageShell } from '@/components/site/page-shell'

// Guarantee: fully prerendered. The newest posts are built ahead; older ones render on their first
// visit (the request waits for the complete static page) and are then cached like the rest.
export const ensureStatic = 'navigation'
// A first visit to an older (not prebuilt) post waits for its static page by design, so opt out of
// instant-navigation validation; prebuilt posts still navigate instantly.
export const instant = false

export async function generateStaticParams() {
  const posts = (await getPosts()).slice(0, PRERENDER_POSTS)
  // Cache Components needs at least one param; a placeholder renders 404 until a post is published.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '_' }]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPost((await params).slug)
  if (!p) return {}
  return {
    title: p.title,
    description: p.summary,
    // Canonical is this page when the dev.to post names it as the original; otherwise dev.to's.
    alternates: { canonical: p.canonical, types: { 'text/markdown': `${p.url}.md` } },
    openGraph: {
      type: 'article',
      title: p.title,
      description: p.summary,
      url: p.url,
      publishedTime: p.date,
      modifiedTime: p.updated ?? p.date,
      authors: [site.name],
      tags: p.tags,
      ...(p.cover ? { images: [{ url: p.cover, alt: p.title }] } : {}),
    },
    robots: p.sample ? { index: false } : undefined,
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug)
  if (!p) notFound()
  const content = await getPostContent(p.id)

  return (
    <PageShell path="/writing" headings={content.toc.map((t) => ({ id: t.id, label: t.title }))}>
      <JsonLd data={postGraph(p, content.wordCount)} />
      <PageHeader size="article" title={curly(p.title)} parent={{ label: 'Writing', href: '/writing' }} />
      <p className="mt-4 text-item text-soft">{curly(p.summary)}</p>
      <p className="mt-4 text-note text-soft">
        <time dateTime={p.date}>{formatDate(p.date, { month: 'long', day: 'numeric', year: 'numeric' })}</time>,{' '}
        {p.readingTime} minute read{p.sample && ' (sample post)'}.{' '}
        <a href={p.devtoUrl} target="_blank" rel="noopener">
          Discuss on dev.to
        </a>
      </p>
      {p.cover && (
        <Image
          src={p.cover}
          alt=""
          width={1000}
          height={420}
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="mt-9 aspect-[1000/420] w-full rounded-lg object-cover"
        />
      )}
      {/* Sanitized in lib/render-markdown.ts (rehype-sanitize, GitHub schema). */}
      <article data-article className="prose mt-10" dangerouslySetInnerHTML={{ __html: content.html }} />
      <nav aria-label="Writing" className="mt-16 flex flex-wrap gap-3 border-t border-line pt-7">
        <a href={p.devtoUrl} target="_blank" rel="noopener" className="btn">
          Comment on dev.to
        </a>
        <Link href="/writing" className="btn">
          All writing
        </Link>
      </nav>
    </PageShell>
  )
}
