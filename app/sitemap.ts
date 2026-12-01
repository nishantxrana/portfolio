import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { getPage, getPostPageCount, getPosts, projects, writingPagePath } from '@/lib/content'
import { warnForeignCanonicals } from '@/lib/devto'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => `${site.url}${p}`
  const posts = await getPosts()
  const pageCount = await getPostPageCount()
  warnForeignCanonicals(posts)
  const latest = posts[0] ? (posts[0].updated ?? posts[0].date) : site.lastUpdated
  return [
    { url: site.url, lastModified: site.lastUpdated, changeFrequency: 'monthly', priority: 1 },
    { url: u('/projects'), lastModified: site.lastUpdated, changeFrequency: 'monthly', priority: 0.9 },
    ...projects.map((p) => ({
      url: u(p.url),
      lastModified: p.updated,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: u('/resume'), lastModified: site.lastUpdated, changeFrequency: 'monthly', priority: 0.8 },
    ...(posts.length
      ? [
          ...Array.from({ length: pageCount }, (_, i) => ({
            url: u(writingPagePath(i + 1)),
            lastModified: latest,
            changeFrequency: 'weekly' as const,
            priority: i === 0 ? 0.6 : 0.3,
          })),
          // Only posts whose original lives here; dev.to-canonical posts belong to dev.to's sitemap.
          ...posts
            .filter((p) => p.ownCanonical)
            .map((p) => ({
              url: u(p.url),
              lastModified: p.updated ?? p.date,
              changeFrequency: 'yearly' as const,
              priority: 0.6,
            })),
        ]
      : []),
    { url: u('/now'), lastModified: getPage('now')?.updated, changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/uses'), lastModified: getPage('uses')?.updated, changeFrequency: 'yearly', priority: 0.4 },
  ]
}
