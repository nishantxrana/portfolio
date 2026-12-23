// The design rules (.claude/rules/design.md), checked. If one fails, change the page, not the test.
import fs from 'node:fs'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import photos from '../content/photos.json' with { type: 'json' }
import { experiences } from '../content/resume'
import { tones } from '../lib/tones'

const PHONE = { width: 390, height: 844 }
const DESKTOP = { width: 1440, height: 900 }

const read = (file: string) => fs.readFileSync(file, 'utf8')
function sources(...dirs: string[]) {
  return dirs.flatMap((dir) =>
    fs
      .readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => path.join(dir, f).replace(/\\/g, '/')),
  )
}
const projects = fs.readdirSync('content/projects').map((file) => {
  const src = read(`content/projects/${file}`)
  const field = (name: string) => new RegExp(`^${name}: (.*)$`, 'm').exec(src)![1]!
  return { slug: field('slug'), title: field('title'), tone: field('tone'), order: Number(field('order')) }
})

/* ---------- Source rules ---------- */

test.describe('design rules in the source', () => {
  // The share images and app icon are pictures, not page styles, so they may name colours.
  const ui = sources('app', 'components').filter((f) => !/(opengraph-image|apple-icon)\.tsx$/.test(f))

  test('colours and type sizes come from the tokens in app/globals.css', () => {
    const bad: string[] = []
    for (const file of ui) {
      const src = read(file)
      const report = (what: string) => bad.push(`${file}: ${what}`)
      for (const m of src.matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgb|oklch|hsl)a?\(/g))
        if (!/themeColor/.test(src.slice(src.lastIndexOf('\n', m.index), m.index))) report(`raw colour ${m[0]}`)
      for (const m of src.matchAll(/\btext-(\[[^\]]+\]|xs|sm|base|lg|[2-9]?xl)(?=[\s"'`])/g)) report(`size ${m[0]}`)
      for (const m of src.matchAll(/\bdark:\S+/g)) report(`dark variant ${m[0]} (there is one theme)`)
    }
    expect(bad).toEqual([])
  })

  test('no second theme, scroll hijacking, animation kits or component kits', () => {
    const { dependencies, devDependencies } = JSON.parse(read('package.json'))
    const banned =
      /^(lenis|locomotive-scroll|motion|framer-motion|gsap|animejs|three|@react-three\/.*|ogl|next-themes|tw-animate-css|lucide-react|react-icons|@shadcn\/.*|styled-components)$/
    expect(Object.keys({ ...dependencies, ...devDependencies }).filter((d) => banned.test(d))).toEqual([])
    expect(read('app/globals.css')).not.toMatch(/prefers-color-scheme|data-theme/)
  })

  test('résumé leads are the opening words of the résumé sentence', () => {
    for (const h of experiences.flatMap((e) => e.highlights))
      expect(h.text.startsWith(h.lead), `"${h.lead}" must open "${h.text}"`).toBe(true)
  })

  test('workflow panels: white text is readable and neighbours differ', () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
    }
    for (const [name, hex] of Object.entries(tones))
      expect(1.05 / (luminance(hex) + 0.05), `${name} contrast with white`).toBeGreaterThanOrEqual(7)
    const inOrder = [...projects].sort((a, b) => a.order - b.order)
    expect(new Set(inOrder.map((p) => p.order)).size, 'every project has its own `order`').toBe(projects.length)
    for (let i = 1; i < inOrder.length; i++)
      expect(inOrder[i]!.tone, `${inOrder[i]!.slug} has the same colour as the project above it`).not.toBe(
        inOrder[i - 1]!.tone,
      )
  })

  test('every photograph is built, credited and small enough', () => {
    const files = fs.readdirSync('public/photos')
    for (const [id, p] of Object.entries(photos)) {
      for (const key of ['caption', 'alt', 'credit', 'source', 'download'] as const)
        expect(p[key], `${id}.${key}`).toBeTruthy()
      const made = ['tall.jpg', 'tall-600.avif', 'tall-900.avif', 'tall-1200.avif']
      for (const f of [
        ...made,
        ...made.map((m) => m.replace('tall', 'wide').replace('-600', '-480').replace('-900', '-800')),
      ])
        expect(files, `run: npm run photos -- ${id}`).toContain(`${id}-${f}`)
      expect(fs.statSync(`public/photos/${id}-tall-900.avif`).size, `${id} is too heavy`).toBeLessThan(200_000)
    }
    const known = Object.keys(photos)
    expect(files.filter((f) => !known.some((id) => f.startsWith(`${id}-`)))).toEqual([])
  })
})

