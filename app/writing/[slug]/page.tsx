import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react'
import { getPost, getPostContent, getPosts, PRERENDER_POSTS } from '@/lib/content'
import { postGraph } from '@/lib/jsonld'
import { formatDate } from '@/lib/utils'
import { site } from '@/content/site'
import { PageHeader } from '@/components/site/page-header'
import { JsonLd } from '@/components/site/json-ld'
import { ReadingIsland } from '@/components/site/reading-island'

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
    <>
      <JsonLd data={postGraph(p, content.wordCount)} />
      <ReadingIsland title={p.title} headings={content.toc} />
      <PageHeader
        size="article"
        path={[
          { label: 'writing', href: '/writing' },
          { label: p.slug, href: p.url },
        ]}
        title={p.title}
        lede={p.summary}
        meta={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-subtle">
            <time dateTime={p.date}>{formatDate(p.date, { month: 'long', day: 'numeric', year: 'numeric' })}</time>
            <span>{p.readingTime} min read</span>
            {p.sample && <span className="text-amber uppercase">sample · dev only</span>}
            <a href={`${p.url}.md`} className="inline-flex items-center gap-1.5 hover:text-foreground">
              <FileText className="size-3.5" /> markdown
            </a>
            <a
              href={p.devtoUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              discuss on dev.to <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        }
      />
      {p.cover && (
        <div className="container-page mt-12">
          <Image
            src={p.cover}
            alt=""
            width={1000}
            height={420}
            unoptimized
            className="aspect-[1000/420] w-full rounded-xl border border-line object-cover lg:ml-[calc(100%/12*2)] lg:w-[calc(100%/12*8)]"
          />
        </div>
      )}
      <article data-article className="container-page mt-16">
        <div
          className="prose-body container-prose mx-auto lg:mx-0 lg:ml-[calc(100%/12*2)]"
          // Sanitized in lib/render-markdown.ts (rehype-sanitize, GitHub schema).
          dangerouslySetInnerHTML={{ __html: content.html }}
        />
      </article>
      <nav aria-label="Writing" className="container-page mt-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 font-mono text-xs text-subtle">
          <Link href="/writing" className="inline-flex items-center gap-2 hover:text-foreground">
            <ArrowLeft className="size-3.5" /> all writing
          </Link>
          <a
            href={p.devtoUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 hover:text-foreground"
          >
            comments &amp; reactions on dev.to <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </nav>
    </>
  )
}
