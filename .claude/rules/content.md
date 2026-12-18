---
paths:
  - "content/**"
  - "lib/resume-json.ts"
---

# Content rules

- **Facts only.** Every claim, metric, date and number must come from the résumé PDF or the project's README / repo. Never invent or round up metrics, and never add chart data that wasn't measured. If a source is ambiguous, ask.
- **One source of truth.** `content/site.ts`, `content/resume.ts` and `content/{projects,pages}/*.mdx` feed every output. When you add, rename or reshape a field, update each derived output that should carry it:

| Output | File |
| --- | --- |
| HTML pages / sections | `app/**`, `components/sections/**` |
| Markdown twins | `lib/markdown.ts` |
| JSON-LD | `lib/jsonld.ts` |
| `llms.txt` / `llms-full.txt` | `app/llms.txt/route.ts`, `app/llms-full.txt/route.ts` |
| Résumé JSON | `lib/resume-json.ts` |
| MCP tools | `app/api/mcp/route.ts` |
| Terminal / command menu | `components/fx/terminal.tsx`, `components/site/command-menu.tsx` |
| Sitemap / RSS | `app/sitemap.ts`, `app/rss.xml/route.ts` |

- **The résumé PDF is the owner's file, not ours.** It's linked from `SITE_RESUME_URL` (`site.resumeUrl`) only. Never generate a PDF or add a fallback; when the URL is empty, résumé buttons stay visible but disabled and feeds omit the link. The PDF is the original: `content/resume.ts` follows it, never the reverse.
- **Env overrides.** Anything the owner may want to change without a commit (name, role, links, availability, section toggles) is read from `process.env.SITE_*` in `content/site.ts`. It is declared in the `env` block of `next.config.ts` (so it is inlined at build) and documented in `env.example`. Keep all three in sync.
- **Privacy.** No phone number or personal address anywhere public. Email, city/state and country only.
- **New project** = one file `content/projects/<slug>.mdx`, then the checklist below. Facts come only from the project's own README/docs and live site; no invented numbers.
  - **Frontmatter:** title, summary ≤ 260 chars, role, period (quoted string), order, featured, status `open-source | internal`, stack, highlights, optional stat, links (github/live; drop `live` when the deployment is gone), updated.
  - **Architecture diagram:** columns 0–3 in flow order, rows 0–2. Node label ≤ 18 chars, sub ≤ 28, edge label ≤ 15 (Velite rejects longer, because it overflows the boxes in `components/fx/architecture.tsx`). Look at it in the browser at 1440 and 375 px.
  - **Derived automatically (verify, don't edit):** `/projects/<slug>` page + OG image, `/projects` list and its stack filter (7+ projects), `.md` twin, `llms.txt`, `llms-full.txt`, sitemap, JSON-LD, `/resume` projects list, `resume.json`, MCP `list_projects`/`get_project`, ⌘K menu, terminal `ls projects`, the hero kubectl panel and the next-project link.
  - **Edit by hand:** add it to `content/pages/now.mdx` if it's current work (bump that page's `updated`), bump `site.lastUpdated` in `content/site.ts`, and add `/projects/<slug>` to the `pages` list in `tests/site.spec.ts` (the "every project file reaches every listing" test fails until you do).
  - **Home page:** shows the first 3 `featured` projects by `order` (`FEATURED_LIMIT` in `lib/content.ts`), then a "See all N projects" link to `/projects`. Choose `order` deliberately: it decides whether the new project is on the home page.
- **Writing is not content here.** Articles come from dev.to; see `.claude/rules/writing.md`. Never add article files to the repo.
