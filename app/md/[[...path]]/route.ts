// Internal target for Markdown twins. proxy.ts rewrites `/x.md` and `Accept: text/markdown`
// requests here. Pages, projects and the newest posts are prerendered at build; twins of older
// posts render on their first request and are then cached like the posts themselves.
import { notFound } from 'next/navigation'
import { PRERENDER_POSTS } from '@/lib/content'
import { markdownFor, markdownPaths, markdownResponse } from '@/lib/markdown'

export async function generateStaticParams() {
  return (await markdownPaths({ postLimit: PRERENDER_POSTS })).map((p) => ({
    path: p === '/' ? [] : p.slice(1).split('/'),
  }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  const md = await markdownFor(`/${path.join('/')}`)
  if (!md) notFound()
  return markdownResponse(md)
}
