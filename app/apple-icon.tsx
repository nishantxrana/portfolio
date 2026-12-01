import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0b0c10',
      }}
    >
      <svg width="120" height="120" viewBox="0 0 32 32">
        <path
          d="M9 23V12.5a4.5 4.5 0 0 1 9 0V23"
          fill="none"
          stroke="#eef0f4"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="23.5" cy="21" r="2.6" fill="#34d399" />
      </svg>
    </div>,
    size,
  )
}
