import { ArrowRight, Bookmark, CalendarDays, Check, Sparkles } from 'lucide-react'
import { INTEREST_MAP } from '../data/interests'
import { cn } from '../lib/utils'
import type { Quest } from '../types'
import { QuestArt } from './QuestArt'
import { QuestMeta } from './QuestMeta'
import { SectionHeading } from './PageHeader'

export function QuestOfTheDay({
  quest,
  saved,
  active,
  onOpen,
  onSave,
}: {
  quest: Quest
  saved: boolean
  active: boolean
  onOpen: () => void
  onSave: () => void
}) {
  const interest = INTEREST_MAP[quest.category]
  const Icon = interest.icon

  return (
    <section aria-labelledby="daily-heading" className="mb-6 sm:mb-8">
      <SectionHeading
        eyebrow="Quest of the day"
        title="Today's pick"
        id="daily-heading"
        action={
          <span className="flex items-center gap-1 rounded-full border border-forest/10 bg-paper/60 px-2.5 py-1 text-[10px] font-bold text-forest/65">
            <CalendarDays size={11} />
            Changes daily
          </span>
        }
      />
      <article className="paper-card card-lift grid grid-cols-1 overflow-hidden sm:grid-cols-[0.9fr_1.1fr]">
        <button
          type="button"
          onClick={onOpen}
          className="relative min-h-[170px] text-left sm:min-h-[224px]"
          aria-label={`Open quest of the day: ${quest.title}`}
        >
          <QuestArt quest={quest} className="absolute inset-0 h-full w-full" />
          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1.5 text-[10px] font-bold text-forest shadow-sm backdrop-blur">
            <Icon size={12} strokeWidth={2} />
            {interest.label}
          </span>
          <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-forest/85 px-2.5 py-1.5 text-[10px] font-bold text-cream backdrop-blur">
            <Sparkles size={11} />
            {quest.xp} XP
          </span>
        </button>
        <div className="flex flex-col p-4 sm:p-5">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.17em] text-clay">
            One quest, picked for today
          </p>
          <h2 className="mt-1.5 font-display text-[25px] font-semibold leading-[1.05] tracking-[-0.025em] text-forest sm:text-[28px]">
            {quest.title}
          </h2>
          <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
            {quest.description}
          </p>
          <QuestMeta quest={quest} className="mt-3" />
          <div className="mt-auto flex items-center gap-2 border-t border-line pt-3.5">
            <button type="button" className="btn-primary min-h-[42px] flex-1 !px-3 text-[11.5px]" onClick={onOpen}>
              See the quest
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className={cn(
                'flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] border transition',
                saved
                  ? 'border-forest bg-sage-soft text-forest'
                  : 'border-line text-forest hover:bg-forest/5',
              )}
              onClick={onSave}
              aria-label={saved ? 'Saved for later' : `Save ${quest.title}`}
            >
              {active ? (
                <Check size={17} />
              ) : (
                <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
              )}
            </button>
          </div>
        </div>
      </article>
    </section>
  )
}
