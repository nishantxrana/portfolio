// Structured résumé data (experience, skills, education, certifications).
// Source: the owner's résumé PDF — copy its claims exactly; these feed the site, JSON Resume and MCP.

export interface Highlight {
  /** The résumé's own sentence, word for word. */
  text: string
  /** The opening words of `text`, shown in bold on the site. Must match the start of `text` exactly. */
  lead: string
  badge?: string
}

/** What follows the lead, as its own sentence. */
export function highlightRest(h: Highlight) {
  const rest = h.text.slice(h.lead.length).replace(/^[,\s]+/, '')
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}

export interface Experience {
  id: string
  title: string
  company: string
  companyUrl?: string
  location: string
  start: string // YYYY-MM
  end?: string // YYYY-MM, omitted = present
  highlights: Highlight[]
  technologies: string[]
}

export interface SkillCategory {
  id: string
  name: string
  description: string
  skills: string[]
}

export interface Education {
  id: string
  degree: string
  field: string
  institution: string
  location: string
  start: string
  end: string
  score?: string
}

export interface Certification {
  id: string
  code: string
  name: string
  issuer: string
  date: string // YYYY-MM
  credentialUrl?: string
}

export const experiences: Experience[] = [
  {
    id: 'grazitti-swe',
    title: 'Software Engineer – DevOps & Cloud',
    company: 'Grazitti Interactive',
    companyUrl: 'https://www.grazitti.com',
    location: 'Haryana, India',
    start: '2025-01',
    highlights: [
      {
        lead: 'Reduced Azure costs by 30% for American Express',
        text: 'Reduced Azure costs by 30% for American Express by right-sizing over-provisioned resources and migrating VMs to App Services and Function Apps.',
      },
      {
        lead: 'Deployed 20+ .NET microservices to Azure Kubernetes Service (AKS)',
        text: 'Deployed 20+ .NET microservices to Azure Kubernetes Service (AKS) using Docker and Helm, enabling high availability and zero-downtime rollbacks.',
      },
      {
        lead: 'Automated CI/CD pipelines',
        text: 'Automated CI/CD pipelines across Azure DevOps, GitLab CI/CD and Jenkins for multiple client environments.',
      },
      {
        lead: 'Improved incident detection',
        text: 'Improved incident detection with Prometheus, Grafana, Azure Monitor and Application Insights alerting.',
      },
      {
        lead: 'Optimized IIS release deployments',
        text: 'Optimized IIS release deployments by stopping upload and backup folders from being packaged and synced, using an MSBuild exclude argument and skip directives.',
      },
      {
        lead: 'Designed a migration of classic release pipeline variables',
        text: 'Designed a migration of classic release pipeline variables into Azure DevOps Variable Group Libraries across 5 Function Apps and 3 environments.',
      },
      {
        lead: 'Created a security audit report',
        text: 'Created a security audit report on Azure DevOps repositories and pipelines covering credentials in config files, shared production VM access and variables missing from variable groups.',
      },
      {
        lead: 'Built an Azure OpenAI RAG tool that turns meeting transcripts into requirement documents',
        text: 'Built an Azure OpenAI RAG tool that turns meeting transcripts into requirement documents, winning a company-wide hackathon (1,300+ employees).',
        badge: 'Winner',
      },
    ],
    technologies: [
      'Azure DevOps',
      'GitLab CI/CD',
      'Jenkins',
      'AKS',
      'Docker',
      'Helm',
      '.NET',
      'Azure App Service',
      'Azure Functions',
      'IIS',
      'MSBuild',
      'Azure Monitor',
      'Application Insights',
      'Prometheus',
      'Grafana',
      'Azure OpenAI',
      'RAG',
    ],
  },
]

export const skillCategories: SkillCategory[] = [
  {
    id: 'cloud',
    name: 'Cloud',
    description: 'Microsoft Azure services',
    skills: [
      'Microsoft Azure',
      'AKS',
      'App Service',
      'Function Apps',
      'Virtual Machines',
      'VNets',
      'NSG',
      'Load Balancers',
      'Application Gateway',
      'Azure Key Vault',
      'Azure SQL',
      'Storage Accounts',
    ],
  },
  {
    id: 'iac-containers',
    name: 'IaC & Containers',
    description: 'Infrastructure and orchestration',
    skills: ['Terraform', 'Infrastructure as Code (IaC)', 'Docker', 'Kubernetes', 'Helm'],
  },
  {
    id: 'cicd',
    name: 'CI/CD & Tooling',
    description: 'Pipelines and delivery',
    skills: [
      'CI/CD',
      'Azure DevOps (YAML pipelines, Repos, Artifacts)',
      'Azure Pipelines',
      'GitHub Actions',
      'GitLab CI/CD',
      'Jenkins',
      'Git',
      'MSBuild',
      'Jira',
    ],
  },
  {
    id: 'observability',
    name: 'Observability & Scripting',
    description: 'Monitoring and automation',
    skills: ['Azure Monitor', 'Application Insights', 'Prometheus', 'Grafana', 'Bash', 'PowerShell', 'Python'],
  },
  {
    id: 'ai-web',
    name: 'AI & Web',
    description: 'AI platforms and application stack',
    skills: [
      'Azure OpenAI',
      'Azure AI Foundry',
      'RAG',
      'Vector Embeddings',
      '.NET',
      'Node.js',
      'React.js',
      'REST APIs',
    ],
  },
]

export const education: Education[] = [
  {
    id: 'btech',
    degree: 'B.Tech',
    field: 'Computer Science & Engineering',
    institution: 'Chandigarh Engineering College',
    location: 'Chandigarh, India',
    start: '2020',
    end: '2024',
    score: 'CGPA 8.12 / 10',
  },
]

export const certifications: Certification[] = [
  {
    id: 'az-204',
    code: 'AZ-204',
    name: 'Microsoft Certified: Azure Developer Associate',
    issuer: 'Microsoft',
    date: '2025-05',
    credentialUrl:
      'https://learn.microsoft.com/api/credentials/share/en-us/Nishant-2490/86227C61FF8E2B7D?sharingId=7C5B7CF861970B97',
  },
  {
    id: 'ai-102',
    code: 'AI-102',
    name: 'Microsoft Certified: Azure AI Engineer Associate',
    issuer: 'Microsoft',
    date: '2025-05',
    credentialUrl:
      'https://learn.microsoft.com/api/credentials/share/en-us/nishantxrana/3BF09ED76E73C1F0?sharingId=749C77E590B75703',
  },
]

/** Headline numbers for the Markdown twin and MCP. Every one is a résumé claim. */
export const metrics = [
  { value: 30, suffix: '%', label: 'Azure cost cut', context: 'American Express' },
  { value: 20, suffix: '+', label: 'Microservices on AKS', context: 'Helm · zero-downtime' },
  { value: 1300, suffix: '+', label: 'Hackathon, won', context: 'Azure OpenAI + RAG' },
  { value: certifications.length, suffix: '×', label: 'Microsoft certified', context: 'AZ-204 · AI-102' },
] as const

export function formatPeriod(start: string, end?: string) {
  const fmt = (v: string) =>
    v.length === 4
      ? v
      : new Date(`${v}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
  return `${fmt(start)} – ${end ? fmt(end) : 'Present'}`
}