/* ---------- Desktop: index, dot and picture ---------- */

/** The page on screen. After a navigation Next keeps the previous one in the document, hidden. */
const shown = (page: Page) => page.locator('.page').filter({ visible: true })
const where = (page: Page) => shown(page).locator('.rail [aria-current]')
const picture = (page: Page) => shown(page).locator('[data-plate][data-on]')
/** Wait until the page has stopped moving (a smooth scroll takes a moment to start under load). */
async function settle(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        let last = scrollY
        let still = 0
        const look = () => {
          still = Math.abs(scrollY - last) < 1 ? still + 1 : 0
          last = scrollY
          if (still > 14) done()
          else requestAnimationFrame(look)
        }
        look()
      }),
  )
}

test.describe('desktop index', () => {
  test.use({ viewport: DESKTOP })

  test('a jump lands on the title, with the dot and the matching picture', async ({ page }) => {
    await page.goto('/')
    await expect(where(page)).toHaveText('Introduction')
    await page.waitForLoadState('load')
    const spots = await page
      .locator('.rail .index-list a')
      .evaluateAll((all) => all.map((a) => a.getAttribute('href')!))
    expect(spots.length).toBeGreaterThan(6)
    for (const href of spots.slice(1)) {
      await page.locator(`.rail a[href="${href}"]`).click()
      await settle(page)
      await expect(page.locator(`.rail a[href="${href}"]`)).toHaveAttribute('aria-current', 'location')
      const top = () =>
        page
          .locator(href)
          .locator('h2, h3')
          .first()
          .evaluate((el) => Math.round(el.getBoundingClientRect().top))
      await expect.poll(top, { message: `${href}: the title arrives near the top` }).toBeLessThan(180)
      expect(await top(), `${href}: the title isn't cut off`).toBeGreaterThan(20)
      expect((await picture(page).getAttribute('data-plate'))!.split(' ')).toContain(href.slice(1))
    }
  })

  test('the dot goes straight to where you clicked', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      const seen: string[] = []
      Object.assign(window, { seen })
      new MutationObserver(() => {
        const now = document.querySelector('.rail [aria-current]')?.textContent
        if (now && seen.at(-1) !== now) seen.push(now)
      }).observe(document.querySelector('.rail')!, { subtree: true, attributes: true })
    })
    await page.locator('.rail a[href="#contact"]').click()
    await settle(page)
    const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen)
    expect(seen.filter((s) => s !== 'Introduction')).toEqual(['Contact'])
  })

  test('scrolling moves through every part in order, and Back returns', async ({ page }) => {
    await page.goto('/')
    const order = await page.locator('.rail .index-list a').allTextContents()
    const seen = [order[0]!]
    await page.mouse.move(600, 400)
    for (let i = 0; i < 60 && seen.at(-1) !== order.at(-1); i++) {
      await page.mouse.wheel(0, 250)
      await page.waitForTimeout(60)
      const now = (await where(page).textContent())!
      if (now !== seen.at(-1)) seen.push(now)
    }
    // "Projects" opens straight into its first project.
    expect(seen).toEqual(order.filter((t) => t !== 'Projects'))
    await page.locator('.rail a[href="#work"]').click()
    await settle(page)
    await page.locator('.rail a[href="#tools"]').click()
    await settle(page)
    await page.goBack()
    await expect(where(page)).toHaveText('Work')
  })

  test('a link to a part of the page opens there, without gliding past the rest', async ({ page }) => {
    // Late fonts are what used to push the title away from where it belongs.
    await page.route('**/*.woff2', async (route) => {
      await new Promise((r) => setTimeout(r, 600))
      await route.continue()
    })
    await page.addInitScript(() => {
      const seen: number[] = []
      Object.assign(window, { seen })
      addEventListener('scroll', () => seen.push(Math.round(scrollY)))
    })
    await page.goto('/#writing')
    await expect(where(page)).toHaveText('Writing')
    const top = () => page.locator('#writing h2').evaluate((el) => Math.round(el.getBoundingClientRect().top))
    await expect.poll(top).toBeGreaterThan(50)
    await page.waitForTimeout(900)
    expect(await top()).toBeGreaterThan(50)
    expect(await top()).toBeLessThan(110)
    const stops = await page.evaluate(() => (window as unknown as { seen: number[] }).seen)
    expect(new Set(stops).size, `scroll positions on the way: ${stops}`).toBeLessThan(6)
  })

  test('inner pages open on their own entry and follow their headings', async ({ page }) => {
    await page.goto('/uses')
    await expect(where(page)).toHaveText('Uses')
    await page.locator('.rail a[href="#delivery"]').click()
    await settle(page)
    await expect(where(page)).toHaveText('Delivery')
    await page.goto('/projects/argus')
    await expect(where(page)).toHaveText('Argus')
  })

  test('photographs download only when they are needed', async ({ page }) => {
    const got: string[] = []
    page.on('response', (r) => r.url().includes('/photos/') && got.push(path.basename(r.url())))
    await page.goto('/', { waitUntil: 'load' })
    expect(
      got.every((f) => f.startsWith('kanchenjunga-tall')),
      `first download: ${got}`,
    ).toBe(true)
    await page.locator('.rail a[href="#contact"]').click()
    const last = picture(page).locator('img')
    await expect.poll(() => last.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(500)
    expect(got.filter((f) => f.includes('-wide'))).toEqual([])
  })

  test('"Why and how I built it" opens in place; Copy my email copies', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')
    const first = page.locator('#projects article').first()
    await first.locator('summary').click()
    await expect(first.locator('details h4').first()).toBeVisible()
    await page.locator('#intro').getByRole('button', { name: 'Copy my email' }).click()
    await expect(page.locator('#intro').getByRole('status')).toContainText('copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@')
  })
})

