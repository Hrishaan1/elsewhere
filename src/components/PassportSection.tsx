import { BookOpen, Check, Stamp } from 'lucide-react'
import { useMemo } from 'react'
import { INTERESTS } from '../data/interests'
import { formatShortDate } from '../lib/levels'
import type { Completion, InterestId, Quest } from '../types'
import { SectionHeading } from './PageHeader'

type CompletedEntry = { completion: Completion; quest: Quest }

export function PassportSection({
  completed,
  onOpen,
}: {
  completed: CompletedEntry[]
  onOpen: (questId: string) => void
}) {
  const groups = useMemo(() => {
    const byCategory = new Map<InterestId, CompletedEntry[]>()
    for (const entry of completed) {
      const list = byCategory.get(entry.quest.category) ?? []
      list.push(entry)
      byCategory.set(entry.quest.category, list)
    }
    return INTERESTS.filter((interest) => byCategory.has(interest.id)).map((interest) => ({
      interest,
      entries: [...(byCategory.get(interest.id) ?? [])].sort(
        (a, b) =>
          new Date(b.completion.completedAt).getTime() -
          new Date(a.completion.completedAt).getTime(),
      ),
    }))
  }, [completed])

  return (
    <section className="mt-8" aria-labelledby="passport-heading">
      <SectionHeading
        eyebrow="Stamps from the road"
        title="Passport"
        action={
          <span className="flex items-center gap-1 text-[10px] font-bold text-muted/65">
            <Stamp size={12} />
            {completed.length} {completed.length === 1 ? 'stamp' : 'stamps'}
          </span>
        }
      />
      <span id="passport-heading" className="sr-only">
        Passport stamp collection
      </span>
      <div className="paper-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-sage-soft/35 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-cream">
              <BookOpen size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-sage-dark">
                Elsewhere passport
              </p>
              <p className="font-display text-[20px] font-semibold leading-tight text-forest">
                {completed.length} {completed.length === 1 ? 'stamp' : 'stamps'} collected
              </p>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-muted">
            {groups.length} of {INTERESTS.length} categories
          </span>
        </div>

        {groups.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <Stamp className="mx-auto text-forest/30" size={26} aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold text-forest">Your passport is still blank.</p>
            <p className="mt-1 text-[11px] text-muted">
              Finish a quest to collect your first stamp.
            </p>
          </div>
        ) : (
          <div className="space-y-6 p-4 sm:p-5">
            {groups.map(({ interest, entries }) => {
              const Icon = interest.icon
              return (
                <div key={interest.id}>
                  <div className="mb-3 flex items-center gap-2">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: interest.bg, color: interest.ink }}
                    >
                      <Icon size={13} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-[18px] font-semibold leading-tight text-forest">
                      {interest.label}
                    </h3>
                    <span className="text-[10px] font-semibold text-muted">
                      {entries.length} {entries.length === 1 ? 'stamp' : 'stamps'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {entries.map(({ quest, completion }, index) => (
                      <button
                        key={quest.id}
                        type="button"
                        onClick={() => onOpen(quest.id)}
                        className="passport-stamp group relative overflow-hidden rounded-[16px] border-2 border-dashed bg-paper p-3 text-left"
                        style={{
                          borderColor: `${interest.art}aa`,
                          ['--stamp-tilt' as string]: index % 2 === 0 ? '-0.8deg' : '0.8deg',
                        }}
                        aria-label={`Open passport stamp: ${quest.title}`}
                      >
                        <span className="flex items-center justify-between gap-2 text-[8.5px] font-extrabold uppercase tracking-[0.13em] text-sage-dark">
                          <span className="flex min-w-0 items-center gap-1">
                            <Icon
                              size={11}
                              style={{ color: interest.art }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{interest.label}</span>
                          </span>
                          <Check size={11} strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span className="mt-2 block line-clamp-2 font-display text-[16px] font-semibold leading-[1.12] text-forest">
                          {quest.title}
                        </span>
                        <span className="mt-2.5 flex items-center justify-between gap-2 border-t border-dashed border-forest/15 pt-2 text-[9px] font-bold uppercase tracking-[0.11em] text-muted">
                          <span>{formatShortDate(completion.completedAt)}</span>
                          <span>+{quest.xp} XP</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
