import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** The mark from app/icon.svg on a full square: iOS rounds the corners itself. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#22271f',
      }}
    >
      <svg width="150" height="150" viewBox="0 0 32 32">
        <path
          d="M7.5 23.5V12.75a4.9 4.9 0 0 1 9.8 0V23.5"
          fill="none"
          stroke="#fff"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <circle cx="24" cy="21.7" r="3.3" fill="#e07a6e" />
      </svg>
    </div>,
    size,
  )
}