/* ---------- Search ---------- */

test('search opens from the keyboard and goes to a project', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('/')
  const box = page.getByPlaceholder('Search this site')
  await expect(box).toBeFocused()
  await box.fill('variable groups')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/tooldock$/)
  await page.keyboard.press('Control+k')
  await expect(box).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(box).toBeHidden()
})

/* ---------- Workflow diagrams ---------- */

test('workflow text stays inside its box', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  for (const p of projects) {
    await page.goto(`/projects/${p.slug}`)
    await page.evaluate(() => document.fonts.ready)
    const spills = await page.locator('.plate .workflow g[data-kind]').evaluateAll((groups) =>
      groups.flatMap((g) => {
        const box = g.querySelector('rect')!.getBoundingClientRect()
        return [...g.querySelectorAll('text')]
          .filter((t) => {
            const r = t.getBoundingClientRect()
            return r.left < box.left + 3 || r.right > box.right - 3 || r.top < box.top || r.bottom > box.bottom
          })
          .map((t) => t.textContent)
      }),
    )
    expect(spills, `${p.slug}: shorten these labels`).toEqual([])
  }
})

/* ---------- Phone ---------- */

test.describe('phone', () => {
  test.use({ viewport: PHONE, hasTouch: true, isMobile: true })
  const bar = (page: Page) => shown(page).locator('.bar button')
  const sheet = (page: Page) => page.locator('#contents')

  test('the bar says where you are; its sheet takes you anywhere', async ({ page }) => {
    await page.goto('/')
    await expect(bar(page)).toContainText('Introduction')
    await bar(page).tap()
    await expect(sheet(page)).toBeVisible()
    await sheet(page).getByRole('link', { name: 'Argus' }).tap()
    await expect(sheet(page)).toBeHidden()
    await settle(page)
    await expect(bar(page)).toContainText('Projects: Argus')
    const box = (await page.locator('#argus .workflow').boundingBox())!
    expect(box.y, 'the diagram is on screen').toBeLessThan(400)
    await bar(page).tap()
    await sheet(page).getByRole('link', { name: 'Résumé', exact: true }).tap()
    await expect(page).toHaveURL(/\/resume$/)
    await expect(sheet(page)).toBeHidden()
    expect(await page.evaluate(() => scrollY)).toBe(0)
  })

  test('the sheet and its links keep working after moving between pages', async ({ page }) => {
    // Both pages have #contents and #projects; only the visible one may answer to them.
    await page.goto('/')
    await bar(page).tap()
    await sheet(page).getByRole('link', { name: 'Résumé', exact: true }).tap()
    await expect(page.locator('h1').filter({ visible: true })).toHaveText('Résumé')
    await bar(page).tap()
    await expect(sheet(page)).toBeVisible()
    await sheet(page).getByRole('link', { name: 'Skills' }).tap()
    await settle(page)
    await expect(bar(page)).toContainText('Skills')
    await bar(page).tap()
    await sheet(page).getByRole('link', { name: 'Home' }).tap()
    await expect(page.locator('h1').filter({ visible: true })).toHaveText('Nishant Rana')
    await bar(page).tap()
    await sheet(page).getByRole('link', { name: 'Work', exact: true }).tap()
    await settle(page)
    await expect(bar(page)).toContainText('Work')
    const ids = await page.evaluate(() => [...document.querySelectorAll('[id]')].map((e) => e.id))
    expect(
      ids.filter((id, i) => ids.indexOf(id) !== i),
      'ids used twice',
    ).toEqual([])
  })

  test('the contents sheet works when the JS bundle never loads', async ({ page }) => {
    await page.route('**/_next/static/**/*.js', (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('h1')).toBeVisible()
    await bar(page).tap()
    await expect(sheet(page)).toBeVisible()
    await sheet(page).getByRole('button', { name: 'Close' }).tap()
    await expect(sheet(page)).toBeHidden()
  })

  test('every picture is in the text, and only phone-sized photographs download', async ({ page }) => {
    const got: string[] = []
    page.on('response', (r) => r.url().includes('/photos/') && got.push(path.basename(r.url())))
    await page.goto('/')
    const inline = page.locator('.inline-figure')
    const count = await inline.count()
    expect(count).toBeGreaterThan(5)
    for (let i = 0; i < count; i++) {
      await inline.nth(i).scrollIntoViewIfNeeded()
      await expect(inline.nth(i)).toBeVisible()
      const img = inline.nth(i).locator('img')
      if (await img.count())
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(300)
    }
    expect(got.filter((f) => f.includes('-tall'))).toEqual([])
  })

  test('text is large enough and buttons are easy to tap', async ({ page }) => {
    for (const url of ['/', '/projects/tooldock', '/resume']) {
      await page.goto(url)
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main p, main li, main dd, main a, .bar button')]
          .filter((el) => el.offsetParent && parseFloat(getComputedStyle(el).fontSize) < 14)
          .map((el) => el.textContent!.slice(0, 40)),
      )
      expect(small, `${url} small text`).toEqual([])
      for (const el of await page.locator('main .btn:visible, .bar button, main summary').all())
        expect((await el.boundingBox())!.height, `${url} ${await el.textContent()}`).toBeGreaterThanOrEqual(44)
    }
  })
})

