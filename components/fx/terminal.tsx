'use client'

import { type FormEvent, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { site } from '@/content/site'
import { skillCategories, experiences } from '@/content/resume'
import { useTheme } from '@/components/site/theme'

export interface TermProject {
  slug: string
  title: string
  summary: string
  stack: string[]
  url: string
}

type Line = { id: number; node: ReactNode }

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target={href.startsWith('mailto:') || href.startsWith('/') ? undefined : '_blank'}
    rel="noopener noreferrer"
    className="text-cyan underline decoration-cyan/40 underline-offset-2 hover:decoration-cyan"
  >
    {children}
  </a>
)

const COMMANDS = [
  'help',
  'whoami',
  'about',
  'ls',
  'ls projects',
  'cat projects/',
  'skills',
  'experience',
  'email',
  'socials',
  'resume',
  'curl -H "Accept: text/markdown" /',
  'theme',
  'clear',
  'sudo hire-me',
] as const

/** A tiny shell you can actually type into. */
export function Terminal({ projects }: { projects: TermProject[] }) {
  const router = useRouter()
  const { toggle } = useTheme()
  const [lines, setLines] = useState<Line[]>(() => [
    { id: 0, node: <span className="text-subtle">Last login on ttys001 · {site.location.timeZone}</span> },
    {
      id: 1,
      node: (
        <span>
          Welcome to <span className="text-accent">nishant-shell</span>. Type <span className="text-amber">help</span>{' '}
          to see what it can do.
        </span>
      ),
    },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [hIndex, setHIndex] = useState(-1)
  const idRef = useRef(2)
  const inputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const push = (...nodes: ReactNode[]) =>
    setLines((prev) => [...prev, ...nodes.map((node) => ({ id: idRef.current++, node }))])

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const run = (raw: string) => {
    const cmd = raw.trim()
    push(
      <span>
        <span className="text-accent">❯</span> <span className="text-foreground">{cmd}</span>
      </span>,
    )
    if (!cmd) return
    setHistory((h) => [cmd, ...h].slice(0, 50))
    setHIndex(-1)

    const [head = '', ...args] = cmd.split(/\s+/)
    const arg = args.join(' ')

    switch (head.toLowerCase()) {
      case 'help':
        push(
          <div className="grid grid-cols-[auto_1fr] gap-x-6 text-muted-foreground">
            {[
              ['whoami', 'who is this'],
              ['about', 'the short version'],
              ['ls projects', 'things I have shipped'],
              ['cat projects/<name>', 'read a case study summary'],
              ['skills', 'list namespaces'],
              ['experience', 'the git log'],
              ['email', 'copy my email address'],
              ['socials', 'where to find me'],
              ['resume', 'download the PDF'],
              ['curl -H "Accept: text/markdown" /', 'see what AI agents see'],
              ['theme', 'toggle light / dark'],
              ['clear', 'clear the screen'],
            ].map(([c, d]) => (
              <span key={c} className="contents">
                <span className="text-amber">{c}</span>
                <span>{d}</span>
              </span>
            ))}
          </div>,
        )
        break
      case 'whoami':
        push(
          <span>
            {site.name} — {site.role}
          </span>,
        )
        break
      case 'about':
        push(<span className="text-muted-foreground">{site.description}</span>)
        break
      case 'ls':
        if (arg.replace(/\/$/, '') === 'projects') {
          push(
            <div className="flex flex-col">
              {projects.map((p) => (
                <span key={p.slug}>
                  <span className="text-accent">●</span> <span className="text-cyan">{p.slug}</span>{' '}
                  <span className="text-subtle">— {p.stack.slice(0, 3).join(', ')}</span>
                </span>
              ))}
            </div>,
          )
        } else {
          push(
            <span className="flex flex-wrap gap-x-6">
              <span className="text-cyan">projects/</span>
              <span className="text-cyan">writing/</span>
              <span>resume.pdf</span>
              <span>resume.json</span>
              <span>llms.txt</span>
              <span className="text-accent">contact.sh*</span>
            </span>,
          )
        }
        break
      case 'cat': {
        const slug = arg.replace(/^projects\//, '').replace(/\/$/, '')
        const p = projects.find((x) => x.slug === slug || x.title.toLowerCase() === slug.toLowerCase())
        if (!p) {
          push(
            <span>
              <span className="text-red">cat: {arg || '(missing operand)'}: No such file.</span> Try{' '}
              <span className="text-amber">ls projects</span>.
            </span>,
          )
          break
        }
        push(
          <div className="space-y-1">
            <p className="text-foreground"># {p.title}</p>
            <p className="text-muted-foreground">{p.summary}</p>
            <p className="text-subtle">stack: {p.stack.join(' · ')}</p>
            <p>
              → <A href={p.url}>{p.url}</A>
            </p>
          </div>,
        )
        break
      }
      case 'skills':
        push(
          <div className="flex flex-col">
            {skillCategories.map((c) => (
              <span key={c.id}>
                <span className="text-cyan">ns/{c.id}</span> <span className="text-subtle">({c.skills.length})</span>{' '}
                <span className="text-muted-foreground">{c.skills.slice(0, 4).join(', ')}…</span>
              </span>
            ))}
          </div>,
        )
        break
      case 'experience':
      case 'git':
        push(
          <div className="flex flex-col">
            {experiences.map((e) => (
              <span key={e.id}>
                <span className="text-amber">commit {e.id.slice(0, 7)}</span>{' '}
                <span className="text-accent">(HEAD → main)</span>
                <br />
                <span className="text-muted-foreground">
                  {e.title} @ {e.company}
                </span>
              </span>
            ))}
          </div>,
        )
        break
      case 'email':
      case 'contact':
        void navigator.clipboard?.writeText(site.email).catch(() => {})
        push(
          <span>
            <A href={`mailto:${site.email}`}>{site.email}</A> <span className="text-accent">✓ copied</span>
          </span>,
        )
        break
      case 'socials':
        push(
          <div className="flex flex-col">
            <span>
              github&nbsp;&nbsp; <A href={site.social.github}>{site.social.github.replace(/^https?:\/\//, '')}</A>
            </span>
            <span>
              linkedin <A href={site.social.linkedin}>{site.social.linkedin.replace(/^https?:\/\//, '')}</A>
            </span>
            <span>
              x&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{' '}
              <A href={site.social.x}>{site.social.x.replace(/^https?:\/\//, '')}</A>
            </span>
          </div>,
        )
        break
      case 'resume':
      case 'open':
        if (site.resumeUrl) {
          window.open(site.resumeUrl, '_blank', 'noopener')
          push(<span className="text-accent">opening resume.pdf…</span>)
        } else {
          push(<span className="text-subtle">resume.pdf isn&apos;t available right now. Try: cd /resume</span>)
        }
        break
      case 'curl':
        if (/markdown/i.test(cmd)) {
          push(
            <span className="text-subtle">HTTP/2 200 · content-type: text/markdown; charset=utf-8 · vary: Accept</span>,
            <span className="text-muted-foreground">
              # {site.name}
              <br />
              **{site.role}** · {site.tagline}
              <br />
              <br />
              {site.description}
            </span>,
            <span>
              Full version: <A href="/index.md">/index.md</A> · index: <A href="/llms.txt">/llms.txt</A>
            </span>,
          )
        } else {
          push(
            <span className="text-muted-foreground">
              try <span className="text-amber">curl -H &quot;Accept: text/markdown&quot; /</span>
            </span>,
          )
        }
        break
      case 'cd': {
        const target = arg.replace(/^\/?/, '/').replace(/\/$/, '') || '/'
        const known = ['/', '/projects', '/writing', '/resume', '/now', '/uses']
        if (known.includes(target)) {
          push(<span className="text-muted-foreground">navigating to {target}…</span>)
          setTimeout(() => router.push(target), 300)
        } else push(<span className="text-red">cd: no such directory: {arg}</span>)
        break
      }
      case 'theme':
        toggle()
        push(<span className="text-accent">theme toggled</span>)
        break
      case 'clear':
        setLines([])
        break
      case 'echo':
        push(<span>{arg}</span>)
        break
      case 'exit':
        push(
          <span className="text-muted-foreground">
            there is no escape. try <span className="text-amber">sudo hire-me</span>
          </span>,
        )
        break
      case 'rm':
        push(<span className="text-red">nice try. this cluster has RBAC.</span>)
        break
      case 'sudo':
        if (arg.startsWith('hire')) {
          push(
            <span className="text-muted-foreground">[sudo] password for recruiter: ********</span>,
            <span className="text-accent">✓ access granted, opening mail client…</span>,
          )
          setTimeout(() => {
            window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Let's talk")}`
          }, 900)
        } else {
          push(<span className="text-red">recruiter is not in the sudoers file. This incident will be reported.</span>)
        }
        break
      default:
        push(
          <span>
            <span className="text-red">zsh: command not found:</span> {head}. Try{' '}
            <span className="text-amber">help</span>.
          </span>,
        )
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    run(input)
    setInput('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(history.length - 1, hIndex + 1)
      if (history[next] !== undefined) {
        setHIndex(next)
        setInput(history[next])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = hIndex - 1
      setHIndex(Math.max(-1, next))
      setInput(next >= 0 ? (history[next] ?? '') : '')
    } else if (e.key === 'Tab') {
      const q = input.trim()
      if (!q) return
      const slugMatch = q.startsWith('cat ') ? projects.find((p) => `cat projects/${p.slug}`.startsWith(q)) : undefined
      const match = slugMatch ? `cat projects/${slugMatch.slug}` : COMMANDS.find((c) => c.startsWith(q))
      if (match) {
        e.preventDefault()
        setInput(match)
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  return (
    <div
      className="surface flex h-[min(460px,70svh)] flex-col overflow-hidden font-mono text-[12.5px] leading-relaxed"
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <div className="flex items-center gap-2 border-b border-line bg-muted/40 px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-red/70" />
          <span className="size-2.5 rounded-full bg-amber/70" />
          <span className="size-2.5 rounded-full bg-accent/70" />
        </span>
        <span className="ml-2 text-[11px] text-subtle">contact.sh — interactive</span>
      </div>

      <div
        ref={bodyRef}
        data-lenis-prevent
        className="flex-1 space-y-1.5 overflow-y-auto px-4 py-4 text-foreground"
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
      >
        {lines.map((l) => (
          <div key={l.id} className="animate-in break-words duration-200 fade-in slide-in-from-bottom-1">
            {l.node}
          </div>
        ))}
        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <span className="text-accent" aria-hidden="true">
            ❯
          </span>
          <label htmlFor="term-input" className="sr-only">
            Terminal command
          </label>
          <input
            id="term-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-base text-foreground caret-accent outline-none focus-visible:outline-none sm:text-[12.5px]"
            placeholder="type a command…"
          />
        </form>
      </div>

      <div className="flex [scrollbar-width:none] gap-1.5 overflow-x-auto border-t border-line px-4 py-3">
        {['help', 'ls projects', 'cat projects/argus', 'curl -H "Accept: text/markdown" /', 'sudo hire-me'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              run(c)
            }}
            className="shrink-0 rounded-md border border-line px-2 py-1 text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
