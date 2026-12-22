---
name: update-site
description: The required playbook for ANY change to this portfolio: résumé or job updates, adding, removing or editing a project, photographs, the Now/Uses pages, links and env values, writing (dev.to), new pages, styling or typography, dependencies. Read it before editing anything, follow the matching recipe exactly, then run the site-check skill. Written so any model can make a change without breaking the design or an agent output.
---

# Updating the site: strict playbook

Follow this exactly. Don't improvise a different route through the code. If a step doesn't fit what you were asked, stop and ask the owner instead of guessing.

## 0. Rules that are never broken

1. **Facts only.** Every claim, number and date comes from a source: the owner's résumé PDF for `content/resume.ts` and `content/site.ts`, and the project's own README, docs or live site for a project. Never invent, round up or "improve" one. If the source is unclear, ask.
2. **Edit content, not outputs.** Change `content/` (and env values). Pages, Markdown twins, JSON-LD, `llms.txt`, `resume.json`, sitemap, RSS, share images and MCP are generated from it.
3. **Agents never lose anything.** If people can read it on the page, agents can read it in the Markdown twin. Before changing `lib/markdown.ts`, `lib/jsonld.ts`, `lib/resume-json.ts`, `app/llms*.txt` or `app/api/mcp`, save the current output, and compare it afterwards.
4. **The design is settled.** Read `.claude/rules/design.md` before touching anything visual. Don't restyle, "modernise", add effects, add a theme or add a component kit. Its "Never bring back" list is the owner's.
5. **The résumé PDF is the original.** The site follows it, never the reverse, and only links to it (`SITE_RESUME_URL`). Never generate a PDF or add a fallback.
6. **Privacy.** No phone number or street address anywhere. Never commit `.env`.
7. **Writing lives on dev.to.** Never add article files to the repo.
8. **Don't touch** the Next-managed block at the top of `AGENTS.md`, the robots Content-Signal policy, `proxy.ts` negotiation or Cloudflare settings (`.claude/rules/deploy-cloudflare.md`) unless that is the task.
9. **Never weaken a test to make it pass.** The tests are the rules. Change one only when the owner has changed the rule, and update the rule file in the same commit.
10. **Commit only when the owner asks.** The owner pushes. Never commit files you didn't change for this task. No AI attribution in commit messages.
11. **Done means checked.** A change is finished only after section 3 passes. Report real output; never call a failure a pass.

## 1. Where things live

| What | File |
| --- | --- |
| Name, role, plain job title, opening paragraphs (`intro`), summary, links, line under Projects, availability, section toggles, `lastUpdated` | `content/site.ts` (most identity values can also be overridden by `SITE_*` env vars, 2.6) |
| Jobs, skills, education, certifications, headline numbers for agents (`metrics`) | `content/resume.ts` |
| Projects | `content/projects/<slug>.mdx`, one file each |
| Now / Uses pages | `content/pages/now.mdx`, `content/pages/uses.mdx` |
| Photographs | `content/photos.json` + `npm run photos` |
| Home page: section order, headings, short lines, which photo goes where | `components/sections/home.tsx` |
| Menus (index, phone sheet, search) | `sitePages` in `lib/nav.ts` |
| Colours, type sizes, spacing of the page | `app/globals.css`; diagram colours in `lib/tones.ts` |
| Icon | `app/icon.svg` + `app/apple-icon.tsx`, then `npm run icons` |
| Share images | `lib/og.tsx` |
| Env defaults and docs | `next.config.ts` `env` block, `env.example`, README table (all three together) |
| Rules by area | `.claude/rules/*.md` |

## 2. Recipes

### 2.1 Résumé changed (job, highlight, skill, certificate, education)
1. The owner updates the PDF first. Copy the change into `content/resume.ts` word for word.
2. New highlight: `text` is the résumé sentence; `lead` is its opening words, exactly as in `text`, ending where the rest can stand as its own sentence.
3. A headline number changed: update `metrics`, and `site.description` / `site.summary` if they quote it.
4. New job: give the old one an `end` (`YYYY-MM`), add the new one first with no `end`, then update `site.worksFor`, `site.role`, `site.title` and the employer named in `site.intro.lead`.
5. Bump `site.lastUpdated`.
6. Check `/`, `/resume`, `/resume.json`, `/index.md`, `/resume.md`, MCP `get_profile`.

