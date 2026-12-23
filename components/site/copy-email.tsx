'use client'

import { useState } from 'react'
import { site } from '@/content/site'
import { cn } from '@/lib/utils'

/** Copies the address and says so in place. Both labels share one cell, so nothing moves. */
export function CopyEmail({ className }: { className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email)
      setState('copied')
    } catch {
      setState('failed')
      window.location.assign(`mailto:${site.email}`)
    }
    setTimeout(() => setState('idle'), 2400)
  }

  return (
    <button type="button" onClick={copy} className={className}>
      <span className="grid text-left *:[grid-area:1/1]">
        <span className={cn(state === 'copied' && 'invisible')}>Copy my email</span>
        <span className={cn(state !== 'copied' && 'invisible')} aria-hidden="true">
          Email copied
        </span>
      </span>
      <span className="sr-only" role="status">
        {state === 'copied' ? `${site.email} copied` : ''}
      </span>
    </button>
  )
}
