// llms.txt (https://llmstxt.org): a curated index of this site for language models.
import { site } from '@/content/site'
import { posts, projects } from '@/lib/content'

const abs = (p: string) => `${site.url}${p}`

export function GET() {
  const body = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} is a ${site.role} based in ${site.location.city}, ${site.location.country}, working at ${site.worksFor.name}. Every page on this site is available as Markdown: append \`.md\` to the URL or send \`Accept: text/markdown\`. Contact: ${site.email}.`,
    '',
    '## Profile',
    '',
    `- [Overview](${abs('/index.md')}): summary, highlights, experience, skills, certifications and contact`,
    `- [Résumé](${abs('/resume.md')}): one-page résumé; also as [PDF](${abs('/resume.pdf')}) and [JSON Resume](${abs('/resume.json')})`,
    `- [Now](${abs('/now.md')}): what I'm currently focused on`,
    `- [Uses](${abs('/uses.md')}): tools and platforms I use`,
    '',
    '## Case studies',
    '',
    ...projects.map((p) => `- [${p.title}](${abs(`${p.url}.md`)}): ${p.summary}`),
    '',
    ...(posts.length
      ? ['## Writing', '', ...posts.map((p) => `- [${p.title}](${abs(`${p.url}.md`)}): ${p.summary}`), '']
      : []),
    '## For agents',
    '',
    `- [MCP server](${abs('/api/mcp')}): Streamable HTTP MCP endpoint with read-only tools (get_profile, list_projects, get_project, get_resume, search_content)`,
    `- [Full content](${abs('/llms-full.txt')}): every page concatenated into one Markdown file`,
    '',
    '## Optional',
    '',
    `- [GitHub](${site.social.github})`,
    `- [LinkedIn](${site.social.linkedin})`,
    `- [X](${site.social.x})`,
    `- [RSS](${abs('/rss.xml')})`,
    '',
  ].join('\n')

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
  })
}
