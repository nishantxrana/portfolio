import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProject, projects } from '@/lib/content'
import { projectGraph } from '@/lib/jsonld'
import { curly, formatDate } from '@/lib/utils'
import { MDXContent } from '@/components/mdx/mdx-content'
import { JsonLd } from '@/components/site/json-ld'
import { PageHeader } from '@/components/site/page-header'
import { PageShell } from '@/components/site/page-shell'
import { InlinePicture } from '@/components/site/plate'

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
  const next = projects[(projects.indexOf(p) + 1) % projects.length]!

  return (
    <PageShell
      path="/projects"
      start="overview"
      headings={[
        { id: 'overview', label: p.title.replace(/^ADO /, '') },
        ...p.toc.map((t) => ({ id: t.url.slice(1), label: t.title })),
      ]}
      pictures={[{ project: p, for: ['overview'] }]}
    >
      <JsonLd data={projectGraph(p)} />
      <section id="overview" aria-label="Overview" className="scroll-mt-50">
        <PageHeader title={p.title} parent={{ label: 'Projects', href: '/projects' }} tagline={p.tagline} />
        <p className="mt-6">{curly(p.summary)}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {p.links.live && (
            <a href={p.links.live} target="_blank" rel="noopener" className="btn btn-solid max-sm:flex-1">
              Open {p.title}
            </a>
          )}
          {p.links.github && (
            <a
              href={p.links.github}
              target="_blank"
              rel="noopener"
              className={`btn max-sm:flex-1 ${p.links.live ? '' : 'btn-solid'}`}
            >
              Source code
            </a>
          )}
        </div>
        <div className="mt-10 wide:hidden">
          <InlinePicture project={p} />
        </div>
        <ul className="bullets mt-9 space-y-2">
          {p.highlights.map((h) => (
            <li key={h}>{curly(h)}</li>
          ))}
        </ul>
        <dl className="rows mt-9 border-b border-line">
          {[
            ['Role', p.role],
            ['Year', p.period],
            ['Status', p.status === 'open-source' ? 'Open source' : 'Internal'],
            ['Built with', p.stack.join(', ')],
            ['Updated', formatDate(p.updated, { month: 'long', day: 'numeric', year: 'numeric' })],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-x-5 py-3">
              <dt className="font-semibold">{k}</dt>
              <dd className="text-soft">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <article className="prose mt-14">
        <MDXContent code={p.body} />
      </article>

      <nav aria-label="More projects" className="mt-20 border-t border-line pt-6">
        <p className="text-soft">Next project</p>
        <Link href={next.url} className="row-link group mt-1 block">
          <span className="row-title text-title font-semibold">{next.title}</span>
          <span className="mt-1 block text-item text-rose italic">{next.tagline}</span>
        </Link>
      </nav>
    </PageShell>
  )
}
