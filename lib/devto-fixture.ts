// Sample dev.to API responses for `next dev` (when DEVTO_USERNAME is unset) and for tests
// (DEVTO_FIXTURE=1). Shaped like GET /api/articles/{id}. Never used in a production build unless
// DEVTO_FIXTURE=1 is set explicitly. These are placeholders, not real articles.
import type { DevtoArticle } from './devto'

function article(
  id: number,
  slug: string,
  title: string,
  published_at: string,
  tags: string[],
  body_markdown: string,
  canonical?: string,
): DevtoArticle {
  const url = `https://dev.to/sample/${slug}`
  return {
    id,
    cover_image: null,
    reading_time_minutes: 3,
    edited_at: null,
    slug,
    title,
    description: `Sample article for local development and tests: ${title.toLowerCase()}.`,
    url,
    canonical_url: canonical ?? url,
    published_at,
    tag_list: tags,
    body_markdown,
  }
}

const detailed = (site: string): DevtoArticle[] => [
  article(
    900001,
    'sample-pipeline-notes-4k2j',
    'Sample: pipeline notes',
    '2026-11-20T09:00:00Z',
    ['devops', 'azure', 'cicd'],
    `This is **sample content** used when no dev.to username is configured.

## A code block

\`\`\`yaml
trigger:
  branches:
    include: [main]
steps:
  - script: echo "hello"
\`\`\`

## A table

| Stage | Tool |
| ----- | ---- |
| Build | Azure Pipelines |
| Deploy | Helm |

## An embed

{% github nishantxrana/portfolio %}

{% embed https://learn.microsoft.com/azure/aks/ %}

Reference: https://learn.microsoft.com/azure/devops/pipelines/process/stages-and-a-very-long-path-that-must-wrap-on-phones

<script>alert('stripped by the sanitizer')</script>
`,
    `${site}/writing/sample-pipeline-notes`,
  ),
  article(
    900002,
    'sample-cluster-checklist-9x1p',
    'Sample: cluster checklist',
    '2026-11-10T09:00:00Z',
    ['kubernetes', 'aks'],
    `Sample article whose canonical URL is still the dev.to one, so this site points its canonical there.

## Checklist

- [x] Node pools sized
- [ ] Alerts wired
`,
  ),
  article(
    900003,
    'sample-agents-and-infra-2m8q',
    'Sample: agents and infrastructure',
    '2026-11-01T09:00:00Z',
    ['ai', 'mcp'],
    `---
title: Sample with editor front matter
published: true
tags: ai, mcp
---

## Why

Short sample body.

## How

\`inline code\` and a [relative link](/projects).
`,
    `${site}/writing/sample-agents-and-infra`,
  ),
]

/** 3 detailed samples + enough short ones to exercise pagination (25 total). */
export function fixtureArticles(site: string): DevtoArticle[] {
  const filler = Array.from({ length: 22 }, (_, i) =>
    article(
      900100 + i,
      `sample-note-${i + 1}-zz${i}`,
      `Sample note ${i + 1}`,
      new Date(Date.UTC(2026, 9, 28 - i, 9)).toISOString(),
      ['notes'],
      `## Note\n\nSample note ${i + 1}.`,
      `${site}/writing/sample-note-${i + 1}`,
    ),
  )
  return [...detailed(site), ...filler]
}
