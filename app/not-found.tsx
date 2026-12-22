import Link from 'next/link'
import { PageHeader } from '@/components/site/page-header'
import { PageShell } from '@/components/site/page-shell'
import { InlinePicture } from '@/components/site/plate'

export default function NotFound() {
  return (
    <PageShell pictures={[{ photo: 'beechwood', for: ['none'] }]}>
      <PageHeader
        title="There’s no page here"
        lead="The address may be mistyped, or the page has moved."
        picture={<InlinePicture photo="beechwood" first />}
      />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-solid">
          Go to the home page
        </Link>
        <Link href="/projects" className="btn">
          See the projects
        </Link>
      </div>
    </PageShell>
  )
}
