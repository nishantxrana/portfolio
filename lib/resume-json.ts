// JSON Resume (https://jsonresume.org/schema) built from the same content layer.
import { site } from '@/content/site'
import { certifications, education, experiences, skillCategories } from '@/content/resume'
import { projects } from '@/lib/content'

export function buildJsonResume() {
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: site.name,
      label: site.role,
      email: site.email,
      url: site.url,
      summary: site.summary,
      location: { region: site.location.city, countryCode: site.location.countryCode },
      profiles: [
        { network: 'GitHub', username: 'nishantxrana', url: site.social.github },
        { network: 'LinkedIn', username: 'nishantxrana', url: site.social.linkedin },
        { network: 'X', username: 'nshntrn', url: site.social.x },
        { network: 'dev.to', username: 'nishantxrana', url: site.social.devto },
      ],
    },
    work: experiences.map((e) => ({
      name: e.company,
      position: e.title,
      url: e.companyUrl,
      location: e.location,
      startDate: e.start,
      ...(e.end ? { endDate: e.end } : {}),
      highlights: e.highlights.map((h) => h.text),
    })),
    projects: projects.map((p) => ({
      name: p.title,
      description: p.summary,
      highlights: p.highlights,
      keywords: p.stack,
      url: p.links.live ?? p.links.github ?? `${site.url}${p.url}`,
      roles: [p.role],
    })),
    education: education.map((e) => ({
      institution: e.institution,
      area: e.field,
      studyType: e.degree,
      startDate: e.start,
      endDate: e.end,
      score: e.score,
    })),
    certificates: certifications.map((c) => ({ name: c.name, issuer: c.issuer, date: c.date, url: c.credentialUrl })),
    skills: skillCategories.map((c) => ({ name: c.name, keywords: c.skills })),
    meta: { canonical: `${site.url}/resume.json`, version: 'v1.0.0', lastModified: site.lastUpdated },
  }
}
