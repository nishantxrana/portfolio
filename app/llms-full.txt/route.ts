import { site } from '@/content/site'
import { getPosts, PRERENDER_POSTS } from '@/lib/content'
import { markdownFor, markdownPaths } from '@/lib/markdown'
import { estimateTokens } from '@/lib/utils'

// Every page concatenated. Only the newest posts are included in full, so this never fans out
// into one dev.to request per article; older posts are listed with links to their Markdown twins.
export async function GET() {
  const paths = await markdownPaths({ postLimit: PRERENDER_POSTS })
  const docs = (await Promise.all(paths.map((p) => markdownFor(p)))).filter(Boolean)
  const older = (await getPosts()).slice(PRERENDER_POSTS)
  if (older.length) {
    docs.push(
      [
        '# Older writing',
        '',
        ...older.map((p) => `- [${p.title}](${site.url}${p.url}.md) — ${p.date.slice(0, 10)}. ${p.summary}`),
      ].join('\n'),
    )
  }
  const body = docs.join('\n\n')
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'x-markdown-tokens': String(estimateTokens(body)),
      'Access-Control-Allow-Origin': '*',
    },
  })
}
