import type { Project } from '@/lib/content'
import { getPhoto, type PhotoId } from '@/lib/photos'
import { tones } from '@/lib/tones'
import { ROOMY } from '@/lib/workflow'
import { Photo } from './photo'
import { Workflow, workflowCaption } from './workflow'

type Picture = { photo: PhotoId; project?: never } | { project: Project; photo?: never }

function Body({ picture, kind, first }: { picture: Picture; kind: 'tall' | 'wide'; first?: boolean }) {
  if (picture.project)
    return (
      <>
        <div className="frame frame-diagram" style={{ background: tones[picture.project.tone] }}>
          <Workflow project={picture.project} gap={kind === 'tall' ? ROOMY : undefined} />
        </div>
        <figcaption className="text-fine text-soft">{workflowCaption(picture.project)}</figcaption>
      </>
    )
  return (
    <>
      <div className="frame frame-photo">
        <Photo id={picture.photo} kind={kind} first={first} />
      </div>
      <figcaption className="text-fine text-soft">{getPhoto(picture.photo).caption}</figcaption>
    </>
  )
}

/** One picture beside the text. `for`: the index entries (ids) it belongs to. */
export type PlateItem = Picture & { for: string[] }

/**
 * The picture beside the text (desktop). With several items it shows the one whose `for` contains the
 * entry you're reading; IndexNav switches them. The first item is the one the page opens with.
 */
export function Plate({ items }: { items: PlateItem[] }) {
  return (
    <aside className="plate" aria-label="Picture for this part of the page">
      <div className="plate-stack" data-wait={items.length > 1 ? '' : undefined}>
        {items.map((item, i) => (
          <figure key={item.for.join(' ')} data-plate={item.for.join(' ')} data-on={i === 0 ? '' : undefined}>
            <Body picture={item} kind="tall" first={i === 0} />
          </figure>
        ))}
      </div>
    </aside>
  )
}

/** The same picture inside the text, on phones and tablets. */
export function InlinePicture({ first, ...picture }: Picture & { first?: boolean }) {
  return (
    <figure className="inline-figure">
      <Body picture={picture as Picture} kind="wide" first={first} />
    </figure>
  )
}
