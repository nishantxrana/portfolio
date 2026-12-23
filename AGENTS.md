<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules

- **Before changing anything, read `.claude/skills/update-site/SKILL.md`** and follow the recipe for that kind of change. Finish with the `site-check` skill (`npm run verify`, then look at the page).

- **The design is settled.** The owner chose it after rejecting many others. Read `.claude/rules/design.md` before any visual change. One light theme, serif text, an index with a dot that shows where you are, and a picture beside the text: a workflow diagram for projects, a photograph for everything else. No effects, dark mode, screenshots, animation libraries or component kits.
- **Content is the single source of truth.** Edit `content/` (site.ts, resume.ts, photos.json, project and page MDX). Pages, Markdown twins (`lib/markdown.ts`), JSON-LD (`lib/jsonld.ts`), `llms.txt`, résumé JSON, share images and the MCP server all derive from it. When you add or reshape a field, update every output that should carry it (table in `.claude/rules/content.md`).
- **Agents read what people read.** Anything shown on a page must be in its Markdown twin; a test compares them. Never drop something from an agent output as a side effect.
- **Facts only.** Résumé claims and case studies must match the source (résumé PDF, project READMEs). Never invent metrics, dates or data. The PDF is the owner's own file, linked only via `SITE_RESUME_URL`; `content/resume.ts` follows it.
- **Writing comes from dev.to, never the repo.** `lib/devto.ts` fetches `DEVTO_USERNAME`'s published articles through a day-long `'use cache'`; bodies are fetched on demand. Sample posts (`lib/devto-fixture.ts`) appear only in `next dev` without a username or with `DEVTO_FIXTURE=1`. See `.claude/rules/writing.md`.
- **Everything prerenders.** Pages export `ensureStatic = 'navigation'`. Don't read `cookies()`/`headers()`/`Date.now()` in server components.
- **Works without JavaScript, and on phones first.** Text, links, pictures and the contents sheet all work before scripts load. No sideways scrolling from 320px up.
- **Next keeps old pages in the document, hidden.** Look elements up inside the current `.page`, never on `document` (see "Kept pages" in `.claude/rules/design.md`).
- **Agent contract:** keep `proxy.ts` negotiation (`.md` suffix and `Accept: text/markdown` → `/md/...`), the `<link rel="alternate" type="text/markdown">` on each page, and the `/llms.txt` index in sync when adding a route (`.claude/rules/routes-and-agents.md`).
- **Tests are the rules.** Never weaken one to make it pass. If the owner changes a rule, change the rule file and the test together.
- **Deploy:** Vercel behind Cloudflare (proxied). Don't enable HTML caching, Rocket Loader, email obfuscation or AI-bot blocking there. See `.claude/rules/deploy-cloudflare.md`; run `npm run check:live` after a deploy.
- **Commits:** only when the owner asks, and without AI attribution. The owner pushes.
