'use client'

// Adapted from Watermelon UI "Copy Confirm" (MIT, ui.watermelon.sh): icon morph on copy,
// restyled to this site's tokens and made accessible (live region, keyboard, no layout shift).

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CopyButton({
  value,
  label,
  className,
  children,
}: {
  value: string
  label: string
  className?: string
  children?: React.ReactNode
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${value}`
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className={cn(
        'group inline-flex items-center gap-3 rounded-full border border-line bg-surface py-1.5 pr-1.5 pl-4 text-sm transition-colors hover:border-line-strong',
        className,
      )}
    >
      {children}
      <span
        className={cn(
          'relative inline-flex h-8 min-w-[5.5rem] items-center justify-center gap-1.5 overflow-hidden rounded-full px-3 text-xs font-medium transition-colors duration-300',
          copied ? 'bg-accent text-accent-foreground' : 'bg-foreground text-background',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? 'done' : 'copy'}
            initial={{ opacity: 0, scale: 0.4, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.4, filter: 'blur(4px)' }}
            transition={{ type: 'spring', bounce: 0.3, duration: 0.4 }}
            className="inline-flex items-center gap-1.5"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </button>
  )
}
