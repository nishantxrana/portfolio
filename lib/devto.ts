// Writing comes from dev.to (Forem API v1, public, no key). Articles are never stored in this repo.
//
// - The list (metadata only) is one request; article bodies are fetched one at a time, on demand.
// - Everything is cached for a day (`cacheLife('days')`): pages stay static, and Vercel refreshes
//   them in the background after 24h. `/api/revalidate` can force it sooner (tag 'devto').
// - On a fetch failure we throw: a background refresh then keeps serving the previous copy, and a
//   build fails instead of deploying a site with an empty Writing section.
// - With DEVTO_FIXTURE=1, or in `next dev` without DEVTO_USERNAME, sample data is used instead.
import { cacheLife, cacheTag } from 'next/cache'
import { site } from '@/content/site'
import { fixtureArticles } from './devto-fixture'
import { cleanDevtoMarkdown, renderMarkdown, type TocItem } from './render-markdown'

const API = 'https://dev.to/api'
const UA = 'nishantxrana.com portfolio (+https://nishantxrana.com)'

const username = process.env.DEVTO_USERNAME?.trim() ?? ''
export const usingFixture = process.env.DEVTO_FIXTURE === '1' || (!username && process.env.NODE_ENV === 'development')
export const writingSource = usingFixture ? 'fixture' : username ? 'devto' : 'none'

/** Fields we use from GET /api/articles (list) and GET /api/articles/{id}. */
export type DevtoArticle = {
  id: number
  slug: string
  title: string
  description: string
  url: string
  canonical_url: string
  cover_image: string | null
  published_at: string
  edited_at: string | null
  reading_time_minutes: number
  /** Array in the list response, comma-separated string in the single-article response. */
  tag_list: string[] | string
  tags?: string[]
  body_markdown?: string
}

export type Post = {
  id: number
  slug: string
  url: string
  title: string
  summary: string
  date: string
  updated?: string
  tags: string[]
  readingTime: number
  cover?: string
  /** The article on dev.to (comments and reactions live there). */
  devtoUrl: string
  /** Absolute canonical URL: this site when the dev.to post points here, else the post's own. */
  canonical: string
  /** True when the dev.to post's canonical URL points at this site. */
  ownCanonical: boolean
  sample?: boolean
}

export type PostContent = { markdown: string; html: string; toc: TocItem[]; wordCount: number }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function devto<T>(path: string): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${API}${path}`, {
        headers: { 'User-Agent': UA, Accept: 'application/vnd.forem.api-v1+json' },
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) return (await res.json()) as T
      lastError = new Error(`dev.to ${path} → HTTP ${res.status}`)
      if (res.status === 404) break
    } catch (e) {
      lastError = e
    }
    await sleep(600 * (attempt + 1))
  }
  throw lastError
}

const siteHost = () => new URL(site.url).host.replace(/^www\./, '')

function toPost(a: DevtoArticle): Post {
  let ownSlug: string | undefined
  try {
    const c = new URL(a.canonical_url)
    const m = c.pathname.match(/^\/writing\/([a-z0-9][a-z0-9-]*)\/?$/i)
    if (c.host.replace(/^www\./, '') === siteHost() && m) ownSlug = m[1]!.toLowerCase()
  } catch {
    /* missing or invalid canonical: fall back to dev.to */
  }
  const slug = ownSlug ?? a.slug
  const tags = Array.isArray(a.tag_list)
    ? a.tag_list
    : (a.tags ??
      a.tag_list
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean))
  return {
    id: a.id,
    slug,
    url: `/writing/${slug}`,
    title: a.title,
    summary: a.description,
    date: a.published_at,
    updated: a.edited_at ?? undefined,
    tags,
    readingTime: Math.max(1, a.reading_time_minutes || 1),
    cover: a.cover_image ?? undefined,
    devtoUrl: a.url,
    canonical: ownSlug ? `${site.url}/writing/${slug}` : a.canonical_url || a.url,
    ownCanonical: Boolean(ownSlug),
    sample: usingFixture || undefined,
  }
}

/** Every published post, newest first (metadata only). */
export async function getPosts(): Promise<Post[]> {
  'use cache'
  cacheLife('days')
  cacheTag('devto')

  let articles: DevtoArticle[] = []
  if (usingFixture) articles = fixtureArticles(site.url)
  else if (username) {
    for (let page = 1; page <= 10; page++) {
      const batch = await devto<DevtoArticle[]>(
        `/articles?username=${encodeURIComponent(username)}&per_page=1000&page=${page}`,
      )
      articles.push(...batch)
      if (batch.length < 1000) break
    }
  }

  const seen = new Set<string>()
  const posts = articles
    .map(toPost)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((p) => {
      // Two posts can't share a URL: suffix the dev.to id on a clash.
      if (!seen.has(p.slug)) return (seen.add(p.slug), p)
      const slug = `${p.slug}-${p.id}`
      seen.add(slug)
      return { ...p, slug, url: `/writing/${slug}` }
    })

  return posts
}

/** Build-log hint for posts whose original isn't this site (called once, from the sitemap). */
export function warnForeignCanonicals(posts: Post[]) {
  if (usingFixture) return
  for (const p of posts.filter((p) => !p.ownCanonical)) {
    console.warn(
      `[devto] "${p.title}" has no canonical URL on ${siteHost()}, so its page here points its canonical to ${p.canonical} ` +
        `and it is left out of the sitemap. To make this site the original, set the post's canonical URL on dev.to to ` +
        `${site.url}/writing/<slug>.`,
    )
  }
}

/** Full body of one article, rendered. Fetched only when a page or twin for it is rendered. */
export async function getPostContent(id: number): Promise<PostContent> {
  'use cache'
  cacheLife('days')
  cacheTag('devto', `devto:${id}`)

  const article = usingFixture
    ? fixtureArticles(site.url).find((a) => a.id === id)
    : await devto<DevtoArticle>(`/articles/${id}`)
  if (!article?.body_markdown) throw new Error(`dev.to article ${id} has no body`)

  const markdown = cleanDevtoMarkdown(article.body_markdown)
  return { markdown, ...(await renderMarkdown(markdown, site.url)) }
}
