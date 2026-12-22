import { site } from '@/content/site'
import { getPosts } from '@/lib/content'
import { profilePage } from '@/lib/jsonld'
import { JsonLd } from '@/components/site/json-ld'
import { PageShell } from '@/components/site/page-shell'
import {
  CertificatesSection,
  ContactSection,
  homeIndex,
  homePictures,
  IntroSection,
  ProjectsSection,
  ToolsSection,
  WorkSection,
  WritingSection,
} from '@/components/sections/home'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export default async function Home() {
  const posts = await getPosts()
  return (
    <PageShell index={homeIndex(posts)} pictures={homePictures(posts)}>
      <JsonLd data={profilePage()} />
      <IntroSection />
      {site.sections.projects && <ProjectsSection />}
      {site.sections.experience && <WorkSection />}
      <WritingSection posts={posts} />
      {site.sections.skills && <ToolsSection />}
      {site.sections.credentials && <CertificatesSection />}
      <ContactSection />
    </PageShell>
  )
}
