import type { Metadata } from 'next'
import { site } from '@/content/site'
import { projects, PROJECTS_SHOWN } from '@/lib/content'
import { breadcrumbs, graph } from '@/lib/jsonld'
import { JsonLd } from '@/components/site/json-ld'
import { PageHeader } from '@/components/site/page-header'
import { PageShell } from '@/components/site/page-shell'
import { ProjectEntry } from '@/components/sections/project-entry'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export const metadata: Metadata = {
  title: 'Projects',
  description: `Case studies by ${site.name}: architecture, security decisions and delivery for Azure DevOps and AI tooling.`,
  alternates: { canonical: '/projects', types: { 'text/markdown': '/projects.md' } },
}

export default function ProjectsPage() {
  const rest = projects.slice(PROJECTS_SHOWN)
  return (
    <PageShell
      path="/projects"
      headings={projects.map((p) => ({ id: p.slug, label: p.title.replace(/^ADO /, '') }))}
      pictures={projects.map((p, i) => ({ project: p, for: i === 0 ? ['/projects', p.slug] : [p.slug] }))}
    >
      <JsonLd
        data={graph([
          {
            '@type': 'CollectionPage',
            name: 'Projects',
            url: `${site.url}/projects`,
            hasPart: projects.map((p) => ({
              '@type': 'SoftwareSourceCode',
              name: p.title,
              description: p.tagline,
              url: `${site.url}${p.url}`,
            })),
          },
          breadcrumbs([{ name: 'Projects', path: '/projects' }]),
        ])}
      />
      <PageHeader
        title="Projects"
        lead="Each case study covers the problem, how it works, the decisions that mattered and how it ships."
      />
      <div className="mt-8">
        {projects.slice(0, PROJECTS_SHOWN).map((p) => (
          <ProjectEntry key={p.slug} project={p} on="projects" />
        ))}
        {rest.length > 0 && (
          // Native <details>: opens without JavaScript, and the index can still jump to anything inside.
          <details className="show-more">
            <summary className="btn mt-2">
              Show {rest.length} more {rest.length === 1 ? 'project' : 'projects'}
            </summary>
            {rest.map((p) => (
              <ProjectEntry key={p.slug} project={p} on="projects" />
            ))}
          </details>
        )}
      </div>
    </PageShell>
  )
}
