import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge the type tokens from app/globals.css, or it mistakes `text-title` for a colour.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        { text: ['name', 'headline', 'article', 'title', 'item', 'lead', 'body', 'small', 'note', 'fine'] },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Rough token estimate used for `x-markdown-tokens` (≈4 chars per token). */
export function estimateTokens(text: string) {
  return Math.ceil(text.length / 4)
}

/** Curly apostrophes and quotes for plain strings shown on the page (MDX bodies get them from Velite). */
export function curly(text: string) {
  return text
    .replace(/(\w)'(\w)/g, '$1’$2')
    .replace(/(^|[\s(])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')
}

export function hostOf(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' }) {
  return new Date(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts })
}
