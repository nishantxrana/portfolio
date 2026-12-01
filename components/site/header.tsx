'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Command } from 'lucide-react'
import { site } from '@/content/site'
import { OPEN_COMMAND_MENU, primaryNav } from '@/lib/nav'
import { lockScroll } from '@/lib/smooth-scroll'
import { cn } from '@/lib/utils'
import { ThemeToggle } from './theme'

export function Header({ showWriting }: { showWriting: boolean }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  // The menu is "open at" a path, so navigating anywhere closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const setOpen = (next: boolean | ((v: boolean) => boolean)) =>
    setOpenAt((typeof next === 'function' ? next(open) : next) ? pathname : null)
  const nav = primaryNav.filter((n) => showWriting || n.href !== '/writing')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    lockScroll(open)
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenAt(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300',
        'pt-[env(safe-area-inset-top)]',
        scrolled || open
          ? 'border-b border-line bg-background/75 backdrop-blur-xl backdrop-saturate-150'
          : 'border-b border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${site.name}, home`}>
          <Mark />
          <span className="hidden font-mono text-[13px] tracking-tight text-foreground sm:inline">
            nishant<span className="text-subtle">.</span>rana
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'group relative rounded-full px-3.5 py-2 text-sm transition-colors',
                isActive(item.href) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <span className="mr-1.5 font-mono text-[10px] text-subtle transition-colors group-hover:text-accent">
                {item.index}
              </span>
              {item.label}
              {isActive(item.href) && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-x-3 -bottom-px h-px bg-accent"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_MENU))}
            className="hidden h-9 items-center gap-2 rounded-full border border-line pr-1.5 pl-3 text-xs text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground sm:inline-flex"
            aria-label="Open command menu"
          >
            Search
            <kbd className="kbd gap-0.5">
              <Command className="size-2.5" />K
            </kbd>
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="relative inline-flex size-9 items-center justify-center rounded-full md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span
              className={cn(
                'absolute h-px w-4 bg-foreground transition-transform duration-300',
                open ? 'rotate-45' : '-translate-y-[3px]',
              )}
            />
            <span
              className={cn(
                'absolute h-px w-4 bg-foreground transition-transform duration-300',
                open ? '-rotate-45' : 'translate-y-[3px]',
              )}
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] bottom-0 bg-background md:hidden"
          >
            <div className="container-page flex h-full flex-col justify-between pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
              <ul className="divide-y divide-line border-y border-line">
                {[{ href: '/', label: 'Home', index: '00' }, ...nav].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={item.href}
                      className="flex items-baseline justify-between py-4 text-[2.5rem] leading-none font-medium tracking-[-0.04em]"
                    >
                      {item.label}
                      <span className="font-mono text-xs tracking-normal text-subtle">{item.index}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                <a href={`mailto:${site.email}`} className="link-underline">
                  {site.email}
                </a>
                <span>{site.location.city}, IN</span>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

/** Monogram: an "n" drawn as a pod inside a node frame. */
export function Mark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative inline-flex size-8 items-center justify-center rounded-[9px] border border-line-strong bg-surface',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none">
        <path d="M6 18V8.5a3.5 3.5 0 0 1 7 0V18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="18" cy="16.5" r="2" className="fill-accent" />
      </svg>
      <span className="absolute -top-px -right-px size-1.5 rounded-full bg-accent opacity-0 transition-opacity group-hover:opacity-100" />
    </span>
  )
}
