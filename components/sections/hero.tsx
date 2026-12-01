import Link from 'next/link'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { site } from '@/content/site'
import { metrics } from '@/content/resume'
import { projects } from '@/lib/content'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { KubectlPanel } from '@/components/fx/kubectl-panel'
import { HeroCanvas, LocalClock, RoleLoop } from '@/components/fx/hero-client'

const roles = [
  'DevOps Engineer',
  'Cloud Engineer · Azure',
  'Kubernetes Operator',
  'Pipeline Architect',
  'AI-on-Azure Builder',
] as const

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pt-[calc(4rem+env(safe-area-inset-top))]"
    >
      {/* Field: grid + live cluster, masked to the upper canvas */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-grid mask-radial opacity-70" />
        <div className="absolute inset-0 mask-radial">
          <HeroCanvas />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
      </div>

      <div className="container-page">
        {/* Drawing title block */}
        <div
          className="rise flex items-center justify-between gap-4 border-b border-line py-4 font-mono text-[11px] text-subtle"
          style={{ ['--i' as string]: 0 }}
        >
          <span className="flex items-center gap-2">
            <span className="status-dot" aria-hidden="true" />
            <span className="text-muted-foreground">ctx</span> aks-prod
            <span className="hidden sm:inline">
              <span className="mx-2 text-line-strong">/</span>
              <span className="text-muted-foreground">ns</span> portfolio
            </span>
          </span>
          <span className="hidden md:inline">29.06°N 76.08°E</span>
          <span>
            {site.location.city} · <LocalClock timeZone={site.location.timeZone} /> IST
          </span>
        </div>

        <div className="grid min-h-[calc(100svh-4rem-3.5rem)] grid-cols-1 content-between gap-12 pt-12 pb-10 sm:pt-16 lg:grid-cols-12 lg:gap-x-8 lg:pt-20">
          {/* Name */}
          <div className="lg:col-span-12">
            <p className="rise eyebrow mb-6 sm:mb-8" style={{ ['--i' as string]: 1 }}>
              <span className="text-accent">{'//'}</span> {site.role}
            </p>
            <h1 id="hero-title" className="text-display font-semibold">
              <span className="rise block" style={{ ['--i' as string]: 2 }}>
                {site.givenName}
              </span>
              <span className="rise flex flex-wrap items-end gap-x-[0.18em]" style={{ ['--i' as string]: 3 }}>
                <span className="text-outline">{site.familyName}</span>
                <span className="mb-[0.16em] font-serif text-[0.3em] leading-none font-normal tracking-[-0.02em] text-accent italic">
                  ships it.
                </span>
              </span>
            </h1>
          </div>

          {/* Pitch */}
          <div className="flex flex-col justify-end lg:col-span-6 xl:col-span-5">
            <p className="rise font-mono text-sm text-muted-foreground" style={{ ['--i' as string]: 4 }}>
              <span className="text-subtle">role ▸ </span>
              <span className="text-foreground">
                <RoleLoop roles={roles} />
              </span>
            </p>
            <p className="rise mt-5 text-lede text-muted-foreground" style={{ ['--i' as string]: 5 }}>
              {site.summary}
            </p>
            <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ ['--i' as string]: 6 }}>
              <Link
                href="/projects"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground pr-2 pl-6 text-sm font-medium text-background transition-transform active:scale-[0.98]"
              >
                See the work
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-background/15 transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="size-4" />
                </span>
              </Link>
              <Link
                href="/resume"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-sm font-medium transition-colors hover:border-line-strong hover:bg-muted/50"
              >
                Résumé
              </Link>
              {site.availability && (
                <span className="chip">
                  <span className="status-dot" aria-hidden="true" /> {site.availability}
                </span>
              )}
            </div>
          </div>

          {/* Live panel */}
          <div
            className="rise hidden lg:col-span-5 lg:col-start-8 lg:block"
            style={{ ['--i' as string]: 7 }}
            aria-hidden="true"
            data-decorative=""
          >
            <KubectlPanel slugs={projects.map((p) => p.slug)} />
          </div>
        </div>

        {/* Metrics strip */}
        <dl className="rise grid grid-cols-2 border-y border-line lg:grid-cols-4" style={{ ['--i' as string]: 8 }}>
          {metrics.map((m, i) => (
            <div
              key={m.label}
              className={[
                'relative px-1 py-6 sm:px-6 sm:py-8',
                i % 2 === 1 ? 'border-l border-line' : '',
                i >= 2 ? 'border-t border-line lg:border-t-0' : '',
                i === 2 ? 'lg:border-l' : '',
                i === 0 ? 'sm:pl-0' : '',
              ].join(' ')}
            >
              <dt className="sr-only">{m.label}</dt>
              <dd>
                <span className="block text-[clamp(2.25rem,1.5rem+2.6vw,3.75rem)] leading-none font-semibold tracking-[-0.045em]">
                  <AnimatedNumber value={m.value} />
                  <span className="text-accent">{m.suffix}</span>
                </span>
                <span className="mt-3 block text-sm text-foreground">{m.label}</span>
                <span className="mt-0.5 block font-mono text-[11px] text-subtle">{m.context}</span>
              </dd>
            </div>
          ))}
        </dl>

        <a
          href="#work"
          className="group my-8 inline-flex items-center gap-2 font-mono text-[11px] text-subtle transition-colors hover:text-foreground"
        >
          <ArrowDownRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          scroll · selected work
        </a>
      </div>
    </section>
  )
}
