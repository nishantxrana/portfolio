import type { Metadata } from 'next'
import { ArrowUpRight, FileDown, Braces } from 'lucide-react'
import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, skillCategories } from '@/content/resume'
import { projects } from '@/lib/content'
import { formatDate, hostOf } from '@/lib/utils'
import { PageHeader } from '@/components/site/page-header'
import { JsonLd } from '@/components/site/json-ld'
import { breadcrumbs, graph, personNode } from '@/lib/jsonld'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export const metadata: Metadata = {
  title: 'Résumé',
  description: `Résumé of ${site.name}, ${site.role}. ${site.description}`,
  alternates: {
    canonical: '/resume',
    types: {
      'text/markdown': '/resume.md',
      'application/json': '/resume.json',
      ...(site.resumeUrl ? { 'application/pdf': site.resumeUrl } : {}),
    },
  },
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-10 md:grid-cols-12 md:gap-8 print:break-inside-avoid print:py-5">
      <h2 className="eyebrow md:col-span-3 print:text-black">{label}</h2>
      <div className="md:col-span-9">{children}</div>
    </section>
  )
}

export default function ResumePage() {
  return (
    <>
      <JsonLd data={graph([personNode(), breadcrumbs([{ name: 'Résumé', path: '/resume' }])])} />
      <PageHeader
        className="print:hidden"
        path={[{ label: 'resume', href: '/resume' }]}
        title="Résumé"
        lede="The one-page version of everything on this site. The PDF is the original; this page and the JSON follow it."
        meta={
          <div className="flex flex-wrap gap-3">
            {site.resumeUrl ? (
              <a
                href={site.resumeUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background"
              >
                <FileDown className="size-4" /> Résumé PDF
              </a>
            ) : (
              <span
                role="link"
                aria-disabled="true"
                title="The PDF isn't available right now"
                className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background opacity-40"
              >
                <FileDown className="size-4" /> Résumé PDF
              </span>
            )}
            <a
              href="/resume.json"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium hover:border-line-strong"
            >
              <Braces className="size-4" /> JSON Resume
            </a>
          </div>
        }
      />

      <div className="container-page mt-16 print:mt-0 print:px-0">
        <div className="surface p-6 sm:p-10 lg:p-14 print:border-0 print:p-0 print:shadow-none">
          {/* Masthead */}
          <header className="flex flex-col gap-6 pb-10 md:flex-row md:items-end md:justify-between print:pb-5">
            <div>
              <p className="text-[clamp(2rem,1.2rem+3vw,3.5rem)] leading-none font-semibold tracking-[-0.04em]">
                {site.name}
              </p>
              <p className="mt-3 text-lg text-muted-foreground">{site.role}</p>
            </div>
            <ul className="space-y-1 font-mono text-xs text-muted-foreground md:text-right">
              <li>
                <a href={`mailto:${site.email}`} className="link-underline">
                  {site.email}
                </a>
              </li>
              <li>
                {site.location.city}, {site.location.country}
              </li>
              <li>
                <a href={site.url} className="link-underline">
                  {hostOf(site.url)}
                </a>
                {' · '}
                <a href={site.social.linkedin} className="link-underline">
                  linkedin
                </a>
                {' · '}
                <a href={site.social.github} className="link-underline">
                  github
                </a>
              </li>
            </ul>
          </header>

          <Row label="Summary">
            <p className="max-w-3xl text-[15px] leading-relaxed text-muted-foreground">{site.summary}</p>
          </Row>

          <Row label="Experience">
            {experiences.map((e) => (
              <div key={e.id}>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-lg font-semibold tracking-tight">
                    {e.title} · <span className="text-muted-foreground">{e.company}</span>
                  </h3>
                  <p className="font-mono text-xs text-subtle">{formatPeriod(e.start, e.end)}</p>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {e.highlights.map((h) => (
                    <li key={h.text} className="flex gap-3 text-[15px] leading-relaxed text-muted-foreground">
                      <span className="mt-[0.75em] h-px w-2.5 shrink-0 bg-accent" aria-hidden="true" />
                      <span>{h.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Row>

          <Row label="Projects">
            <ul className="space-y-6">
              {projects.map((p) => (
                <li key={p.slug}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold tracking-tight">
                      <a href={p.url} className="link-underline">
                        {p.title}
                      </a>
                    </h3>
                    <span className="font-mono text-[11px] text-subtle">{p.stack.slice(0, 4).join(' · ')}</span>
                  </div>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{p.summary}</p>
                </li>
              ))}
            </ul>
          </Row>

          <Row label="Skills">
            <dl className="grid gap-4 sm:grid-cols-2">
              {skillCategories.map((c) => (
                <div key={c.id}>
                  <dt className="text-sm font-medium">{c.name}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.skills.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Row>

          <Row label="Certifications">
            <ul className="space-y-3">
              {certifications.map((c) => (
                <li key={c.id} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="text-[15px]">
                    {c.name} <span className="font-mono text-xs text-subtle">({c.code})</span>
                  </span>
                  <span className="flex items-center gap-3 font-mono text-xs text-subtle">
                    {formatDate(`${c.date}-01`)}
                    {c.credentialUrl && (
                      <a
                        href={c.credentialUrl}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex items-center gap-0.5 hover:text-accent print:hidden"
                      >
                        verify <ArrowUpRight className="size-3" />
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Row>

          <Row label="Education">
            {education.map((e) => (
              <div key={e.id} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="text-[15px]">
                  {e.degree}, {e.field} · <span className="text-muted-foreground">{e.institution}</span>
                </span>
                <span className="font-mono text-xs text-subtle">
                  {e.start} – {e.end}
                  {e.score ? ` · ${e.score}` : ''}
                </span>
              </div>
            ))}
          </Row>
        </div>
      </div>
    </>
  )
}
