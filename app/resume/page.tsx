import type { Metadata } from 'next'
import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, skillCategories } from '@/content/resume'
import { projects } from '@/lib/content'
import { breadcrumbs, graph, personNode } from '@/lib/jsonld'
import { curly, formatDate, hostOf } from '@/lib/utils'
import { JsonLd } from '@/components/site/json-ld'
import { PageHeader } from '@/components/site/page-header'
import { PageShell } from '@/components/site/page-shell'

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

const parts = [
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'education', label: 'Education' },
] as const

function Part({ id, children }: { id: (typeof parts)[number]['id']; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-10 border-t border-line pt-7 wide:scroll-mt-11 print:mt-4 print:pt-3">
      <h2 className="mb-4 text-title">{parts.find((p) => p.id === id)!.label}</h2>
      {children}
    </section>
  )
}

export default function ResumePage() {
  return (
    <PageShell path="/resume" headings={[...parts]} pictures={[{ photo: 'humayuns-tomb', for: ['/resume'] }]}>
      <JsonLd data={graph([personNode(), breadcrumbs([{ name: 'Résumé', path: '/resume' }])])} />
      <div className="print:hidden">
        <PageHeader
          title="Résumé"
          lead="Everything on this site in one page. The PDF is the original, and this page follows it."
        />
        <div className="mt-7 flex flex-wrap gap-3">
          {site.resumeUrl ? (
            <a href={site.resumeUrl} target="_blank" rel="noopener" className="btn btn-solid">
              Open the PDF
            </a>
          ) : (
            <span role="link" aria-disabled="true" title="The PDF isn’t available right now" className="btn btn-solid">
              Open the PDF
            </span>
          )}
          <a href="/resume.json" className="btn">
            Résumé as JSON
          </a>
        </div>
      </div>

      <div className="mt-12 print:mt-0">
        <p className="text-title font-semibold">{site.name}</p>
        <p className="mt-1 text-soft">{site.role}</p>
        <p className="mt-1 text-soft">
          {site.location.city}, {site.location.country}
        </p>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-small">
          {[
            [site.email, `mailto:${site.email}`],
            [hostOf(site.url), site.url],
            ['LinkedIn', site.social.linkedin],
            ['GitHub', site.social.github],
          ].map(([label, href]) => (
            <a key={label} href={href} className="py-0.5">
              {label}
            </a>
          ))}
        </p>
      </div>

      <Part id="summary">
        <p>{site.summary}</p>
      </Part>

      <Part id="experience">
        {experiences.map((e) => (
          <div key={e.id} className="not-first-of-type:mt-10">
            <h3 className="text-item">
              {e.title}, {e.company}
            </h3>
            <p className="text-small text-soft">
              {formatPeriod(e.start, e.end)}, {e.location}
            </p>
            <ul className="bullets mt-3.5 space-y-2">
              {e.highlights.map((h) => (
                <li key={h.text}>{h.text}</li>
              ))}
            </ul>
            <p className="mt-4 text-small text-soft">With {e.technologies.join(', ')}.</p>
          </div>
        ))}
      </Part>

      <Part id="projects">
        <ul className="space-y-5">
          {projects.map((p) => (
            <li key={p.slug}>
              <h3 className="text-item">
                <a href={p.url}>{p.title}</a>
              </h3>
              <p>{curly(p.summary)}</p>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="skills">
        <dl className="space-y-3.5">
          {skillCategories.map((c) => (
            <div key={c.id}>
              <dt className="font-semibold">{c.name}</dt>
              <dd className="text-soft">{c.skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part id="certifications">
        <ul className="space-y-3.5">
          {certifications.map((c) => (
            <li key={c.id}>
              <p className="font-semibold">
                {c.credentialUrl ? (
                  <a href={c.credentialUrl} target="_blank" rel="noopener">
                    {c.name}
                  </a>
                ) : (
                  c.name
                )}
              </p>
              <p className="text-soft">
                {c.code}, {formatDate(`${c.date}-01`)}
              </p>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="education">
        {education.map((e) => (
          <div key={e.id}>
            <p className="font-semibold">
              {e.degree}, {e.field}
            </p>
            <p className="text-soft">
              {e.institution}, {e.start} to {e.end}
              {e.score ? `, ${e.score}` : ''}
            </p>
          </div>
        ))}
      </Part>
    </PageShell>
  )
}
