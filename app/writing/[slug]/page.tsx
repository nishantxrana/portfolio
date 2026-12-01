import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, FileText } from 'lucide-react'
import { getPost, posts } from '@/lib/content'
import { postGraph } from '@/lib/jsonld'
import { formatDate } from '@/lib/utils'
import { site } from '@/content/site'
import { PageHeader } from '@/components/site/page-header'
import { JsonLd } from '@/components/site/json-ld'
import { MDXContent } from '@/components/mdx/mdx-content'
import { ReadingIsland } from '@/components/site/reading-island'

export function generateStaticParams() {
  // Cache Components needs at least one param; a placeholder renders 404 until a post is published.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '_' }]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug)
  if (!p) return {}
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: p.url, types: { 'text/markdown': `${p.url}.md` } },
    openGraph: {
      type: 'article',
      title: p.title,
      description: p.summary,
      url: p.url,
      publishedTime: p.date,
      modifiedTime: p.updated ?? p.date,
      authors: [site.name],
      tags: p.tags,
    },
    robots: p.draft ? { index: false } : undefined,
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug)
  if (!p) notFound()

  return (
    <>
      <JsonLd data={postGraph(p)} />
      <ReadingIsland title={p.title} headings={p.toc.map((t) => ({ id: t.url.slice(1), title: t.title }))} />
      <PageHeader
        path={[
          { label: 'writing', href: '/writing' },
          { label: p.slug, href: p.url },
        ]}
        title={p.title}
        lede={p.summary}
        meta={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-subtle">
            <time dateTime={p.date}>{formatDate(p.date, { month: 'long', day: 'numeric', year: 'numeric' })}</time>
            <span>{p.metadata.readingTime} min read</span>
            {p.draft && <span className="text-amber uppercase">draft · not published</span>}
            <a href={`${p.url}.md`} className="inline-flex items-center gap-1.5 hover:text-foreground">
              <FileText className="size-3.5" /> markdown
            </a>
          </div>
        }
      />
      <article data-article className="container-page mt-16">
        <div className="prose-body container-prose mx-auto lg:mx-0 lg:ml-[calc(100%/12*2)]">
          <MDXContent code={p.body} />
        </div>
      </article>
      <nav aria-label="Writing" className="container-page mt-24">
        <Link
          href="/writing"
          className="inline-flex items-center gap-2 border-t border-line pt-6 font-mono text-xs text-subtle hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> all writing
        </Link>
      </nav>
    </>
  )
}
