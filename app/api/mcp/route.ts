// Public, read-only MCP server (Streamable HTTP) so AI agents can query this portfolio directly.
//   claude mcp add --transport http nishant https://nishantxrana.com/api/mcp
import { createMcpHandler } from 'mcp-handler'
import { z } from 'zod'
import { site } from '@/content/site'
import { certifications, experiences, skillCategories } from '@/content/resume'
import { getPosts, getProject, projects } from '@/lib/content'
import { homeMarkdown, markdownFor, markdownPaths, postMarkdown, projectMarkdown } from '@/lib/markdown'
import { buildJsonResume } from '@/lib/resume-json'

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] })

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      'get_profile',
      {
        title: 'Get profile',
        description: `Who ${site.name} is: role, summary, highlights, experience, skills, certifications and contact details, as Markdown.`,
        inputSchema: z.object({}),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => text(homeMarkdown()),
    )

    server.registerTool(
      'list_projects',
      {
        title: 'List projects',
        description: 'List case studies with slug, summary, stack and links.',
        inputSchema: z.object({}),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () =>
        text(
          JSON.stringify(
            projects.map((p) => ({
              slug: p.slug,
              title: p.title,
              tagline: p.tagline,
              summary: p.summary,
              stack: p.stack,
              url: `${site.url}${p.url}`,
              source: p.links.github,
              live: p.links.live,
            })),
            null,
            2,
          ),
        ),
    )

    server.registerTool(
      'get_project',
      {
        title: 'Get project',
        description:
          'Full case study for one project (problem, architecture as Mermaid, decisions, delivery) as Markdown.',
        inputSchema: z.object({ slug: z.enum(projects.map((p) => p.slug) as [string, ...string[]]) }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ slug }) => {
        const md = getProject(slug) ? projectMarkdown(slug) : null
        return md ? text(md) : { ...text(`No project "${slug}".`), isError: true }
      },
    )

    server.registerTool(
      'list_posts',
      {
        title: 'List posts',
        description:
          'List published articles (newest first) with slug, date, summary and tags. Paginated; use get_post for the full text.',
        inputSchema: z.object({
          page: z.number().int().min(1).default(1),
          per_page: z.number().int().min(1).max(50).default(20),
        }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ page, per_page }) => {
        const posts = await getPosts()
        const items = posts.slice((page - 1) * per_page, page * per_page)
        return text(
          JSON.stringify(
            {
              page,
              per_page,
              total: posts.length,
              pages: Math.max(1, Math.ceil(posts.length / per_page)),
              posts: items.map((p) => ({
                slug: p.slug,
                title: p.title,
                date: p.date.slice(0, 10),
                summary: p.summary,
                tags: p.tags,
                url: `${site.url}${p.url}`,
                markdown: `${site.url}${p.url}.md`,
              })),
            },
            null,
            2,
          ),
        )
      },
    )

    server.registerTool(
      'get_post',
      {
        title: 'Get post',
        description: 'Full text of one article as Markdown, by slug (see list_posts).',
        inputSchema: z.object({ slug: z.string().min(1).max(200) }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ slug }) => {
        const md = await postMarkdown(slug)
        return md ? text(md) : { ...text(`No post "${slug}". Use list_posts to see slugs.`), isError: true }
      },
    )

    server.registerTool(
      'get_resume',
      {
        title: 'Get résumé',
        description: `${site.name}'s résumé in JSON Resume format (https://jsonresume.org/schema).`,
        inputSchema: z.object({}),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => text(JSON.stringify(buildJsonResume(), null, 2)),
    )

    server.registerTool(
      'search_content',
      {
        title: 'Search content',
        description:
          'Case-insensitive keyword search across the profile, case studies, résumé and pages, plus article titles, summaries and tags. Returns matching lines with their page URL. Useful for questions like "has Nishant used Terraform?" Use get_post for an article\'s full text.',
        inputSchema: z.object({ query: z.string().min(2).max(80) }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ query }) => {
        const q = query.toLowerCase()
        const hits: string[] = []
        // Site pages in full; articles by metadata only, so one search never fetches every post.
        const paths = (await markdownPaths({ postLimit: 0 })).filter((p) => !p.startsWith('/writing'))
        for (const path of paths) {
          const md = await markdownFor(path)
          if (!md) continue
          const lines = md.split('\n').filter((l) => l.toLowerCase().includes(q) && !l.startsWith('---'))
          for (const l of lines.slice(0, 6))
            hits.push(`- ${site.url}${path === '/' ? '' : path}: ${l.trim().slice(0, 280)}`)
        }
        for (const p of await getPosts()) {
          const hay = `${p.title}\n${p.summary}\n${p.tags.join(' ')}`.toLowerCase()
          if (hay.includes(q))
            hits.push(`- ${site.url}${p.url} (article, ${p.date.slice(0, 10)}): ${p.title} — ${p.summary}`)
        }
        const facts = [
          skillCategories.some((c) => c.skills.some((s) => s.toLowerCase().includes(q))) ? `Listed as a skill.` : '',
          experiences.some((e) => e.technologies.some((t) => t.toLowerCase().includes(q)))
            ? `Used in professional experience.`
            : '',
          certifications.some((c) => c.name.toLowerCase().includes(q)) ? `Covered by a Microsoft certification.` : '',
        ].filter(Boolean)
        return text(
          hits.length
            ? `${facts.join(' ')}\n\n${hits.slice(0, 25).join('\n')}`.trim()
            : `No matches for "${query}". Try get_profile for an overview.`,
        )
      },
    )
  },
  {
    serverInfo: { name: `${site.name} portfolio`, version: '4.0.0' },
    instructions: `Read-only tools describing ${site.name}, a ${site.role}. Start with get_profile; list_posts / get_post cover articles. Contact: ${site.email}.`,
  },
)

export { handler as GET, handler as POST, handler as DELETE }
