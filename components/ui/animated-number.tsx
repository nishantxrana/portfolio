'use client'

// Based on Motion Primitives "AnimatedNumber" (MIT). Changes: the final value is server-rendered
// (crawlers and no-JS readers see the real number), counting up starts when scrolled into view,
// and the motion component is created once instead of on every render.

import { useEffect, useLayoutEffect, useRef } from 'react'
import { motion, type SpringOptions, useInView, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { cn } from '@/lib/utils'
import { useHydrated } from '@/lib/use-hydrated'

export type AnimatedNumberProps = {
  value: number
  className?: string
  springOptions?: SpringOptions
}

const format = (n: number) => Math.round(n).toLocaleString('en-US')

export function AnimatedNumber({
  value,
  className,
  springOptions = { bounce: 0, duration: 1800 },
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduced = useReducedMotion()
  const hydrated = useHydrated()
  const spring = useSpring(value, springOptions)
  const display = useTransform(spring, format)

  // Before first paint after hydration: reset to 0 so the count-up can play.
  useLayoutEffect(() => {
    if (hydrated && !reduced) spring.jump(0)
  }, [hydrated, reduced, spring])

  useEffect(() => {
    if (hydrated && inView) spring.set(value)
  }, [hydrated, inView, spring, value])

  return (
    <motion.span ref={ref} className={cn('tabular-nums', className)}>
      {hydrated ? display : format(value)}
    </motion.span>
  )
}
