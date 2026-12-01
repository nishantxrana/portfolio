<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules

- **Content is the single source of truth.** Edit `content/` (site.ts, resume.ts, MDX). HTML, Markdown twins (`lib/markdown.ts`), JSON-LD (`lib/jsonld.ts`), `llms.txt`, résumé PDF/JSON and the MCP server all derive from it. When you add or reshape a content field, update every derived output that should carry it.
- **Facts only.** Résumé claims and case studies must match the source (résumé, project READMEs). Never invent metrics, dates or chart data.
- **Everything prerenders.** Pages export `ensureStatic = 'navigation'`. Don't read `cookies()`/`headers()`/`Date.now()` in server components; client-only values (clock, reduced motion) go through effects or `lib/use-hydrated.ts` to keep hydration deterministic.
- **Content must be readable without JS.** Animations are progressive: CSS scroll-driven `.reveal`, `.rise`, and numbers that are server-rendered before counting up.
- **Agent contract:** keep `proxy.ts` negotiation (`.md` suffix and `Accept: text/markdown` → `/md/...`), the `<link rel="alternate" type="text/markdown">` on each page, and the `/llms.txt` index in sync when adding a route. `npm test` checks all of it.
- **Before finishing:** `npm run lint && npm run type-check && npm run build && npm test`.
