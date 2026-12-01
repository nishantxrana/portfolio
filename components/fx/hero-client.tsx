'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { TextLoop } from '@/components/ui/text-loop'

// The canvas is pure decoration: load it after hydration so it never competes with LCP.
export const HeroCanvas = dynamic(() => import('./cluster-canvas').then((m) => m.ClusterCanvas), { ssr: false })

export function RoleLoop({ roles }: { roles: readonly string[] }) {
  return (
    <TextLoop
      interval={2.6}
      className="align-bottom"
      transition={{ type: 'spring', bounce: 0, duration: 0.6 }}
      variants={{
        initial: { y: '0.6em', opacity: 0, filter: 'blur(6px)' },
        animate: { y: 0, opacity: 1, filter: 'blur(0px)' },
        exit: { y: '-0.6em', opacity: 0, filter: 'blur(6px)' },
      }}
    >
      {roles.map((r) => (
        <span key={r}>{r}</span>
      ))}
    </TextLoop>
  )
}

/** Local time where I am; rendered after mount so prerendered HTML stays deterministic. */
export function LocalClock({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState<string | null>(null)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 15_000)
    return () => clearInterval(id)
  }, [timeZone])
  return (
    <time className="tabular-nums" suppressHydrationWarning>
      {time ?? '--:--'}
    </time>
  )
}
