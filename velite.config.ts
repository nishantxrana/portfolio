import { defineCollection, defineConfig, s } from 'velite'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'

const projects = defineCollection({
  name: 'Project',
  pattern: 'projects/*.mdx',
  schema: s
    .object({
      title: s.string().max(60),
      slug: s.slug('projects'),
      summary: s.string().max(260),
      role: s.string(),
      period: s.string(),
      order: s.number(),
      featured: s.boolean().default(true),
      status: s.enum(['open-source', 'internal']),
      stack: s.array(s.string()),
      highlights: s.array(s.string()),
      stat: s.object({ value: s.string(), label: s.string() }).optional(),
      links: s.object({ github: s.string().url().optional(), live: s.string().url().optional() }).default({}),
      architecture: s.object({
        nodes: s.array(
          s.object({
            id: s.string(),
            label: s.string(),
            sub: s.string().optional(),
            col: s.number(),
            row: s.number(),
            kind: s.enum(['client', 'service', 'data', 'external', 'security']).default('service'),
          }),
        ),
        edges: s.array(s.object({ from: s.string(), to: s.string(), label: s.string().optional() })),
      }),
      updated: s.isodate(),
      metadata: s.metadata(),
      toc: s.toc({ maxDepth: 2 }),
      raw: s.raw(),
      body: s.mdx(),
    })
    .transform((d) => ({ ...d, url: `/projects/${d.slug}` })),
})

const posts = defineCollection({
  name: 'Post',
  pattern: 'writing/*.mdx',
  schema: s
    .object({
      title: s.string().max(90),
      slug: s.slug('writing'),
      summary: s.string().max(260),
      date: s.isodate(),
      updated: s.isodate().optional(),
      tags: s.array(s.string()).default([]),
      draft: s.boolean().default(false),
      metadata: s.metadata(),
      toc: s.toc({ maxDepth: 2 }),
      raw: s.raw(),
      body: s.mdx(),
    })
    .transform((d) => ({ ...d, url: `/writing/${d.slug}` })),
})

const pages = defineCollection({
  name: 'Page',
  pattern: 'pages/*.mdx',
  schema: s
    .object({
      title: s.string(),
      slug: s.slug('pages'),
      summary: s.string(),
      updated: s.isodate(),
      raw: s.raw(),
      body: s.mdx(),
    })
    .transform((d) => ({ ...d, url: `/${d.slug}` })),
})

export default defineConfig({
  root: 'content',
  strict: true,
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    clean: true,
  },
  collections: { projects, posts, pages },
  mdx: {
    rehypePlugins: [
      rehypeSlug,
      [
        rehypePrettyCode as never,
        { theme: { dark: 'github-dark-dimmed', light: 'github-light' }, keepBackground: false },
      ],
    ],
  },
})
