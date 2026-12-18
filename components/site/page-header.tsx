import Link from 'next/link'
import { cn } from '@/lib/utils'

/** Inner-page header: a shell path breadcrumb, a large title and an optional lede. */
export function PageHeader({
  path,
  title,
  lede,
  meta,
  size = 'page',
  className,
  children,
}: {
  path: { label: string; href?: string }[]
  title: React.ReactNode
  lede?: React.ReactNode
  meta?: React.ReactNode
  /** `article` for long titles (dev.to posts): one step smaller than a page title. */
  size?: 'page' | 'article'
  className?: string
  children?: React.ReactNode
}) {
  return (
    <header className={cn('container-page pt-[calc(7rem+env(safe-area-inset-top))] sm:pt-36', className)}>
      <nav aria-label="Breadcrumb" className="rise font-mono text-xs text-subtle" style={{ ['--i' as string]: 0 }}>
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-foreground">
              ~
            </Link>
          </li>
          {path.map((p, i) => (
            <li key={p.label} className="flex items-center gap-1">
              <span aria-hidden="true">/</span>
              {p.href && i < path.length - 1 ? (
                <Link href={p.href} className="hover:text-foreground">
                  {p.label}
                </Link>
              ) : (
                <span className="text-muted-foreground" aria-current="page">
                  {p.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1
        className={cn('rise mt-8 max-w-4xl font-semibold', size === 'article' ? 'text-article' : 'text-headline')}
        style={{ ['--i' as string]: 1 }}
      >
        {title}
      </h1>
      {lede && (
        <p className="rise mt-6 max-w-2xl text-lede text-muted-foreground" style={{ ['--i' as string]: 2 }}>
          {lede}
        </p>
      )}
      {meta && (
        <div className="rise mt-8" style={{ ['--i' as string]: 3 }}>
          {meta}
        </div>
      )}
      {children}
    </header>
  )
}
