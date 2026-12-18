import Lenis from 'lenis'

let lenis: Lenis | null = null

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Inertial smooth scrolling for fine pointers. Returns a cleanup fn. */
export function initSmoothScroll() {
  // Touch devices already have native momentum; Lenis only adds cost there.
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return () => {}

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    anchors: { offset: -80 },
  })

  let frame = 0
  const loop = (time: number) => {
    lenis?.raf(time)
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)

  return () => {
    cancelAnimationFrame(frame)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0)
  else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** Pause smooth scrolling while overlays are open. */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
}

/** Stop an inertial glide where it is (a link was clicked mid-scroll), so it can't carry into the next page. */
export function haltScroll() {
  if (lenis) lenis.scrollTo(lenis.animatedScroll, { immediate: true, force: true })
}

/** Jump to the top at once: used when a new page opens. */
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}
