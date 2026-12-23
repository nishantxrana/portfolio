import type { Project } from '@/lib/content'
import { BOX, describeWorkflow, layoutWorkflow } from '@/lib/workflow'

/** A project's workflow, drawn from the `architecture` data in its MDX. Server-rendered SVG, no JavaScript. */
export function Workflow({ project, gap }: { project: Project; gap?: number }) {
  const { nodes, edges, width, height } = layoutWorkflow(project.architecture, gap)
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="workflow"
      role="img"
      aria-label={`How ${project.title} works: ${describeWorkflow(project.architecture)}`}
    >
      {edges.map((e) => (
        <path key={e.key} d={e.d} className="line" />
      ))}
      {nodes.map((n) => {
        const cx = n.x + BOX.w / 2
        // Centre the label and its one or two lines of detail as a block.
        const first = n.y + BOX.h / 2 + 6 - n.sub.length * 10
        return (
          <g key={n.id} data-kind={n.kind}>
            <rect x={n.x} y={n.y} width={BOX.w} height={BOX.h} rx={8} />
            <text x={cx} y={first} className="name" fontSize={n.labelSize}>
              {n.label}
            </text>
            {n.sub.map((line, i) => (
              <text key={line} x={cx} y={first + 22 + i * 18} className="sub">
                {line}
              </text>
            ))}
          </g>
        )
      })}
      {edges.map(
        (e) =>
          e.label && (
            <text key={e.key} x={e.label.x} y={e.label.y} textAnchor={e.label.anchor} className="edge">
              {e.label.text}
            </text>
          ),
      )}
    </svg>
  )
}

/** Doubles as the legend. One line, so the picture keeps its size when it changes. */
export const workflowCaption = (p: Project) => `How ${p.title} works. Dashed boxes are outside services.`
