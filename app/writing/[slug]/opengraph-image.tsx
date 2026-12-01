import { getPost, getPosts, PRERENDER_POSTS } from '@/lib/content'
import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const alt = 'Article'
export const size = ogSize
export const contentType = ogContentType

export async function generateStaticParams() {
  const posts = (await getPosts()).slice(0, PRERENDER_POSTS)
  // Cache Components needs at least one param; a placeholder renders 404 until a post is published.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '_' }]
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug)
  return renderOg({ eyebrow: 'writing', title: p?.title ?? 'Writing', subtitle: p?.summary })
}
