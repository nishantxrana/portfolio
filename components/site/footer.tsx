import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { site } from '@/content/site'
import { agentLinks, primaryNav } from '@/lib/nav'
import { CopyButton } from './copy-button'
import { DeployCard } from './deploy-card'
import { GithubIcon, LinkedinIcon, XIcon } from './brand-icons'

export function Footer({ showWriting }: { showWriting: boolean }) {
  const nav = [
    ...primaryNav.filter((n) => showWriting || n.href !== '/writing'),
    { href: '/uses', label: 'Uses', index: '05' },
  ]

  return (
    <footer className="relative mt-32 border-t border-line pb-[max(2rem,env(safe-area-inset-bottom))]" id="contact">
      <div className="container-page">
        {/* Sign-off */}
        <div className="grid gap-12 py-20 lg:grid-cols-12 lg:gap-8 lg:py-28">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6">
              <span className="text-accent">●</span> Open channel
            </p>
            <h2 className="text-headline font-semibold">
              Let&rsquo;s build something{' '}
              <span className="font-serif font-normal tracking-[-0.02em] text-accent italic">reliable</span>.
            </h2>
            <p className="mt-6 max-w-lg text-lede text-muted-foreground">
              Infrastructure, pipelines, cloud cost, or AI tooling on Azure. I reply to every message.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <CopyButton value={site.email} label={`Copy email address ${site.email}`}>
                <span className="font-mono text-[13px] text-foreground">{site.email}</span>
              </CopyButton>
              <a
                href={site.social.linkedin}
                rel="me noopener"
                target="_blank"
                className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
                aria-label="LinkedIn profile"
              >
                <LinkedinIcon className="size-4" />
              </a>
              <a
                href={site.social.github}
                rel="me noopener"
                target="_blank"
                className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
                aria-label="GitHub profile"
              >
                <GithubIcon className="size-4" />
              </a>
              <a
                href={site.social.x}
                rel="me noopener"
                target="_blank"
                className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
                aria-label="X profile"
              >
                <XIcon className="size-3.5" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 lg:pl-8">
            <DeployCard />
          </div>
        </div>

        {/* Index */}
        <div className="grid gap-10 border-t border-line py-12 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label="Footer" className="lg:col-span-4">
            <p className="eyebrow mb-4">Index</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-muted-foreground transition-colors hover:text-foreground">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-5">
            <p className="eyebrow mb-4">For machines</p>
            <ul className="flex flex-wrap gap-2">
              {agentLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="chip transition-colors hover:border-accent/50 hover:text-accent">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-subtle">
              Every page is also served as Markdown (append <code className="text-muted-foreground">.md</code> or send{' '}
              <code className="text-muted-foreground">Accept: text/markdown</code>). Agents can query this site over
              MCP.
            </p>
          </div>
          <div className="lg:col-span-3 lg:text-right">
            <p className="eyebrow mb-4">Elsewhere</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={site.social.github}
                  rel="me noopener"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  GitHub <ArrowUpRight className="size-3" />
                </a>
              </li>
              <li>
                <a
                  href={site.social.linkedin}
                  rel="me noopener"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  LinkedIn <ArrowUpRight className="size-3" />
                </a>
              </li>
              <li>
                <a
                  href={site.social.x}
                  rel="me noopener"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  X <ArrowUpRight className="size-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Colophon */}
        <div className="flex flex-col gap-3 border-t border-line pt-6 font-mono text-[11px] text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.lastUpdated.slice(0, 4)} {site.name}. Built by hand in {site.location.city}, India.
          </p>
          <p>
            Last updated{' '}
            <time dateTime={site.lastUpdated}>
              {new Date(site.lastUpdated).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </time>
          </p>
        </div>
      </div>
    </footer>
  )
}
