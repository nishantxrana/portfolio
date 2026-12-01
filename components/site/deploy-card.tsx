// Adapted from Watermelon UI "Deployment Card" (MIT, ui.watermelon.sh): segmented stage
// progress + commit metadata. Here it reports this site's *real* build (git SHA, branch,
// build time injected by next.config.ts), rendered on the server with zero client JS.

import { GitBranch, GitCommitHorizontal, Globe } from 'lucide-react'
import { site } from '@/content/site'
import { cn, hostOf } from '@/lib/utils'

const stages = [
  { label: 'content', detail: 'MDX → typed collections' },
  { label: 'build', detail: 'next build' },
  { label: 'prerender', detail: 'static HTML + .md twins' },
  { label: 'deploy', detail: 'edge network' },
]

function Segments({ count = 18 }: { count?: number }) {
  return (
    <span className="flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="h-2.5 w-[3px] rounded-[1px] bg-accent"
          style={{ opacity: 0.35 + (i / count) * 0.65 }}
        />
      ))}
    </span>
  )
}

export function DeployCard({ className }: { className?: string }) {
  const sha = process.env.BUILD_SHA ?? ''
  const branch = process.env.BUILD_BRANCH || 'main'
  const env = process.env.BUILD_ENV ?? 'production'
  const built = process.env.BUILD_TIME ? new Date(process.env.BUILD_TIME) : null

  return (
    <section aria-label="Latest deployment of this site" className={cn('surface overflow-hidden', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="status-dot" aria-hidden="true" />
          <span className="truncate font-mono text-xs text-foreground">deployment · {env}</span>
        </div>
        <span className="rounded-full bg-accent/12 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
          Ready
        </span>
      </div>

      <ol className="space-y-2.5 px-4 py-4">
        {stages.map((s) => (
          <li key={s.label} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 font-mono text-[11px]">
            <span className="text-muted-foreground">{s.label}</span>
            <span className="truncate text-subtle">{s.detail}</span>
            <Segments count={14} />
          </li>
        ))}
      </ol>

      <dl className="grid grid-cols-1 gap-px border-t border-line bg-line font-mono text-[11px] sm:grid-cols-3">
        <div className="flex items-center gap-2 bg-surface px-4 py-2.5">
          <dt className="sr-only">Branch</dt>
          <GitBranch className="size-3.5 text-subtle" aria-hidden="true" />
          <dd className="truncate text-muted-foreground">{branch}</dd>
        </div>
        <div className="flex items-center gap-2 bg-surface px-4 py-2.5">
          <dt className="sr-only">Commit</dt>
          <GitCommitHorizontal className="size-3.5 text-subtle" aria-hidden="true" />
          <dd className="truncate">
            <span className="text-muted-foreground">{sha ? sha.slice(0, 7) : 'local'}</span>
          </dd>
        </div>
        <div className="flex items-center gap-2 bg-surface px-4 py-2.5">
          <dt className="sr-only">Domain</dt>
          <Globe className="size-3.5 text-subtle" aria-hidden="true" />
          <dd className="truncate text-muted-foreground">{hostOf(site.url)}</dd>
        </div>
      </dl>
      {built && (
        <p className="border-t border-line px-4 py-2 font-mono text-[10px] text-subtle">
          built{' '}
          <time dateTime={built.toISOString()}>
            {built.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC
          </time>
        </p>
      )}
    </section>
  )
}

export { Segments }
