import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  onAction?: () => void
}) {
  return (
    <div className="paper-card relative overflow-hidden px-6 py-10 text-center sm:py-12">
      <div className="pointer-events-none absolute inset-0 opacity-[0.04]">
        <div className="absolute left-1/2 top-0 h-44 w-44 -translate-x-1/2 rounded-full border border-forest" />
        <div className="absolute left-1/2 top-7 h-30 w-30 -translate-x-1/2 rounded-full border border-forest" />
      </div>
      <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-forest/10 bg-cream text-forest">
        <Icon size={24} strokeWidth={1.6} />
      </div>
      <h3 className="relative font-display text-[24px] font-semibold text-forest">{title}</h3>
      <p className="relative mx-auto mt-2 max-w-[300px] text-sm leading-relaxed text-muted">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary relative mt-5 inline-flex">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button type="button" className="btn-primary relative mt-5" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
