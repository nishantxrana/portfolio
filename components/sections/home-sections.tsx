import Link from 'next/link'
import { ArrowUpRight, BadgeCheck } from 'lucide-react'
import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, skillCategories } from '@/content/resume'
import { featuredProjects, getPosts, projects } from '@/lib/content'
import { formatDate } from '@/lib/utils'
import { Terminal } from '@/components/fx/terminal'
import { ProjectCard } from './project-card'
import { SectionHeader } from './section-header'

const accentText = { accent: 'text-accent', cyan: 'text-cyan', amber: 'text-amber' } as const
const accentBg = { accent: 'bg-accent', cyan: 'bg-cyan', amber: 'bg-amber' } as const

export function WorkSection() {
  // Keep the claim true as projects are added (some may be internal).
  const allOpenSource = featuredProjects.every((p) => p.status === 'open-source')
  return (
    <section aria-labelledby="work-title" id="work" className="container-page scroll-mt-20 pt-24 sm:pt-32">
      <SectionHeader
        index="01"
        label="Selected work"
        id="work-title"
        title={
          <>
            Systems I&rsquo;ve designed,{' '}
            <span className="font-serif font-normal text-muted-foreground italic">built and run</span>.
          </>
        }
        lede={`${allOpenSource ? 'Each one is open source, has' : 'Each one has'} an architecture you can read, and was shaped by a security or reliability constraint.`}
        action={
          <Link href="/projects" className="link-underline shrink-0 font-mono text-xs text-muted-foreground">
            all {projects.length} case studies →
          </Link>
        }
      />
      <div className="grid gap-6">
        {featuredProjects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </div>
      {projects.length > featuredProjects.length && (
        <div className="mt-10 flex justify-center">
          <Link
            href="/projects"
            className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 font-mono text-sm text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
          >
            {`See all ${projects.length} projects`}
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      )}
    </section>
  )
}

export function ExperienceSection() {
  return (
    <section aria-labelledby="experience-title" id="experience" className="container-page scroll-mt-20 pt-32 sm:pt-40">
      <SectionHeader
        index="02"
        label="Experience"
        id="experience-title"
        title="Production, at enterprise scale."
        lede="Cloud cost, release engineering and observability for clients including American Express."
      />
      <ol className="relative">
        {experiences.map((e) => (
          <li key={e.id} className="reveal grid gap-8 border-t border-line pt-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] text-subtle">
                <span className="text-amber">commit {e.id.replace(/[^a-z0-9]/g, '').slice(0, 7)}</span>{' '}
                {!e.end && <span className="text-accent">(HEAD → main)</span>}
              </p>
              <h3 className="mt-4 text-title font-semibold">{e.company}</h3>
              <p className="mt-2 text-muted-foreground">{e.title}</p>
              <p className="mt-1 font-mono text-xs text-subtle">
                {formatPeriod(e.start, e.end)} · {e.location}
              </p>
            </div>
            <div className="lg:col-span-8">
              <ul className="divide-y divide-line">
                {e.highlights.map((h) => (
                  <li
                    key={h.text}
                    className="grid grid-cols-[4.5rem_1fr] gap-4 py-4 first:pt-0 sm:grid-cols-[6rem_1fr]"
                  >
                    <span className="pt-0.5 font-mono text-sm font-medium text-accent tabular-nums">
                      {h.metric ?? <span className="text-line-strong">—</span>}
                    </span>
                    <p className="text-[15px] leading-relaxed text-muted-foreground">
                      {h.text}
                      {h.badge && (
                        <span className="ml-2 inline-flex translate-y-[-1px] items-center rounded-full bg-amber/15 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-amber uppercase">
                          {h.badge}
                        </span>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
              <ul className="mt-8 flex flex-wrap gap-1.5" aria-label="Technologies">
                {e.technologies.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function CapabilitiesSection() {
  return (
    <section aria-labelledby="skills-title" id="skills" className="container-page scroll-mt-20 pt-32 sm:pt-40">
      <SectionHeader index="03" label="Capabilities" id="skills-title" title="The stack, by namespace." />
      <div className="reveal-stagger grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {skillCategories.map((c) => (
          <div key={c.id} className="group relative bg-background p-6 transition-colors hover:bg-muted/40 sm:p-8">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className={accentText[c.accent]}>ns/{c.id}</span>
              <span className="text-subtle tabular-nums">{String(c.skills.length).padStart(2, '0')} items</span>
            </div>
            <h3 className="mt-8 text-xl font-semibold tracking-tight">{c.name}</h3>
            <p className="mt-1 text-sm text-subtle">{c.description}</p>
            <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
              {c.skills.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  {s}
                  {i < c.skills.length - 1 && (
                    <span className={`size-1 rounded-full opacity-50 ${accentBg[c.accent]}`} aria-hidden="true" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="flex flex-col justify-between bg-background p-6 sm:p-8">
          <p className="font-mono text-[11px] text-subtle">$ kubectl get ns --all</p>
          <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
            The full toolbox, with how I use each piece day to day, lives on{' '}
            <Link href="/uses" className="link-underline text-foreground">
              /uses
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  )
}

export function CredentialsSection() {
  return (
    <section
      aria-labelledby="credentials-title"
      id="credentials"
      className="container-page scroll-mt-20 pt-32 sm:pt-40"
    >
      <SectionHeader index="04" label="Credentials" id="credentials-title" title="Verified, not claimed." />
      <div className="grid gap-6 lg:grid-cols-12">
        <ul className="reveal-stagger grid gap-6 sm:grid-cols-2 lg:col-span-8">
          {certifications.map((c) => (
            <li key={c.id} className="surface ticks flex flex-col p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-semibold tracking-tight">{c.code}</span>
                <BadgeCheck className="size-5 text-accent" aria-hidden="true" />
              </div>
              <p className="mt-8 text-[15px] leading-snug text-foreground">
                {c.name.replace('Microsoft Certified: ', '')}
              </p>
              <p className="mt-1 font-mono text-[11px] text-subtle">
                {c.issuer} · {formatDate(`${c.date}-01`)}
              </p>
              {c.credentialUrl && (
                <a
                  href={c.credentialUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-8 inline-flex items-center gap-1 self-start font-mono text-xs text-muted-foreground transition-colors hover:text-accent"
                >
                  verify on Microsoft Learn <ArrowUpRight className="size-3" />
                  <span className="sr-only">(opens in new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
        <div className="reveal surface flex flex-col p-6 sm:p-8 lg:col-span-4">
          <p className="eyebrow">Education</p>
          {education.map((e) => (
            <div key={e.id} className="mt-auto pt-10">
              <p className="text-xl font-semibold tracking-tight">
                {e.degree}, {e.field}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{e.institution}</p>
              <p className="mt-1 font-mono text-[11px] text-subtle">
                {e.start} – {e.end}
                {e.score ? ` · ${e.score}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export async function WritingSection() {
  const posts = await getPosts()
  if (posts.length === 0) return null
  return (
    <section aria-labelledby="writing-title" id="writing" className="container-page scroll-mt-20 pt-32 sm:pt-40">
      <SectionHeader
        index="05"
        label="Writing"
        id="writing-title"
        title="Notes from the cluster."
        action={
          <Link href="/writing" className="link-underline shrink-0 font-mono text-xs text-muted-foreground">
            all writing →
          </Link>
        }
      />
      <ul className="divide-y divide-line border-y border-line">
        {posts.slice(0, 3).map((p) => (
          <li key={p.slug} className="reveal">
            <Link href={p.url} className="group grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6">
              <time dateTime={p.date} className="font-mono text-xs text-subtle sm:col-span-2">
                {formatDate(p.date, { month: 'short', day: 'numeric', year: 'numeric' })}
              </time>
              <span className="text-xl font-medium tracking-tight transition-colors group-hover:text-accent sm:col-span-7">
                {p.title}
                {p.sample && <span className="ml-2 font-mono text-[10px] text-amber uppercase">sample</span>}
              </span>
              <span className="text-sm text-subtle sm:col-span-3 sm:text-right">{p.readingTime} min read</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ShellSection() {
  return (
    <section aria-labelledby="shell-title" id="shell" className="container-page scroll-mt-20 pt-32 sm:pt-40">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8 [&>*]:min-w-0">
        <div className="reveal lg:col-span-5">
          <p className="eyebrow mb-6">
            <span className="text-accent">06</span> · Interactive
          </p>
          <h2 id="shell-title" className="text-headline font-semibold">
            Or just <span className="font-serif font-normal text-accent italic">ask the shell</span>.
          </h2>
          <p className="mt-5 max-w-md text-lede text-muted-foreground">
            A tiny terminal wired to the same content as this page. Try{' '}
            <code className="font-mono text-[0.85em] text-foreground">cat projects/tooldock</code>, or see what an AI
            agent sees with <code className="font-mono text-[0.85em] text-foreground">curl</code>.
          </p>
          <p className="mt-8 font-mono text-xs text-subtle">
            Prefer email?{' '}
            <a href={`mailto:${site.email}`} className="link-underline text-muted-foreground">
              {site.email}
            </a>
          </p>
        </div>
        <div className="reveal lg:col-span-7">
          <Terminal
            projects={projects.map((p) => ({
              slug: p.slug,
              title: p.title,
              summary: p.summary,
              stack: p.stack,
              url: p.url,
            }))}
          />
        </div>
      </div>
    </section>
  )
}
