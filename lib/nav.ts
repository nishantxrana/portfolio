/** One line of the index beside the page. `href` leaves the page; otherwise it jumps to `#id`. */
export interface IndexItem {
  id: string
  label: string
  href?: string
  children?: { id: string; label: string }[]
}

export interface PageLink {
  href: string
  label: string
}

/** Every top-level page, in menu order. Add a new page here once and it appears in every menu. */
export const sitePages: PageLink[] = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/resume', label: 'Résumé' },
  { href: '/now', label: 'Now' },
  { href: '/uses', label: 'Uses' },
]

/** The index of an inner page: every page, with the current one opened up to show its own headings. */
export function pageIndex(
  current: string,
  headings: { id: string; label: string }[] = [],
  { writing = true }: { writing?: boolean } = {},
): IndexItem[] {
  return sitePages
    .filter((p) => writing || p.href !== '/writing' || current === '/writing')
    .map((p) => ({
      id: p.href,
      label: p.label,
      href: p.href,
      ...(p.href === current && headings.length ? { children: headings } : {}),
    }))
}

/** Machine-readable versions of the site, linked from the footer. */
export const agentLinks = [
  { href: '/llms.txt', label: 'llms.txt' },
  { href: '/index.md', label: 'Markdown' },
  { href: '/resume.json', label: 'résumé as JSON' },
  { href: '/api/mcp', label: 'MCP server' },
  { href: '/rss.xml', label: 'RSS' },
] as const

export const OPEN_SEARCH = 'open-search'
