// Public, read-only MCP server (Streamable HTTP) so AI agents can query this portfolio directly.
//   claude mcp add --transport http nishant https://nishantxrana.com/api/mcp
import { createMcpHandler } from 'mcp-handler'
import { z } from 'zod'
import { site } from '@/content/site'
import { certifications, experiences, skillCategories } from '@/content/resume'
import { getProject, projects } from '@/lib/content'
import { homeMarkdown, markdownFor, markdownPaths, projectMarkdown } from '@/lib/markdown'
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
          'Case-insensitive keyword search across every page (profile, case studies, résumé, writing). Returns matching lines with their page URL. Useful for questions like "has Nishant used Terraform?"',
        inputSchema: z.object({ query: z.string().min(2).max(80) }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ query }) => {
        const q = query.toLowerCase()
        const hits: string[] = []
        for (const path of markdownPaths()) {
          const md = markdownFor(path)
          if (!md) continue
          const lines = md.split('\n').filter((l) => l.toLowerCase().includes(q) && !l.startsWith('---'))
          for (const l of lines.slice(0, 6))
            hits.push(`- ${site.url}${path === '/' ? '' : path}: ${l.trim().slice(0, 280)}`)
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
    serverInfo: { name: `${site.name} portfolio`, version: '3.0.0' },
    instructions: `Read-only tools describing ${site.name}, a ${site.role}. Start with get_profile. Contact: ${site.email}.`,
  },
)

export { handler as GET, handler as POST, handler as DELETE }
