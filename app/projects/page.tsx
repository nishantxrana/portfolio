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

/** The stack filter appears once there are enough case studies for it to help. */
const FILTER_MIN_PROJECTS = 7
const FILTER_MAX_TAGS = 8

const tagId = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Most-used stack items shared by at least two projects. */
function filterTags() {
  const counts = new Map<string, number>()
  for (const p of projects) for (const s of new Set(p.stack)) counts.set(s, (counts.get(s) ?? 0) + 1)
  return [...counts]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, FILTER_MAX_TAGS)
    .map(([name]) => ({ name, id: tagId(name) }))
}

export default function ProjectsPage() {
  const tags = projects.length >= FILTER_MIN_PROJECTS ? filterTags() : []
  // Pure CSS filter (radio + :has()), so it needs no JS; with no selection every project shows.
  const filterCss = tags
    .map(
      (t) =>
        `.stack-filter:has(input[value="${t.id}"]:checked)~[data-stack-grid]>:not([data-stacks~="${t.id}"]){display:none}`,
    )
    .join('')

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
      <div className="container-page mt-16 sm:mt-20">
        {tags.length > 0 && (
          <>
            <style>{filterCss}</style>
            <fieldset className="stack-filter mb-8 flex flex-wrap gap-2">
              <legend className="sr-only">Filter case studies by stack</legend>
              {[{ name: `All (${projects.length})`, id: 'all' }, ...tags].map((t) => (
                <label
                  key={t.id}
                  className="chip cursor-pointer px-3 py-1.5 has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-accent"
                >
                  <input type="radio" name="stack" value={t.id} defaultChecked={t.id === 'all'} className="sr-only" />
                  {t.name}
                </label>
              ))}
            </fieldset>
          </>
        )}
        <div data-stack-grid className="grid gap-6">
          {projects.map((p, i) => (
            <div key={p.slug} data-stacks={p.stack.map(tagId).join(' ')}>
              <ProjectCard project={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
