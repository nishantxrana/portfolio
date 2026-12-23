---
paths:
  - "**/*.tsx"
  - "app/globals.css"
  - "next.config.ts"
  - "scripts/make-photos.mjs"
---

# Speed and accessibility

- **Server first.** Only four components run in the browser: `index-nav`, `copy-email`, `search` and `search-panel`. Search downloads the first time someone opens it. Don't add `'use client'` for something CSS or HTML can do (`<details>`, popover, `:has()`, scroll-driven animation).
- **No new runtime dependency** without asking the owner. Say what it weighs and why nothing here does the job.
- **Photographs are prebuilt** AVIF files, so nothing is resized when a visitor arrives. The first picture loads at once; the rest wait until the page has loaded, and a phone never downloads a desktop crop. Tests check all three.
- **No layout shift.** Pictures have fixed frames, fonts come from `next/font`, and there are no skeletons.
- **Fonts:** Source Serif 4 is preloaded; italic and code load only where used. No other family.
- **Accessibility:** no axe violations on any page, at phone and desktop size. One `h1` per page, headings in order, visible focus, a name for every control. Diagrams describe themselves in words (`describeWorkflow`).
