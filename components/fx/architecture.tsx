import type { Project } from '@/lib/content'
import { cn } from '@/lib/utils'

type Arch = Project['architecture']
type Node = Arch['nodes'][number]

const W = 188
const H = 58
const GAP_MAIN = 116 // between columns (flow direction): room for edge labels (≤ 15 chars, see velite.config.ts)
const GAP_CROSS = 30 // between rows
const PAD = 24

const kindStyle: Record<Node['kind'], { stroke: string; dot: string; dash?: string }> = {
  client: { stroke: 'stroke-foreground/60', dot: 'fill-foreground' },
  service: { stroke: 'stroke-accent/80', dot: 'fill-accent' },
  data: { stroke: 'stroke-cyan/80', dot: 'fill-cyan' },
  external: { stroke: 'stroke-line-strong', dot: 'fill-subtle', dash: '4 4' },
  security: { stroke: 'stroke-amber/80', dot: 'fill-amber' },
}

// Approximate glyph widths of the mono font at the sizes used below, to keep text inside boxes.
const CH_LABEL = 7.3 // 12px
const CH_KIND = 5.6 // 8px, tracking-wider

/** The kind tag sits right of the label; drop it when the label would run into it (the dot and stroke still show the kind). */
function kindFits(n: Node) {
  return 24 + n.label.length * CH_LABEL + 10 + kindLabel[n.kind].length * CH_KIND <= W - 10
}

const kindLabel: Record<Node['kind'], string> = {
  client: 'client',
  service: 'service',
  data: 'data',
  external: 'external',
  security: 'security',
}

function layout(arch: Arch, vertical: boolean) {
  const cols = Math.max(...arch.nodes.map((n) => n.col)) + 1
  const rows = Math.max(...arch.nodes.map((n) => n.row)) + 1
  const pos = new Map<string, { x: number; y: number }>()
  for (const n of arch.nodes) {
    const main = n.col
    const cross = n.row
    pos.set(
      n.id,
      vertical
        ? { x: PAD + cross * (W + GAP_CROSS), y: PAD + main * (H + GAP_MAIN) }
        : { x: PAD + main * (W + GAP_MAIN), y: PAD + cross * (H + GAP_CROSS) },
    )
  }
  const width = vertical ? PAD * 2 + rows * W + (rows - 1) * GAP_CROSS : PAD * 2 + cols * W + (cols - 1) * GAP_MAIN
  const height = vertical ? PAD * 2 + cols * H + (cols - 1) * GAP_MAIN : PAD * 2 + rows * H + (rows - 1) * GAP_CROSS
  return { pos, width, height }
}

function edgePath(a: { x: number; y: number }, b: { x: number; y: number }, vertical: boolean) {
  if (!vertical) {
    if (Math.abs(a.x - b.x) < 1) {
      // same column: vertical connector
      const x = a.x + W / 2
      const [y1, y2] = b.y > a.y ? [a.y + H, b.y] : [a.y, b.y + H]
      return { d: `M ${x} ${y1} V ${y2}`, mid: { x, y: (y1 + y2) / 2 } }
    }
    const fwd = b.x > a.x
    const x1 = fwd ? a.x + W : a.x
    const x2 = fwd ? b.x : b.x + W
    const y1 = a.y + H / 2
    const y2 = b.y + H / 2
    const mx = (x1 + x2) / 2
    const r = Math.min(10, Math.abs(y2 - y1) / 2, Math.abs(mx - x1))
    if (Math.abs(y1 - y2) < 1) return { d: `M ${x1} ${y1} H ${x2}`, mid: { x: mx, y: y1 } }
    const sy = y2 > y1 ? 1 : -1
    const sx = fwd ? 1 : -1
    return {
      d: `M ${x1} ${y1} H ${mx - sx * r} Q ${mx} ${y1} ${mx} ${y1 + sy * r} V ${y2 - sy * r} Q ${mx} ${y2} ${mx + sx * r} ${y2} H ${x2}`,
      mid: { x: mx, y: (y1 + y2) / 2 },
    }
  }
  if (Math.abs(a.y - b.y) < 1) {
    const y = a.y + H / 2
    const [x1, x2] = b.x > a.x ? [a.x + W, b.x] : [a.x, b.x + W]
    return { d: `M ${x1} ${y} H ${x2}`, mid: { x: (x1 + x2) / 2, y } }
  }
  const fwd = b.y > a.y
  const y1 = fwd ? a.y + H : a.y
  const y2 = fwd ? b.y : b.y + H
  const x1 = a.x + W / 2
  const x2 = b.x + W / 2
  const my = (y1 + y2) / 2
  const r = Math.min(10, Math.abs(x2 - x1) / 2, Math.abs(my - y1))
  if (Math.abs(x1 - x2) < 1) return { d: `M ${x1} ${y1} V ${y2}`, mid: { x: x1, y: my } }
  const sx = x2 > x1 ? 1 : -1
  const sy = fwd ? 1 : -1
  return {
    d: `M ${x1} ${y1} V ${my - sy * r} Q ${x1} ${my} ${x1 + sx * r} ${my} H ${x2 - sx * r} Q ${x2} ${my} ${x2} ${my + sy * r} V ${y2}`,
    mid: { x: (x1 + x2) / 2, y: my },
  }
}

