// Optional "show my new post now" switch. Writing refreshes on its own within 24h; opening
//   https://<site>/api/revalidate?key=<REVALIDATE_KEY>
// right after publishing on dev.to makes the next visit fetch fresh data instead.
// Disabled (404) unless REVALIDATE_KEY is set in the deployment's environment.
import { revalidateTag } from 'next/cache'
import { timingSafeEqual } from 'node:crypto'

function authorized(given: string | null) {
  const expected = process.env.REVALIDATE_KEY?.trim()
  if (!expected || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

async function handle(req: Request) {
  if (!process.env.REVALIDATE_KEY?.trim()) return new Response('Not found', { status: 404 })
  const url = new URL(req.url)
  const key = url.searchParams.get('key') ?? req.headers.get('x-revalidate-key')
  if (!authorized(key)) return new Response('Unauthorized', { status: 401 })
  // expire: 0 → the next request waits for fresh dev.to data rather than seeing the old copy.
  revalidateTag('devto', { expire: 0 })
  return Response.json(
    { revalidated: 'devto', note: 'Writing pages, feeds and twins fetch fresh data on their next visit.' },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export const GET = handle
export const POST = handle
