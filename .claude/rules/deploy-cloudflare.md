---
paths:
  - "next.config.ts"
  - "proxy.ts"
  - "app/robots.txt/**"
  - "app/api/**"
  - "scripts/check-live.mjs"
---

# Deploy: Vercel behind Cloudflare

The domain's DNS is on Cloudflare, proxied (orange cloud) in front of Vercel. Checked working as configured on 2026-12-01:
- HTML is not cached by Cloudflare: `cf-cache-status: DYNAMIC`, because Vercel sends `max-age=0, must-revalidate`.
- There's no HTML rewriting, and robots.txt is passed through.
- `Accept: text/markdown` negotiation and `Vary: Accept` work.
- AI crawlers get 200.

The 24h writing cache lives in **Vercel** (Next.js `use cache`), so there's nothing to purge in Cloudflare after `/api/revalidate`.

**Don't enable these in the Cloudflare zone** (each breaks part of the site):

| Setting | What breaks |
| --- | --- |
| Cache Everything / cache rules for HTML | Cloudflare ignores `Vary: Accept`, so agents get HTML instead of Markdown or the reverse, and pages go stale after deploys |
| Rocket Loader | Rewrites Next.js `<script>` tags, so hydration fails and the index, search and copy buttons stop working |
| Email Address Obfuscation | Rewrites `mailto:` links in the HTML, causing a React hydration mismatch |
| Managed robots.txt / "Block AI bots" / AI Labyrinth | Overrides the Content-Signal policy and blocks the agents this site is built for |
| Bot Fight Mode / JS challenges on `/api/mcp`, `*.md`, `/llms*.txt` | MCP clients and agents can't solve challenges |
| Auto Minify / HTML rewriting features | Can alter markup and break hydration |

Cloudflare Web Analytics is on and appends its beacon `<script>` to HTML responses. That's fine: React 19 ignores injected third-party scripts during hydration. Turn it off only if hydration warnings ever point at it.

SSL/TLS mode must be **Full (strict)**. Keep the domain verified in Vercel.

After every production deploy, run `npm run check:live -- https://nishantxrana.com`.
