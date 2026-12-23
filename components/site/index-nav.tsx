'use client'

// The index beside the page: where you are (the dot), what else is here, and the way to it.
// On phones the same list opens from a bar at the bottom. It works before and without JavaScript:
// links are plain anchors, the sheet is a native popover and the first dot is server-rendered.

import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { IndexItem, PageLink } from '@/lib/nav'
import { cn } from '@/lib/utils'
import { CopyEmail } from './copy-email'
import { SearchButton } from './search'

export interface IndexNavProps {
  name: string
  items: IndexItem[]
  /** Id of the entry the page opens on. */
  current: string
  /** Other pages, listed under the index (home page, where the index itself is all sections). */
  pages?: PageLink[]
  /** Hide the name while the big one is on screen (home page). */
  quietName?: boolean
}

const SHEET = 'contents'

/**
 * Next keeps the last few pages in the document, hidden (React Activity), so ids like #contents or
 * #projects can exist twice, and links or the sheet's button would act on the hidden copy. A page
 * therefore gives up its ids while it's hidden and takes them back when it returns.
 */
function useIdsOnlyWhileVisible(inside: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = inside.current?.closest('.page')
    page?.querySelectorAll('[data-parked-id]').forEach((el) => {
      el.id = el.getAttribute('data-parked-id')!
      el.removeAttribute('data-parked-id')
    })
    return () =>
      page?.querySelectorAll('[id]').forEach((el) => {
        el.setAttribute('data-parked-id', el.id)
        el.removeAttribute('id')
      })
  }, [inside])
}