### 2.2 Add a project
1. Read its README, docs and live site. Use nothing else.
2. Copy an existing `content/projects/*.mdx` and replace every field. Field rules: `.claude/rules/content.md`.
3. Write the case study first, then `home` from it in plain words. Nothing may appear in `home` that isn't in the case study.
4. Draw the workflow with `architecture` (rules in `.claude/rules/design.md`). No screenshots.
5. Pick `order` on purpose and renumber the others so each is unique. The owner's order is ToolDock, Argus, ADO MCP Gateway, Soloship; ask where a new one goes. The home page shows the first 3 (`FEATURED_LIMIT`) with "See all N projects", and `/projects` shows 6 (`PROJECTS_SHOWN`) before "Show N more projects". Never turn either into one long scroll. Give it a `tone` its neighbours don't have.
6. Update `content/pages/now.mdx` if it's current work, bump `site.lastUpdated`, check `site.projectsNote` is still true, and add `/projects/<slug>` to `pages` in `tests/site.spec.ts`.
7. Look at `/projects#<slug>`, `/projects/<slug>` (and `/#<slug>` if it's in the first 3) at 390 and 1440px, and at `/projects/<slug>/opengraph-image`.

### 2.3 Edit or retire a project
- Live site gone: delete the `live:` line. Bump `updated`.
- Remove one: delete its `.mdx`, then remove it from `now.mdx` and the tests (`grep -rn <slug> --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git .` must find nothing).
- Rename a slug: remove + add, plus a redirect in `next.config.ts` so old links keep working.

### 2.4 Now / Uses pages
Edit the MDX, keep it factual and short, bump `updated`. Link projects as `/projects/<slug>`. Its `##` headings become the index.

### 2.5 Photographs
Follow "Adding or changing a photograph" in `.claude/rules/design.md`.

### 2.6 Name, role, links, availability, résumé link
- Without a commit: set the `SITE_*` variable in Vercel and redeploy.
- Changing the default: `content/site.ts`.
- A new env-driven value goes in four places: `content/site.ts`, the `env` block in `next.config.ts`, `env.example`, the README table.

### 2.7 Writing
Publish or edit on dev.to. It appears within 24h, or at once via `/api/revalidate?key=$REVALIDATE_KEY`. Nothing changes in the repo.

### 2.8 New page
The checklist in `.claude/rules/routes-and-agents.md`, every line of it.

### 2.9 Styling
1. Read `.claude/rules/design.md`. Change the token or the shared piece, not one component.
2. Look at 320, 390, 768, 1160, 1440 and 1920px, with the phone sheet open and closed.
3. A rule changed because the owner asked: update `design.md` and the test with it.

### 2.10 Dependencies or Next.js
This is Next 16.4 with breaking changes: read `node_modules/next/dist/docs/` before using an API you haven't seen in this repo. Upgrade one package at a time and run section 3 after each. Ask before adding one.

## 3. Verify (every change)

```bash
export PATH="/c/Program Files/nodejs:$PATH"   # Windows Git Bash only
npm run verify   # lint, types, formatting, build with sample posts, all tests
```

It stops at the first failure and says which. Then do the visual pass in the `site-check` skill for any content or UI change.

Known pitfalls:
- **"Port 3100 is in use":** an old `next start` is running; stop it, or the tests would check an old build.
- **Dev server shows old content** after editing `content/`: `npm run content`, or restart `npm run dev`.
- **Stale route types** after deleting a route: delete `.next` and build again.
- **Formatting fails:** `npx prettier --write <files you changed>`.
- **`dev.to … HTTP` in a build without `DEVTO_FIXTURE=1`:** dev.to was unreachable. Try again later; don't swallow the error.
- **Something works on first load but not after moving between pages:** Next keeps the old page hidden in the document ("Kept pages" in `design.md`).

## 4. Report back
Say what changed (files), what you checked with the real results, and anything you couldn't verify. Ask before committing.
