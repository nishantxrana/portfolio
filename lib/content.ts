import { pages as allPages, posts as allPosts, projects as allProjects } from '#content'
import type { Page, Post, Project } from '#content'

export type { Page, Post, Project }

const showDrafts = process.env.NODE_ENV === 'development'

export const projects: Project[] = [...allProjects].sort((a, b) => a.order - b.order)

export const posts: Post[] = allPosts.filter((p) => showDrafts || !p.draft).sort((a, b) => b.date.localeCompare(a.date))

export const pages: Page[] = allPages

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug)
}

export function getPage(slug: string) {
  return pages.find((p) => p.slug === slug)
}

export const hasWriting = posts.length > 0
