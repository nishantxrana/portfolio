---
paths:
  - "lib/devto.ts"
  - "lib/devto-fixture.ts"
  - "lib/render-markdown.ts"
  - "app/writing/**"
  - "components/sections/post-rows.tsx"
  - "components/sections/writing-index.tsx"
  - "app/api/revalidate/**"
---

# Writing (dev.to) rules

- **dev.to is the only source** of articles (`DEVTO_USERNAME`). Never commit article text to the repo, and don't reintroduce a local posts collection.
- **Fetching.** The list (`getPosts`: metadata only, one request) and each body (`getPostContent(id)`: on demand) are `'use cache'` with `cacheLife('days')` and `cacheTag('devto')`.
  - No request path fetches every body: prerendering, twins and `llms-full.txt` are capped at `PRERENDER_POSTS`, and MCP search uses metadata only.
- **Failures throw.** A background refresh then keeps the old copy, and a build fails rather than deploying an empty Writing section. Don't swallow fetch errors into `[]`.
- **Slug and canonical.**
  - If a post's dev.to canonical URL is `SITE_URL/writing/<slug>`, that slug is used and this site is canonical.
  - Otherwise the dev.to slug is used and the page's canonical points to the post's own canonical (no duplicate-content penalty).
  - The sitemap lists only self-canonical posts.
- **Rendering.** `lib/render-markdown.ts` runs remark-gfm → rehype-raw → **rehype-sanitize** → slug → pretty-code.
  - Sanitize must run before anything adds attributes.
  - dev.to liquid tags become plain links, and `<script>`/`<style>`/`<iframe>` are stripped from the Markdown twin.
  - The HTML is injected with `dangerouslySetInnerHTML` only because it is sanitized.
- **Fixture.** `lib/devto-fixture.ts` serves 25 sample posts in `next dev` without a username, and when `DEVTO_FIXTURE=1` (test builds). It must never be enabled in a production deploy. Sample posts are `noindex` and say "(sample post)".
- **Refresh.** Posts appear within 24h automatically. `/api/revalidate?key=$REVALIDATE_KEY` forces it; the route returns 404 when the key isn't set.
