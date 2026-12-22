'use client'

import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'
import { Dialog } from 'radix-ui'
import { site } from '@/content/site'
import { sitePages } from '@/lib/nav'

export interface SearchEntry {
  title: string
  href: string
  /** Extra words to match on; not shown. */
  keywords: string
}

export function SearchPanel({
  open,
  onOpenChange,
  projects,
  posts,
  morePosts,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  projects: SearchEntry[]
  /** Latest posts only; `morePosts` older ones are reachable from /writing. */
  posts: SearchEntry[]
  morePosts: number
}) {
  const router = useRouter()
  const run = (fn: () => void) => () => {
    onOpenChange(false)
    fn()
  }
  const go = (href: string) => run(() => router.push(href))
  const out = (href: string) => run(() => window.open(href, '_blank', 'noopener,noreferrer'))

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="search-overlay" />
        <Dialog.Content className="search-panel" aria-describedby={undefined}>
          <Dialog.Title className="sr-only">Search this site</Dialog.Title>
          <Command className="flex min-h-0 flex-1 flex-col" loop>
            <div className="flex items-center border-b border-line pr-2">
              <Command.Input
                autoFocus
                placeholder="Search this site"
                className="h-14 min-w-0 flex-1 bg-transparent px-5 text-body outline-none placeholder:text-soft"
              />
              <Dialog.Close className="text-button min-h-11 px-3 text-note text-soft">Close</Dialog.Close>
            </div>
            <Command.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3">
              <Command.Empty className="px-5 py-8 text-soft">
                Nothing matches. Try a tool, such as Terraform, or a project name.
              </Command.Empty>
              <Command.Group heading="Pages">
                {sitePages
                  .filter((p) => posts.length > 0 || p.href !== '/writing')
                  .map((p) => (
                    <Item key={p.href} value={`page ${p.label}`} onSelect={go(p.href)}>
                      {p.label}
                    </Item>
                  ))}
              </Command.Group>
              <Command.Group heading="Projects">
                {projects.map((p) => (
                  <Item key={p.href} value={`${p.title} ${p.keywords}`} onSelect={go(p.href)}>
                    {p.title}
                  </Item>
                ))}
              </Command.Group>
              {posts.length > 0 && (
                <Command.Group heading="Writing">
                  {posts.map((p) => (
                    <Item key={p.href} value={`${p.title} ${p.keywords}`} onSelect={go(p.href)}>
                      {p.title}
                    </Item>
                  ))}
                  {morePosts > 0 && (
                    <Item value="all writing older articles" onSelect={go('/writing')} hint={`${morePosts} older`}>
                      All writing
                    </Item>
                  )}
                </Command.Group>
              )}
              <Command.Group heading="Actions">
                <Item
                  value="copy email address contact"
                  onSelect={run(() => void navigator.clipboard?.writeText(site.email))}
                  hint={site.email}
                >
                  Copy my email
                </Item>
                <Item value="write email contact" onSelect={run(() => window.location.assign(`mailto:${site.email}`))}>
                  Write me an email
                </Item>
                <Item
                  value="résumé resume pdf cv"
                  onSelect={out(site.resumeUrl)}
                  disabled={!site.resumeUrl}
                  hint={site.resumeUrl ? undefined : 'Not available'}
                >
                  Open the résumé PDF
                </Item>
                <Item value="ai agent llms.txt markdown" onSelect={out('/llms.txt')} hint="llms.txt">
                  Read this site as an AI agent
                </Item>
              </Command.Group>
              <Command.Group heading="Elsewhere">
                <Item value="github code" onSelect={out(site.social.github)}>
                  GitHub
                </Item>
                <Item value="linkedin" onSelect={out(site.social.linkedin)}>
                  LinkedIn
                </Item>
                <Item value="x twitter" onSelect={out(site.social.x)}>
                  X
                </Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

interface ItemProps {
  value: string
  onSelect: () => void
  children: React.ReactNode
  hint?: string
  disabled?: boolean
}

function Item({ value, onSelect, children, hint, disabled }: ItemProps) {
  return (
    <Command.Item value={value} onSelect={onSelect} disabled={disabled}>
      <span>{children}</span>
      {hint && <span className="shrink-0 text-fine text-soft">{hint}</span>}
    </Command.Item>
  )
}
