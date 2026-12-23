---
name: site-check
description: Run before calling any change to this portfolio done, and after a production deploy. Runs every automated check, then a visual pass on phone and desktop, then confirms the change reached every agent output, and on a deploy the live checks.
---

# Site check

Do these in order. Fix what fails before you report the change as done. Report the real output; don't summarise a failure as a pass.

## 1. Automated checks (always)

```bash
export PATH="/c/Program Files/nodejs:$PATH"   # Windows Git Bash only
npm run verify
```

Lint, types, formatting, a production build with sample posts, then the tests:
- `tests/site.spec.ts`: pages, Markdown twins and negotiation, page/twin parity, llms.txt, robots, sitemap, RSS, résumé, JSON-LD, share images, MCP, writing, route guard.
- `tests/design.spec.ts`: colour and size tokens, banned packages, résumé leads, diagram colours and text fit, photographs, the index and its dot, search, the phone sheet (with and without JavaScript), ten screen sizes, axe on every page.

Never edit a test to get past it. See rule 9 in `update-site`.

## 2. Visual pass (when content or UI changed)

Tests can't see ugly. Open the pages you changed at 390 and 1440px, plus 768px if the layout changed:
- The picture matches the part you're reading, and nothing is cropped badly.
- Diagram text is readable and no line crosses a label.
- Jump through the index: each title lands near the top.
- On the phone, open the contents sheet, jump somewhere, move to another page and open it again.
- Headings, line breaks and spacing look deliberate, with no stray single words or gaps.

## 3. Agent outputs (when content or routes changed)

Confirm the change shows up in each one that should have it (table in `.claude/rules/content.md`):
- `/index.md` and the page's own `.md`
- `/llms.txt`, `/sitemap.xml`, `/rss.xml`, `/resume.json`
- MCP `get_profile`, `list_projects`

## 4. After a production deploy

```bash
npm run check:live -- https://nishantxrana.com
```

Checks live HTML, Markdown negotiation, robots Content-Signal, llms.txt, sitemap, photographs, share images and MCP, and that Cloudflare isn't caching or rewriting HTML (`.claude/rules/deploy-cloudflare.md`).
