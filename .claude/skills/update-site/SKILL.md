---
name: update-site
description: The required playbook for ANY change to this portfolio — résumé or job updates, adding/removing/editing a project, the Now/Uses pages, links and env values, writing (dev.to), new pages, styling or typography, dependencies. Read it before editing anything, follow the matching recipe exactly, then run the site-check skill. Written so any model can make a change without breaking an output.
---

# Updating the site: strict playbook

Follow this exactly. Don't improvise a different route through the code. If a step doesn't fit what you were asked, stop and ask the owner instead of guessing.

## 0. Rules that are never broken

1. **Facts only.** Every claim, number and date comes from a source: the owner's résumé PDF for `content/resume.ts` and `content/site.ts`, and the project's own README/docs/live site for a project. Never invent, round up or "improve" a metric. If the source is unclear, ask.
2. **Edit content, not outputs.** Change `content/` (and env values). HTML, Markdown twins, JSON-LD, `llms.txt`, `resume.json`, the sitemap, RSS and MCP are all generated from it. Never hand-edit a generated output to make it say something.
3. **The résumé PDF is the original.** The site follows the PDF, never the reverse. The PDF is only linked, via `SITE_RESUME_URL`. Never generate a PDF or add a fallback.
4. **Privacy.** No phone number or street address anywhere. Never commit `.env`.
5. **Writing lives on dev.to.** Never add article files to the repo.
6. **Don't touch** the Next-managed block at the top of `AGENTS.md`, the robots Content-Signal policy, `proxy.ts` negotiation, or Cloudflare settings (see `.claude/rules/deploy-cloudflare.md`) unless that is the task.
7. **Commit only when the owner asks.** The owner pushes. Never commit files you didn't change for this task.
8. **Done means checked.** A change is finished only after section 3 passes. Report real output; never call a failure a pass.

## 1. Where things live

| What | File | Notes |
| --- | --- | --- |
| Name, role, tagline, one-line pitch, bio, links, availability, section toggles, `lastUpdated` | `content/site.ts` | Most identity values can also be overridden by `SITE_*` env vars (section 2.5) |
| Jobs, skills, education, certifications, home stats strip (`metrics`) | `content/resume.ts` | Stats strip numbers are written here, not computed: update them with the résumé |
| Projects | `content/projects/<slug>.mdx` | One file per project |
| Now / Uses pages | `content/pages/now.mdx`, `content/pages/uses.mdx` | Bump `updated` when edited |
| Section headings and short copy on the home page | `components/sections/home-sections.tsx`, `components/sections/hero.tsx`, `components/site/footer.tsx` | Hand-written copy. The Experience lede names a client: keep it true to the résumé |
| Type scale (all font sizes) | `app/globals.css` `@theme` tokens | `text-display`, `-headline`, `-article`, `-stat`, `-title`, `-lede` |
| Env defaults and docs | `next.config.ts` `env` block, `env.example`, README env table | All three change together |
| Agent rules by area | `.claude/rules/*.md` | Loaded automatically when you touch matching files |

## 2. Recipes

### 2.1 Résumé changed (new job, new highlight, skill, certification, education)
1. Update the PDF first (the owner does this), then copy the change into `content/resume.ts` word for word.
2. If a headline number changed, update `metrics` in `content/resume.ts` and, if it's quoted there, `site.description` / `site.summary` in `content/site.ts`.
3. New certification: add it to `certifications`. The stats-strip context text (e.g. `AZ-204 · AI-102`) is hand-written in `metrics`: update it too.
4. New current job: set the old job's `end` (`YYYY-MM`), add the new one first with no `end`, update `site.worksFor`, `site.role` (or `SITE_ROLE`), and the Experience lede in `home-sections.tsx` if it names a client.
5. Bump `site.lastUpdated` in `content/site.ts` to today (`YYYY-MM-DD`).
6. Check: `/`, `/resume`, `/resume.json`, `/index.md`, `/resume.md`, MCP `get_profile`.

