'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { MotionConfig } from 'motion/react'
import { haltScroll, initSmoothScroll, resetScroll } from '@/lib/smooth-scroll'

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => initSmoothScroll(), [])
  useScrollReset()
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

/**
 * New pages open at the top. Lenis keeps gliding toward its old target after a link is clicked
 * mid-scroll, which would undo Next's scroll-to-top (an article opened partway down). So: halt the
 * glide on any internal link click, and reset to the top when the path changes. Back/forward
 * (popstate) and #hash links keep their own position.
 */
function useScrollReset() {
  const pathname = usePathname()
  const first = useRef(true)
  const traversing = useRef(false)

  useEffect(() => {
    const onPop = () => {
      traversing.current = true
    }
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]')
      if (!a || a.getAttribute('target') === '_blank' || a.getAttribute('href')?.startsWith('#')) return
      haltScroll()
    }
    window.addEventListener('popstate', onPop)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (traversing.current) {
      traversing.current = false
      return
    }
    if (window.location.hash) return
    resetScroll()
  }, [pathname])
}
