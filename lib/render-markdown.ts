// Markdown → sanitized HTML for articles fetched from dev.to (lib/devto.ts).
// Same code styling as the MDX case studies (rehype-pretty-code, dual shiki theme).
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from 'rehype-sanitize'
import rehypeSlug from 'rehype-slug'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeStringify from 'rehype-stringify'
import type { Element, ElementContent, Root, RootContent } from 'hast'

export type TocItem = { id: string; title: string }
export type RenderedMarkdown = { html: string; toc: TocItem[]; wordCount: number }

/**
 * dev.to liquid tags ({% embed url %}, {% github repo %}, {% youtube id %}, …) have no meaning
 * outside dev.to. Turn them into plain links so the article (and its Markdown twin) still reads
 * well. Fenced code blocks are left untouched.
 */
export function cleanDevtoMarkdown(md: string): string {
  return (
    md
      .replace(/\r\n/g, '\n')
      // Posts written in dev.to's classic editor keep their Jekyll-style front matter in the body.
      .replace(/^﻿?\s*---\n[\s\S]*?\n---[ \t]*(\n|$)/, '')
      .split(/(^```[\s\S]*?^```)/m)
      .map((chunk, i) =>
        i % 2 === 1
          ? chunk
          : chunk
              .replace(/\{%\s*(\w+)\s+([^%]*?)\s*%\}/g, liquidToLink)
              // Active content never reaches the twin either (the HTML is sanitized separately).
              .replace(/<(script|style|iframe)\b[\s\S]*?<\/\1\s*>/gi, ''),
      )
      .join('')
      .trim()
  )
}

function liquidToLink(_: string, tag: string, rawArgs: string): string {
  const arg =
    rawArgs
      .trim()
      .replace(/^["']|["']$/g, '')
      .split(/\s+/)[0] ?? ''
  if (!arg) return ''
  if (/^https?:\/\//.test(arg)) return `<${arg}>`
  switch (tag.toLowerCase()) {
    case 'github':
      return `[${arg}](https://github.com/${arg})`
    case 'youtube':
      return `[YouTube video](https://www.youtube.com/watch?v=${encodeURIComponent(arg)})`
    case 'twitter':
    case 'tweet':
      return `[Post on X](https://x.com/i/status/${encodeURIComponent(arg)})`
    case 'codepen':
    case 'codesandbox':
    case 'stackblitz':
      return `[${tag} embed: ${arg}](${arg})`
    case 'link':
    case 'post':
      return `[${arg}](https://dev.to/${arg.replace(/^\//, '')})`
    default:
      return ''
  }
}

// GitHub-style sanitize schema, plus the attributes rehype-pretty-code needs on <code>.
const schema: SanitizeSchema = {
  ...defaultSchema,
  // Headings get ids from rehype-slug afterwards; keep them clean (no "user-content-" prefix).
  clobberPrefix: '',
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code ?? []), ['className', /^language-./] as [string, RegExp]],
    img: [...(defaultSchema.attributes?.img ?? []), 'loading', 'decoding'],
  },
}

function textOf(node: ElementContent | RootContent): string {
  if (node.type === 'text') return node.value
  if ('children' in node) return (node.children as ElementContent[]).map(textOf).join('')
  return ''
}

function walk(node: Root | Element, fn: (el: Element) => void) {
  for (const child of node.children) {
    if (child.type === 'element') {
      fn(child)
      walk(child, fn)
    }
  }
}

/** h2 table of contents, lazy images, and external links that open safely in a new tab. */
function rehypeArticle(toc: TocItem[], siteHost: string) {
  return () => (tree: Root) => {
    walk(tree, (el) => {
      if (el.tagName === 'h2' && typeof el.properties.id === 'string') {
        toc.push({ id: el.properties.id, title: textOf(el).trim() })
      }
      if (el.tagName === 'img') {
        el.properties.loading = 'lazy'
        el.properties.decoding = 'async'
      }
      if (el.tagName === 'a' && typeof el.properties.href === 'string') {
        try {
          const host = new URL(el.properties.href).host.replace(/^www\./, '')
          if (host && host !== siteHost) {
            el.properties.target = '_blank'
            el.properties.rel = ['noopener']
          }
        } catch {
          /* relative link: same site */
        }
      }
    })
  }
}

export async function renderMarkdown(markdown: string, siteUrl: string): Promise<RenderedMarkdown> {
  const toc: TocItem[] = []
  const siteHost = new URL(siteUrl).host.replace(/^www\./, '')
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, schema)
    .use(rehypeSlug)
    .use(rehypePrettyCode, { theme: { dark: 'github-dark-dimmed', light: 'github-light' }, keepBackground: false })
    .use(rehypeArticle(toc, siteHost))
    .use(rehypeStringify)
    .process(markdown)

  const wordCount = markdown
    .replace(/^```[\s\S]*?^```/gm, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return { html: String(file), toc, wordCount }
}
