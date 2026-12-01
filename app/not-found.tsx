import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[80svh] flex-col justify-center pt-24">
      <div className="surface max-w-2xl overflow-hidden font-mono text-[13px]">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-3" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-red/70" />
          <span className="size-2.5 rounded-full bg-amber/70" />
          <span className="size-2.5 rounded-full bg-accent/70" />
        </div>
        <div className="space-y-1.5 p-5 leading-relaxed">
          <p>
            <span className="text-accent">❯</span> kubectl get page
          </p>
          <p className="text-red">Error from server (NotFound): pages &quot;this-one&quot; not found</p>
          <p className="text-subtle"># it may have been moved, renamed, or never deployed</p>
        </div>
      </div>
      <h1 className="mt-12 text-headline font-semibold">
        404 — <span className="font-serif font-normal text-accent italic">no such route</span>.
      </h1>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background"
        >
          Back home
        </Link>
        <Link
          href="/projects"
          className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-medium"
        >
          See the work
        </Link>
      </div>
    </section>
  )
}
