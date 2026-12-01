import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
import { site } from '@/content/site'
import { getPosts, projects } from '@/lib/content'
import { Header } from '@/components/site/header'
import { Footer } from '@/components/site/footer'
import { Providers } from '@/components/site/providers'
import { CommandMenu } from '@/components/site/command-menu'
import { themeScript } from '@/components/site/theme'
import './globals.css'

const sans = Geist({ variable: '--font-geist-sans', subsets: ['latin'], display: 'swap' })
const mono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'], display: 'swap' })
const serif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
})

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
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b0c10' },
    { media: '(prefers-color-scheme: light)', color: '#fafbfc' },
  ],
  colorScheme: 'dark light',
  viewportFit: 'cover',
}

/** Command menu lists only the latest posts; the full list is one click away at /writing. */
const MENU_POSTS = 20

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const posts = await getPosts()
  const hasWriting = posts.length > 0
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable summary" />
      </head>
      <body className="min-h-dvh overflow-x-clip">
        <a
          href="#main"
          className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>
          <Header showWriting={hasWriting} />
          <CommandMenu
            projects={projects.map((p) => ({ title: p.title, href: p.url, summary: p.summary }))}
            posts={posts.slice(0, MENU_POSTS).map((p) => ({ title: p.title, href: p.url, summary: p.summary }))}
            morePosts={Math.max(0, posts.length - MENU_POSTS)}
          />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer showWriting={hasWriting} />
        </Providers>
        <div className="grain pointer-events-none fixed inset-0 z-[90]" aria-hidden="true" />
      </body>
    </html>
  )
}
