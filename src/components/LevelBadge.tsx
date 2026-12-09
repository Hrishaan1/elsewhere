import type { LevelInfo } from '../lib/levels'
import { cn } from '../lib/utils'

export function LevelBadge({
  levelInfo,
  className,
  showXp = true,
}: {
  levelInfo: LevelInfo
  className?: string
  showXp?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-full border border-forest/10 bg-paper/80 py-1 pl-1 pr-3 shadow-[0_4px_14px_rgba(24,59,44,0.05)] backdrop-blur',
        className,
      )}
    >
      <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-forest px-1.5 text-[10px] font-bold text-cream">
        L{levelInfo.level}
      </span>
      <span className="text-[11px] font-semibold text-forest">
        {showXp ? `${levelInfo.currentXp} XP` : levelInfo.title}
      </span>
    </div>
  )
}
