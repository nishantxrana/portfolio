'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Bot,
  Copy,
  FileDown,
  FileText,
  FolderGit2,
  Home,
  Mail,
  Moon,
  NotebookPen,
  Sparkles,
  Wrench,
} from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { site } from '@/content/site'
import { GithubIcon as Github, LinkedinIcon as Linkedin, XIcon } from './brand-icons'
import { OPEN_COMMAND_MENU } from '@/lib/nav'
import { lockScroll } from '@/lib/smooth-scroll'
import { useTheme } from './theme'

export interface CommandEntry {
  title: string
  href: string
  summary?: string
}

export function CommandMenu({
  projects,
  posts,
  morePosts = 0,
}: {
  projects: CommandEntry[]
  /** Latest posts only; `morePosts` older ones are reachable from /writing. */
  posts: CommandEntry[]
  morePosts?: number
}) {
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const router = useRouter()
  const { toggle } = useTheme()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === '/' && !open && !(e.target as HTMLElement)?.closest('input,textarea,[contenteditable]')) {
        e.preventDefault()
        setOpen(true)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_COMMAND_MENU, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_COMMAND_MENU, onOpen)
    }
  }, [open])

  useEffect(() => lockScroll(open), [open])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2200)
    return () => clearTimeout(t)
  }, [notice])

  const run = (fn: () => void) => {
    setOpen(false)
    fn()
  }
  const go = (href: string) => run(() => router.push(href))
  const external = (href: string) => run(() => window.open(href, '_blank', 'noopener,noreferrer'))

  return (
    <>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        description="Search pages, projects and actions"
        className="top-[18vh] translate-y-0 border-line bg-surface sm:max-w-xl"
      >
        <CommandInput placeholder="Type a command or search…" />
        <CommandList data-lenis-prevent className="max-h-[min(60vh,440px)]">
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Pages">
            <CommandItem onSelect={() => go('/')}>
              <Home /> Home
            </CommandItem>
            <CommandItem onSelect={() => go('/projects')}>
              <FolderGit2 /> Work
            </CommandItem>
            {posts.length > 0 && (
              <CommandItem onSelect={() => go('/writing')}>
                <NotebookPen /> Writing
              </CommandItem>
            )}
            <CommandItem onSelect={() => go('/resume')}>
              <FileText /> Résumé
            </CommandItem>
            <CommandItem onSelect={() => go('/now')}>
              <Sparkles /> Now
            </CommandItem>
            <CommandItem onSelect={() => go('/uses')}>
              <Wrench /> Uses
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Projects">
            {projects.map((p) => (
              <CommandItem key={p.href} value={`${p.title} ${p.summary ?? ''}`} onSelect={() => go(p.href)}>
                <ArrowUpRight /> {p.title}
                <span className="ml-auto truncate pl-4 text-xs text-subtle">case study</span>
              </CommandItem>
            ))}
          </CommandGroup>
          {posts.length > 0 && (
            <CommandGroup heading="Writing">
              {posts.map((p) => (
                <CommandItem key={p.href} value={`${p.title} ${p.summary ?? ''}`} onSelect={() => go(p.href)}>
                  <NotebookPen /> {p.title}
                </CommandItem>
              ))}
              {morePosts > 0 && (
                <CommandItem value="all writing older posts archive" onSelect={() => go('/writing')}>
                  <ArrowUpRight /> All writing
                  <span className="ml-auto pl-4 text-xs text-subtle">+{morePosts} older</span>
                </CommandItem>
              )}
            </CommandGroup>
          )}
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() =>
                run(() =>
                  navigator.clipboard
                    ?.writeText(site.email)
                    .then(() => setNotice('Email copied to clipboard'))
                    .catch(() => setNotice(site.email)),
                )
              }
            >
              <Copy /> Copy email address
              <CommandShortcut>{site.email}</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => (window.location.href = `mailto:${site.email}`))}>
              <Mail /> Send an email
            </CommandItem>
            <CommandItem
              disabled={!site.resumeUrl}
              onSelect={() => run(() => window.open(site.resumeUrl, '_blank', 'noopener'))}
            >
              <FileDown /> Open résumé (PDF){!site.resumeUrl && <CommandShortcut>unavailable</CommandShortcut>}
            </CommandItem>
            <CommandItem onSelect={() => run(() => toggle())}>
              <Moon /> Toggle theme
            </CommandItem>
            <CommandItem onSelect={() => external('/llms.txt')}>
              <Bot /> View as an AI agent (llms.txt)
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Elsewhere">
            <CommandItem onSelect={() => external(site.social.github)}>
              <Github /> GitHub
            </CommandItem>
            <CommandItem onSelect={() => external(site.social.linkedin)}>
              <Linkedin /> LinkedIn
            </CommandItem>
            <CommandItem onSelect={() => external(site.social.x)}>
              <XIcon /> X
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[60] flex justify-center"
      >
        {notice && (
          <span className="animate-in rounded-full border border-line bg-surface px-4 py-2 font-mono text-xs text-foreground shadow-lg fade-in slide-in-from-bottom-2">
            <span className="mr-2 text-accent">✓</span>
            {notice}
          </span>
        )}
      </div>
    </>
  )
}
