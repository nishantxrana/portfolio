---
paths:
  - "components/**"
  - "app/**/*.tsx"
  - "app/globals.css"
---

# UI rules

- **Tokens only.** Colours come from the OKLCH tokens in `app/globals.css` (`bg-background`, `text-accent`, `border-line`, `oklch(var(--accent) / a)` in canvas code). No raw hex/rgb in components. Check contrast in **both** themes; the light-theme accents are darker on purpose.
- **Type scale.** Font sizes above body size come from the tokens in `app/globals.css` (`text-display` hero name, `text-headline` page/section titles, `text-article` long titles, `text-stat` big numbers, `text-title` card/list titles, `text-lede` intros). To change sizes, change the token, not a component. No `text-[clamp(...)]`, no `text-4xl`+ and no one-off sizes above 24px: a test enforces it.
- **Readable without JS.** Content is server-rendered and animation is progressive (`.reveal`, `.rise`, numbers rendered before they count up). Interactive basics work before hydration: the mobile menu is a native `popover`, and the theme toggle has an inline fallback in `themeScript`.
- **No fixed children in filtered parents.** Never put `position: fixed` content inside an element with `backdrop-filter`, `filter`, `transform`, `perspective` or `contain`. That element becomes the containing block and the fixed child collapses; this broke the mobile menu once. Use a sibling, a portal or the popover top layer.
- **Motion.** Respect `prefers-reduced-motion` (the CSS block in globals.css, `MotionConfig reducedMotion="user"`). One signature moment per section; nothing blocks content or LCP.
- **Hydration.** Client-only values (time, `matchMedia`, storage) go through `lib/use-hydrated.ts` or effects. Never branch render output on `typeof window`.
- **Responsive.** Test 320, 375, 768, 1024, 1440, 1920 and 2560. No horizontal overflow; grid children that hold wide content get `min-w-0`. Touch targets ≥ 40px. Fixed UI respects safe-area insets.
- **Accessibility.** WCAG 2.2 AA: one `h1` per page, labelled landmarks, visible focus. Purely decorative animated panels get `aria-hidden` + `data-decorative`.
- **Components.** Adapted from Motion Primitives and Watermelon UI; keep the credit comments. The shadcn CLI may add a bogus `cn` npm package and `from "cn"` imports: remove the package and import `cn` from `@/lib/utils`.
- **Heavy visuals.** The canvas and kubectl panel load as client islands after first paint and pause when off-screen.
