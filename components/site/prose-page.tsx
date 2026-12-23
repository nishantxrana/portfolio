import { notFound } from 'next/navigation'
import { getPage } from '@/lib/content'
import type { PhotoId } from '@/lib/photos'
import { curly, formatDate } from '@/lib/utils'
import { MDXContent } from '@/components/mdx/mdx-content'
import { PageHeader } from './page-header'
import { PageShell } from './page-shell'
import { InlinePicture } from './plate'

/** Now and Uses: a page written in content/pages/<slug>.mdx. */
export function ProsePage({ slug, title, photo }: { slug: string; title: string; photo: PhotoId }) {
  const page = getPage(slug)
  if (!page) notFound()
  return (
    <PageShell
      path={page.url}
      headings={page.toc.map((t) => ({ id: t.url.slice(1), label: t.title }))}
      pictures={[{ photo, for: [page.url] }]}
    >
      <PageHeader title={title} lead={curly(page.summary)} picture={<InlinePicture photo={photo} first />} />
      <p className="mt-4 text-note text-soft">
        Updated{' '}
        <time dateTime={page.updated}>
          {formatDate(page.updated, { month: 'long', day: 'numeric', year: 'numeric' })}
        </time>
      </p>
      <article className="prose mt-12">
        <MDXContent code={page.body} />
      </article>
    </PageShell>
  )
}
