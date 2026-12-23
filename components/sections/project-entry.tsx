import Link from 'next/link'
import type { Project } from '@/lib/content'
import { InlinePicture } from '@/components/site/plate'

export function ProjectLinks({ project: p }: { project: Project }) {
  return (
    <>
      {p.links.live && (
        <a href={p.links.live} target="_blank" rel="noopener">
          Open {p.title}
        </a>
      )}
      {p.links.github && (
        <a href={p.links.github} target="_blank" rel="noopener">
          Source code
        </a>
      )}
    </>
  )
}

/** One project in a list. The home page adds "Why and how I built it"; /projects adds the stack. */
export function ProjectEntry({ project: p, on }: { project: Project; on: 'home' | 'projects' }) {
  const Title = on === 'home' ? 'h3' : 'h2'
  return (
    <article id={p.slug} className="scroll-mt-0 pt-6 pb-9 wide:scroll-mt-10 wide:border-t wide:border-line wide:pt-8.5">
      <InlinePicture project={p} />
      <Title className="text-title">
        <Link href={p.url} className="no-underline hover:underline">
          {p.title}
        </Link>
      </Title>
      <p className="mt-1.5 text-item text-rose italic">{p.tagline}</p>
      <p className="mt-3.5">{p.home.intro}</p>
      <ul className="bullets mt-3.5 text-small text-soft">
        {p.home.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {on === 'projects' && <p className="mt-3.5 text-small text-soft">Built with {p.stack.join(', ')}.</p>}
      <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 font-semibold max-sm:text-small sm:gap-x-5.5 [&_a]:py-1">
        <Link href={p.url} aria-label={`Case study: ${p.title}`}>
          Case study
        </Link>
        <ProjectLinks project={p} />
      </p>
      {on === 'home' && (
        <details className="more mt-5">
          <summary>
            Why and how I built it
            <svg viewBox="0 0 14 9" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M1 1.5l6 6 6-6" />
            </svg>
          </summary>
          <div className="px-4.5 pt-1.5 pb-6 text-small">
            <p>{p.home.why}</p>
            {p.home.how.map((h) => (
              <div key={h.title} className="mt-4.5">
                <h4>{h.title}</h4>
                <p>{h.text}</p>
              </div>
            ))}
            <p className="mt-5 border-t border-line pt-3.5 text-soft">Built with {p.stack.join(', ')}.</p>
          </div>
        </details>
      )}
    </article>
  )
}
