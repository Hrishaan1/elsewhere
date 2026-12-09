import { Bookmark, Check, Sparkles, X } from 'lucide-react'
import { INTEREST_MAP } from '../data/interests'
import { cn } from '../lib/utils'
import type { Quest } from '../types'
import { QuestArt } from './QuestArt'
import { QuestMeta } from './QuestMeta'

export function QuestCard({
  quest,
  onOpen,
  onSave,
  onSkip,
  swipeIntent,
  className,
}: {
  quest: Quest
  onOpen: () => void
  onSave: () => void
  onSkip: () => void
  swipeIntent?: 'left' | 'right' | null
  className?: string
}) {
  const interest = INTEREST_MAP[quest.category]
  const CategoryIcon = interest.icon

  return (
    <article className={cn('overflow-hidden rounded-[24px] border border-forest/12 bg-paper', className)}>
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full text-left"
          aria-label={`Open quest: ${quest.title}`}
        >
          <QuestArt quest={quest} className="h-[184px] w-full sm:h-[206px]" />
          <span
            className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1.5 text-[10px] font-bold text-forest shadow-sm backdrop-blur"
          >
            <CategoryIcon
              size={12}
              strokeWidth={2}
              style={{ color: interest.ink }}
              aria-hidden="true"
            />
            {interest.label}
          </span>
          <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1.5 text-[10px] font-bold text-cream shadow-sm">
            <Sparkles size={11} strokeWidth={2.2} aria-hidden="true" />
            +{quest.xp} XP
          </span>
        </button>

        {swipeIntent && (
          <div
            className={cn(
              'pointer-events-none absolute inset-0 z-10 flex items-center justify-center',
              swipeIntent === 'right' ? 'bg-sage-dark/25' : 'bg-terracotta/20',
            )}
            aria-hidden="true"
          >
            <span
              className={cn(
                'flex rotate-[-5deg] items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold uppercase tracking-[0.16em] shadow-lg',
                swipeIntent === 'right'
                  ? 'border-forest bg-cream text-forest'
                  : 'border-[#8e4d36] bg-cream text-[#8e4d36]',
              )}
            >
              {swipeIntent === 'right' ? <Check size={17} strokeWidth={3} /> : <X size={17} strokeWidth={3} />}
              {swipeIntent === 'right' ? 'Save' : 'Skip'}
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5">
        <button type="button" onClick={onOpen} className="block w-full text-left">
          <h3 className="font-display text-[25px] font-semibold leading-[1.08] tracking-[-0.025em] text-forest">
            {quest.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
            {quest.description}
          </p>
        </button>

        <QuestMeta quest={quest} className="mt-3.5" />

        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3.5">
          <button
            type="button"
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl text-xs font-bold text-muted transition hover:bg-forest/5 hover:text-forest"
            onClick={onSkip}
            aria-label={`Skip ${quest.title}`}
          >
            <X size={16} strokeWidth={2.2} />
            Skip
          </button>
          <div className="h-6 w-px bg-line" />
          <button
            type="button"
            className="flex min-h-[44px] flex-[1.25] items-center justify-center gap-2 rounded-xl bg-forest text-xs font-bold text-cream transition hover:bg-forest-soft active:scale-[0.98]"
            onClick={onSave}
            aria-label={`Save ${quest.title} for later`}
          >
            <Bookmark size={15} strokeWidth={2.2} />
            Save for later
          </button>
        </div>
      </div>
    </article>
  )
}
