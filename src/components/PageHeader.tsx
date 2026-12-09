import type { ReactNode } from 'react'

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4 sm:mb-8">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-sage-dark">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] text-forest sm:text-[42px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-[480px] text-sm leading-relaxed text-muted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0 pt-1">{action}</div>}
    </header>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  action,
  id,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
  id?: string
}) {
  return (
    <div className="mb-3.5 flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-sage-dark">
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-forest sm:text-[24px]">
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}
