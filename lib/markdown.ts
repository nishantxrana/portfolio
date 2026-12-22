// Markdown twins: every HTML page has a Markdown equivalent generated from the same content.
// Served at `<path>.md` and via `Accept: text/markdown` content negotiation (see proxy.ts).

import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, metrics, skillCategories } from '@/content/resume'
import {
  getPage,
  getPost,
  getPostContent,
  getPostPage,
  getPostPageCount,
  getPosts,
  getProject,
  projects,
  writingPagePath,
  type Project,
} from '@/lib/content'
import { architectureToMermaid } from '@/lib/workflow'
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
  return [
    `### ${p.title}`,
    '',
    `**${p.tagline}**`,
    '',
    p.summary,
    '',
    `Stack: ${p.stack.join(', ')}`,
    '',
    links.join(' · '),
  ].join('\n')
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
    site.intro.lead,
    '',
    ...site.intro.more.flatMap((p) => [p, '']),
    site.summary,
    '',
    '## Highlights',
    '',
    ...metrics.map((m) => `- **${m.value.toLocaleString('en-US')}${m.suffix}** ${m.label} (${m.context})`),
    '',
    '## Projects',
    '',
    site.projectsNote,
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
    `- dev.to: ${site.social.devto}`,
    `- Résumé: ${abs('/resume')} (${site.resumeUrl ? `PDF: ${site.resumeUrl}, ` : ''}JSON Resume: ${abs('/resume.json')})`,
    footer('/'),
  ].join('\n')
}

export function projectsMarkdown() {
  return [
    frontmatter({ title: `Projects — ${site.name}`, url: abs('/projects') }),
    '# Projects',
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
    `**${p.tagline}**`,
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

export async function writingMarkdown(n = 1) {
  const page = await getPostPage(n)
  if (!page) return null
  const path = writingPagePath(n)
  const nav = [
    n > 1 ? `[← Newer](${abs(`${writingPagePath(n - 1)}.md`)})` : '',
    n < page.pageCount ? `[Older →](${abs(`${writingPagePath(n + 1)}.md`)})` : '',
  ].filter(Boolean)
  return [
    frontmatter({
      title: `Writing${n > 1 ? ` (page ${n})` : ''} — ${site.name}`,
      url: abs(path),
      page: page.pageCount > 1 ? `${n} of ${page.pageCount}` : undefined,
    }),
    `# Writing${n > 1 ? ` — page ${n} of ${page.pageCount}` : ''}`,
    '',
    page.posts.length
      ? page.posts.map((p) => `- [${p.title}](${abs(`${p.url}.md`)}) — ${p.date.slice(0, 10)}. ${p.summary}`).join('\n')
      : '_No published posts yet._',
    ...(nav.length ? ['', nav.join(' · ')] : []),
    footer(path),
  ].join('\n')
}

export async function postMarkdown(slug: string) {
  const p = await getPost(slug)
  if (!p) return null
  const { markdown } = await getPostContent(p.id)
  return [
    frontmatter({
      title: p.title,
      description: p.summary,
      url: abs(p.url),
      canonical: p.canonical,
      date: p.date,
      updated: p.updated,
      tags: p.tags.join(', '),
      discussion: p.devtoUrl,
    }),
    `# ${p.title}`,
    '',
    `_${p.summary}_`,
    '',
    absolutize(markdown),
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
export async function markdownFor(path: string): Promise<string | null> {
  const clean = path.replace(/\/+$/, '') || '/'
  const [, section, slug, extra, more] = clean.split('/')
  if (more) return null
  if (section === 'writing' && slug === 'page' && extra && /^\d+$/.test(extra)) {
    const n = Number(extra)
    return n > 1 ? writingMarkdown(n) : null
  }
  if (extra) return null
  if (clean === '/') return homeMarkdown()
  if (section === 'projects') return slug ? projectMarkdown(slug) : projectsMarkdown()
  if (section === 'writing') return slug ? postMarkdown(slug) : writingMarkdown()
  if (slug) return null
  if (section === 'resume') return resumeMarkdown()
  if (section === 'now' || section === 'uses') return pageMarkdown(section)
  return null
}

/**
 * Paths that have a Markdown twin. Posts are limited to the newest `postLimit` (older ones still
 * have twins, rendered on first request) so builds and llms-full.txt never fetch every article.
 */
export async function markdownPaths({ postLimit = Infinity }: { postLimit?: number } = {}) {
  const posts = await getPosts()
  const pageCount = await getPostPageCount()
  return [
    '/',
    '/projects',
    ...projects.map((p) => p.url),
    '/writing',
    ...Array.from({ length: pageCount - 1 }, (_, i) => writingPagePath(i + 2)),
    ...posts.slice(0, postLimit).map((p) => p.url),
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
