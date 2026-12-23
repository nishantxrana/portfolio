import { site } from '@/content/site'
import { getPosts } from '@/lib/content'
import { pageIndex, sitePages, type IndexItem } from '@/lib/nav'
import { Footer } from './footer'
import { IndexNav } from './index-nav'
import { Plate, type PlateItem } from './plate'

/**
 * Every page: the index, the text and (except articles) a picture.
 * - Inner pages pass `path` (their menu entry) and `headings` (ids that exist on the page).
 * - The home page passes its own `index` of sections instead.
 */
export async function PageShell({
  path,
  headings,
  start,
  index,
  pictures,
  children,
}: {
  path?: string
  headings?: { id: string; label: string }[]
  /** The heading a page opens on, when that isn't the page's own entry (case studies). */
  start?: string
  index?: IndexItem[]
  pictures?: PlateItem[]
  children: React.ReactNode
}) {
  const writing = (await getPosts()).length > 0
  const items = index ?? pageIndex(path ?? '', headings, { writing })
  return (
    <div className="page" data-layout={pictures ? 'picture' : 'reading'}>
      <IndexNav
        name={site.name}
        items={items}
        current={index ? index[0]!.id : (start ?? path ?? '')}
        quietName={Boolean(index)}
        pages={index ? sitePages.filter((p) => ['/resume', '/now', '/uses'].includes(p.href)) : undefined}
      />
      <div className="page-text">
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </div>
      {pictures && <Plate items={pictures} />}
    </div>
  )
}
