import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '@/lib/content'
import { Architecture } from '@/components/fx/architecture'
import { Spotlight } from '@/components/ui/spotlight'
import { BorderTrail } from '@/components/ui/border-trail'
import { cn } from '@/lib/utils'

export function ProjectCard({ project: p, index, className }: { project: Project; index: number; className?: string }) {
  return (
    <article
      className={cn(
        'group surface reveal relative isolate grid overflow-hidden lg:grid-cols-12',
        'transition-colors duration-500 hover:border-line-strong',
        className,
      )}
    >
      <Spotlight
        size={420}
        className="-z-10 from-accent/25 via-accent/8 to-transparent blur-3xl dark:from-accent/18 dark:via-accent/5 dark:to-transparent"
      />
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <BorderTrail size={90} className="bg-gradient-to-l from-accent via-accent/50 to-transparent" />
      </div>

      {/* Copy */}
      <div className="flex flex-col p-6 sm:p-8 lg:col-span-5 lg:p-10">
        <div className="flex items-center justify-between font-mono text-[11px] text-subtle">
          <span>
            <span className="text-accent">{String(index + 1).padStart(2, '0')}</span> / {p.period}
          </span>
          <span className="chip">{p.status === 'open-source' ? 'open source' : 'internal'}</span>
        </div>

        <h3 className="mt-10 text-title font-semibold sm:mt-14">
          <Link href={p.url} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none">
            {p.title}
          </Link>
        </h3>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{p.summary}</p>

        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tech stack">
          {p.stack.slice(0, 6).map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-4 pt-10">
          {p.stat && (
            <p>
              <span className="block text-4xl leading-none font-semibold tracking-[-0.04em]">{p.stat.value}</span>
              <span className="mt-2 block font-mono text-[11px] text-subtle">{p.stat.label}</span>
            </p>
          )}
          <span
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-foreground transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground"
            aria-hidden="true"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>

      {/* Diagram */}
      <div className="relative hidden border-t border-line bg-muted/30 sm:block lg:col-span-7 lg:border-t-0 lg:border-l">
        <div className="absolute inset-0 bg-dots opacity-60" aria-hidden="true" />
        <div className="relative flex h-full items-center justify-center p-4 sm:p-8">
          <Architecture
            arch={p.architecture}
            title={`${p.title} architecture`}
            id={`card-${p.slug}`}
            className="w-full"
          />
        </div>
      </div>
    </article>
  )
}
