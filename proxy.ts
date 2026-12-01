import { NextResponse, type NextRequest } from 'next/server'

/**
 * Agent-friendly content negotiation:
 * - `/index.md`, `/projects/argus.md` → Markdown twin
 * - `Accept: text/markdown` on any page → Markdown twin (same URL)
 * Everything else passes through, with `Vary: Accept` so caches keep HTML and Markdown apart.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.endsWith('.md')) {
    const base = pathname.slice(0, -3)
    const target = base === '/index' ? '/md' : `/md${base}`
    return NextResponse.rewrite(new URL(target, request.url))
  }

  const accept = request.headers.get('accept') ?? ''
  if (prefersMarkdown(accept)) {
    return NextResponse.rewrite(new URL(pathname === '/' ? '/md' : `/md${pathname}`, request.url))
  }

  const res = NextResponse.next()
  res.headers.set('Vary', 'Accept')
  return res
}

/** True when text/markdown is explicitly accepted with a q-value at least as high as text/html. */
function prefersMarkdown(accept: string) {
  if (!accept.includes('text/markdown')) return false
  const q = (type: string) => {
    const part = accept
      .split(',')
      .map((s) => s.trim())
      .find((s) => s.startsWith(type))
    if (!part) return -1
    const m = /;\s*q=([\d.]+)/.exec(part)
    return m ? Number(m[1]) : 1
  }
  return q('text/markdown') >= q('text/html')
}

export const config = {
  // Pages and .md twins only: skip Next internals, API routes, and static files (except .md).
  matcher: ['/((?!_next/|api/|md/|.*\\.(?:txt|xml|json|pdf|png|jpg|svg|ico|webp|woff2?)$).*)'],
}
