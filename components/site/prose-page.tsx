import { notFound } from 'next/navigation'
import { getPage } from '@/lib/content'
import { formatDate } from '@/lib/utils'
import { MDXContent } from '@/components/mdx/mdx-content'
import { PageHeader } from './page-header'

export function ProsePage({ slug, title }: { slug: string; title: React.ReactNode }) {
  const page = getPage(slug)
  if (!page) notFound()
  return (
    <>
      <PageHeader
        path={[{ label: slug, href: page.url }]}
        title={title}
        lede={page.summary}
        meta={
          <p className="font-mono text-xs text-subtle">
            updated{' '}
            <time dateTime={page.updated}>
              {formatDate(page.updated, { month: 'long', day: 'numeric', year: 'numeric' })}
            </time>
            <span className="mx-2">·</span>
            <a href={`${page.url}.md`} className="hover:text-foreground">
              markdown
            </a>
          </p>
        }
      />
      <article data-article className="container-page mt-16">
        <div className="prose-body container-prose lg:ml-[calc(100%/12*2)]">
          <MDXContent code={page.body} />
        </div>
      </article>
    </>
  )
}