/* ---------- Every width, every page ---------- */

const everyPage = [
  '/',
  '/projects',
  ...projects.map((p) => `/projects/${p.slug}`),
  '/resume',
  '/now',
  '/uses',
  '/writing',
  '/nothing-here',
]
async function withArticle(page: Page) {
  const llms = await (await page.request.get('/llms.txt')).text()
  return llms.includes('/writing/sample-pipeline-notes') ? [...everyPage, '/writing/sample-pipeline-notes'] : everyPage
}

test.describe('responsive', () => {
  for (const [width, height] of [
    [320, 640],
    [360, 780],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1160, 700],
    [1280, 720],
    [1920, 1080],
    [2560, 1300],
  ] as const) {
    test(`nothing spills sideways at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      for (const url of await withArticle(page)) {
        await page.goto(url)
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        expect(extra, `${url} at ${width}px`).toBeLessThanOrEqual(0)
        // Exactly one way to navigate: the index on wide screens, the bar on the rest.
        await expect(page.locator('.rail'), url).toBeVisible({ visible: width >= 1160 })
        await expect(page.locator('.bar'), url).toBeVisible({ visible: width < 1160 })
      }
    })
  }
})

test.describe('accessibility', () => {
  for (const [name, viewport] of [
    ['desktop', DESKTOP],
    ['phone', PHONE],
  ] as const) {
    test(`no axe violations (${name})`, async ({ page }) => {
      test.slow()
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      for (const url of await withArticle(page)) {
        await page.goto(url)
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze()
        expect(
          violations.map(
            (v) =>
              `${url} ${v.id}: ${v.nodes
                .slice(0, 3)
                .map((n) => n.target.join(' '))
                .join(' | ')}`,
          ),
        ).toEqual([])
      }
    })
  }

  test('the open contents sheet and search have no axe violations', async ({ page }) => {
    await page.setViewportSize(PHONE)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.locator('.bar button').click()
    await expect(page.locator('#contents')).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
    await page.locator('#contents').getByRole('button', { name: 'Search' }).click()
    await expect(page.getByPlaceholder('Search this site')).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
  })
})
