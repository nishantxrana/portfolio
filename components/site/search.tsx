'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { OPEN_SEARCH } from '@/lib/nav'
import type { SearchEntry } from './search-panel'

// The panel (dialog and matcher) only downloads the first time someone searches.
const SearchPanel = dynamic(() => import('./search-panel').then((m) => m.SearchPanel), { ssr: false })

export function Search(props: { projects: SearchEntry[]; posts: SearchEntry[]; morePosts: number }) {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)

  useEffect(() => {
    const show = (v: boolean | ((o: boolean) => boolean)) => {
      setUsed(true)
      setOpen(v)
    }
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.('input, textarea, [contenteditable]')
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        show((o) => !o)
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        show(true)
      }
    }
    const onOpen = () => show(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_SEARCH, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_SEARCH, onOpen)
    }
  }, [])

  return used ? <SearchPanel open={open} onOpenChange={setOpen} {...props} /> : null
}

export function SearchButton({ className, onOpen }: { className?: string; onOpen?: () => void }) {
  return (
    <button
      type="button"
      className={className}
      aria-keyshortcuts="/ Control+K Meta+K"
      onClick={() => {
        onOpen?.()
        window.dispatchEvent(new Event(OPEN_SEARCH))
      }}
    >
      Search
    </button>
  )
}
