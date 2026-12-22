import Link from 'next/link'
import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, highlightRest, skillCategories } from '@/content/resume'
import { featuredProjects, projects, type Post } from '@/lib/content'
import type { IndexItem } from '@/lib/nav'
import { formatDate } from '@/lib/utils'
import { CopyEmail } from '@/components/site/copy-email'
import { InlinePicture, type PlateItem } from '@/components/site/plate'
import { PostRows } from './post-rows'
import { ProjectEntry } from './project-entry'

/** Articles shown on the home page before "All writing". */
const HOME_POSTS = 3

type SectionId = 'intro' | 'projects' | 'work' | 'writing' | 'tools' | 'certificates' | 'contact'

const labels: Record<SectionId, string> = {
  intro: 'Introduction',
  projects: 'Projects',
  work: 'Work',
  writing: 'Writing',
  tools: 'Tools',
  certificates: 'Certificates',
  contact: 'Contact',
}

/** Which sections the home page has right now (some can be switched off from env, Writing can be empty). */
function visibleSections(posts: Post[]): SectionId[] {
  const { sections } = site
  return [
    'intro',
    ...(sections.projects ? (['projects'] as const) : []),
    ...(sections.experience ? (['work'] as const) : []),
    ...(posts.length ? (['writing'] as const) : []),
    ...(sections.skills ? (['tools'] as const) : []),
    ...(sections.credentials ? (['certificates'] as const) : []),
    'contact',
  ]
}

export function homeIndex(posts: Post[]): IndexItem[] {
  return visibleSections(posts).map((id) => ({
    id,
    label: labels[id],
    ...(id === 'projects'
      ? { children: featuredProjects.map((p) => ({ id: p.slug, label: p.title.replace(/^ADO /, '') })) }
      : {}),
  }))
}

/** The picture for each part. Projects always show their workflow; everything else has a photograph. */
export function homePictures(posts: Post[]): PlateItem[] {
  const shown = new Set<string>(visibleSections(posts))
  const all: PlateItem[] = [
    { photo: 'kanchenjunga', for: ['intro'] },
    ...featuredProjects.map((p, i) => ({ project: p, for: i === 0 ? ['projects', p.slug] : [p.slug] })),
    { photo: 'humayuns-tomb', for: ['work'] },
    { photo: 'amber', for: ['writing'] },
    { photo: 'qutb', for: ['tools', 'certificates'] },
    { photo: 'beechwood', for: ['contact'] },
  ]
  return all.filter((p) => (p.project ? shown.has('projects') : p.for.some((id) => shown.has(id))))
}

function Part({ id, sub, children }: { id: SectionId; sub: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="part">
      <h2 id={`${id}-title`} className="text-headline">
        {labels[id]}
      </h2>
      <p className="mt-2.5 mb-7 text-soft">{sub}</p>
      {children}
    </section>
  )
}

/** The company name in the lead paragraph links to the company. */
function withEmployer(text: string) {
  const [before, after] = text.split(site.worksFor.name)
  if (after === undefined) return text
  return (
    <>
      {before}
      <a href={site.worksFor.url} target="_blank" rel="noopener">
        {site.worksFor.name}
      </a>
      {after}
    </>
  )
}

export function IntroSection() {
  return (
    <section id="intro" aria-label={labels.intro} className="scroll-mt-50">
      <InlinePicture photo="kanchenjunga" first />
      <h1 className="text-name">{site.name}</h1>
      <p className="mt-2.5 text-item text-soft">
        {site.title} in {site.location.city}, {site.location.country}
      </p>
      {site.availability && <p className="mt-1 text-item font-semibold text-moss">{site.availability}</p>}
      <p className="mt-7 text-lead wide:mt-9.5">{withEmployer(site.intro.lead)}</p>
      {site.intro.more.map((p) => (
        <p key={p} className="mt-4 first-of-type:mt-6">
          {p}
        </p>
      ))}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/resume" className="btn btn-solid max-sm:flex-1">
          Read my résumé
        </Link>
        <CopyEmail className="btn max-sm:flex-1" />
      </div>
    </section>
  )
}

