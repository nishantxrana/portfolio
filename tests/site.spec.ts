import fs from 'node:fs'
import path from 'node:path'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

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

  test('type sizes come from the scale in globals.css', () => {
    // Big text must use the tokens (text-display, -headline, -article, -stat, -title, -lede), so the
    // scale can be tuned in one place. One-off sizes above 24px or fluid clamp() sizes are refused.
    const files: string[] = []
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name)
        if (e.isDirectory()) walk(p)
        else if (p.endsWith('.tsx')) files.push(p)
      }
    }
    walk(path.join(process.cwd(), 'app'))
    walk(path.join(process.cwd(), 'components'))
    const bad: string[] = []
    for (const file of files) {
      const src = fs.readFileSync(file, 'utf8')
      for (const m of src.matchAll(/\btext-(\[[^\]]+\]|[4-9]xl)/g)) {
        const v = m[1]!
        const px = /^\[(\d+(?:\.\d+)?)(px|rem)\]$/.exec(v)
        const size = px ? Number(px[1]) * (px[2] === 'rem' ? 16 : 1) : NaN
        if (/xl$/.test(v) || v.includes('clamp') || size > 24)
          bad.push(`${path.relative(process.cwd(), file)}: text-${v}`)
      }
    }
    expect(bad, 'use a type token from app/globals.css instead').toEqual([])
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
    // Home shows at most 3 case studies, then links to the rest.
    const home = await (await request.get('/')).text()
    if (slugs.length > 3) expect(home).toContain(`See all ${slugs.length} projects`)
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
    const external = /<a href="https?:\/\/[^"]+"[^>]*target="_blank"[^>]*>(?:<[^>]+>)*[^<]*Résumé PDF/.test(html)
    const disabled = /aria-disabled="true"[^>]*>(?:<[^>]+>)*[^<]*Résumé PDF/.test(html)
    expect(external || disabled).toBe(true)
    expect(html).not.toContain('href="/resume.pdf"')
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

  test('reading island shows progress and toggles the contents', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/writing/sample-pipeline-notes')
    const island = page.getByRole('navigation', { name: 'On this page' })
    await page.evaluate(() => {
      const a = document.querySelector('[data-article]')!
      window.scrollTo(0, a.getBoundingClientRect().top + window.scrollY + 300)
    })
    await expect(island).toHaveAttribute('data-visible', 'true')
    const toggle = island.getByRole('button')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(island.getByRole('link').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})

/* ---------- Phone: menu and theme ---------- */

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  async function expectMenuWorks(page: Page) {
    const menu = page.locator('#mobile-menu')
    await page.getByRole('button', { name: 'Menu', exact: true }).tap()
    await expect(menu).toBeVisible()
    expect((await menu.boundingBox())!.height).toBeGreaterThan(300)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  }

  test('burger opens a full-height menu; links navigate and close it', async ({ page }) => {
    await page.goto('/')
    await expectMenuWorks(page)
    await page.getByRole('button', { name: 'Menu', exact: true }).tap()
    await page.locator('#mobile-menu').getByRole('link', { name: /Work/ }).tap()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.locator('#mobile-menu')).toBeHidden()
  })

  test('theme toggle flips and persists', async ({ page }) => {
    await page.goto('/')
    const before = await page.evaluate(() => document.documentElement.dataset.theme)
    await page.locator('[data-theme-toggle]').tap()
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before)
    const after = await page.evaluate(() => document.documentElement.dataset.theme)
    await page.reload()
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(after)
  })

  test('menu and theme still work when the JS bundle never loads', async ({ page }) => {
    // What a phone sees if the app bundle is blocked or slow (e.g. a dev server on the LAN).
    await page.route('**/_next/static/**/*.js', (route) => route.abort())
    await page.goto('/')
    await expectMenuWorks(page)
    const before = await page.evaluate(() => document.documentElement.dataset.theme)
    await page.locator('[data-theme-toggle]').tap()
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before)
  })
})

test.describe('responsive', () => {
  for (const width of [320, 375, 768, 1024, 1440, 1920, 2560]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const paths = ['/', '/projects/argus', '/resume', '/writing']
      if (await hasSamplePosts(page.request)) paths.push('/writing/sample-pipeline-notes')
      for (const path of paths) {
        await page.goto(path)
        const { overflow, client } = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          client: document.documentElement.clientWidth,
        }))
        expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0)
        // The fixed header must span exactly the viewport minus scrollbar (catches layout-viewport blowouts).
        const headerWidth = await page
          .locator('header')
          .first()
          .evaluate((el) => el.getBoundingClientRect().width)
        expect(Math.round(headerWidth), `${path} header @ ${width}px`).toBe(client)
      }
    })
  }
})

test.describe('accessibility', () => {
  for (const path of ['/', '/projects/argus', '/resume', '/now', '/writing']) {
    for (const theme of ['dark', 'light'] as const) {
      test(`${path} (${theme}) has no serious axe violations`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('theme', t), theme)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(path)
        const results = await new AxeBuilder({ page })
          // Animated aria-hidden decoration (kubectl panel) is excluded; its text is not content.
          .exclude('[data-decorative]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
        const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
        expect(
          serious.map(
            (v) =>
              `${v.id}: ${v.nodes
                .map((n) => n.target.join(' '))
                .slice(0, 3)
                .join(' | ')}`,
          ),
        ).toEqual([])
      })
    }
  }
})
