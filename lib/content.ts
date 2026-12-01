import { pages as allPages, projects as allProjects } from '#content'
import type { Page, Project } from '#content'
import { getPostContent, getPosts, type Post, type PostContent } from './devto'

export type { Page, Post, PostContent, Project }
export { getPostContent, getPosts }

export const projects: Project[] = [...allProjects].sort((a, b) => a.order - b.order)

/** Home page shows at most this many featured case studies; /projects shows all. */
export const FEATURED_LIMIT = 4
export const featuredProjects: Project[] = projects.filter((p) => p.featured).slice(0, FEATURED_LIMIT)

export const pages: Page[] = allPages

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export function getPage(slug: string) {
  return pages.find((p) => p.slug === slug)
}

/* ---------- Writing (dev.to, cached for a day; see lib/devto.ts) ---------- */

export const POSTS_PER_PAGE = 20
/** Posts prerendered at build; older ones render on first visit and are then cached. */
export const PRERENDER_POSTS = 20

export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug)
}

export async function getPostPageCount() {
  return Math.max(1, Math.ceil((await getPosts()).length / POSTS_PER_PAGE))
}

/** Page `n` (1-based) of the writing index, or null when out of range. */
export async function getPostPage(n: number) {
  const posts = await getPosts()
  const pageCount = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE))
  if (!Number.isInteger(n) || n < 1 || n > pageCount) return null
  return { posts: posts.slice((n - 1) * POSTS_PER_PAGE, n * POSTS_PER_PAGE), page: n, pageCount, total: posts.length }
}

export const writingPagePath = (n: number) => (n <= 1 ? '/writing' : `/writing/page/${n}`)
