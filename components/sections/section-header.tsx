import { cn } from '@/lib/utils'

/** Numbered section heading, drawn like a sheet label on a technical drawing. */
export function SectionHeader({
  index,
  label,
  title,
  lede,
  id,
  className,
  action,
}: {
  index: string
  label: string
  title: React.ReactNode
  lede?: React.ReactNode
  id: string
  className?: string
  action?: React.ReactNode
}) {
  return (
    <header className={cn('reveal mb-12 sm:mb-16', className)}>
      <div className="mb-8 flex items-center gap-4">
        <span className="font-mono text-xs text-accent">{index}</span>
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
        <span className="eyebrow">{label}</span>
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <h2 id={id} className="text-headline font-semibold">
            {title}
          </h2>
          {lede && <p className="mt-5 max-w-2xl text-lede text-muted-foreground">{lede}</p>}
        </div>
        {action}
      </div>
    </header>
  )
}
