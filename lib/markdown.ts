// Markdown twins: every HTML page has a Markdown equivalent generated from the same content.
// Served at `<path>.md` and via `Accept: text/markdown` content negotiation (see proxy.ts).

import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, metrics, skillCategories } from '@/content/resume'
import { getPage, getPost, getProject, posts, projects, type Project } from '@/lib/content'
import { architectureToMermaid } from '@/components/fx/architecture'
import { estimateTokens } from '@/lib/utils'

const abs = (path: string) => `${site.url}${path === '/' ? '' : path}`

function frontmatter(fields: Record<string, string | undefined>) {
  const lines = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
  return ['---', ...lines, '---', ''].join('\n')
}

/** Rewrite root-relative links in MDX bodies to absolute URLs so they work outside the site. */
function absolutize(md: string) {
  return md.replace(/\]\((\/[^)\s]*)\)/g, (_, p: string) => `](${abs(p)})`)
}

function footer(path: string) {
  return [
    '',
    '---',
    '',
    `Canonical: ${abs(path)} · Index for agents: ${abs('/llms.txt')} · Contact: ${site.email}`,
    '',
  ].join('\n')
}

function experienceMd() {
  return experiences
    .map((e) =>
      [
        `### ${e.title} · ${e.company}`,
        '',
        `${formatPeriod(e.start, e.end)} · ${e.location}`,
        '',
        ...e.highlights.map((h) => `- ${h.text}${h.badge ? ` (${h.badge})` : ''}`),
        '',
        `Technologies: ${e.technologies.join(', ')}`,
      ].join('\n'),
    )
    .join('\n\n')
}

function skillsMd() {
  return skillCategories.map((c) => `- **${c.name}**: ${c.skills.join(', ')}`).join('\n')
}

function certsMd() {
  return certifications
    .map(
      (c) =>
        `- ${c.name} (${c.code}), ${c.issuer}, ${c.date}${c.credentialUrl ? ` — [verify](${c.credentialUrl})` : ''}`,
    )
    .join('\n')
}

function educationMd() {
  return education
    .map(
      (e) =>
        `- ${e.degree}, ${e.field} — ${e.institution}, ${e.location} (${e.start}–${e.end})${e.score ? `, ${e.score}` : ''}`,
    )
    .join('\n')
}

function projectSummaryMd(p: Project) {
  const links = [
    `[Case study](${abs(p.url)})`,
    p.links.live && `[Live](${p.links.live})`,
    p.links.github && `[Source](${p.links.github})`,
  ].filter(Boolean)
  return [`### ${p.title}`, '', p.summary, '', `Stack: ${p.stack.join(', ')}`, '', links.join(' · ')].join('\n')
}

export function homeMarkdown() {
  return [
    frontmatter({
      title: `${site.name} — ${site.role}`,
      description: site.description,
      url: site.url,
      updated: site.lastUpdated,
    }),
    `# ${site.name}`,
    '',
    `**${site.role}** · ${site.tagline} · ${site.location.city}, ${site.location.country}`,
    '',
    site.summary,
    '',
    '## Highlights',
    '',
    ...metrics.map((m) => `- **${m.value.toLocaleString('en-US')}${m.suffix}** ${m.label} (${m.context})`),
    '',
    '## Selected work',
    '',
    projects.map(projectSummaryMd).join('\n\n'),
    '',
    '## Experience',
    '',
    experienceMd(),
    '',
    '## Skills',
    '',
    skillsMd(),
    '',
    '## Certifications',
    '',
    certsMd(),
    '',
    '## Education',
    '',
    educationMd(),
    '',
    '## Contact',
    '',
    `- Email: ${site.email}`,
    `- LinkedIn: ${site.social.linkedin}`,
    `- GitHub: ${site.social.github}`,
    `- X: ${site.social.x}`,
    `- Résumé: ${abs('/resume')} (PDF: ${abs('/resume.pdf')}, JSON Resume: ${abs('/resume.json')})`,
    footer('/'),
  ].join('\n')
}

export function projectsMarkdown() {
  return [
    frontmatter({ title: `Work — ${site.name}`, url: abs('/projects') }),
    '# Work',
    '',
    'Case studies with architecture, key decisions and delivery.',
    '',
    projects.map(projectSummaryMd).join('\n\n'),
    footer('/projects'),
  ].join('\n')
}

