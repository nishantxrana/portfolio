---
paths:
  - "content/**"
  - "velite.config.ts"
  - "lib/markdown.ts"
  - "lib/jsonld.ts"
  - "lib/resume-json.ts"
---

# Content rules

- **Facts only.** Every claim, number and date comes from the résumé PDF or the project's own README, repo or live site. Never invent, round up or "improve" one. If a source is unclear, ask.
- **One source, many outputs.** `content/site.ts`, `content/resume.ts` and `content/{projects,pages}/*.mdx` feed everything. Add or rename a field, and every output that should carry it changes in the same commit:

| Output | File |
| --- | --- |
| Pages | `app/**`, `components/sections/**` |
| Markdown twins (also `llms-full.txt` and MCP) | `lib/markdown.ts` |
| Structured data | `lib/jsonld.ts` |
| `llms.txt` | `app/llms.txt/route.ts` |
| Résumé JSON | `lib/resume-json.ts` |
| MCP tools | `app/api/mcp/route.ts` |
| Search | `app/layout.tsx` (entries), `components/site/search-panel.tsx` |
| Share images | `lib/og.tsx`, `app/**/opengraph-image.tsx` |
| Sitemap / RSS | `app/sitemap.ts`, `app/rss.xml/route.ts` |

- **If a person can read it on the page, an agent can read it in the twin.** Never add a fact to a component only. A test compares the two.
- **Privacy.** No phone number or street address anywhere. Email, state and country only.
- **Env overrides.** Values the owner may change without a commit are read from `SITE_*` in `content/site.ts`, declared in the `env` block of `next.config.ts`, and documented in `env.example` and the README. All four stay in step.

## Résumé (`content/resume.ts`)

- The PDF is the original and belongs to the owner. The site only links to it, through `SITE_RESUME_URL`. Never generate a PDF or add a fallback; when the URL is empty the button stays visible but disabled.
- `text` is the résumé's sentence, word for word. `lead` is its opening words (shown in bold) and must match the start of `text` exactly.
- `metrics` is hand-written for agents. Update it when a headline number changes.

## Projects (`content/projects/<slug>.mdx`)

Frontmatter, in the order of the existing files:

| Field | Rule |
| --- | --- |
| `title`, `slug` | Slug = file name |
| `tagline` | One plain sentence, ≤ 80 characters: what it does |
| `summary` | ≤ 260 characters, precise and technical: search engines and agents use it |
| `role`, `period` (quoted), `status` | `status`: `open-source` or `internal` |
| `order` | Unique, 1 = first. Sets the order everywhere. The home page shows only the first 3, then "See all N projects" (the owner's choice) |
| `tone` | A colour from `lib/tones.ts`, different from its neighbours |
| `stack` | One tool per entry |
| `highlights` | Technical, for the case study, résumé JSON and agents |
| `home.intro`, `home.facts` (exactly 3), `home.why`, `home.how` (3–4) | The same story in plain words for the home page. Every claim must also be in the case study text |
| `links` | `github`, `live`. Delete `live` when the deployment is gone |
| `updated` | Today, whenever the file changes |
| `architecture` | The workflow. Rules in `.claude/rules/design.md` |

The body keeps these headings: The problem, What I built, Key decisions, Delivery.

- **Generated for you (check, don't edit):** `/projects` and `/projects/<slug>`, the home page entry, the diagram, share image, index, search, `.md` twin, `llms.txt`, `llms-full.txt`, sitemap, JSON-LD, `/resume`, `resume.json`, MCP.
- **By hand:** `content/pages/now.mdx` if it's current work (bump its `updated`), `site.lastUpdated`, `site.projectsNote` if it stops being true, and `/projects/<slug>` in `pages` in `tests/site.spec.ts`.

Writing is not content here: articles live on dev.to (`.claude/rules/writing.md`). Photographs: `.claude/rules/design.md`.
