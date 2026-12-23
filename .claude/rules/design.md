---
paths:
  - "components/**"
  - "app/**/*.tsx"
  - "app/globals.css"
  - "lib/nav.ts"
  - "lib/photos.ts"
  - "lib/tones.ts"
  - "lib/workflow.ts"
  - "lib/og.tsx"
  - "content/photos.json"
---

# Design rules

The owner chose this design after rejecting many others. **Keep it.** Change how it looks only when the owner asks for that change, and then change only that. Most rules here are checked by `tests/design.spec.ts`; if a test fails, fix the page, never the test.

## What the design is

A well-set book about one person. Serif text on white, one picture beside it, an index that always shows where you are.

- **Three columns on wide screens (≥ 1160px):** index on the left, text (max 600px) in the middle, picture on the right. Articles have no picture, so code gets more room.
- **Phones and tablets:** one column. The picture sits above its part of the text, and the index becomes a bar at the bottom (thumb reach) that opens a sheet.
- **The dot** marks where you are, and nothing else. The picture always matches the part being read.
- **Projects are shown by their workflow diagram.** Never a screenshot of the product. Everything else has a photograph.
- **Professional and calm.** The personality comes from the writing and the photographs.

## Never bring back

The owner has already rejected each of these:

- A dark theme or theme toggle. There is one light theme (`color-scheme: only light`).
- Effects for show: 3D, canvas scenes, glow, gradients, particles, spotlights, count-up numbers, text that types or rotates, fade-ins on scroll.
- Smooth-scroll libraries, animation libraries, component kits (shadcn and similar), icon packs.
- Terminal or `kubectl` styling, monospace labels, ALL-CAPS labels above headings, section numbers (01, 02), chips and pills, decorative arrows.
- Product screenshots, cartoon illustrations, a photo of the owner, anything that looks like a company's marketing site.

## Using the pieces

| I need | Use | Not |
| --- | --- | --- |
| A page | `PageShell` (index, text, picture, footer) + `PageHeader` | A new layout |
| A colour | The tokens in `app/globals.css`: `ink`, `soft`, `line`, `wash`, `moss` (actions), `rose` (taglines only), `dot` (position only) | Hex, rgb or Tailwind's palette |
| A text size | `text-name`, `-article`, `-headline`, `-title`, `-lead`, `-item`, `-body`, `-small`, `-note`, `-fine` | `text-sm`, `text-2xl`, `text-[17px]` |
| A button or link-like button | `.btn`, `.btn-solid` (one per group), `.text-button` | New button styles |
| A list of things | `.rows` with ruled lines | Cards |
| A photograph | `<Photo>` through `Plate` + `InlinePicture`, id from `content/photos.json` | `<img>`, stock photos |
| A diagram | `<Workflow project>`; it draws the project's `architecture` data | Hand-drawn SVG or an image |
| A menu entry | `sitePages` in `lib/nav.ts` (feeds the index, the sheet and search) | Links added by hand |
| A diagram colour | `lib/tones.ts`; neighbours by `order` must differ | A new colour in a component |

To change a size or colour everywhere, change the token, not the components.

## Adding or changing a photograph

1. It must be public domain or CC0, from a museum or library, with its source page recorded. Match the set: hand-coloured photographs of India from the 1890s, calm, no crowds, no colonial memorials or battle sites. Show it to the owner first.
2. Add an entry to `content/photos.json` (caption, alt, credit, source, download, crop).
3. `npm run photos -- <id>` builds the crops into `public/photos/`. Look at both crops and adjust `crop`.
4. Use the id in `homePictures()` (`components/sections/home.tsx`) or in the page's `pictures`.
5. Removing one: delete its entry and its files (a test finds leftovers).

## Workflow diagrams

- `col` is the step (0–3, top to bottom), `row` the lane (0–2, left to right). Start with the `client` node.
- Label ≤ 18 characters, sub ≤ 28, edge label ≤ 15, in sentence case. The build stops if a line would run behind a box, and a test fails if text leaves its box.
- `kind`: `client` (white, where it starts), `service`, `data`, `security` (all filled), `external` (dashed, someone else's service).

## How it must behave

- **Works without JavaScript:** text, links, pictures, the phone sheet (native popover) and "Why and how I built it" (`<details>`).
- **Motion only answers the reader:** the dot travels, the picture cross-fades, the sheet slides. All of it stops under `prefers-reduced-motion`.
- **Direct links open in place.** Opening `/#writing` goes straight there; smooth scrolling starts only after the page has settled (`html[data-smooth]`, set in `index-nav.tsx`). Never put `scroll-behavior: smooth` on plain `html`: late fonts then push the title off its mark.
- **Kept pages.** Next keeps the last few pages in the document, hidden (React Activity). So: look elements up inside the current `.page`, never with `document.querySelector` or `getElementById`; clean up in effects; in tests filter by `visible: true`. `useIdsOnlyWhileVisible` in `index-nav.tsx` stops two pages answering to the same `#id`. Don't remove it.
- **Nothing `position: fixed` inside an element with `backdrop-filter`, `filter` or `transform`.** The sheet is a sibling of the bar for this reason.
- **Hydration:** never branch on `typeof window` while rendering; read client-only values in effects.
- **Check** 320, 390, 768, 1160, 1440 and 1920px. Nothing scrolls sideways, tap targets ≥ 44px, text ≥ 14px.

## Words on the page

Plain, first person, sentence case. Short sentences. Say what a thing does, not how impressive it is. No middle dots, no em dashes, no slogans, no invented facts. Buttons say what happens ("Read my résumé", "Copy my email").
