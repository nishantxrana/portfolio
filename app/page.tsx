import { Hero } from '@/components/sections/hero'
import {
  CapabilitiesSection,
  CredentialsSection,
  ExperienceSection,
  ShellSection,
  WorkSection,
  WritingSection,
} from '@/components/sections/home-sections'
import { JsonLd } from '@/components/site/json-ld'
import { profilePage } from '@/lib/jsonld'
import { site } from '@/content/site'

// Guarantee: this route is fully prerendered (no request-time rendering).
export const ensureStatic = 'navigation'

export default function Home() {
  return (
    <>
      <JsonLd data={profilePage()} />
      <Hero />
      {site.sections.projects && <WorkSection />}
      {site.sections.experience && <ExperienceSection />}
      {site.sections.skills && <CapabilitiesSection />}
      {site.sections.credentials && <CredentialsSection />}
      <WritingSection />
      <ShellSection />
    </>
  )
}
