---
paths:
  - "app/**"
  - "proxy.ts"
  - "lib/markdown.ts"
  - "lib/jsonld.ts"
  - "next.config.ts"
---

# Routes and the agent contract

This site is built to be read by people **and** AI agents. Every HTML route has machine-readable equivalents, and `npm test` enforces it.

## Adding or changing a page route: checklist

1. `export const ensureStatic = 'navigation'` in the page. Put it on pages, not the root layout: a child can't weaken it.
2. `metadata` / `generateMetadata` with `alternates.canonical` **and** `alternates.types['text/markdown']` pointing at the `.md` twin.
3. A Markdown twin: handle the path in `markdownFor()` and list it in `markdownPaths()` (`lib/markdown.ts`).
4. An entry in `app/llms.txt/route.ts`. It appears in `llms-full.txt` via `markdownPaths`.
5. An entry in `app/sitemap.ts`.
6. JSON-LD where it fits (`lib/jsonld.ts`), with `breadcrumbs()` at minimum.
7. An `opengraph-image.tsx` for the section (reuse `renderOg` in `lib/og.tsx`).
8. Add the path to the `pages` array in `tests/site.spec.ts`. The route-guard test fails if a `page.tsx` has no twin or sitemap entry.
9. Exactly one `<h1>` per page.

## Don't break

- **`proxy.ts` negotiation.** `/x.md` and `Accept: text/markdown` rewrite to `/md/...`. The matcher keeps excluding `_next/`, `api/`, `md/` and static files. `Vary: Accept` stays in the `next.config.ts` headers.
- **Robots policy.** `app/robots.txt/route.ts` keeps the Content-Signal policy `ai-train=no, search=yes, ai-input=yes`. Don't add a `public/robots.txt`.
- **MCP is read-only.** `/api/mcp` tools all have `readOnlyHint: true`. List any new tool in `llms.txt` ("For agents") and in the MCP test.
- **No request-time data.** No `cookies()`, `headers()`, `connection()`, `Date.now()` or uncached `fetch` in server components. External data goes through a `'use cache'` function with `cacheLife` (expire ≥ 5 min), or the build fails `ensureStatic`.
- **Dynamic routes.** Return at least one param from `generateStaticParams`; use a placeholder that 404s when the list is empty.
- **Route handlers.** Use cached helpers too: `'use cache'` can't sit directly in a route handler body.
- **This is Next 16.4.** APIs differ from older versions, so read `node_modules/next/dist/docs/` before using one you haven't used in this repo.
