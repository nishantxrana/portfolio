import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { getPage, hasWriting, posts, projects } from '@/lib/content'

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`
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
    ...(hasWriting
      ? [
          { url: u('/writing'), lastModified: site.lastUpdated, changeFrequency: 'weekly' as const, priority: 0.6 },
          ...posts
            .filter((p) => !p.draft)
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
