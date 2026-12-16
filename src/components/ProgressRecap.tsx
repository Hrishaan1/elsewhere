import { ChevronRight, Flame, History, Sparkles } from 'lucide-react'
import { INTEREST_MAP } from '../data/interests'
import { MOOD_TEXT } from '../lib/journal'
import { formatDate, formatShortDate } from '../lib/levels'
import {
  getStreakInfo,
  getWeeklyRecap,
  type ResurfacedMemory,
} from '../lib/recap'
import type { Completion, Quest } from '../types'
import { QuestArt } from './QuestArt'

type CompletedEntry = { completion: Completion; quest: Quest }

export function WeeklyRecapCard({ completed }: { completed: CompletedEntry[] }) {
  const recap = getWeeklyRecap(completed)
  const streak = getStreakInfo(completed.map(({ completion }) => completion))
  const range = `${formatShortDate(recap.weekStart.toISOString())} – ${formatShortDate(
    recap.weekEnd.toISOString(),
  )}`

  return (
    <section
      className="paper-card mb-6 overflow-hidden p-4 sm:mb-7 sm:p-5"
      aria-labelledby="weekly-recap-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">This week</p>
          <h2
            id="weekly-recap-heading"
            className="font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-forest sm:text-[24px]"
          >
            Weekly recap
          </h2>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-cream/50 px-3 py-1.5 text-[10px] font-bold text-forest">
            <Flame
              size={12}
              className={streak.current > 0 ? 'text-terracotta' : 'text-muted'}
              aria-hidden="true"
            />
            {streak.current > 0
              ? `${streak.current} day${streak.current === 1 ? '' : 's'} in a row`
              : 'No streak yet'}
          </span>
          <span className="text-[9.5px] font-semibold text-muted">{range}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-[14px] border border-forest/10 bg-cream/40 p-3">
          <p className="font-display text-[24px] font-semibold leading-none text-forest">
            {recap.questsFinished}
          </p>
          <p className="mt-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
            Quests finished
          </p>
        </div>
        <div className="rounded-[14px] border border-forest/10 bg-cream/40 p-3">
          <p className="flex items-center gap-1 font-display text-[24px] font-semibold leading-none text-forest">
            <Sparkles size={13} className="text-terracotta" aria-hidden="true" />
            {recap.xpGained}
          </p>
          <p className="mt-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
            XP gained
          </p>
        </div>
        <div className="rounded-[14px] border border-forest/10 bg-cream/40 p-3">
          <p className="font-display text-[24px] font-semibold leading-none text-forest">
            {recap.categories.length}
          </p>
          <p className="mt-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
            Categories touched
          </p>
        </div>
      </div>

      {recap.categories.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recap.categories.map((category) => {
            const interest = INTEREST_MAP[category.id]
            const Icon = interest?.icon
            return (
              <span
                key={category.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-paper/70 px-2.5 py-1 text-[10px] font-bold text-forest"
              >
                {Icon && <Icon size={11} style={{ color: interest.art }} aria-hidden="true" />}
                {category.label}
                <span className="text-muted">{category.count}</span>
              </span>
            )
          })}
        </div>
      )}

      <p className="mt-3 border-t border-line pt-3 text-[10px] leading-relaxed text-muted">
        {streak.completedToday
          ? 'Today counts toward your streak.'
          : streak.current > 0
            ? 'Finish one quest today to keep your streak going.'
            : 'Finish a quest to start a streak.'}{' '}
        Best so far: {streak.longest} day{streak.longest === 1 ? '' : 's'}.
      </p>
    </section>
  )
}

export function MemoryCard({
  memory,
  onOpen,
}: {
  memory: ResurfacedMemory
  onOpen: (questId: string) => void
}) {
  const { completion, quest } = memory
  const interest = INTEREST_MAP[quest.category]

  return (
    <section
      className="paper-card mb-6 overflow-hidden sm:mb-7"
      aria-labelledby="memory-heading"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-gold">
            <History size={15} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-sage-dark">
              Memory resurfaced
            </p>
            <h2
              id="memory-heading"
              className="font-display text-[19px] font-semibold leading-tight text-forest"
            >
              {memory.kind === 'anniversary' ? 'On this day' : 'From your journal'}
            </h2>
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-semibold text-muted">
          {formatDate(completion.completedAt)}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onOpen(quest.id)}
        className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-cream/40 sm:p-5"
        aria-label={`Open memory: ${quest.title}`}
      >
        <QuestArt
          quest={quest}
          className="h-16 w-16 shrink-0 overflow-hidden rounded-[12px] sm:h-20 sm:w-20"
        />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[19px] font-semibold leading-tight text-forest">
            {quest.title}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted">
            <span>{interest?.label ?? quest.category}</span>
            {completion.mood && (
              <>
                <span className="h-0.5 w-0.5 rounded-full bg-muted/50" />
                <span>{MOOD_TEXT[completion.mood]}</span>
              </>
            )}
          </span>
          {completion.note && (
            <span className="mt-2 block font-display text-[14px] italic leading-snug text-forest/70">
              “{completion.note}”
            </span>
          )}
          {completion.evidence && (
            <img
              src={completion.evidence}
              alt={`Your photo from ${quest.title}`}
              className="mt-2.5 h-24 w-full max-w-[260px] rounded-[12px] object-cover"
            />
          )}
        </span>
        <ChevronRight size={15} className="mt-1 shrink-0 text-forest/25" aria-hidden="true" />
      </button>
    </section>
  )
}
