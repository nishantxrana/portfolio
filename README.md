# nishantxrana.com — v3

Personal site of Nishant Rana, DevOps & Cloud engineer. Statically prerendered, designed like a technical drawing, and built to be read by people **and** AI agents.

- **Next.js 16** (App Router, Cache Components, every page prerendered), React 19, TypeScript strict
- **Tailwind CSS v4** with OKLCH design tokens (dark-first, light theme, view-transition theme switch)
- **Motion** + Lenis; CSS scroll-driven reveals (no JS needed to see content)
- Components adapted from **Motion Primitives** and **Watermelon UI** (credited in source)
- Content in **MDX** via Velite, one source of truth for every output format

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 (Velite rebuilds content on change)
npm run build      # production build; every page must prerender
npm test           # Playwright: pages, agent endpoints, MCP, responsive, axe a11y
npm run lint && npm run type-check
```

## Where things live

| Path | What |
| --- | --- |
| `content/site.ts` | Identity, links, availability (edit this first); any field can be overridden from `.env`, see `env.example` |
| `content/resume.ts` | Experience, skills, education, certifications, hero metrics |
| `content/projects/*.mdx` | Case studies (frontmatter includes the architecture diagram as nodes/edges) |
| `content/writing/*.mdx` | Posts (`draft: true` hides a post in production) |
| `content/pages/{now,uses}.mdx` | /now and /uses |
| `app/` | Routes, OG images, `llms.txt`, `robots.txt`, `rss.xml`, `resume.{json,pdf}`, `api/mcp` |
| `components/fx/` | Cluster canvas, kubectl panel, terminal, architecture diagram |
| `components/sections/` | Home page sections and project card |
| `lib/markdown.ts` | Markdown twins for every page |
| `proxy.ts` | `Accept: text/markdown` and `.md` negotiation |

## Built for agents

| Surface | URL |
| --- | --- |
| Markdown twin of any page | append `.md` (e.g. `/projects/argus.md`, `/index.md`) or send `Accept: text/markdown` |
| Index / full dump | `/llms.txt`, `/llms-full.txt` |
| Machine-readable résumé | `/resume.json` (JSON Resume), `/resume.pdf` |
| MCP server (read-only) | `/api/mcp` — `claude mcp add --transport http nishant https://nishantxrana.com/api/mcp` |
| Structured data | JSON-LD `ProfilePage` + `Person` (credentials, skills), `SoftwareSourceCode`, `BlogPosting`, breadcrumbs |
| Crawl policy | `/robots.txt` with Content-Signal `search=yes, ai-input=yes, ai-train=no`; `/sitemap.xml` |

## Deploy

Vercel, zero config. `next.config.ts` injects the git SHA/branch/build time shown in the footer's deploy card. CI (`.gitlab-ci.yml`) runs lint, types, build and the Playwright suite.

Previous versions: `main-classic` (v1) and `main` at `8747437` (v2, Vite SPA).