### 2.2 Add a project
Follow the **New project** checklist in `.claude/rules/content.md` exactly. In short:
1. Read the project's README/docs and live site. Use nothing else.
2. Copy an existing `content/projects/*.mdx` and replace every field. Keep the section headings: The problem, What I built, Key decisions, Delivery.
3. Diagram: columns 0–3, rows 0–2, node label ≤ 18 chars, sub ≤ 28, edge label ≤ 15 (the build fails otherwise).
4. Choose `order` on purpose: the home page shows only the first 3 featured projects.
5. Add it to `content/pages/now.mdx` if it's current work, bump `site.lastUpdated`, and add `/projects/<slug>` to `pages` in `tests/site.spec.ts`.
6. Check the page in the browser at 1440 and 375 px, especially the diagram.

### 2.3 Edit or retire a project
- Live site gone: delete the `live:` line (don't leave a dead link). Bump the project's `updated`.
- Remove a project: delete its `.mdx`, remove it from `now.mdx`, from `pages` in `tests/site.spec.ts`, and from any test that names its slug (`grep -rn <slug> tests`). Then `grep -rn <slug> --exclude-dir=node_modules --exclude-dir=.next .` must return nothing outside git history.
- Rename a slug: treat it as remove + add. Old URLs will 404.

### 2.4 Now / Uses pages
Edit the MDX, keep it factual and short, bump `updated`. Link projects as `/projects/<slug>`.

### 2.5 Name, role, links, availability, résumé PDF link
- Changes without a commit: set the `SITE_*` env var in Vercel and redeploy (`SITE_RESUME_URL` for the PDF; legacy `VITE_*` names also work).
- Changing the default in code: edit `content/site.ts`.
- Adding a new env-driven value: add it to `content/site.ts`, the `env` block in `next.config.ts`, `env.example` and the README env table, all four.

### 2.6 Writing
Publish or edit on dev.to. It appears within 24h, or at once via `/api/revalidate?key=$REVALIDATE_KEY`. Set the post's canonical URL on dev.to to `https://nishantxrana.com/writing/<slug>` if this site should be canonical. Nothing changes in the repo.

### 2.7 New page or route
Follow the checklist in `.claude/rules/routes-and-agents.md` (ensureStatic, metadata + markdown alternate, `.md` twin, `llms.txt`, sitemap, JSON-LD, OG image, test `pages` list, one `h1`).

### 2.8 Styling, layout, typography
- Read `.claude/rules/ui.md` first. Colours from tokens only.
- Font sizes: use the type tokens. Need a different size everywhere? Change the token in `app/globals.css`, not individual components. A test refuses one-off sizes above 24px and inline `clamp()` sizes.
- Long titles use `PageHeader size="article"`.
- Check 320, 375, 768 and 1440 px in both themes; no horizontal scroll.

### 2.9 Dependencies or Next.js
This is Next 16.4 with breaking changes: read `node_modules/next/dist/docs/` before using an API you haven't seen in this repo. Upgrade one package at a time and run section 3 after each.

## 3. Verify (every change, in this order)

```bash
export PATH="/c/Program Files/nodejs:$PATH"   # Windows Git Bash only
npm run lint
npm run type-check
DEVTO_FIXTURE=1 npm run build
npm test
```

Then run the `site-check` skill's visual pass for any UI or content change.

Known pitfalls:
- **Dev server shows old content** after editing `content/`: run `npx velite build` or restart `npm run dev`.
- **Stale route types** after deleting a route (`Cannot find module ... .next/types`): `rm -rf .next` and rebuild.
- **Tests hit old HTML**: stop any old `next start` on port 3100 first.
- **Formatting**: `npx prettier --write <files you changed>`.

## 4. Report back
Say what changed (files), what you checked and the real results, and anything you couldn't verify. Ask before committing.
