import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { site } from '@/content/site'
import { hostOf } from '@/lib/utils'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

const fonts = Promise.all([
  readFile(join(process.cwd(), 'assets/fonts/Geist-SemiBold.ttf')),
  readFile(join(process.cwd(), 'assets/fonts/GeistMono-Regular.ttf')),
])

const C = {
  bg: '#0b0c10',
  fg: '#eef0f4',
  muted: '#9aa0ad',
  subtle: '#6b7180',
  line: '#24262d',
  accent: '#34d399',
}

/** Shared Open Graph card in the site's "technical drawing" style. */
export async function renderOg({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const [sans, mono] = await fonts
  const big = title.length < 22
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: C.bg,
        backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
        backgroundSize: '64px 64px',
        padding: 64,
        color: C.fg,
        fontFamily: 'Geist',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'Geist Mono',
          fontSize: 22,
          color: C.subtle,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 14, height: 14, borderRadius: 99, background: C.accent }} />
          <span style={{ color: C.muted }}>{eyebrow}</span>
        </div>
        <span>{hostOf(site.url)}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: big ? 120 : 76, lineHeight: 0.95, letterSpacing: big ? -5 : -3, maxWidth: 1040 }}>
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 28,
              fontSize: 30,
              lineHeight: 1.35,
              color: C.muted,
              maxWidth: 960,
              fontFamily: 'Geist Mono',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: `1px solid ${C.line}`,
          paddingTop: 28,
          fontFamily: 'Geist Mono',
          fontSize: 22,
        }}
      >
        <span style={{ color: C.fg }}>{site.name}</span>
        <span style={{ color: C.accent }}>{site.tagline}</span>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: 'Geist', data: sans, weight: 600, style: 'normal' },
        { name: 'Geist Mono', data: mono, weight: 400, style: 'normal' },
      ],
    },
  )
}
