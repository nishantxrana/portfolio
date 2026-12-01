'use client'

import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { initSmoothScroll } from '@/lib/smooth-scroll'

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => initSmoothScroll(), [])
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