export function IndexNav({ name, items, current, pages = [], quietName = false }: IndexNavProps) {
  const [active, setActive] = useState(current)
  const [scrolled, setScrolled] = useState(false)
  const rail = useRef<HTMLElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const landed = useRef(false)
  const jump = useRef({ held: false, settled: false, at: 0, timer: 0 })

  useIdsOnlyWhileVisible(rail)
  /** Everything below looks inside this page only: a hidden one may be in the document too. */
  const inPage = useCallback(
    <E extends HTMLElement>(selector: string) => [
      ...(rail.current?.closest('.page')?.querySelectorAll<E>(selector) ?? []),
    ],
    [],
  )

  // Entries that are places on this page, in reading order.
  const spots = useMemo(
    () =>
      items.flatMap((i) => [...(i.href ? [] : [{ id: i.id, firstChild: i.children?.[0]?.id }]), ...(i.children ?? [])]),
    [items],
  )

  /** Put the travelling dot next to the current entry, in the rail and in the sheet. */
  const placeDots = useCallback(() => {
    for (const list of inPage('[data-index]')) {
      const link = list.querySelector<HTMLElement>('a[aria-current]')
      const box = list.getBoundingClientRect()
      if (!link || !box.height) continue
      const at = link.getBoundingClientRect()
      list.style.setProperty('--y', `${at.top - box.top + at.height / 2}px`)
      if (!('live' in list.dataset)) requestAnimationFrame(() => (list.dataset.live = ''))
      // A long index scrolls by itself so the current entry stays in view.
      const scroller = list.closest<HTMLElement>('.rail')
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 1) {
        const view = scroller.getBoundingClientRect()
        if (at.top < view.top + 80 || at.bottom > view.bottom - 80)
          scroller.scrollTop += at.top - view.top - view.height / 2
      }
    }
  }, [inPage])

  useEffect(() => {
    const read = () => {
      setScrolled(window.scrollY > 150)
      if (jump.current.held) return
      let now = current
      // At the very top you're at the start of the page, however short its opening is.
      if (window.scrollY < 40) return setActive(current)
      const line = window.innerHeight * 0.42
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity
      for (const s of spots) if (top(s.id) < line) now = s.id
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (atEnd && window.scrollY > 0 && spots.length) now = spots.at(-1)!.id
      // Scrolling into a section with its own entries means reading the first of them.
      const spot = spots.find((s) => s.id === now)
      if (spot && 'firstChild' in spot && spot.firstChild) now = spot.firstChild
      setActive(now)
    }
    let frame = 0
    const onScroll = () => {
      // The jump has arrived and this is a new scroll: follow the reader again.
      if (jump.current.settled) jump.current = { ...jump.current, held: false, settled: false }
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          read()
        })
    }
    const settle = () => {
      if (jump.current.held) jump.current.settled = true
    }
    let moved = false
    const release = () => {
      moved = true
      jump.current.held = false
    }
    // Fires for the back button and also for ordinary #links; only the first should re-read the page.
    const onPop = () => {
      if (performance.now() - jump.current.at < 300) return
      release()
      setTimeout(read, 60)
    }
    const onResize = () => {
      read()
      placeDots()
    }
    const passive = { passive: true } as const
    window.addEventListener('scroll', onScroll, passive)
    window.addEventListener('scrollend', settle)
    window.addEventListener('resize', onResize)
    window.addEventListener('popstate', onPop)
    window.addEventListener('wheel', release, passive)
    window.addEventListener('touchmove', release, passive)
    window.addEventListener('keydown', release)
    read()
    // Opened on a #part: fonts arriving can shift the text, so keep its title in place until the page
    // has settled or the reader moves. Only then do jumps start to glide (html[data-smooth]).
    const land = () => {
      if (landed.current || moved || jump.current.at || !location.hash) return
      const id = CSS.escape(decodeURIComponent(location.hash.slice(1)))
      inPage(`#${id}`)[0]?.scrollIntoView({ behavior: 'instant' })
    }
    document.fonts.addEventListener('loadingdone', land)
    document.fonts.ready.then(() => {
      land()
      placeDots()
      document.documentElement.dataset.smooth = ''
    })
    const settled = window.setTimeout(() => (landed.current = true), 2500)
    return () => {
      release()
      clearTimeout(settled)
      document.fonts.removeEventListener('loadingdone', land)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', settle)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchmove', release)
      window.removeEventListener('keydown', release)
    }
  }, [current, inPage, placeDots, spots])

  // Follow the reader: move the dot and show the picture for this part.
  useEffect(() => {
    placeDots()
    const plates = inPage('[data-plate]')
    const match = plates.find((p) => p.dataset.plate!.split(' ').includes(active))
    if (match) for (const p of plates) p.toggleAttribute('data-on', p === match)
  }, [active, inPage, placeDots])

  // Once the page has loaded, let the other pictures download so they're ready when needed.
  useEffect(() => {
    const allow = () => inPage('.plate-stack[data-wait]').forEach((el) => el.removeAttribute('data-wait'))
    const soon = () => setTimeout(allow, 400)
    if (document.readyState === 'complete') soon()
    else window.addEventListener('load', soon, { once: true })
    return () => window.removeEventListener('load', soon)
  }, [inPage])

  useEffect(() => {
    const el = sheet.current
    el?.addEventListener('toggle', placeDots)
    return () => el?.removeEventListener('toggle', placeDots)
  }, [placeDots])

  const close = () => sheet.current?.matches(':popover-open') && sheet.current.hidePopover()

  /** Go straight there: the dot and the picture don't flicker through everything in between. */
  const onJump = (id: string) => {
    close()
    // It may be in the part of a long list that isn't shown yet.
    inPage<HTMLDetailsElement>('.show-more:not([open])').forEach((d) => {
      if (d.querySelector(`#${CSS.escape(id)}`)) d.open = true
    })
    const j = jump.current
    clearTimeout(j.timer)
    jump.current = {
      held: true,
      settled: false,
      at: performance.now(),
      timer: window.setTimeout(() => {
        if (jump.current.held) jump.current.settled = true
      }, 1500),
    }
    setActive(id)
  }

  const parent = items.find((i) => i.children?.some((c) => c.id === active))
  const here =
    parent?.children?.find((c) => c.id === active)?.label ?? items.find((i) => i.id === active)?.label ?? name

  const list = (
    <ul className="index-list" data-index>
      <li className="index-dot" aria-hidden="true" role="presentation" />
      {items.map((item) => (
        <li key={item.id}>
          <Entry item={item} active={active} open={parent?.id === item.id} onJump={onJump} onLeave={close} />
          {item.children && (
            <ul>
              {item.children.map((c) => (
                <li key={c.id}>
                  <Entry item={c} active={active} onJump={onJump} onLeave={close} />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )

  const more = pages.length > 0 && (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {pages.map((p) => (
        <li key={p.href}>
          <Link href={p.href} onClick={close}>
            {p.label}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <nav ref={rail} className="rail" aria-label="Contents">
        <Link
          href="/"
          onClick={(e) => {
            // Already home: go back up instead of loading the page again.
            if (!quietName) return
            e.preventDefault()
            window.scrollTo({ top: 0 })
          }}
          className={cn(
            'mb-5 text-item font-semibold no-underline transition-[opacity,visibility] duration-250',
            quietName && !scrolled && 'invisible opacity-0',
          )}
        >
          {name}
        </Link>
        {list}
        <div className="mt-auto grid justify-items-start gap-1.5 pt-8 text-note">
          {more}
          <CopyEmail className="text-button" />
          <SearchButton className="text-button" />
        </div>
      </nav>

      <div className="bar">
        <button type="button" popoverTarget={SHEET}>
          <span className="size-[11px] shrink-0 rounded-full bg-dot" aria-hidden="true" />
          <span className="sr-only">You are at</span>
          <span className="min-w-0 flex-1 truncate font-semibold">
            {quietName && parent ? `${parent.label}: ${here}` : here}
          </span>
          <span className="text-soft underline decoration-line underline-offset-4">Contents</span>
        </button>
      </div>

      {/* A sibling of the bar, never inside it: the bar's backdrop-filter would trap it. */}
      <div ref={sheet} id={SHEET} popover="auto" className="sheet" role="dialog" aria-label="Contents">
        <div className="mb-2 flex items-center justify-between">
          <Link href="/" onClick={close} className="text-item font-semibold no-underline">
            {name}
          </Link>
          <button
            type="button"
            popoverTarget={SHEET}
            popoverTargetAction="hide"
            className="text-button -mr-2 min-h-11 px-2 text-small text-soft"
          >
            Close
          </button>
        </div>
        {list}
        <div className="mt-4 grid gap-4 border-t border-line pt-4 text-body">
          {more && <div className="[&_a]:inline-block [&_a]:py-1.5 [&_ul]:gap-x-6">{more}</div>}
          <div className="flex flex-wrap gap-3">
            <CopyEmail className="btn btn-solid flex-1" />
            <SearchButton className="btn flex-1" onOpen={close} />
          </div>
        </div>
      </div>
    </>
  )
}

function Entry({
  item,
  active,
  open,
  onJump,
  onLeave,
}: {
  item: { id: string; label: string; href?: string }
  active: string
  open?: boolean
  onJump: (id: string) => void
  onLeave: () => void
}) {
  const state = { 'data-open': open ? '' : undefined }
  if (item.href)
    return (
      <Link href={item.href} {...state} aria-current={item.id === active ? 'page' : undefined} onClick={onLeave}>
        {item.label}
      </Link>
    )
  return (
    <a
      href={`#${item.id}`}
      {...state}
      aria-current={item.id === active ? 'location' : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        onJump(item.id)
      }}
    >
      {item.label}
    </a>
  )
}