export function projectMarkdown(slug: string) {
  const p = getProject(slug)
  if (!p) return null
  return [
    frontmatter({ title: `${p.title} — case study`, description: p.summary, url: abs(p.url), updated: p.updated }),
    `# ${p.title}`,
    '',
    p.summary,
    '',
    `- **Role:** ${p.role}`,
    `- **Year:** ${p.period}`,
    `- **Status:** ${p.status === 'open-source' ? 'Open source' : 'Internal'}`,
    `- **Stack:** ${p.stack.join(', ')}`,
    ...(p.links.live ? [`- **Live:** ${p.links.live}`] : []),
    ...(p.links.github ? [`- **Source:** ${p.links.github}`] : []),
    '',
    '## Highlights',
    '',
    ...p.highlights.map((h) => `- ${h}`),
    '',
    '## Architecture',
    '',
    '```mermaid',
    architectureToMermaid(p.architecture),
    '```',
    '',
    absolutize(p.raw.trim()),
    footer(p.url),
  ].join('\n')
}

export function writingMarkdown() {
  return [
    frontmatter({ title: `Writing — ${site.name}`, url: abs('/writing') }),
    '# Writing',
    '',
    posts.length
      ? posts.map((p) => `- [${p.title}](${abs(p.url)}) — ${p.date.slice(0, 10)}. ${p.summary}`).join('\n')
      : '_No published posts yet._',
    footer('/writing'),
  ].join('\n')
}

export function postMarkdown(slug: string) {
  const p = getPost(slug)
  if (!p) return null
  return [
    frontmatter({ title: p.title, description: p.summary, url: abs(p.url), date: p.date, tags: p.tags.join(', ') }),
    `# ${p.title}`,
    '',
    `_${p.summary}_`,
    '',
    absolutize(p.raw.trim()),
    footer(p.url),
  ].join('\n')
}

export function resumeMarkdown() {
  return [
    frontmatter({ title: `Résumé — ${site.name}`, url: abs('/resume') }),
    `# ${site.name} — Résumé`,
    '',
    `${site.role} · ${site.email} · ${site.location.city}, ${site.location.country}`,
    '',
    '## Summary',
    '',
    site.summary,
    '',
    '## Experience',
    '',
    experienceMd(),
    '',
    '## Projects',
    '',
    projects.map((p) => `- **[${p.title}](${abs(p.url)})** — ${p.summary}`).join('\n'),
    '',
    '## Skills',
    '',
    skillsMd(),
    '',
    '## Certifications',
    '',
    certsMd(),
    '',
    '## Education',
    '',
    educationMd(),
    footer('/resume'),
  ].join('\n')
}

export function pageMarkdown(slug: string) {
  const p = getPage(slug)
  if (!p) return null
  return [
    frontmatter({ title: `${p.title} — ${site.name}`, description: p.summary, url: abs(p.url), updated: p.updated }),
    `# ${p.title}`,
    '',
    absolutize(p.raw.trim()),
    footer(p.url),
  ].join('\n')
}

/** Map a site path ("/", "/projects/argus") to its Markdown, or null if there is none. */
export function markdownFor(path: string): string | null {
  const clean = path.replace(/\/+$/, '') || '/'
  const [, section, slug, extra] = clean.split('/')
  if (extra) return null
  if (clean === '/') return homeMarkdown()
  if (section === 'projects') return slug ? projectMarkdown(slug) : projectsMarkdown()
  if (section === 'writing') return slug ? postMarkdown(slug) : writingMarkdown()
  if (slug) return null
  if (section === 'resume') return resumeMarkdown()
  if (section === 'now' || section === 'uses') return pageMarkdown(section)
  return null
}

/** Every path that has a Markdown twin. */
export function markdownPaths() {
  return [
    '/',
    '/projects',
    ...projects.map((p) => p.url),
    '/writing',
    ...posts.map((p) => p.url),
    '/resume',
    '/now',
    '/uses',
  ]
}

export function markdownResponse(md: string) {
  return new Response(md, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'x-markdown-tokens': String(estimateTokens(md)),
      'Access-Control-Allow-Origin': '*',
      'X-Robots-Tag': 'noindex',
    },
  })
}
