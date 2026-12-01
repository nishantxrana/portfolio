export interface NavItem {
  href: string
  label: string
  /** Short mono index shown next to the label ("01"). */
  index: string
}

export const primaryNav: NavItem[] = [
  { href: '/projects', label: 'Work', index: '01' },
  { href: '/writing', label: 'Writing', index: '02' },
  { href: '/resume', label: 'Résumé', index: '03' },
  { href: '/now', label: 'Now', index: '04' },
]

/** Machine-readable surfaces, surfaced in the footer and llms.txt. */
export const agentLinks = [
  { href: '/llms.txt', label: 'llms.txt' },
  { href: '/index.md', label: 'index.md' },
  { href: '/resume.json', label: 'resume.json' },
  { href: '/api/mcp', label: 'MCP' },
  { href: '/rss.xml', label: 'RSS' },
] as const

export const OPEN_COMMAND_MENU = 'open-command-menu'
