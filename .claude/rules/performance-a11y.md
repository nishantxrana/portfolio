---
paths:
  - "**/*.tsx"
  - "app/globals.css"
---

# Performance and accessibility budget

- **Small first-load JS on `/`.** Heavy client code (canvas, motion-heavy panels) is lazy and off the critical path. Prefer CSS (scroll-driven animations, `:has()`, popover) over JS for UI state.
- **No layout shift.** Fonts via `next/font`, images with explicit `width`/`height` (or aspect-ratio), static HTML with no skeletons.
- **Images.** dev.to cover images are served from their CDN (`unoptimized`); local images use `next/image`.
- **axe.** No serious or critical violations in the dark and light themes (`npm test` runs it). Decorative animated content gets `aria-hidden` + `data-decorative`.
- **Accessible names.** Every interactive control has one; icon-only buttons need `aria-label`.
