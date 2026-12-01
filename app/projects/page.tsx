import type { Metadata } from 'next'
import { projects } from '@/lib/content'
import { PageHeader } from '@/components/site/page-header'
import { ProjectCard } from '@/components/sections/project-card'
import { JsonLd } from '@/components/site/json-ld'
import { breadcrumbs, graph } from '@/lib/jsonld'
import { site } from '@/content/site'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export const metadata: Metadata = {
  title: 'Work',
  description: `Case studies by ${site.name}: architecture, security decisions and delivery for Azure DevOps and AI tooling.`,
  alternates: { canonical: '/projects', types: { 'text/markdown': '/projects.md' } },
}

export default function ProjectsPage() {
  return (
    <>
      <JsonLd
        data={graph([
          {
            '@type': 'CollectionPage',
            name: 'Work',
            url: `${site.url}/projects`,
            hasPart: projects.map((p) => ({
              '@type': 'SoftwareSourceCode',
              name: p.title,
              url: `${site.url}${p.url}`,
            })),
          },
          breadcrumbs([{ name: 'Work', path: '/projects' }]),
        ])}
      />
      <PageHeader
        path={[{ label: 'projects', href: '/projects' }]}
        title={
          <>
            Work, with the <span className="font-serif font-normal text-accent italic">reasoning</span> left in.
          </>
        }
        lede="Every case study covers the problem, the architecture, the decisions that mattered and how it ships. Each one is also readable as Markdown for AI agents."
      />
      <div className="container-page mt-16 grid gap-6 sm:mt-20">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </div>
    </>
  )
}
