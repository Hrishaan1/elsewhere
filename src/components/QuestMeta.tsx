import { Banknote, Clock3, Gauge, MapPin, Users, type LucideIcon } from 'lucide-react'
import { formatDuration } from '../lib/levels'
import { cn } from '../lib/utils'
import type { Cost, Quest } from '../types'

export const COST_LABELS: Record<Cost, string> = {
  Free: 'Free',
  Low: 'Low cost',
  Treat: 'A little treat',
}

export function QuestMeta({
  quest,
  compact = false,
  className,
}: {
  quest: Quest
  compact?: boolean
  className?: string
}) {
  const items: { icon: LucideIcon; label: string; title?: string }[] = compact
    ? [
        { icon: Clock3, label: formatDuration(quest.duration) },
        { icon: Gauge, label: quest.difficulty },
        { icon: Banknote, label: COST_LABELS[quest.cost] },
      ]
    : [
        { icon: Clock3, label: formatDuration(quest.duration), title: 'Time' },
        { icon: Gauge, label: quest.difficulty, title: 'Challenge' },
        { icon: Banknote, label: COST_LABELS[quest.cost], title: 'Cost' },
        { icon: MapPin, label: quest.setting, title: 'Where' },
        { icon: Users, label: quest.company, title: 'Company' },
      ]

  return (
    <div
      className={cn(
        'flex flex-wrap items-center text-muted',
        compact ? 'gap-x-3 gap-y-1 text-[11px]' : 'gap-2',
        className,
      )}
    >
      {items.map((item) => {
        const Icon = item.icon
        return (
          <span
            key={`${item.title ?? ''}-${item.label}`}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap',
              !compact && 'rounded-full border border-line bg-paper/70 px-3 py-1.5 text-xs',
            )}
            title={item.title}
          >
            <Icon size={compact ? 12 : 14} strokeWidth={1.8} aria-hidden="true" />
            {item.label}
          </span>
        )
      })}
    </div>
  )
}