export function ProjectsSection() {
  const all = projects.length
  return (
    <Part id="projects" sub={site.projectsNote}>
      {featuredProjects.map((p) => (
        <ProjectEntry key={p.slug} project={p} on="home" />
      ))}
      {all > featuredProjects.length && (
        <Link href="/projects" className="btn mt-2">
          See all {all} projects
        </Link>
      )}
    </Part>
  )
}

export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="part">
      <InlinePicture photo="humayuns-tomb" />
      <h2 id="work-title" className="text-headline">
        {labels.work}
      </h2>
      {experiences.map((e) => (
        <div key={e.id} className="mt-2.5 not-first-of-type:mt-14">
          <h3 className="font-normal text-soft">
            {e.title},{' '}
            {e.companyUrl ? (
              <a href={e.companyUrl} target="_blank" rel="noopener">
                {e.company}
              </a>
            ) : (
              e.company
            )}
          </h3>
          <p className="mb-7 text-note text-soft">
            {formatPeriod(e.start, e.end)}, {e.location}
          </p>
          <ul className="rows">
            {e.highlights.map((h) => (
              <li key={h.text} className="py-4">
                <p className="text-item font-semibold">{h.lead}</p>
                <p className="text-soft">{highlightRest(h)}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

export function WritingSection({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null
  return (
    <Part id="writing" sub="Notes on things I’ve fixed or built.">
      <PostRows posts={posts.slice(0, HOME_POSTS)} />
      {posts.length > HOME_POSTS && (
        <Link href="/writing" className="btn mt-4">
          All writing
        </Link>
      )}
    </Part>
  )
}

export function ToolsSection() {
  return (
    <Part
      id="tools"
      sub={
        <>
          What I work with, grouped by the job it does. <Link href="/uses">How I use them</Link>.
        </>
      }
    >
      <dl className="rows">
        {skillCategories.map((c) => (
          <div key={c.id} className="grid gap-x-5.5 gap-y-0.5 py-3.5 sm:grid-cols-[9.375rem_1fr]">
            <dt className="font-semibold">{c.name}</dt>
            <dd className="text-soft">{c.skills.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Part>
  )
}

export function CertificatesSection() {
  return (
    <Part id="certificates" sub="Each one links to its record at Microsoft. My degree is here too.">
      <ul className="rows">
        {certifications.map((c) => (
          <li key={c.id}>
            <Row
              title={`${c.name.replace('Microsoft Certified: ', '')} (${c.code})`}
              detail={c.issuer}
              when={formatDate(`${c.date}-01`)}
              href={c.credentialUrl}
            />
          </li>
        ))}
        {education.map((e) => (
          <li key={e.id}>
            <Row
              title={`${e.degree}, ${e.field}`}
              detail={`${e.institution}${e.score ? `, ${e.score}` : ''}`}
              when={`${e.start} to ${e.end}`}
            />
          </li>
        ))}
      </ul>
    </Part>
  )
}

function Row({ title, detail, when, href }: { title: string; detail: string; when: string; href?: string }) {
  const body = (
    <span className="grid gap-x-7 gap-y-0.5 py-4.5 sm:grid-cols-[1fr_auto] sm:items-baseline">
      <span className="row-title text-item font-semibold">{title}</span>
      <span className="text-note text-soft max-sm:order-last">{when}</span>
      <span className="text-small text-soft">{detail}</span>
    </span>
  )
  return href ? (
    <a href={href} target="_blank" rel="noopener" className="row-link">
      {body}
    </a>
  ) : (
    body
  )
}

export function ContactSection() {
  return (
    // Tall enough that jumping here brings the title to the top, like every other part.
    <section id="contact" aria-labelledby="contact-title" className="part wide:min-h-[calc(100dvh-20rem)]">
      <InlinePicture photo="beechwood" />
      <h2 id="contact-title" className="text-headline">
        {labels.contact}
      </h2>
      <p className="mt-2.5 text-soft">Write to me about work, one of these projects, or something I’ve written.</p>
      <p className="mt-6">
        <a href={`mailto:${site.email}`} className="text-title font-semibold break-words">
          {site.email}
        </a>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <CopyEmail className="btn btn-solid max-sm:flex-1" />
        <Link href="/resume" className="btn max-sm:flex-1">
          Read my résumé
        </Link>
      </div>
    </section>
  )
}
