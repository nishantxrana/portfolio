import { markdownFor, markdownPaths } from '@/lib/markdown'
import { estimateTokens } from '@/lib/utils'

export function GET() {
  const body = markdownPaths()
    .map((p) => markdownFor(p))
    .filter(Boolean)
    .join('\n\n')
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'x-markdown-tokens': String(estimateTokens(body)),
      'Access-Control-Allow-Origin': '*',
    },
  })
}
