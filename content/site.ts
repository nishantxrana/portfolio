// Single source of truth for identity + links. Every surface (HTML, markdown twins,
// JSON-LD, llms.txt, résumé JSON, MCP) reads from here. The résumé PDF is the owner's own file (SITE_RESUME_URL).
//
// Values that change can be overridden from .env (or Vercel env vars) without touching code:
// see env.example. next.config.ts inlines them at build time; the literals below are defaults.

const env = {
  name: process.env.SITE_NAME,
  role: process.env.SITE_ROLE,
  tagline: process.env.SITE_TAGLINE,
  url: process.env.SITE_URL,
  email: process.env.SITE_EMAIL,
  location: process.env.SITE_LOCATION,
  availability: process.env.SITE_AVAILABILITY,
  github: process.env.SITE_GITHUB_URL,
  linkedin: process.env.SITE_LINKEDIN_URL,
  x: process.env.SITE_X_URL,
  resumeUrl: process.env.SITE_RESUME_URL,
  showExperience: process.env.SITE_SHOW_EXPERIENCE,
  showProjects: process.env.SITE_SHOW_PROJECTS,
  showSkills: process.env.SITE_SHOW_SKILLS,
  showCredentials: process.env.SITE_SHOW_CREDENTIALS,
}

const or = (value: string | undefined, fallback: string) => (value && value.trim() ? value.trim() : fallback)
const flag = (value: string | undefined, fallback = true) => (value ? value.toLowerCase() === 'true' : fallback)

const name = or(env.name, 'Nishant Rana')
const [givenName = name, ...rest] = name.split(' ')
// SITE_LOCATION is free text like "Haryana, India".
const [city = 'Haryana', country = 'India'] = or(env.location, 'Haryana, India')
  .split(',')
  .map((s) => s.trim())

export const site = {
  name,
  givenName,
  familyName: rest.join(' ') || name,
  role: or(env.role, 'Software Engineer – DevOps & Cloud'),
  tagline: or(env.tagline, 'DevOps & Cloud Engineer · Microsoft Azure'),
  /** One-sentence pitch used for <meta description>, OG, llms.txt. */
  description:
    'DevOps & Cloud engineer on Azure. Cut Azure costs 30% for American Express, deployed 20+ .NET microservices to AKS, and built an Azure OpenAI RAG tool that won a 1,300+ person hackathon.',
  /** Opening of the home page: a lead paragraph, then supporting ones. Also in the home Markdown twin. */
  intro: {
    lead: 'I look after production systems on Microsoft Azure at Grazitti Interactive. Most of my work is Kubernetes, release pipelines, monitoring, and finding out why the cloud bill is higher than it should be.',
    more: [
      'I also build open-source tools for teams on Azure DevOps. They deal with settings that differ between staging and production, builds that fail without saying why, and permissions nobody has checked in a while.',
      'Right now I’m learning how to give AI agents useful access to infrastructure without giving them the keys.',
    ],
  },
  /** Longer bio for the résumé summary and structured data. */
  summary:
    'I run cloud infrastructure on Microsoft Azure: AKS deployments with Docker and Helm, CI/CD pipelines across Azure DevOps, GitLab and Jenkins, and monitoring with Prometheus, Grafana and Azure Monitor. I care about reliable releases, lean cloud bills and alerts you can act on, and I build AI tooling on Azure OpenAI and AI Foundry.',
  /** Plain job title for the page itself; `role` is the exact résumé title. */
  title: 'DevOps and cloud engineer',
  /** Line under "Projects" on the home page. Keep it true when a project is added. */
  projectsNote: 'Open-source tools for teams on Azure DevOps.',
  url: or(env.url, 'https://nishantxrana.com').replace(/\/$/, ''),
  email: or(env.email, 'nishantxrana@gmail.com'),
  location: { city, country, countryCode: 'IN', timeZone: 'Asia/Kolkata' },
  /** Shown under the name on the home page when set, e.g. "Open to new roles". Empty hides it. */
  availability: or(env.availability, ''),
  /**
   * Résumé PDF, from SITE_RESUME_URL only (the PDF is the source; the site follows it). Empty when
   * unset or not an http(s) URL: résumé buttons then render disabled and feeds omit the link.
   */
  resumeUrl: /^https?:\/\//i.test(env.resumeUrl?.trim() ?? '') ? env.resumeUrl!.trim() : '',
  worksFor: { name: 'Grazitti Interactive', url: 'https://www.grazitti.com' },
  social: {
    github: or(env.github, 'https://github.com/nishantxrana'),
    linkedin: or(env.linkedin, 'https://linkedin.com/in/nishantxrana'),
    x: or(env.x, 'https://x.com/nshntrn'),
    devto: `https://dev.to/${or(process.env.DEVTO_USERNAME, 'nishantxrana')}`,
  },
  /** Home-page sections that can be switched off from env ("false"). */
  sections: {
    experience: flag(env.showExperience),
    projects: flag(env.showProjects),
    skills: flag(env.showSkills),
    credentials: flag(env.showCredentials),
  },
  locale: 'en_US',
  lastUpdated: '2026-12-22',
}

export type Site = typeof site
