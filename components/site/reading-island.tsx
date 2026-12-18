'use client'

// Adapted from Watermelon UI "Scroll Island" (MIT, ui.watermelon.sh): a floating island with
// reading progress that expands into a table of contents. Reworked to track window scroll,
// highlight the active section, use real headings from the article, and be keyboard-accessible.
//
// Performance: the progress ring and percentage are written straight to the DOM from one rAF per
// scroll (no React render per frame), and open/close is a CSS grid-rows transition on transform-
// and opacity-friendly properties. No layout animation or filter blur, which made it stutter.

import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface IslandHeading {
  id: string
  title: string
}

const R = 7
const C = 2 * Math.PI * R

export function ReadingIsland({ title, headings }: { title: string; headings: IslandHeading[] }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const ring = useRef<SVGCircleElement>(null)
  const pct = useRef<HTMLSpanElement>(null)
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('[data-article]')
    if (!article) return
    let raf = 0
    const update = () => {
      raf = 0
      const rect = article.getBoundingClientRect()
      const total = rect.height - window.innerHeight * 0.6
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)))
      ring.current?.setAttribute('stroke-dashoffset', String(C * (1 - p)))
      if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`
      const show = rect.top < window.innerHeight * 0.3 && rect.bottom > window.innerHeight * 0.5
      setVisible(show)
      if (!show) setOpen(false)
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
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (headings.length < 2) return null

  return (
    <nav
      ref={root}
      aria-label="On this page"
      inert={!visible}
      data-visible={visible}
      className={cn(
        'fixed inset-x-0 top-[calc(4.75rem+env(safe-area-inset-top))] z-40 flex justify-center px-4',
        'transition-[opacity,translate] duration-300 ease-out',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0',
      )}
    >
      <div
        className={cn(
          // Frosted glass: translucent fill + blur + saturation, a hairline edge and a top highlight so
          // it reads on both themes (light needs the darker edge and shadow to separate from white).
          'w-full max-w-sm overflow-hidden rounded-[22px] backdrop-blur-2xl backdrop-saturate-[1.8]',
          'border border-foreground/10 bg-surface/70 shadow-[0_18px_40px_-18px_oklch(0_0_0/0.28),inset_0_1px_0_oklch(1_0_0/0.7)]',
          'dark:shadow-[0_18px_40px_-18px_oklch(0_0_0/0.6),inset_0_1px_0_oklch(1_0_0/0.06)]',
        )}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="reading-island-toc"
          className="flex w-full items-center gap-3 px-4 py-2.5 text-left"
        >
          <svg viewBox="0 0 18 18" className="size-[18px] shrink-0 -rotate-90" aria-hidden="true">
            <circle cx="9" cy="9" r={R} fill="none" strokeWidth="2" className="stroke-line" />
            <circle
              ref={ring}
              cx="9"
              cy="9"
              r={R}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              className="stroke-accent"
              strokeDasharray={C}
              strokeDashoffset={C}
            />
          </svg>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
            {headings.find((h) => h.id === active)?.title ?? title}
          </span>
          <span ref={pct} className="font-mono text-[11px] text-subtle tabular-nums">
            0%
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn('size-4 text-subtle transition-transform duration-300', open && 'rotate-180')}
          />
        </button>
        <div
          id="reading-island-toc"
          inert={!open}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <ol className="max-h-[60vh] overflow-y-auto border-t border-line px-2 py-2" data-lenis-prevent>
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
                    <span className={cn('font-mono text-[10px]', active === h.id ? 'text-accent' : 'text-subtle')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {h.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </nav>
  )
}
