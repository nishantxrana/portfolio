import { notFound } from 'next/navigation'
import { site } from '@/content/site'
import { getPostPage } from '@/lib/content'
import { PageHeader } from '@/components/site/page-header'
import { PageShell } from '@/components/site/page-shell'
import { InlinePicture } from '@/components/site/plate'
import { Pagination, PostRows } from './post-rows'

/** The writing index: /writing (page 1) and /writing/page/[n]. */
export async function WritingIndex({ n }: { n: number }) {
  const page = await getPostPage(n)
  if (!page) notFound()
  return (
    <PageShell path="/writing" pictures={[{ photo: 'amber', for: ['/writing'] }]}>
      <PageHeader
        title="Writing"
        picture={n === 1 && <InlinePicture photo="amber" first />}
        lead={
          n > 1 ? (
            `Page ${n} of ${page.pageCount}, ${page.total} articles in all.`
          ) : (
            <>
              Notes on things I’ve fixed or built, also published on <a href={site.social.devto}>dev.to</a> and by{' '}
              <a href="/rss.xml">RSS</a>.
            </>
          )
        }
      />
      <div className="mt-10">
        {page.posts.length === 0 ? (
          <p className="text-soft">The first article is on its way.</p>
        ) : (
          <>
            <PostRows posts={page.posts} heading="h2" />
            <Pagination page={page.page} pageCount={page.pageCount} />
          </>
        )}
      </div>
    </PageShell>
  )
}
