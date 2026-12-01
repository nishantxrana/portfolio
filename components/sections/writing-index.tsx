import { notFound } from 'next/navigation'
import { getPostPage, writingPagePath } from '@/lib/content'
import { PageHeader } from '@/components/site/page-header'
import { Pagination, PostList } from '@/components/sections/post-list'

/** The writing index: /writing (page 1) and /writing/page/[n]. */
export async function WritingIndex({ n }: { n: number }) {
  const page = await getPostPage(n)
  if (!page) notFound()
  return (
    <>
      <PageHeader
        path={[
          { label: 'writing', href: '/writing' },
          ...(n > 1 ? [{ label: `page-${n}`, href: writingPagePath(n) }] : []),
        ]}
        title={
          <>
            Notes from <span className="font-serif font-normal text-accent italic">the cluster</span>.
          </>
        }
        lede={
          n > 1
            ? `Page ${n} of ${page.pageCount} · ${page.total} articles.`
            : 'Infrastructure, delivery and AI tooling, written down after the incident or the build. Also on dev.to and as RSS.'
        }
      />
      <div className="container-page mt-16">
        {page.posts.length === 0 ? (
          <p className="border-y border-line py-16 text-center font-mono text-sm text-subtle">
            $ ls writing/ <span className="text-muted-foreground">→ first post is being drafted.</span>
          </p>
        ) : (
          <>
            <PostList posts={page.posts} />
            <Pagination page={page.page} pageCount={page.pageCount} />
          </>
        )}
      </div>
    </>
  )
}
