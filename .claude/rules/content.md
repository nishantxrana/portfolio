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
- **New project** = one file `content/projects/<slug>.mdx`. Frontmatter: title, summary ≤ 260 chars, role, period (quoted string), order, featured, status `open-source | internal`, stack, highlights, optional stat, links, architecture nodes/edges, updated. Pages, twins, sitemap, JSON-LD, OG image, MCP and the terminal all derive from it. The home page shows `featured` projects (max 4), `/projects` shows all, and the stack filter appears at 7+.
- **Writing is not content here.** Articles come from dev.to; see `.claude/rules/writing.md`. Never add article files to the repo.
