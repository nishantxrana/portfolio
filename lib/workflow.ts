// The workflow diagrams. Each project's `architecture` (nodes and edges in its MDX) is drawn by
// components/site/workflow.tsx, and written as Mermaid in the Markdown twin. Same data, both readers.
import type { Project } from '@/lib/content'

export type Architecture = Project['architecture']
export type WorkflowNode = Architecture['nodes'][number]

// One geometry for the desktop picture and the phone figure. Sized so labels stay ≥ 12px on a 360px phone.
export const BOX = { w: 164, h: 92 }
const GAP_X = 24
const GAP_Y = 58
/** More air between steps in the tall picture beside the text. */
export const ROOMY = 84
const PAD = 3
const TEXT_W = BOX.w - 20
const SUB_SIZE = 15.5

export interface PlacedNode {
  id: string
  kind: WorkflowNode['kind']
  x: number
  y: number
  label: string
  labelSize: number
  sub: string[]
}
export interface PlacedEdge {
  key: string
  d: string
  label?: { x: number; y: number; text: string; anchor: 'start' | 'end' }
}

/** Break a short phrase into at most two balanced lines that fit the box. */
function wrap(text: string) {
  const fits = (s: string) => s.length * SUB_SIZE * 0.53 <= TEXT_W
  if (fits(text)) return [text]
  const words = text.split(' ')
  let best = [text]
  let bestLen = Infinity
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const len = Math.max(...lines.map((l) => l.length))
    if (len < bestLen) [best, bestLen] = [lines, len]
  }
  return best
}

/** How far below a box its lines turn towards other lanes. Labels sit under that turn. */
const TURN = 20
const labelY = (y1: number, y2: number, dir: number) => (y1 + dir * TURN + y2) / 2 + 4

const ARROW = 6
/** Arrowhead at the end of a path that arrives at (x, y) moving in direction (dx, dy). */
const head = (x: number, y: number, dx: number, dy: number) =>
  dy
    ? `M${x - ARROW} ${y - dy * ARROW}L${x} ${y}L${x + ARROW} ${y - dy * ARROW}`
    : `M${x - dx * ARROW} ${y - ARROW}L${x} ${y}L${x - dx * ARROW} ${y + ARROW}`

/** A line may not run behind another box. Fails the build with the fix, instead of drawing a wrong diagram. */
function assertClear(arch: Architecture, from: string, to: string) {
  const a = arch.nodes.find((n) => n.id === from)!
  const b = arch.nodes.find((n) => n.id === to)!
  const between = (v: number, p: number, q: number) => v > Math.min(p, q) && v < Math.max(p, q)
  const hit = arch.nodes.find((n) =>
    a.col === b.col ? n.col === a.col && between(n.row, a.row, b.row) : n.row === b.row && between(n.col, a.col, b.col),
  )
  if (hit)
    throw new Error(
      `architecture edge ${from} → ${to} would run behind "${hit.id}": move one of them to another col or row`,
    )
}

/** `col` runs down the page (steps), `row` runs across it (lanes). */
export function layoutWorkflow(arch: Architecture, gapY = GAP_Y) {
  // Close up lanes nobody uses, so a one- or two-lane flow is centred.
  const lanes = [...new Set(arch.nodes.map((n) => n.row))].sort((a, b) => a - b)
  const at = new Map(
    arch.nodes.map((n) => [n.id, { x: PAD + lanes.indexOf(n.row) * (BOX.w + GAP_X), y: PAD + n.col * (BOX.h + gapY) }]),
  )
  const nodes: PlacedNode[] = arch.nodes.map((n) => ({
    id: n.id,
    kind: n.kind,
    ...at.get(n.id)!,
    label: n.label,
    labelSize: Math.min(19, Math.floor((TEXT_W / (n.label.length * 0.5)) * 10) / 10),
    sub: n.sub ? wrap(n.sub) : [],
  }))

  const edges: PlacedEdge[] = arch.edges.map((e) => {
    const a = at.get(e.from)
    const b = at.get(e.to)
    if (!a || !b) throw new Error(`architecture edge ${e.from} → ${e.to} names a node that doesn't exist`)
    assertClear(arch, e.from, e.to)
    const key = `${e.from}-${e.to}`
    if (a.y === b.y) {
      const dir = b.x > a.x ? 1 : -1
      const y = a.y + BOX.h / 2
      const x1 = dir > 0 ? a.x + BOX.w : a.x
      const x2 = dir > 0 ? b.x : b.x + BOX.w
      return { key, d: `M${x1} ${y}H${x2 - dir}${head(x2 - dir, y, dir, 0)}` }
    }
    const dir = b.y > a.y ? 1 : -1
    const x1 = a.x + BOX.w / 2
    const x2 = b.x + BOX.w / 2
    const y1 = dir > 0 ? a.y + BOX.h : a.y
    const y2 = (dir > 0 ? b.y : b.y + BOX.h) - dir
    const tip = head(x2, y2, 0, dir)
    if (x1 === x2)
      return {
        key,
        d: `M${x1} ${y1}V${y2}${tip}`,
        label: e.label ? { x: x1 + 11, y: labelY(y1, y2, dir), text: e.label, anchor: 'start' } : undefined,
      }
    // Different lane and step: go down, across just below the source, then down into the target.
    const mid = y1 + dir * TURN
    const side = x2 > x1 ? 1 : -1
    const r = 7
    return {
      key,
      d: `M${x1} ${y1}V${mid - dir * r}Q${x1} ${mid} ${x1 + side * r} ${mid}H${x2 - side * r}Q${x2} ${mid} ${x2} ${mid + dir * r}V${y2}${tip}`,
      label: e.label
        ? { x: x2 - side * 11, y: labelY(y1, y2, dir), text: e.label, anchor: side > 0 ? 'end' : 'start' }
        : undefined,
    }
  })

  const steps = Math.max(...arch.nodes.map((n) => n.col)) + 1
  return {
    nodes,
    edges,
    width: PAD * 2 + lanes.length * BOX.w + (lanes.length - 1) * GAP_X,
    height: PAD * 2 + steps * BOX.h + (steps - 1) * gapY,
  }
}

/** The diagram in words, for screen readers. */
export function describeWorkflow(arch: Architecture) {
  const name = (id: string) => arch.nodes.find((n) => n.id === id)?.label ?? id
  return arch.edges.map((e) => `${name(e.from)} to ${name(e.to)}${e.label ? ` (${e.label})` : ''}`).join(', ')
}

/** Mermaid source for the same diagram (used by Markdown twins, llms-full.txt and MCP). */
export function architectureToMermaid(arch: Architecture) {
  const q = (s: string) => s.replace(/"/g, "'")
  const lines = ['flowchart TD']
  for (const n of arch.nodes) lines.push(`  ${n.id}["${q(n.label)}${n.sub ? `<br/>${q(n.sub)}` : ''}"]`)
  for (const e of arch.edges) lines.push(`  ${e.from} -->${e.label ? `|"${q(e.label)}"|` : ''} ${e.to}`)
  return lines.join('\n')
}
