import { defineCollection, defineConfig, s } from 'velite'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkSmartypants from 'remark-smartypants'
import { toneNames } from './lib/tones'

const projects = defineCollection({
  name: 'Project',
  pattern: 'projects/*.mdx',
  schema: s
    .object({
      title: s.string().max(60),
      slug: s.slug('projects'),
      /** One plain sentence: what it does. Shown under the title everywhere. */
      tagline: s.string().max(80),
      summary: s.string().max(260),
      role: s.string(),
      period: s.string(),
      order: s.number(),
      featured: s.boolean().default(true),
      /** Panel colour of the workflow diagram (lib/tones.ts). Neighbours by `order` must differ. */
      tone: s.enum(toneNames),
      status: s.enum(['open-source', 'internal']),
      stack: s.array(s.string()),
      highlights: s.array(s.string()),
      /** Plain-language version for the home page. Every claim must also be in the case study below. */
      home: s.object({
        intro: s.string().max(300),
        facts: s.array(s.string().max(80)).length(3),
        why: s.string().max(260),
        how: s
          .array(s.object({ title: s.string().max(50), text: s.string().max(150) }))
          .min(3)
          .max(4),
      }),
      links: s.object({ github: s.string().url().optional(), live: s.string().url().optional() }).default({}),
      architecture: s.object({
        nodes: s.array(
          s.object({
            id: s.string(),
            // Length caps keep text inside the diagram boxes (lib/workflow.ts).
            label: s.string().max(18),
            sub: s.string().max(28).optional(),
            // Flow runs down the page: `col` is the step (0–3, top to bottom), `row` the lane (0–2, left to right).
            col: s.number().int().min(0).max(3),
            row: s.number().int().min(0).max(2),
            kind: s.enum(['client', 'service', 'data', 'external', 'security']).default('service'),
          }),
        ),
        edges: s.array(s.object({ from: s.string(), to: s.string(), label: s.string().max(15).optional() })),
      }),
      updated: s.isodate(),
      metadata: s.metadata(),
      toc: s.toc({ maxDepth: 2 }),
      raw: s.raw(),
      body: s.mdx(),
    })
    .transform((d) => ({ ...d, url: `/projects/${d.slug}` })),
})

// Writing is not here: articles come from dev.to at runtime (lib/devto.ts), never from the repo.

const pages = defineCollection({
  name: 'Page',
  pattern: 'pages/*.mdx',
  schema: s
    .object({
      title: s.string(),
      slug: s.slug('pages'),
      summary: s.string(),
      updated: s.isodate(),
      toc: s.toc({ maxDepth: 2 }),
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
  collections: { projects, pages },
  mdx: {
    // Curly quotes on the page; `raw` (Markdown twins) keeps the text as written.
    remarkPlugins: [[remarkSmartypants as never, { dashes: false, ellipses: false }]],
    rehypePlugins: [
      rehypeSlug,
      [rehypePrettyCode as never, { theme: 'github-light-high-contrast', keepBackground: false }],
    ],
  },
})
