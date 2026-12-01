import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Rough token estimate used for `x-markdown-tokens` (≈4 chars per token). */
export function estimateTokens(text: string) {
  return Math.ceil(text.length / 4)
}

export function hostOf(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' }) {
  return new Date(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts })
}
