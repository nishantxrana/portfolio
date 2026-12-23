import { Fragment } from 'react'
import { site } from '@/content/site'
import { agentLinks } from '@/lib/nav'
import { formatDate } from '@/lib/utils'

export function Footer() {
  return (
    <footer className="mt-24 grid gap-3 border-t border-line pt-6 text-note text-soft wide:mt-32">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-ink">
        {[
          ['GitHub', site.social.github],
          ['LinkedIn', site.social.linkedin],
          ['X', site.social.x],
          ['dev.to', site.social.devto],
          ['Email', `mailto:${site.email}`],
        ].map(([label, href]) => (
          <li key={label}>
            <a href={href} rel={href!.startsWith('http') ? 'me noopener' : undefined} className="inline-block py-1">
              {label}
            </a>
          </li>
        ))}
      </ul>
      <p>
        Every page is also written for AI agents:{' '}
        {agentLinks.map((l, i) => (
          <Fragment key={l.href}>
            <a href={l.href}>{l.label}</a>
            {i < agentLinks.length - 2 ? ', ' : i === agentLinks.length - 2 ? ' and ' : '.'}
          </Fragment>
        ))}
      </p>
      <p>
        Last updated{' '}
        <time dateTime={site.lastUpdated}>
          {formatDate(site.lastUpdated, { day: 'numeric', month: 'long', year: 'numeric' })}
        </time>
        .
      </p>
    </footer>
  )
}
