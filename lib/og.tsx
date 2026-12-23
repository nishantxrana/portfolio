import { cacheLife } from 'next/cache'
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { site } from '@/content/site'
import { getProject, type Project } from '@/lib/content'
import type { PhotoId } from '@/lib/photos'
import { tones } from '@/lib/tones'
import { hostOf } from '@/lib/utils'
import { BOX, layoutWorkflow } from '@/lib/workflow'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

// Literal folders, so a deploy bundles only these files.
const readFont = (weight: 400 | 600) =>
  readFile(join(process.cwd(), 'assets/fonts', `source-serif-4-latin-${weight}-normal.woff`))
const readPhoto = (id: PhotoId) => readFile(join(process.cwd(), 'public/photos', `${id}-tall.jpg`))

const ink = '#22271f'
const soft = '#5d6457'
const dot = '#c0584f'
const PANEL = 460

async function Photograph({ id }: { id: PhotoId }) {
  const src = `data:image/jpeg;base64,${(await readPhoto(id)).toString('base64')}`
  // eslint-disable-next-line @next/next/no-img-element -- rendered to a PNG, not to the page
  return <img src={src} alt="" width={PANEL} height={(PANEL * 2000) / 1200} />
}

/** The workflow, drawn with boxes instead of SVG text (the image renderer can't set text inside SVG). */
function Diagram({ project }: { project: Project }) {
  const { nodes, edges, width, height } = layoutWorkflow(project.architecture)
  const k = Math.min((PANEL - 48) / width, 550 / height)
  return (
    <div style={{ display: 'flex', position: 'relative', width: width * k, height: height * k }}>
      <svg width={width * k} height={height * k} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute' }}>
        {edges.map((e) => (
          <path key={e.key} d={e.d} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={2} />
        ))}
      </svg>
      {nodes.map((n) => {
        const start = n.kind === 'client'
        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x * k,
              top: n.y * k,
              width: BOX.w * k,
              height: BOX.h * k,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 7,
              border: `1.5px ${n.kind === 'external' ? 'dashed' : 'solid'} rgba(255,255,255,${start ? 1 : 0.55})`,
              background: start ? '#fff' : n.kind === 'external' ? 'transparent' : 'rgba(255,255,255,0.1)',
              color: start ? ink : '#fff',
              fontSize: Math.min(n.labelSize, 18) * k,
              fontWeight: 600,
            }}
          >
            {n.label}
          </div>
        )
      })}
    </div>
  )
}

interface OgProps {
  title: string
  subtitle?: string
  /** The page's photograph… */
  photo?: PhotoId
  /** …or, for a case study, the project's slug: its workflow is drawn instead. */
  project?: string
}

/** Share image (Open Graph): the page's title on the left, its picture on the right. */
export async function renderOg(props: OgProps) {
  return new Response(await draw(props), { headers: { 'Content-Type': ogContentType } })
}

// Cached bytes rather than a streamed response: that lets Next prerender every share image at build.
async function draw({ title, subtitle, photo = 'kanchenjunga', project: slug }: OgProps) {
  'use cache'
  cacheLife('max')
  const project = slug ? getProject(slug) : undefined
  const [regular, semibold] = await Promise.all([readFont(400), readFont(600)])
  const long = title.length > 34
  const image = new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', background: '#fff', fontFamily: 'Source Serif' }}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 48px 56px 64px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: long ? 50 : 88,
              lineHeight: long ? 1.14 : 1.04,
              letterSpacing: long ? -0.9 : -2,
              fontWeight: 600,
              color: ink,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ marginTop: 26, fontSize: long ? 27 : 32, lineHeight: 1.4, color: soft }}>{subtitle}</div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 27, color: ink }}>
          <div style={{ width: 17, height: 17, borderRadius: 17, background: dot, marginRight: 15 }} />
          <span style={{ fontWeight: 600 }}>{site.name}</span>
          <span style={{ marginLeft: 18, color: soft }}>{hostOf(site.url)}</span>
        </div>
      </div>
      <div
        style={{
          width: PANEL,
          height: '100%',
          display: 'flex',
          alignItems: project ? 'center' : 'flex-start',
          justifyContent: 'center',
          overflow: 'hidden',
          background: project ? tones[project.tone] : '#cdbfae',
        }}
      >
        {project ? <Diagram project={project} /> : await Photograph({ id: photo })}
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: 'Source Serif', data: regular, weight: 400, style: 'normal' },
        { name: 'Source Serif', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  )
  return new Uint8Array(await image.arrayBuffer())
}
