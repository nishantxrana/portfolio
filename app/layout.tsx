import type { Metadata, Viewport } from 'next'
import { Source_Code_Pro, Source_Serif_4 } from 'next/font/google'
import { site } from '@/content/site'
import { getPosts, projects } from '@/lib/content'
import { Search } from '@/components/site/search'
import './globals.css'

// One family for everything. Italic (project taglines) and code load only where they're used.
const serif = Source_Serif_4({ variable: '--font-source-serif', subsets: ['latin'], axes: ['opsz'] })
const italic = Source_Serif_4({
  variable: '--font-source-serif-italic',
  subsets: ['latin'],
  weight: '400', // one plain cut: a tenth of the variable file
  style: 'italic',
  preload: false,
})
const code = Source_Code_Pro({ variable: '--font-source-code', subsets: ['latin'], preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.role}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    'DevOps engineer',
    'Cloud engineer',
    'Azure',
    'AKS',
    'Kubernetes',
    'Terraform',
    'Helm',
    'CI/CD',
    'Azure OpenAI',
    site.name,
  ],
  alternates: {
    canonical: '/',
    types: { 'text/markdown': '/index.md', 'application/rss+xml': '/rss.xml' },
  },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: site.locale,
    url: site.url,
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  twitter: { card: 'summary_large_image', title: `${site.name} — ${site.role}`, description: site.description },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'only light',
  viewportFit: 'cover',
}

/** Search lists only the latest posts; the full list is one click away at /writing. */
const SEARCH_POSTS = 20

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const posts = await getPosts()
  return (
    // data-scroll-behavior: Next turns smooth scrolling off while it changes page, so pages open at the top.
    <html lang="en" className={`${serif.variable} ${italic.variable} ${code.variable}`} data-scroll-behavior="smooth">
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable summary" />
      </head>
      <body>
        <a
          href="#main"
          className="no-print sr-only z-50 rounded-md bg-ink px-4 py-2 text-note font-semibold text-paper hover:text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        {children}
        <Search
          projects={projects.map((p) => ({
            title: p.title,
            href: p.url,
            keywords: `${p.tagline} ${p.stack.join(' ')}`,
          }))}
          posts={posts
            .slice(0, SEARCH_POSTS)
            .map((p) => ({ title: p.title, href: p.url, keywords: `${p.summary} ${p.tags.join(' ')}` }))}
          morePosts={Math.max(0, posts.length - SEARCH_POSTS)}
        />
      </body>
    </html>
  )
}
