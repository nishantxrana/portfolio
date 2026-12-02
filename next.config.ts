import type { NextConfig } from 'next'
import { execSync } from 'node:child_process'

const isDev = process.argv.includes('dev')
const isBuild = process.argv.includes('build')

// Build the content layer (content/** → .velite/) alongside `next dev` / `next build`.
async function buildContent() {
  if (process.env.VELITE_STARTED || !(isDev || isBuild)) return
  process.env.VELITE_STARTED = '1'
  const { build } = await import('velite')
  await build({ watch: isDev, clean: !isDev })
}

// Build metadata shown in the footer deploy card (real values from the deploy, never invented).
function gitSha() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return ''
  }
}
function gitBranch() {
  if (process.env.VERCEL_GIT_COMMIT_REF) return process.env.VERCEL_GIT_COMMIT_REF
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return ''
  }
}

/** First non-empty value among the given env keys, else ''. */
function pick(...keys: string[]) {
  for (const k of keys) {
    const v = process.env[k]?.trim()
    if (v) return v
  }
  return ''
}

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Same URL can serve HTML or Markdown (Accept negotiation in proxy.ts).
  { key: 'Vary', value: 'Accept' },
]

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Dev only: let a phone on the same Wi-Fi (http://192.168.x.x:3000) load dev assets, or React
  // never hydrates there and nothing interactive works. Ignored by `next build` / production.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*', '*.local'],
  env: {
    // Optional overrides for content/site.ts (read from .env / Vercel env at build time).
    // Empty string = use the default in content/site.ts. Legacy VITE_* keys from v2 still work.
    SITE_NAME: pick('SITE_NAME', 'VITE_NAME'),
    SITE_ROLE: pick('SITE_ROLE'),
    SITE_TAGLINE: pick('SITE_TAGLINE'),
    SITE_URL: pick('SITE_URL', 'VITE_SITE_URL'),
    SITE_EMAIL: pick('SITE_EMAIL', 'VITE_EMAIL'),
    SITE_LOCATION: pick('SITE_LOCATION', 'VITE_LOCATION'),
    SITE_AVAILABILITY: pick('SITE_AVAILABILITY', 'VITE_AVAILABILITY'),
    SITE_GITHUB_URL: pick('SITE_GITHUB_URL', 'VITE_GITHUB_URL'),
    SITE_LINKEDIN_URL: pick('SITE_LINKEDIN_URL', 'VITE_LINKEDIN_URL'),
    SITE_X_URL: pick('SITE_X_URL', 'VITE_TWITTER_URL'),
    // Résumé PDF link (e.g. a Google Drive share URL). The only source of the PDF; empty = the
    // résumé buttons show as unavailable.
    SITE_RESUME_URL: pick('SITE_RESUME_URL', 'VITE_RESUME_URL'),
    SITE_SHOW_EXPERIENCE: pick('SITE_SHOW_EXPERIENCE', 'VITE_SHOW_EXPERIENCE'),
    SITE_SHOW_PROJECTS: pick('SITE_SHOW_PROJECTS', 'VITE_SHOW_PROJECTS'),
    SITE_SHOW_SKILLS: pick('SITE_SHOW_SKILLS', 'VITE_SHOW_SKILLS'),
    SITE_SHOW_CREDENTIALS: pick('SITE_SHOW_CREDENTIALS', 'VITE_SHOW_CERTIFICATIONS'),
    // Writing: dev.to username whose published articles appear under /writing (empty = off).
    DEVTO_USERNAME: pick('DEVTO_USERNAME'),
    // "1" = use the sample articles in lib/devto-fixture.ts (test builds). Never set in production.
    DEVTO_FIXTURE: pick('DEVTO_FIXTURE'),
    BUILD_SHA: gitSha(),
    BUILD_BRANCH: gitBranch(),
    BUILD_TIME: new Date().toISOString(),
    BUILD_ENV: process.env.VERCEL_ENV ?? (isDev ? 'development' : 'local'),
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default async function config(): Promise<NextConfig> {
  await buildContent()
  return nextConfig
}
