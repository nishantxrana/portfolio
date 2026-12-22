import Link from 'next/link'
import { writingPagePath, type Post } from '@/lib/content'
import { curly, formatDate } from '@/lib/utils'

/** Articles as ruled rows. */
export function PostRows({ posts, heading: Title = 'h3' }: { posts: Post[]; heading?: 'h2' | 'h3' }) {
  return (
    <ul className="rows">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={p.url} className="row-link py-4.5">
            <Title className="row-title text-item">{curly(p.title)}</Title>
            <p className="mt-1 text-small text-soft">{curly(p.summary)}</p>
            <p className="mt-1.5 text-note text-soft">
              <time dateTime={p.date}>{formatDate(p.date, { month: 'short', day: 'numeric', year: 'numeric' })}</time>,{' '}
              {p.readingTime} minute read
              {p.sample && ' (sample post)'}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Plain links, so it works without JavaScript and for crawlers. */
export function Pagination({ page, pageCount }: { page: number; pageCount: number }) {
  if (pageCount <= 1) return null
  const link = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-3'
  return (
    <nav aria-label="Pages of writing" className="mt-10 flex flex-wrap items-center gap-1 text-small">
      {page > 1 && (
        <Link href={writingPagePath(page - 1)} rel="prev" className={`${link} -ml-3`}>
          Newer
        </Link>
      )}
      <ol className="flex flex-wrap items-center gap-1">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link
              href={writingPagePath(n)}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Page ${n}`}
              className={`${link} no-underline hover:bg-wash ${n === page ? 'bg-wash-deep font-semibold' : 'text-soft'}`}
            >
              {n}
            </Link>
          </li>
        ))}
      </ol>
      {page < pageCount && (
        <Link href={writingPagePath(page + 1)} rel="next" className={link}>
          Older
        </Link>
      )}
    </nav>
  )
}
