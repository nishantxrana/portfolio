import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react'
import { getProject, projects } from '@/lib/content'
import { projectGraph } from '@/lib/jsonld'
import { formatDate } from '@/lib/utils'
import { PageHeader } from '@/components/site/page-header'
import { JsonLd } from '@/components/site/json-ld'
import { MDXContent } from '@/components/mdx/mdx-content'
import { Architecture } from '@/components/fx/architecture'
import { ReadingIsland } from '@/components/site/reading-island'
import { GithubIcon } from '@/components/site/brand-icons'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'
// Every slug is prebuilt from generateStaticParams, so navigation is instant in production. The dev-only
// instant-navigation check can't see that and flags the `await params`; opt out like app/writing/[slug].
export const instant = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug)
  if (!p) return {}
  return {
    title: `${p.title} — case study`,
    description: p.summary,
    alternates: { canonical: p.url, types: { 'text/markdown': `${p.url}.md` } },
    openGraph: { type: 'article', title: `${p.title} — case study`, description: p.summary, url: p.url },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug)
  if (!p) notFound()
  const i = projects.findIndex((x) => x.slug === p.slug)
  const next = projects[(i + 1) % projects.length]!

  return (
    <>
      <JsonLd data={projectGraph(p)} />
      <ReadingIsland title={p.title} headings={p.toc.map((t) => ({ id: t.url.slice(1), title: t.title }))} />

      <PageHeader
        path={[
          { label: 'projects', href: '/projects' },
          { label: p.slug, href: p.url },
        ]}
        title={p.title}
        lede={p.summary}
        meta={
          <div className="flex flex-wrap items-center gap-3">
            {p.links.live && (
              <a
                href={p.links.live}
                target="_blank"
                rel="noopener"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background"
              >
                Live <ArrowUpRight className="size-4" />
              </a>
            )}
            {p.links.github && (
              <a
                href={p.links.github}
                target="_blank"
                rel="noopener"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-line-strong"
              >
                <GithubIcon className="size-4" /> Source
              </a>
            )}
            <a
              href={`${p.url}.md`}
              className="inline-flex h-11 items-center gap-2 rounded-full px-3 font-mono text-xs text-subtle hover:text-foreground"
            >
              <FileText className="size-3.5" /> view as markdown
            </a>
          </div>
        }
      />

      {/* Spec sheet */}
      <section aria-label="Project facts" className="container-page mt-16">
        <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
          {[
            ['Role', p.role],
            ['Year', p.period],
            ['Status', p.status === 'open-source' ? 'Open source' : 'Internal'],
            ['Updated', formatDate(p.updated, { month: 'short', day: 'numeric', year: 'numeric' })],
          ].map(([k, v], idx) => (
            <div
              key={k}
              className={`py-5 pr-4 ${idx > 0 ? 'md:border-l md:pl-6' : ''} ${idx % 2 === 1 ? 'border-l pl-4 md:pl-6' : ''} ${idx >= 2 ? 'border-t md:border-t-0' : ''} border-line`}
            >
              <dt className="eyebrow">{k}</dt>
              <dd className="mt-2 text-sm text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Architecture */}
      <section aria-labelledby="arch-title" className="container-page mt-16">
        <div className="surface ticks relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 id="arch-title" className="eyebrow">
              <span className="text-accent">fig. 1</span> — architecture
            </h2>
            <span className="hidden font-mono text-[11px] text-subtle sm:inline">
              {p.architecture.nodes.length} components · {p.architecture.edges.length} flows
            </span>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-dots opacity-50" aria-hidden="true" />
            <div className="relative px-4 py-8 sm:px-10 sm:py-12">
              <Architecture arch={p.architecture} title={`${p.title} architecture diagram`} id={`page-${p.slug}`} />
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="container-page mt-20 grid gap-12 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow mb-4">Highlights</p>
            <ul className="space-y-4">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-[15px] leading-relaxed text-muted-foreground">
                  <span className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
                  {h}
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-10 mb-4">Stack</p>
            <ul className="flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <article data-article className="prose-body lg:col-span-7 lg:col-start-6">
          <MDXContent code={p.body} />
        </article>
      </div>

      {/* Next */}
      <nav aria-label="More work" className="container-page mt-28">
        <div className="flex items-center justify-between border-t border-line pt-6 font-mono text-xs text-subtle">
          <Link href="/projects" className="inline-flex items-center gap-2 hover:text-foreground">
            <ArrowLeft className="size-3.5" /> all work
          </Link>
          <span>next case study</span>
        </div>
        <Link href={next.url} className="group mt-6 flex items-end justify-between gap-6">
          <span className="text-headline font-semibold transition-colors group-hover:text-accent">{next.title}</span>
          <span className="mb-3 inline-flex size-14 shrink-0 items-center justify-center rounded-full border border-line transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
            <ArrowUpRight className="size-5" />
          </span>
        </Link>
      </nav>
    </>
  )
}
