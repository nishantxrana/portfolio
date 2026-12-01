---
name: site-check
description: Run before calling any change to this portfolio done, and after a production deploy. Runs lint, types, the build (fixture data) and the Playwright suite, then a phone-width check of the menu, theme toggle and overflow, and on a deploy the live agent-contract checks.
---

# Site check

Run these in order and fix anything that fails before you report the change as done. Report the real output; don't summarise a failure as a pass.

## 1. Static checks and tests (always)

```bash
npm run lint
npm run type-check
DEVTO_FIXTURE=1 npm run build   # sample dev.to posts so the writing tests have data
npm test                        # pages, .md twins, negotiation, llms, robots, sitemap, RSS,
                                # résumé, JSON-LD, MCP, writing + pagination, mobile menu/theme
                                # (with and without JS), route guard, responsive, axe
```

On Windows, `npm` needs Node on PATH in Git Bash: `export PATH="/c/Program Files/nodejs:$PATH"`. If port 3100 is held by an old `next start`, stop it first. Otherwise the tests run against stale HTML.

## 2. Visual pass (when UI changed)

In the browser pane, check widths 375, 768 and 1440 in both themes:
- The burger menu opens full height, its links navigate, and Esc closes it.
- The theme toggle flips and persists.
- There's no horizontal overflow (`scrollWidth === clientWidth`).
- On a changed page, there's one `h1`, and code blocks and tables render in both themes.

## 3. Derived outputs (when content or routes changed)

Confirm the change shows up in every output it should (see `.claude/rules/content.md`):
- `curl -H "Accept: text/markdown" localhost:3100/<path>`
- `/llms.txt`
- `/sitemap.xml`
- `/rss.xml`
- `/resume.json`
- MCP `tools/list`

## 4. After a production deploy

```bash
npm run check:live -- https://nishantxrana.com
```

This checks live HTML, Markdown negotiation, robots Content-Signal, llms.txt, the sitemap and MCP. It also checks that Cloudflare isn't caching HTML or rewriting it (see `.claude/rules/deploy-cloudflare.md`).
