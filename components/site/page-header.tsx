import Link from 'next/link'
import { site } from '@/content/site'
import { cn } from '@/lib/utils'

/** Title block of an inner page. `parent` is the page above it, when there is one. */
export function PageHeader({
  title,
  parent,
  tagline,
  lead,
  picture,
  size = 'page',
  children,
}: {
  title: string
  parent?: { label: string; href: string }
  tagline?: string
  lead?: React.ReactNode
  /** `<InlinePicture>` for phones: sits between the breadcrumb and the title. */
  picture?: React.ReactNode
  /** `article` for long titles: one step smaller than a page title. */
  size?: 'page' | 'article'
  children?: React.ReactNode
}) {
  return (
    <header>
      {/* On wide screens the index already shows the name, so only the parent page is left. */}
      <nav
        aria-label="Breadcrumb"
        className={cn('text-note text-soft wide:mb-4', picture ? 'mb-3' : 'mb-7', !parent && 'wide:hidden')}
      >
        <ol className="flex gap-2">
          <li className="wide:hidden">
            <Link href="/" className="inline-block py-1">
              {site.name}
            </Link>
          </li>
          {parent && (
            <li className="before:mr-2 before:content-['/'] wide:before:content-none">
              <Link href={parent.href} className="inline-block py-1">
                {parent.label}
              </Link>
            </li>
          )}
        </ol>
      </nav>
      {picture}
      <h1 className={size === 'article' ? 'text-article' : 'text-name'}>{title}</h1>
      {tagline && <p className="mt-3 text-lead text-rose italic">{tagline}</p>}
      {lead && <p className="mt-5 text-lead">{lead}</p>}
      {children}
    </header>
  )
}
