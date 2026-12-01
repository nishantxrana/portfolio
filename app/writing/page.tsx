import type { Metadata } from 'next'
import Link from 'next/link'
import { posts } from '@/lib/content'
import { formatDate } from '@/lib/utils'
import { site } from '@/content/site'
import { PageHeader } from '@/components/site/page-header'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export const metadata: Metadata = {
  title: 'Writing',
  description: `Notes by ${site.name} on Azure, Kubernetes, CI/CD, and giving AI agents safe access to infrastructure.`,
  alternates: { canonical: '/writing', types: { 'text/markdown': '/writing.md', 'application/rss+xml': '/rss.xml' } },
}

export default function WritingPage() {
  return (
    <>
      <PageHeader
        path={[{ label: 'writing', href: '/writing' }]}
        title={
          <>
            Notes from <span className="font-serif font-normal text-accent italic">the cluster</span>.
          </>
        }
        lede="Infrastructure, delivery and AI tooling, written down after the incident or the build. Also available as RSS."
      />
      <div className="container-page mt-16">
        {posts.length === 0 ? (
          <p className="border-y border-line py-16 text-center font-mono text-sm text-subtle">
            $ ls writing/ <span className="text-muted-foreground">→ first post is being drafted.</span>
          </p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {posts.map((p) => (
              <li key={p.slug} className="reveal">
                <Link href={p.url} className="group grid gap-3 py-8 md:grid-cols-12 md:gap-6">
                  <time dateTime={p.date} className="font-mono text-xs text-subtle md:col-span-2 md:pt-2">
                    {formatDate(p.date, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </time>
                  <div className="md:col-span-8">
                    <h2 className="text-title font-semibold transition-colors group-hover:text-accent">
                      {p.title}
                      {p.draft && (
                        <span className="ml-3 align-middle font-mono text-[10px] text-amber uppercase">draft</span>
                      )}
                    </h2>
                    <p className="mt-3 max-w-2xl text-muted-foreground">{p.summary}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <li key={t} className="chip">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="font-mono text-xs text-subtle md:col-span-2 md:pt-2 md:text-right">
                    {p.metadata.readingTime} min
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
