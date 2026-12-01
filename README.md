# nishantxrana.com — v3

Personal site of Nishant Rana, DevOps & Cloud engineer. Statically prerendered, designed like a technical drawing, and built to be read by people **and** AI agents.

- **Next.js 16** (App Router, Cache Components, every page prerendered), React 19, TypeScript strict
- **Tailwind CSS v4** with OKLCH design tokens (dark-first, light theme, view-transition theme switch)
- **Motion** + Lenis; CSS scroll-driven reveals (no JS needed to see content)
- Components adapted from **Motion Primitives** and **Watermelon UI** (credited in source)
- Content in **MDX** via Velite, one source of truth for every output format
- **Writing from dev.to**: publish there, the site picks it up within 24h (no commit, no redeploy)

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 (Velite rebuilds content on change)
npm run build      # production build; every page must prerender
npm test           # Playwright: pages, agent endpoints, MCP, writing, mobile, responsive, axe
npm run lint && npm run type-check
npm run check:live -- https://nishantxrana.com   # after a deploy: agent contract through Cloudflare
```

`npm test` expects a build made with `DEVTO_FIXTURE=1` (sample posts; CI sets it). To open the dev server on your phone, use `http://<your-PC-LAN-IP>:3000` on the same Wi-Fi (private LAN origins are allowed in `next.config.ts`).

## Writing (dev.to)

Articles are never stored in this repo. Set `DEVTO_USERNAME` (Vercel → Settings → Environment Variables) and every published article of that dev.to user appears under `/writing`, with its `.md` twin, RSS, sitemap, `llms.txt` and MCP (`list_posts`, `get_post`).

1. Write and publish on dev.to. In the post's options, set **Canonical URL** to `https://nishantxrana.com/writing/<slug>`. That makes this site the original for search engines and picks the URL slug. Without it, the page's canonical points to dev.to.
2. The site refreshes within 24h on its own (Next.js `use cache` with `cacheLife('days')`, served stale while it refetches in the background).
3. To show it immediately, set `REVALIDATE_KEY` once and open `https://nishantxrana.com/api/revalidate?key=<REVALIDATE_KEY>` after publishing.

Scale:
- The post list is one dev.to request (metadata only).
- Bodies are fetched per article, on demand.
- The newest 20 posts are prebuilt; older ones render on first visit and are cached.
- `/writing` paginates at 20 per page.

In `next dev` without a username, 25 sample posts (`lib/devto-fixture.ts`) stand in.

## Where things live

| Path | What |
| --- | --- |
| `content/site.ts` | Identity, links, availability (edit this first); any field can be overridden from `.env`, see `env.example` |
| `content/resume.ts` | Experience, skills, education, certifications, hero metrics |
| `content/projects/*.mdx` | Case studies (frontmatter includes the architecture diagram as nodes/edges) |
| `lib/devto.ts` | Writing: dev.to fetch + 24h cache; `lib/render-markdown.ts` renders and sanitizes |
| `content/pages/{now,uses}.mdx` | /now and /uses |
| `app/` | Routes, OG images, `llms.txt`, `robots.txt`, `rss.xml`, `resume.{json,pdf}`, `api/mcp` |
| `components/fx/` | Cluster canvas, kubectl panel, terminal, architecture diagram |
| `components/sections/` | Home page sections and project card |
| `lib/markdown.ts` | Markdown twins for every page |
| `proxy.ts` | `Accept: text/markdown` and `.md` negotiation |
| `AGENTS.md`, `CLAUDE.md`, `.claude/rules/`, `.claude/skills/site-check/` | Rules for AI agents editing this repo: what to keep in sync, UI do's and don'ts, deploy notes, the pre-finish checklist |

## Built for agents

| Surface | URL |
| --- | --- |
| Markdown twin of any page | append `.md` (e.g. `/projects/argus.md`, `/index.md`) or send `Accept: text/markdown` |
| Index / full dump | `/llms.txt`, `/llms-full.txt` |
| Machine-readable résumé | `/resume.json` (JSON Resume), `/resume.pdf` |
| MCP server (read-only) | `/api/mcp` (tools: `get_profile`, `list_projects`, `get_project`, `list_posts`, `get_post`, `get_resume`, `search_content`) — `claude mcp add --transport http nishant https://nishantxrana.com/api/mcp` |
| Structured data | JSON-LD `ProfilePage` + `Person` (credentials, skills), `SoftwareSourceCode`, `BlogPosting`, breadcrumbs |
| Crawl policy | `/robots.txt` with Content-Signal `search=yes, ai-input=yes, ai-train=no`; `/sitemap.xml` |

## Deploy

Vercel, zero config. `next.config.ts` injects the git SHA/branch/build time shown in the footer's deploy card. CI (`.gitlab-ci.yml`) runs lint, types, build and the Playwright suite.

DNS is on Cloudflare, proxied in front of Vercel. That works as is because Cloudflare doesn't cache the HTML. Don't turn on Cache Everything for HTML, Rocket Loader, Email Obfuscation, managed robots.txt / AI-bot blocking or challenges on `/api/mcp`. Each one breaks hydration or the agent contract (details in `.claude/rules/deploy-cloudflare.md`). SSL mode: Full (strict).

Previous versions: `main-classic` (v1) and `main` at `8747437` (v2, Vite SPA).