function Diagram({ arch, vertical, title, id }: { arch: Arch; vertical: boolean; title: string; id: string }) {
  const { pos, width, height } = layout(arch, vertical)
  const titleId = `${id}-${vertical ? 'v' : 'h'}-title`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full font-mono"
      role="img"
      aria-labelledby={titleId}
      // Vertical (phone) diagrams keep a readable minimum size and scroll sideways if needed.
      style={vertical ? { maxWidth: width, minWidth: Math.min(width, 520) } : { maxWidth: width * 1.15 }}
    >
      <title id={titleId}>{title}</title>
      <defs>
        <marker
          id={`${titleId}-arrow`}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L8 4 L0 8 z" className="fill-line-strong" />
        </marker>
      </defs>

      {arch.edges.map((e, i) => {
        const a = pos.get(e.from)
        const b = pos.get(e.to)
        if (!a || !b) return null
        const { d, mid } = edgePath(a, b, vertical)
        return (
          <g key={`${e.from}-${e.to}`}>
            <path
              d={d}
              fill="none"
              className="stroke-line-strong"
              strokeWidth={1.25}
              markerEnd={`url(#${titleId}-arrow)`}
            />
            <circle
              r={2.6}
              className="arch-packet fill-accent"
              style={{ offsetPath: `path('${d}')`, animationDelay: `${i * 0.45}s` }}
            />
            {e.label && (
              <g transform={`translate(${mid.x} ${mid.y})`}>
                <rect
                  x={-(e.label.length * 3.3 + 7)}
                  y={-8}
                  width={e.label.length * 6.6 + 14}
                  height={16}
                  rx={8}
                  className="fill-background stroke-line"
                />
                <text textAnchor="middle" dy={3.5} className="fill-muted-foreground text-[9.5px]">
                  {e.label}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {arch.nodes.map((n) => {
        const p = pos.get(n.id)!
        const s = kindStyle[n.kind]
        return (
          <g key={n.id} transform={`translate(${p.x} ${p.y})`}>
            <rect
              width={W}
              height={H}
              rx={10}
              className={cn('fill-surface', s.stroke)}
              strokeWidth={1.25}
              strokeDasharray={s.dash}
            />
            <circle cx={14} cy={17} r={3} className={s.dot} />
            <text x={24} y={21} className="fill-foreground text-[12px] font-medium">
              {n.label}
            </text>
            {n.sub && (
              <text x={14} y={41} className="fill-subtle text-[9.5px]">
                {n.sub}
              </text>
            )}
            {kindFits(n) && (
              <text x={W - 10} y={21} textAnchor="end" className="fill-subtle/70 text-[8px] tracking-wider uppercase">
                {kindLabel[n.kind]}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** Responsive architecture diagram: horizontal flow on wide containers, vertical on narrow ones. */
export function Architecture({
  arch,
  title,
  id,
  className,
}: {
  arch: Arch
  title: string
  id: string
  className?: string
}) {
  return (
    <figure className={cn('@container', className)}>
      <div className="hidden justify-center @[40rem]:flex">
        <Diagram arch={arch} vertical={false} title={title} id={id} />
      </div>
      <div
        className="-mx-4 [scrollbar-width:thin] overflow-x-auto px-4 pb-2 @[40rem]:hidden"
        data-lenis-prevent
        tabIndex={0}
        role="group"
        aria-label={`${title} (scroll horizontally)`}
      >
        <div className="mx-auto w-fit min-w-full">
          <Diagram arch={arch} vertical title={title} id={id} />
        </div>
      </div>
    </figure>
  )
}

/** Mermaid source for the same diagram (used by Markdown twins). */
export function architectureToMermaid(arch: Arch) {
  const q = (s: string) => s.replace(/"/g, "'")
  const lines = ['flowchart LR']
  for (const n of arch.nodes) lines.push(`  ${n.id}["${q(n.label)}${n.sub ? `<br/>${q(n.sub)}` : ''}"]`)
  for (const e of arch.edges) lines.push(`  ${e.from} -->${e.label ? `|"${q(e.label)}"|` : ''} ${e.to}`)
  return lines.join('\n')
}
