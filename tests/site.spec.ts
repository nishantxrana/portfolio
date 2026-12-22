import fs from 'node:fs'
import path from 'node:path'
import { expect, test, type APIRequestContext } from '@playwright/test'

const pages = [
  '/',
  '/projects',
  '/projects/argus',
  '/projects/ado-mcp-gateway',
  '/projects/tooldock',
  '/projects/soloship',
  '/resume',
  '/now',
  '/uses',
  '/writing',
]

test.describe('pages', () => {
  for (const path of pages) {
    test(`${path} renders server HTML with one h1`, async ({ request }) => {
      const res = await request.get(path, { headers: { Accept: 'text/html' } })
      expect(res.status()).toBe(200)
      const html = await res.text()
      // Content is in the HTML itself (crawlers and agents that don't run JS).
      expect(html.match(/<h1[\s>]/g)?.length).toBe(1)
      expect(html).toContain('rel="canonical"')
      expect(html).toContain('type="text/markdown"')
    })
  }

  test('unknown route is a 404', async ({ request }) => {
    expect((await request.get('/definitely-not-here')).status()).toBe(404)
  })
})

test.describe('agents', () => {
  test('.md twins exist for every page', async ({ request }) => {
    for (const path of pages) {
      const md = path === '/' ? '/index.md' : `${path}.md`
      const res = await request.get(md)
      expect(res.status(), md).toBe(200)
      expect(res.headers()['content-type']).toContain('text/markdown')
      expect(Number(res.headers()['x-markdown-tokens'])).toBeGreaterThan(50)
      expect(await res.text()).toMatch(/^---\ntitle: /)
    }
  })

  test('Accept: text/markdown negotiates on the same URL', async ({ request }) => {
    const md = await request.get('/projects/argus', { headers: { Accept: 'text/markdown' } })
    expect(md.headers()['content-type']).toContain('text/markdown')
    expect(await md.text()).toContain('```mermaid')
    const html = await request.get('/projects/argus', { headers: { Accept: 'text/html,*/*;q=0.8' } })
    expect(html.headers()['content-type']).toContain('text/html')
  })

  test('llms.txt, llms-full.txt, robots, sitemap, rss', async ({ request }) => {
    const llms = await (await request.get('/llms.txt')).text()
    expect(llms).toMatch(/^# Nishant Rana\n\n> /)
    expect(llms).toContain('/projects/argus.md')
    expect((await request.get('/llms-full.txt')).status()).toBe(200)
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toContain('Content-Signal: ai-train=no, search=yes, ai-input=yes')
    expect(await (await request.get('/sitemap.xml')).text()).toContain('/projects/tooldock')
    expect((await request.get('/rss.xml')).headers()['content-type']).toContain('rss+xml')
  })

  test('every project file reaches every listing', async ({ request }) => {
    // A new content/projects/<slug>.mdx must show up everywhere (see .claude/rules/content.md).
    const slugs = fs
      .readdirSync(path.join(process.cwd(), 'content/projects'))
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => f.replace(/\.mdx$/, ''))
    const work = await (await request.get('/projects')).text()
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const llms = await (await request.get('/llms.txt')).text()
    const resume = await (await request.get('/resume')).text()
    const json = await (await request.get('/resume.json')).json()
    for (const slug of slugs) {
      expect(pages, `tests pages list has /projects/${slug}`).toContain(`/projects/${slug}`)
      expect(work, `/projects lists ${slug}`).toContain(`href="/projects/${slug}"`)
      expect(sitemap).toContain(`/projects/${slug}`)
      expect(llms).toContain(`/projects/${slug}.md`)
      expect(resume, `/resume lists ${slug}`).toContain(`/projects/${slug}`)
    }
    expect(json.projects, 'resume.json lists every project').toHaveLength(slugs.length)
    // Home shows the first 3 by `order` (FEATURED_LIMIT in lib/content.ts), then links to the rest.
    const home = await (await request.get('/')).text()
    const onHome = slugs.filter((slug) => home.includes(`id="${slug}"`))
    expect(onHome).toHaveLength(Math.min(3, slugs.length))
    if (slugs.length > 3) expect(home.replace(/<!-- -->/g, '')).toContain(`See all ${slugs.length} projects`)
  })

  test('résumé JSON, and the PDF comes only from SITE_RESUME_URL', async ({ request }) => {
    const json = await (await request.get('/resume.json')).json()
    expect(json.basics.name).toBe('Nishant Rana')
    expect(json.work.length).toBeGreaterThan(0)
    // The site never generates a PDF.
    expect((await request.get('/resume.pdf')).status()).toBe(404)
    // The button is always visible: a link to the env URL when set, otherwise disabled.
    // (The build reads .env, this process doesn't, so accept either state.)
    const html = await (await request.get('/resume')).text()
    const external = /<a href="https?:\/\/[^"]+"[^>]*target="_blank"[^>]*>Open the PDF/.test(html)
    const disabled = /aria-disabled="true"[^>]*>Open the PDF/.test(html)
    expect(external || disabled).toBe(true)
    expect(html).not.toContain('href="/resume.pdf"')
  })

  test('what people read on the home page, agents can read too', async ({ request }) => {
    // The Markdown twin is generated from the same content. If a section is added to the page and not
    // to lib/markdown.ts, this fails.
    const plain = (html: string) =>
      html
        .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ')
        .replace(/<!--.*?-->/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&#x27;|’/g, "'")
        .replace(/\s+/g, ' ')
    const home = plain(await (await request.get('/')).text())
    const twin = (await (await request.get('/index.md')).text()).replace(/’/g, "'").replace(/\s+/g, ' ')
    const json = await (await request.get('/resume.json')).json()
    const facts: string[] = [
      ...json.work.map((w: { name: string }) => w.name),
      ...json.skills.flatMap((k: { keywords: string[] }) => k.keywords),
      ...json.certificates.map((c: { name: string }) => c.name.replace('Microsoft Certified: ', '')),
      ...json.education.map((e: { institution: string }) => e.institution),
      ...json.basics.profiles.map((p: { url: string }) => p.url),
      json.basics.email,
    ]
    for (const fact of facts) {
      expect(twin, `/index.md has "${fact}"`).toContain(fact)
      if (!fact.startsWith('http')) expect(home, `home page has "${fact}"`).toContain(fact)
    }
    // Résumé sentences are shown as "lead" + the rest, so compare the opening words.
    for (const h of json.work.flatMap((w: { highlights: string[] }) => w.highlights)) {
      expect(twin).toContain(h)
      expect(home).toContain(h.split(' ').slice(0, 3).join(' '))
    }
    // The twin lists every project; the page shows the first few and links to the rest.
    for (const file of fs.readdirSync('content/projects')) {
      const src = fs.readFileSync(`content/projects/${file}`, 'utf8')
      const tagline = /^tagline: '(.*)'$/m.exec(src)![1]!
      expect(twin, `${file} in /index.md`).toContain(/^title: (.*)$/m.exec(src)![1]!)
      if (Number(/^order: (\d+)$/m.exec(src)![1]) <= 3)
        expect(home, `${file} tagline on the page`).toContain(tagline.replace(/''/g, "'"))
      expect(twin, `${file} tagline in /index.md`).toContain(tagline.replace(/''/g, "'"))
    }
  })

  test('case studies carry their workflow as Mermaid', async ({ request }) => {
    for (const file of fs.readdirSync('content/projects')) {
      const md = await (await request.get(`/projects/${file.replace('.mdx', '')}.md`)).text()
      expect(md, file).toMatch(/```mermaid\nflowchart TD\n[\s\S]+-->/)
    }
  })

  test('every page has a share image', async ({ request }) => {
    for (const url of pages) {
      const html = await (await request.get(url)).text()
      const image = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1]
      expect(image, `${url} og:image`).toBeTruthy()
      const res = await request.get(new URL(image!).pathname)
      expect(res.headers()['content-type'], image).toBe('image/png')
    }
  })

  test('JSON-LD is valid and describes the person', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) =>
      JSON.parse(m[1]!),
    )
    const nodes = blocks.flatMap((b) => b['@graph'] ?? [b])
    expect(nodes.map((n: { '@type': string }) => n['@type'])).toEqual(
      expect.arrayContaining(['ProfilePage', 'Person', 'WebSite']),
    )
  })

  test('MCP endpoint lists read-only tools', async ({ request }) => {
    const res = await request.post('/api/mcp', {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'MCP-Protocol-Version': '2025-06-18',
      },
      data: { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
    })
    expect(res.status()).toBe(200)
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
      expect(body).toContain(tool)
  })
})

/* ---------- Route guard: every page route keeps the agent contract ---------- */

// A concrete URL for each dynamic route, so the guard can request it.
const SAMPLE_FOR_DYNAMIC: Record<string, string> = {
  '/projects/[slug]': '/projects/argus',
  '/writing/[slug]': '/writing/sample-pipeline-notes',
  '/writing/page/[n]': '/writing/page/2',
}

function pageRoutes(dir = 'app', base = ''): { route: string; file: string }[] {
  const out: { route: string; file: string }[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name.startsWith('_') || entry.name === 'api' || entry.name === 'md') continue
      // Route groups "(x)" don't add a segment.
      const seg = /^\(.*\)$/.test(entry.name) ? '' : `/${entry.name}`
      out.push(...pageRoutes(full, base + seg))
    } else if (entry.name === 'page.tsx') {
      out.push({ route: base || '/', file: full })
    }
  }
  return out
}

test.describe('route guard', () => {
  const routes = pageRoutes()

  test('every page exports ensureStatic and has a canonical + markdown alternate', async ({ request }) => {
    for (const { route, file } of routes) {
      expect(fs.readFileSync(file, 'utf8'), `${file} must export ensureStatic`).toMatch(
        /export const ensureStatic = 'navigation'/,
      )
      const url = route.includes('[') ? SAMPLE_FOR_DYNAMIC[route] : route
      expect(url, `add a sample URL for ${route} to SAMPLE_FOR_DYNAMIC`).toBeTruthy()
      if (url!.startsWith('/writing/') && !(await hasSamplePosts(request))) continue
      const html = await (await request.get(url!, { headers: { Accept: 'text/html' } })).text()
      expect(html, `${url} canonical`).toContain('rel="canonical"')
      expect(html, `${url} markdown alternate`).toContain('type="text/markdown"')
      const md = await request.get(url === '/' ? '/index.md' : `${url}.md`)
      expect(md.status(), `${url}.md twin`).toBe(200)
    }
  })

  test('static routes are in the sitemap and llms.txt', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const llms = await (await request.get('/llms.txt')).text()
    for (const { route } of routes.filter((r) => !r.route.includes('['))) {
      if (route === '/writing' && !(await hasSamplePosts(request))) continue
      expect(sitemap, `sitemap: ${route}`).toContain(`<loc>https://nishantxrana.com${route === '/' ? '' : route}</loc>`)
      if (route !== '/' && route !== '/projects' && route !== '/writing')
        expect(llms, `llms.txt: ${route}`).toContain(`${route}.md`)
    }
  })
})

/* ---------- Writing (dev.to); needs a build with DEVTO_FIXTURE=1 ---------- */

let samplePosts: boolean | undefined
async function hasSamplePosts(request: APIRequestContext) {
  samplePosts ??= (await (await request.get('/llms.txt')).text()).includes('/writing/sample-pipeline-notes')
  return samplePosts
}

test.describe('writing', () => {
  test.beforeEach(async ({ request }) => {
    test.skip(!(await hasSamplePosts(request)), 'build with DEVTO_FIXTURE=1 to run the writing tests')
  })

  test('index paginates at 20 and page 1 has a single URL', async ({ request }) => {
    const one = await (await request.get('/writing')).text()
    expect(one.match(/href="\/writing\/sample-[^"]+"/g)?.length).toBeGreaterThanOrEqual(20)
    expect(one).toContain('href="/writing/page/2"')
    const two = await request.get('/writing/page/2')
    expect(two.status()).toBe(200)
    expect(await two.text()).toContain('Sample note 22')
    expect((await request.get('/writing/page/1')).status()).toBe(404)
    expect((await request.get('/writing/page/9')).status()).toBe(404)
  })

  test('post: sanitized HTML, highlighted code, canonical rules', async ({ request }) => {
    const html = await (await request.get('/writing/sample-pipeline-notes')).text()
    expect(html).not.toContain("alert('stripped")
    expect(html).toContain('data-rehype-pretty-code-figure')
    expect(html).toContain('<table>')
    expect(html).toContain('<link rel="canonical" href="https://nishantxrana.com/writing/sample-pipeline-notes"/>')
    expect(html).toContain('"@type":"BlogPosting"')
    // No canonical set on dev.to → this site defers to dev.to.
    const other = await (await request.get('/writing/sample-cluster-checklist-9x1p')).text()
    expect(other).toContain('<link rel="canonical" href="https://dev.to/sample/sample-cluster-checklist-9x1p"/>')
    // Older posts (not prebuilt) render on demand.
    expect((await request.get('/writing/sample-note-22')).status()).toBe(200)
    expect((await request.get('/writing/does-not-exist')).status()).toBe(404)
  })

  test('post twin, feeds and MCP carry the article', async ({ request }) => {
    const md = await (
      await request.get('/writing/sample-pipeline-notes', { headers: { Accept: 'text/markdown' } })
    ).text()
    expect(md).toMatch(/^---\ntitle: "Sample: pipeline notes"/)
    expect(md).toContain('[nishantxrana/portfolio](https://github.com/nishantxrana/portfolio)')
    expect(md).not.toContain('<script')
    expect(await (await request.get('/rss.xml')).text()).toContain('/writing/sample-pipeline-notes</link>')
    const mcp = (method: string, params: object) =>
      request.post('/api/mcp', {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
          'MCP-Protocol-Version': '2025-06-18',
        },
        data: { jsonrpc: '2.0', id: 1, method, params },
      })
    const list = await (await mcp('tools/call', { name: 'list_posts', arguments: { page: 2, per_page: 20 } })).text()
    expect(list).toContain('sample-note-22')
    const post = await (
      await mcp('tools/call', { name: 'get_post', arguments: { slug: 'sample-agents-and-infra' } })
    ).text()
    expect(post).toContain('Short sample body')
    // dev.to classic-editor front matter inside the body is stripped.
    expect(post).not.toContain('Sample with editor front matter')
  })
  test('a post opens at the top, even when clicked mid-scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/writing')
    await page.mouse.move(640, 400)
    await page.mouse.wheel(0, 700)
    await page.waitForTimeout(120) // smooth scroll is still gliding
    await page.locator('a[href="/writing/sample-pipeline-notes"]').first().click()
    await page.waitForURL('**/writing/sample-pipeline-notes')
    await page.waitForTimeout(1500)
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10)
  })
})
