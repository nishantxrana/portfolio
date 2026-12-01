import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const pages = [
  '/',
  '/projects',
  '/projects/argus',
  '/projects/ado-mcp-gateway',
  '/projects/tooldock',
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

  test('résumé JSON and PDF', async ({ request }) => {
    const json = await (await request.get('/resume.json')).json()
    expect(json.basics.name).toBe('Nishant Rana')
    expect(json.work.length).toBeGreaterThan(0)
    const pdf = await request.get('/resume.pdf')
    expect(pdf.headers()['content-type']).toBe('application/pdf')
    expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF')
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
    for (const tool of ['get_profile', 'list_projects', 'get_project', 'get_resume', 'search_content'])
      expect(body).toContain(tool)
  })
})

test.describe('responsive', () => {
  for (const width of [320, 375, 768, 1024, 1440, 1920, 2560]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/', '/projects/argus', '/resume']) {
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
  for (const path of ['/', '/projects/argus', '/resume', '/now']) {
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
