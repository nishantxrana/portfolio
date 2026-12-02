import Link from 'next/link'
import type { Post } from '@/lib/content'
import { writingPagePath } from '@/lib/content'
import { formatDate } from '@/lib/utils'

/** Posts grouped by year: compact rows that stay readable at 100+ articles. */
export function PostList({ posts }: { posts: Post[] }) {
  const years = new Map<string, Post[]>()
  for (const p of posts) {
    const y = p.date.slice(0, 4)
    years.set(y, [...(years.get(y) ?? []), p])
  }
  return (
    <div className="space-y-16">
      {[...years].map(([year, list]) => (
        <section key={year} aria-labelledby={`y-${year}`} className="grid gap-4 md:grid-cols-12 md:gap-6">
          <h2 id={`y-${year}`} className="font-mono text-xs text-subtle md:col-span-2 md:pt-8">
            {year}
          </h2>
          <ul className="divide-y divide-line border-y border-line md:col-span-10">
            {list.map((p) => (
              <li key={p.slug} className="reveal">
                <Link href={p.url} className="group grid gap-3 py-8 md:grid-cols-10 md:gap-6">
                  <time dateTime={p.date} className="font-mono text-xs text-subtle md:col-span-2 md:pt-2">
                    {formatDate(p.date, { month: 'short', day: 'numeric' })}
                  </time>
                  <div className="md:col-span-6">
                    <h3 className="text-title font-semibold transition-colors group-hover:text-accent">
                      {p.title}
                      {p.sample && (
                        <span className="ml-3 align-middle font-mono text-[10px] text-amber uppercase">sample</span>
                      )}
                    </h3>
                    <p className="mt-3 max-w-2xl text-muted-foreground">{p.summary}</p>
                    {p.tags.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
                        {p.tags.map((t) => (
                          <li key={t} className="chip">
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <span className="font-mono text-xs text-subtle md:col-span-2 md:pt-2 md:text-right">
                    {p.readingTime} min
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Numbered prev/next pagination; plain links, so it works without JS and for crawlers. */
export function Pagination({ page, pageCount }: { page: number; pageCount: number }) {
  if (pageCount <= 1) return null
  const link = 'inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 font-mono text-xs'
  return (
    <nav aria-label="Writing pages" className="mt-16 flex flex-wrap items-center justify-between gap-4">
      {page > 1 ? (
        <Link
          href={writingPagePath(page - 1)}
          rel="prev"
          className={`${link} border border-line hover:text-foreground`}
        >
          ← Newer
        </Link>
      ) : (
        <span />
      )}
      <ol className="flex flex-wrap items-center gap-1">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link
              href={writingPagePath(n)}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Page ${n}`}
              className={`${link} ${n === page ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {n}
            </Link>
          </li>
        ))}
      </ol>
      {page < pageCount ? (
        <Link
          href={writingPagePath(page + 1)}
          rel="next"
          className={`${link} border border-line hover:text-foreground`}
        >
          Older →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
