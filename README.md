# nishantxrana.com, v4

Personal site of Nishant Rana, DevOps and cloud engineer. Set like a book: serif text, an index that shows where you are, and a picture beside whatever you're reading. Built to be read by people **and** AI agents.

- **Next.js 16** (App Router, Cache Components, every page prerendered), React 19, TypeScript strict
- **Tailwind CSS v4** with one light theme: Source Serif 4, a small set of colour and size tokens
- **Workflow diagrams** drawn from each project's own data, and 1890s photographs of India from the Cleveland Museum of Art and the Library of Congress (all public domain)
- Works without JavaScript; no animation, icon or component libraries
- Content in **MDX** via Velite, one source of truth for every output format
- **Writing from dev.to**: publish there, the site picks it up within 24h (no commit, no redeploy)

## Contents

- [Run it locally](#run-it-locally)
- [First-time production setup](#first-time-production-setup)
- [Environment variables](#environment-variables)
- [Everyday tasks](#everyday-tasks)
- [Writing (dev.to)](#writing-devto)
- [Where things live](#where-things-live)
- [Built for agents](#built-for-agents)
- [Deploy (Vercel + Cloudflare)](#deploy-vercel--cloudflare)
- [Troubleshooting](#troubleshooting)

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000 (Velite rebuilds content on change)
npm run verify     # every check: lint, types, formatting, build with sample posts, all tests
npm run check:live -- https://nishantxrana.com   # after a deploy: checks the live site through Cloudflare
```

- **Run `npm run verify` before pushing.** There's no CI pipeline (only Vercel's build runs on push). It builds with sample posts so the writing tests have data; to run one part, use `npm run lint`, `npm run type-check`, `npm run build` or `npm test`.
- **Sample posts:** without `DEVTO_USERNAME` in `.env`, `npm run dev` shows 25 badged sample posts (`lib/devto-fixture.ts`). Set the variable in `.env` to see your real dev.to posts locally.
- **On your phone:** run `npm run dev`, then open `http://<your-PC-LAN-IP>:3000` on the same Wi-Fi. The dev server prints the address as "Network". Private LAN addresses are allowed in `next.config.ts` (`allowedDevOrigins`); without that, the page's scripts are blocked and nothing is clickable.
- **Windows (Git Bash):** if `npm` isn't found, run `export PATH="/c/Program Files/nodejs:$PATH"`. If tests hit stale pages, an old `next start` is still holding port 3100. Stop it first.

## First-time production setup

Do these once in Vercel (project → **Settings → Environment Variables**), then **redeploy**: Deployments → latest → ⋯ → Redeploy. Values are read when the site is built, so a change only applies to new deployments.

1. **`DEVTO_USERNAME` = `nishantxrana`** (Production, plus Preview if you like). This switches Writing on. Without it, the Writing section is hidden in production.
2. **`REVALIDATE_KEY`** (optional) = a random secret, used for the "show my new post now" link (see [Writing](#writing-devto)). Generate one in PowerShell with `[guid]::NewGuid().ToString('N')`, or in Git Bash with `openssl rand -hex 16`. Keep it private.
3. Leave **`DEVTO_FIXTURE`** unset in Vercel. It's for tests only and would show sample posts on the live site.
4. After the deploy finishes, run `npm run check:live -- https://nishantxrana.com`. Every check should say `ok`.

## Environment variables

All optional. Copy `env.example` to `.env` for local use, or set them in Vercel. Leave a value empty to use the default in `content/site.ts`. Redeploy after changing any of them.

| Variable | What it does |
| --- | --- |
| `SITE_NAME`, `SITE_ROLE`, `SITE_TAGLINE` | Name and titles shown across the site, résumé and metadata |
| `SITE_URL` | Canonical domain (canonical URLs, sitemap, JSON-LD, feeds) |
| `SITE_EMAIL`, `SITE_LOCATION` | Contact email; location as `"State/City, Country"` |
| `SITE_AVAILABILITY` | When set (e.g. `"Open to new roles"`), shown under your name on the home page |
| `SITE_GITHUB_URL`, `SITE_LINKEDIN_URL`, `SITE_X_URL` | Social links |
| `SITE_RESUME_URL` | Your résumé PDF (e.g. a Google Drive "Anyone with the link" URL). The only source of the PDF; the site never generates one. Empty = the résumé buttons are shown but disabled |
| `SITE_SHOW_PROJECTS`, `SITE_SHOW_EXPERIENCE`, `SITE_SHOW_SKILLS`, `SITE_SHOW_CREDENTIALS` | `"false"` hides that home-page section |
| `DEVTO_USERNAME` | dev.to user whose published articles appear under `/writing`; empty = Writing off |
| `REVALIDATE_KEY` | Enables `/api/revalidate?key=…` (instant refresh); empty = the route returns 404 |
| `DEVTO_FIXTURE` | `"1"` = sample posts. **Local test builds only.** |

Legacy v2 keys (`VITE_NAME`, `VITE_EMAIL`, `VITE_TWITTER_URL`, `VITE_RESUME_URL`, `VITE_SHOW_*`, …) still work.

## Everyday tasks

| I want to… | Do this |
| --- | --- |
| Publish an article | Write it on dev.to (see [Writing](#writing-devto)). No commit, no deploy. |
| Change name, role, links, availability | Change the env var in Vercel and redeploy, or edit `content/site.ts` and push |
| Update your résumé | Update the PDF first (it's the original), then point `SITE_RESUME_URL` at it if the link changed (a Drive file updated in place keeps its link). Then mirror the changes in `content/resume.ts`, which feeds the résumé page, JSON, Markdown and MCP |
| Add a project | Add `content/projects/<slug>.mdx` (copy an existing one), including its workflow (`architecture`). The home page shows the first 3 by `order`, then "See all N projects"; `/projects` shows 6, then "Show N more". Full recipe: `.claude/skills/update-site/SKILL.md`, 2.2 |
| Change a photograph | Add it to `content/photos.json`, run `npm run photos -- <id>`, then use the id. Rules: `.claude/rules/design.md` |
| Update /now or /uses | Edit `content/pages/now.mdx` or `uses.mdx` and bump `updated` |
| Change the social preview images | They're drawn by `lib/og.tsx` from the page's title and picture; each page picks its photo in its `opengraph-image.tsx` |
| Change the icon | Edit `app/icon.svg` and `app/apple-icon.tsx`, then `npm run icons` |
| Hide a home section | Set `SITE_SHOW_<SECTION>=false` |

Facts only: résumé and case-study claims must match the résumé and project READMEs.

## Writing (dev.to)

Articles are never stored in this repo. Every **published** article of `DEVTO_USERNAME` appears under `/writing` with its own page, `.md` version, RSS entry, sitemap entry, `llms.txt` entry and MCP access (`list_posts`, `get_post`).

### Publishing a post

1. Write the post on dev.to.
2. **Set its canonical URL** to `https://nishantxrana.com/writing/<your-slug>`. Pick `<your-slug>` yourself, in lowercase words with hyphens. This makes your site the original for search engines (dev.to shows "Originally published at nishantxrana.com") and sets the post's address on your site.
   - **Markdown (classic) editor:** add this line to the front matter between the `---` lines:
     `canonical_url: https://nishantxrana.com/writing/<your-slug>`
   - **Rich editor:** click the ⚙️ post options next to Save/Publish and paste the URL into **Canonical URL**.
3. Publish. The site picks it up **within 24 hours** on its own.
4. **To show it immediately**, open your private refresh link (needs `REVALIDATE_KEY`):
   `https://nishantxrana.com/api/revalidate?key=<REVALIDATE_KEY>`
   A response of `{"revalidated":"devto",…}` means the next visit fetches fresh data. `401` means a wrong key; `404` means `REVALIDATE_KEY` isn't set.

Edits to an existing post show up the same way, within 24h or right after the refresh link.

### Posts without a canonical URL

If a post's canonical URL isn't on nishantxrana.com:
- It still shows on your site, at its dev.to slug (e.g. `/writing/my-post-5fh5`).
- Its page tells search engines that dev.to is the original.
- It's left out of your sitemap.
- The build log prints a `[devto] … has no canonical URL` hint.

To fix an older post, edit it on dev.to, add the canonical URL as above, and save. Its address on your site then changes to `/writing/<your-slug>`.

### How it works

- **The list** is one dev.to request (titles, dates, tags only). **Article text** is fetched per article, only when its page is built or opened.
- Everything is cached for 24h in Vercel. Visitors always get a static page while Vercel refreshes in the background.
- **Prebuilt pages:** the newest 20 posts are built ahead. Older ones are built on their first visit, then cached.
- **`/writing` paginates** at 20 per page (`/writing/page/2`, …), grouped by year. The command menu lists the latest 20.
- **Safety:** article HTML is sanitized (scripts and unsafe HTML removed). dev.to embeds (`{% embed %}`, `{% github %}`, …) become plain links. Classic-editor front matter is stripped.
- **If dev.to is down:** a refresh keeps the previous copy. A new build fails instead of deploying an empty Writing section, so the live site stays as it was.

## Where things live

| Path | What |
| --- | --- |
| `content/site.ts` | Identity, links, availability (edit this first); any field can be overridden from env, see `env.example` |
| `content/resume.ts` | Experience, skills, education, certifications, headline numbers for agents |
| `content/projects/*.mdx` | Case studies (frontmatter includes the workflow diagram as nodes and edges) |
| `content/photos.json` | Every photograph: caption, credit, source, crop. Files are built into `public/photos/` |
| `content/pages/{now,uses}.mdx` | /now and /uses |
| `lib/devto.ts` | Writing: dev.to fetch + 24h cache; `lib/render-markdown.ts` renders and sanitizes; `lib/devto-fixture.ts` sample posts |
| `app/` | Routes, OG images, `llms.txt`, `robots.txt`, `rss.xml`, `resume.json`, `api/mcp`, `api/revalidate` |
| `components/site/` | Page shell, index with the dot, pictures, workflow diagram, search |
| `components/sections/` | Home page sections, project entry, writing list |
| `lib/workflow.ts`, `lib/tones.ts`, `lib/photos.ts` | Diagram layout, diagram colours, photograph sizes |
| `app/globals.css` | Design tokens and page styles |
| `lib/markdown.ts` | Markdown versions of every page |
| `proxy.ts` | `Accept: text/markdown` and `.md` negotiation |
| `scripts/` | `verify` (all checks), `make-photos`, `make-icons`, `check-live` (after a deploy) |
| `tests/` | `site.spec.ts` (pages and agent outputs), `design.spec.ts` (the design rules, navigation, phone, accessibility) |
| `AGENTS.md`, `CLAUDE.md`, `.claude/rules/`, `.claude/skills/` | Rules for AI agents editing this repo: the settled design, what to keep in sync, a recipe for each kind of change, the final checklist |

## Built for agents

| Surface | URL |
| --- | --- |
| Markdown version of any page | append `.md` (e.g. `/projects/argus.md`, `/index.md`) or send `Accept: text/markdown` |
| Index / full dump | `/llms.txt`, `/llms-full.txt` |
| Machine-readable résumé | `/resume.json` (JSON Resume); the PDF link (`SITE_RESUME_URL`) is listed in `llms.txt` when set |
| MCP server (read-only) | `/api/mcp` (tools: `get_profile`, `list_projects`, `get_project`, `list_posts`, `get_post`, `get_resume`, `search_content`) — `claude mcp add --transport http nishant https://nishantxrana.com/api/mcp` |
| Structured data | JSON-LD `ProfilePage` + `Person` (credentials, skills), `SoftwareSourceCode`, `BlogPosting`, breadcrumbs |
| Crawl policy | `/robots.txt` with Content-Signal `search=yes, ai-input=yes, ai-train=no`; `/sitemap.xml` |

## Deploy (Vercel + Cloudflare)

- **Vercel**, zero config.
- **Only Vercel's own build runs on push**; there's no separate CI pipeline. Vercel's build fails a deploy if any page can't prerender, but everything else only runs when you run `npm run verify`.
- **DNS is on Cloudflare**, proxied in front of Vercel. That works as is because Cloudflare doesn't cache the HTML, and the writing cache lives in Vercel, so there's nothing to purge in Cloudflare. In the Cloudflare dashboard:
  - **Keep** SSL/TLS mode at **Full (strict)**.
  - **Don't turn on:** Cache Everything for HTML, Rocket Loader, Email Address Obfuscation, managed robots.txt / "Block AI bots", or Bot Fight Mode / challenges on `/api/mcp`. Each one breaks the page scripts, the Markdown versions or agent access (details in `.claude/rules/deploy-cloudflare.md`).
  - Cloudflare Web Analytics (its beacon script) is fine.
- **After every production deploy:** `npm run check:live -- https://nishantxrana.com`.

Previous versions: `main-classic` (v1), `main` at `8747437` (v2, Vite SPA) and `9d03613` (v3, dark technical-drawing theme).

## Troubleshooting

| Problem | Likely cause / fix |
| --- | --- |
| Writing section missing on the live site | `DEVTO_USERNAME` not set in Vercel, or set without a redeploy |
| New post not showing | Wait up to 24h, or open the refresh link. Only **published** dev.to posts appear, not drafts |
| Post shows at a `…-5fh5` style URL | Its dev.to canonical URL isn't set to `https://nishantxrana.com/writing/<slug>`; set it and refresh |
| Sample posts on the live site | `DEVTO_FIXTURE` is set in Vercel; remove it and redeploy |
| Build fails with a `dev.to … HTTP` error | dev.to was unreachable during the build; redeploy later. The live site keeps the previous version |
| Buttons do nothing on the phone (dev server) | Open the LAN address the dev server prints; restart `npm run dev` after changing `next.config.ts` |
| Hydration warnings or broken buttons only on the live site | A Cloudflare feature is rewriting HTML (Rocket Loader, Email Obfuscation); `npm run check:live` names it |
| Tests fail on stale pages | An old `next start` is still running on port 3100; stop it and rebuild |
