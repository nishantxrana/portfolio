// Internal target for Markdown twins. proxy.ts rewrites `/x.md` and `Accept: text/markdown`
// requests here; every path is prerendered at build time.
import { notFound } from 'next/navigation'
import { markdownFor, markdownPaths, markdownResponse } from '@/lib/markdown'

export function generateStaticParams() {
  return markdownPaths().map((p) => ({ path: p === '/' ? [] : p.slice(1).split('/') }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  const md = markdownFor(`/${path.join('/')}`)
  if (!md) notFound()
  return markdownResponse(md)
}
