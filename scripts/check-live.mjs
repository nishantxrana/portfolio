#!/usr/bin/env node
// Read-only checks against a deployed site (default: production).
//   npm run check:live -- https://nishantxrana.com
// Verifies the agent contract survives the Vercel + Cloudflare edge: HTML vs Markdown negotiation,
// robots Content-Signal, llms.txt, sitemap, MCP, and that Cloudflare neither caches nor rewrites HTML.

const base = (process.argv[2] ?? 'https://nishantxrana.com').replace(/\/+$/, '')
const UA = 'nishantxrana.com check-live'
let failed = 0

async function check(name, fn) {
  try {
    const detail = await fn()
    console.log(`  ok   ${name}${detail ? `  (${detail})` : ''}`)
  } catch (e) {
    failed++
    console.log(`  FAIL ${name}: ${e instanceof Error ? e.message : e}`)
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

const get = (path, headers = {}) =>
  fetch(`${base}${path}`, { headers: { 'User-Agent': UA, ...headers }, redirect: 'follow' })

console.log(`Checking ${base}\n`)

await check('home is HTML with one h1', async () => {
  const res = await get('/', { Accept: 'text/html' })
  assert(res.status === 200, `status ${res.status}`)
  assert(res.headers.get('content-type')?.includes('text/html'), `content-type ${res.headers.get('content-type')}`)
  const html = await res.text()
  assert((html.match(/<h1[\s>]/g) ?? []).length === 1, 'expected exactly one <h1>')
  assert(html.includes('type="text/markdown"'), 'missing <link rel="alternate" type="text/markdown">')
  const cf = res.headers.get('cf-cache-status')
  assert(!cf || ['DYNAMIC', 'BYPASS', 'MISS'].includes(cf), `Cloudflare is caching HTML (cf-cache-status: ${cf})`)
  return cf ? `cf-cache-status ${cf}` : 'no Cloudflare header'
})

await check('Cloudflare does not rewrite HTML', async () => {
  const html = await (await get('/', { Accept: 'text/html' })).text()
  for (const marker of ['/cdn-cgi/l/email-protection', 'rocket-loader', '__cf_email__'])
    assert(!html.includes(marker), `found "${marker}" (disable that Cloudflare feature)`)
  // Cloudflare Web Analytics appends a beacon <script>; React 19 tolerates injected scripts, so it's informational.
  return html.includes('cf-beacon') ? 'note: Cloudflare Web Analytics beacon is injected (harmless)' : ''
})

await check('Accept: text/markdown negotiates on the same URL', async () => {
  const res = await get('/', { Accept: 'text/markdown' })
  assert(res.headers.get('content-type')?.includes('text/markdown'), `content-type ${res.headers.get('content-type')}`)
  assert(/accept/i.test(res.headers.get('vary') ?? ''), 'Vary: Accept missing')
  const md = await res.text()
  assert(md.startsWith('---\ntitle: '), 'not a Markdown twin')
  return `${res.headers.get('x-markdown-tokens') ?? '?'} tokens`
})

await check('/index.md twin', async () => {
  const res = await get('/index.md')
  assert(res.status === 200 && res.headers.get('content-type')?.includes('text/markdown'), `status ${res.status}`)
})

await check('robots.txt keeps the Content-Signal policy', async () => {
  const txt = await (await get('/robots.txt')).text()
  assert(
    txt.includes('Content-Signal: ai-train=no, search=yes, ai-input=yes'),
    'Content-Signal line missing or changed',
  )
  assert(txt.includes('Sitemap:'), 'Sitemap line missing')
})

await check('llms.txt', async () => {
  const res = await get('/llms.txt')
  assert(res.status === 200, `status ${res.status}`)
  assert((await res.text()).startsWith('# '), 'unexpected format')
})

await check('sitemap.xml', async () => {
  const res = await get('/sitemap.xml')
  assert(res.status === 200, `status ${res.status}`)
  const n = ((await res.text()).match(/<loc>/g) ?? []).length
  assert(n > 3, `only ${n} URLs`)
  return `${n} URLs`
})

await check('MCP tools/list', async () => {
  const res = await fetch(`${base}/api/mcp`, {
    method: 'POST',
    headers: {
      'User-Agent': UA,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-06-18',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
  })
  assert(res.status === 200, `status ${res.status} (a Cloudflare challenge would show up here)`)
  const body = await res.text()
  for (const tool of [
    'get_profile',
    'list_projects',
    'get_project',
    'list_posts',
    'get_post',
    'get_resume',
    'search_content',
  ])
    assert(body.includes(tool), `tool ${tool} missing`)
})

await check('photographs and share images are served', async () => {
  const photo = await get('/photos/kanchenjunga-tall-900.avif')
  assert(photo.status === 200, `photo status ${photo.status}`)
  const share = await get('/opengraph-image')
  assert(share.headers.get('content-type') === 'image/png', `share image ${share.headers.get('content-type')}`)
})

await check('an AI crawler user agent is not blocked', async () => {
  const res = await fetch(`${base}/index.md`, { headers: { 'User-Agent': 'ClaudeBot/1.0' } })
  assert(res.status === 200, `status ${res.status}`)
})

console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed.')
process.exit(failed ? 1 : 0)
