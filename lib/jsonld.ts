import { site } from '@/content/site'
import { certifications, education, experiences, skillCategories } from '@/content/resume'
import type { Post, Project } from '@/lib/content'

const personId = `${site.url}/#person`
const websiteId = `${site.url}/#website`

export function personNode() {
  return {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    givenName: site.givenName,
    familyName: site.familyName,
    jobTitle: site.role,
    description: site.summary,
    url: site.url,
    image: `${site.url}/opengraph-image`,
    email: `mailto:${site.email}`,
    address: { '@type': 'PostalAddress', addressRegion: site.location.city, addressCountry: site.location.countryCode },
    worksFor: { '@type': 'Organization', name: site.worksFor.name, url: site.worksFor.url },
    alumniOf: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
    knowsAbout: [...new Set(skillCategories.flatMap((c) => c.skills))],
    hasCredential: certifications.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: c.name,
      credentialCategory: 'certification',
      recognizedBy: { '@type': 'Organization', name: c.issuer },
      dateCreated: c.date,
      ...(c.credentialUrl ? { url: c.credentialUrl } : {}),
    })),
    hasOccupation: experiences.map((e) => ({
      '@type': 'Occupation',
      name: e.title,
      skills: e.technologies.join(', '),
    })),
    sameAs: [site.social.github, site.social.linkedin, site.social.x, site.social.devto],
  }
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: site.url,
    name: site.name,
    description: site.description,
    inLanguage: 'en',
    publisher: { '@id': personId },
  }
}

export function profilePage() {
  return graph([
    {
      '@type': 'ProfilePage',
      '@id': `${site.url}/#profile`,
      url: site.url,
      name: `${site.name} — ${site.role}`,
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId },
      dateModified: site.lastUpdated,
    },
    personNode(),
    websiteNode(),
  ])
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path === '/' ? '' : it.path}`,
    })),
  }
}

export function projectGraph(p: Project) {
  return graph([
    {
      '@type': 'SoftwareSourceCode',
      '@id': `${site.url}${p.url}#project`,
      name: p.title,
      headline: p.tagline,
      description: p.summary,
      url: `${site.url}${p.url}`,
      ...(p.links.github ? { codeRepository: p.links.github } : {}),
      programmingLanguage: p.stack,
      keywords: p.stack.join(', '),
      author: { '@id': personId },
      dateModified: p.updated,
    },
    breadcrumbs([
      { name: 'Projects', path: '/projects' },
      { name: p.title, path: p.url },
    ]),
    personNode(),
  ])
}

export function postGraph(p: Post, wordCount?: number) {
  return graph([
    {
      '@type': 'BlogPosting',
      '@id': `${site.url}${p.url}#article`,
      headline: p.title,
      description: p.summary,
      url: `${site.url}${p.url}`,
      mainEntityOfPage: p.canonical,
      datePublished: p.date,
      dateModified: p.updated ?? p.date,
      keywords: p.tags.join(', '),
      ...(wordCount ? { wordCount } : {}),
      author: { '@id': personId },
      publisher: { '@id': personId },
      image: p.cover ?? `${site.url}${p.url}/opengraph-image`,
      // The same article on dev.to, where comments and reactions live.
      sameAs: p.devtoUrl,
      discussionUrl: p.devtoUrl,
    },
    breadcrumbs([
      { name: 'Writing', path: '/writing' },
      { name: p.title, path: p.url },
    ]),
    personNode(),
  ])
}

export function graph(nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes }
}

/** Serialize for a <script type="application/ld+json">, escaping `<` per Next's JSON-LD guide. */
export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
