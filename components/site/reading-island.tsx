'use client'

// Adapted from Watermelon UI "Scroll Island" (MIT, ui.watermelon.sh): a floating island with
// reading progress that expands into a table of contents. Reworked to track window scroll,
// highlight the active section, use real headings from the article, and be keyboard-accessible.

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface IslandHeading {
  id: string
  title: string
}

export function ReadingIsland({ title, headings }: { title: string; headings: IslandHeading[] }) {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('[data-article]')
    if (!article) return
    let raf = 0
    const update = () => {
      raf = 0
      const rect = article.getBoundingClientRect()
      const total = rect.height - window.innerHeight * 0.6
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)))
      setProgress(p)
      setVisible(rect.top < window.innerHeight * 0.3 && rect.bottom > window.innerHeight * 0.5)
      let current: string | null = null
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) current = h.id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [headings])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (headings.length < 2) return null
  const r = 7
  const c = 2 * Math.PI * r

  return (
    <MotionConfig transition={{ type: 'spring', bounce: 0.18, duration: 0.55 }}>
      <AnimatePresence>
        {visible && (
          <motion.nav
            aria-label="On this page"
            initial={{ y: -24, opacity: 0, filter: 'blur(6px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -24, opacity: 0, filter: 'blur(6px)' }}
            className="fixed inset-x-0 top-[calc(4.75rem+env(safe-area-inset-top))] z-40 flex justify-center px-4"
          >
            <motion.div
              layout
              style={{ borderRadius: 22 }}
              className="w-full max-w-sm overflow-hidden border border-line bg-surface/90 shadow-[0_18px_40px_-20px_oklch(0_0_0/0.5)] backdrop-blur-xl"
            >
              <motion.button
                layout="position"
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left"
              >
                <svg viewBox="0 0 18 18" className="size-[18px] shrink-0 -rotate-90" aria-hidden="true">
                  <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2" className="stroke-line" />
                  <circle
                    cx="9"
                    cy="9"
                    r={r}
                    fill="none"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="stroke-accent"
                    strokeDasharray={c}
                    strokeDashoffset={c * (1 - progress)}
                  />
                </svg>
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                  {headings.find((h) => h.id === active)?.title ?? title}
                </span>
                <span className="font-mono text-[11px] text-subtle tabular-nums">{Math.round(progress * 100)}%</span>
                <ChevronDown className={cn('size-4 text-subtle transition-transform', open && 'rotate-180')} />
              </motion.button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.ol
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-line px-2 py-2"
                  >
                    {headings.map((h, i) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          onClick={() => setOpen(false)}
                          className={cn(
                            'flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] transition-colors hover:bg-muted',
                            active === h.id ? 'text-foreground' : 'text-muted-foreground',
                          )}
                        >
                          <span
                            className={cn('font-mono text-[10px]', active === h.id ? 'text-accent' : 'text-subtle')}
                          >
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {h.title}
                        </a>
                      </li>
                    ))}
                  </motion.ol>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
