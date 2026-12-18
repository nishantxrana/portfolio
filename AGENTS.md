<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules

- **Before changing anything, read `.claude/skills/update-site/SKILL.md`** and follow the recipe for that kind of change. Finish with the `site-check` skill.

- **Content is the single source of truth.** Edit `content/` (site.ts, resume.ts, project and page MDX). HTML, Markdown twins (`lib/markdown.ts`), JSON-LD (`lib/jsonld.ts`), `llms.txt`, résumé JSON and the MCP server all derive from it. The résumé PDF is the exception: it's the owner's own file, linked only via `SITE_RESUME_URL`, and it is the original that `content/resume.ts` follows. When you add or reshape a content field, update every derived output that should carry it (table in `.claude/rules/content.md`).
- **Writing comes from dev.to, never the repo.** `lib/devto.ts` fetches `DEVTO_USERNAME`'s published articles through a day-long `'use cache'`; bodies are fetched on demand. Sample posts (`lib/devto-fixture.ts`) appear only in `next dev` without a username or with `DEVTO_FIXTURE=1`. See `.claude/rules/writing.md`.
- **Facts only.** Résumé claims and case studies must match the source (résumé, project READMEs). Never invent metrics, dates or chart data.
- **Everything prerenders.** Pages export `ensureStatic = 'navigation'`. Don't read `cookies()`/`headers()`/`Date.now()` in server components; client-only values (clock, reduced motion) go through effects or `lib/use-hydrated.ts` to keep hydration deterministic.
- **Content must be readable without JS.** Animations are progressive: CSS scroll-driven `.reveal`, `.rise`, and numbers that are server-rendered before counting up.
- **Agent contract:** keep `proxy.ts` negotiation (`.md` suffix and `Accept: text/markdown` → `/md/...`), the `<link rel="alternate" type="text/markdown">` on each page, and the `/llms.txt` index in sync when adding a route. `npm test` checks all of it.
- **UI works on phones and without JS:** native popover for the mobile menu, inline theme fallback, no `position: fixed` inside filtered/transformed parents. See `.claude/rules/ui.md`.
- **Deploy:** Vercel behind Cloudflare (proxied). Don't enable HTML caching, Rocket Loader, email obfuscation or AI-bot blocking there. See `.claude/rules/deploy-cloudflare.md`; run `npm run check:live` after a deploy.
- **Before finishing:** `npm run lint && npm run type-check && DEVTO_FIXTURE=1 npm run build && npm test` (the `site-check` skill in `.claude/skills/` has the full list).
