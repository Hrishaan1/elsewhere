import { ChevronRight, Compass, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { ACHIEVEMENTS } from '../data/achievements'
import { INTEREST_MAP } from '../data/interests'
import type { LevelInfo } from '../lib/levels'
import { formatShortDate } from '../lib/levels'
import { cn } from '../lib/utils'
import type { InterestId, Quest } from '../types'
import { Avatar } from './Avatar'
import { SectionHeading } from './PageHeader'
import { QuestArt } from './QuestArt'

/**
 * Shared, presentation-only profile sections. Both your own profile and a
 * public profile use these so the layout stays identical; only the data and
 * the optional actions differ.
 */

export function ProfileHero({
  name,
  avatarColor,
  levelInfo,
  totalXp,
  quests,
  badges,
  categories,
  quote,
  action,
}: {
  name: string
  avatarColor: string
  levelInfo: LevelInfo
  totalXp: number
  quests: number
  badges: number
  categories: number
  quote: string
  action?: ReactNode
}) {
  return (
    <section className="paper-card relative overflow-hidden">
      <div className="h-20 bg-sage-soft/75" aria-hidden="true">
        <svg viewBox="0 0 480 90" fill="none" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          {[0, 1, 2, 3, 4].map((index) => (
            <path
              key={index}
              d={`M${-25 + index * 17} 62C${76 + index * 12} ${17 - index * 3} ${155 + index * 15} ${76 - index * 4} ${250 + index * 18} ${37 + index * 2}C${341 + index * 16} ${3 - index} ${420 + index * 19} ${55 - index * 3} ${520 - index * 7} ${26 + index * 4}`}
              stroke="#183b2c"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
          ))}
        </svg>
      </div>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="-mt-10 flex items-end justify-between gap-3">
          <Avatar name={name} color={avatarColor} size="lg" className="ring-[4px] ring-paper" />
          {action}
        </div>
        <h2 className="mt-3 font-display text-[30px] font-semibold leading-none tracking-[-0.035em] text-forest">
          {name}
        </h2>
        <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-sage-dark">
          Level {levelInfo.level} · {levelInfo.title}
        </p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-[10px] font-semibold text-muted">
            <span>{totalXp} XP total</span>
            <span>{levelInfo.xpRemaining} XP to next</span>
          </div>
          <div className="progress-track mt-1.5">
            <div
              className="progress-fill"
              style={{ width: `${Math.max(3, levelInfo.progress * 100)}%` }}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-line border-y border-line py-3 text-center">
          <div>
            <p className="font-display text-[22px] font-semibold leading-none text-forest">{quests}</p>
            <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">Quests</p>
          </div>
          <div>
            <p className="font-display text-[22px] font-semibold leading-none text-forest">{badges}</p>
            <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">Badges</p>
          </div>
          <div>
            <p className="font-display text-[22px] font-semibold leading-none text-forest">{categories}</p>
            <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">Categories</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-forest/10 bg-cream/40 p-3">
          <Sparkles size={13} className="mt-0.5 shrink-0 text-terracotta" />
          <p className="text-[10.5px] leading-relaxed text-forest/65">“{quote}”</p>
        </div>
      </div>
    </section>
  )
}

export function ProfileInterestsCard({
  interests,
  eyebrow = 'Your compass',
  title = 'Interests',
  action,
  emptyText = 'No interests selected yet.',
}: {
  interests: InterestId[]
  eyebrow?: string
  title?: string
  action?: ReactNode
  emptyText?: string
}) {
  return (
    <section className="mt-6">
      <SectionHeading eyebrow={eyebrow} title={title} action={action} />
      <div className="paper-card p-4">
        <div className="flex flex-wrap gap-1.5">
          {interests.length > 0 ? (
            interests.map((id) => {
              const interest = INTEREST_MAP[id]
              if (!interest) return null
              const Icon = interest.icon
              return (
                <span
                  key={id}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: interest.bg,
                    borderColor: `${interest.ink}22`,
                    color: interest.ink,
                  }}
                >
                  <Icon size={12} />
                  {interest.label}
                </span>
              )
            })
          ) : (
            <p className="text-[11px] text-muted">{emptyText}</p>
          )}
        </div>
      </div>
    </section>
  )
}

export interface ProfileHistoryItem {
  id: string
  questId: string
  title: string
  category: InterestId
  completedAt: string
  quest?: Quest
}

export function ProfileHistoryCard({
  items,
  eyebrow = 'A small record',
  title = 'Completed history',
  action,
  onOpen,
  emptyText = 'Complete a quest to begin your history.',
}: {
  items: ProfileHistoryItem[]
  eyebrow?: string
  title?: string
  action?: ReactNode
  onOpen?: (questId: string) => void
  emptyText?: string
}) {
  return (
    <section className="mt-6">
      <SectionHeading eyebrow={eyebrow} title={title} action={action} />
      {items.length > 0 ? (
        <div className="space-y-2">
          {items.slice(0, 4).map((item) => {
            const interest = INTEREST_MAP[item.category]
            const Icon = interest?.icon ?? Compass
            const content = (
              <>
                {item.quest ? (
                  <QuestArt
                    quest={item.quest}
                    className="h-10 w-10 shrink-0 overflow-hidden rounded-[9px]"
                  />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] bg-sage-soft text-forest">
                    <Icon size={16} />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-bold text-forest">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-[9px] text-muted">
                    {formatShortDate(item.completedAt)}
                  </span>
                </span>
                <ChevronRight size={13} className="shrink-0 text-forest/25" />
              </>
            )
            const canOpen = Boolean(onOpen && item.quest)
            const className =
              'flex w-full items-center gap-2.5 rounded-[14px] border border-forest/10 bg-paper/60 p-2 text-left'
            return canOpen ? (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpen?.(item.questId)}
                className={cn(className, 'transition hover:bg-paper')}
              >
                {content}
              </button>
            ) : (
              <div key={item.id} className={className}>
                {content}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="paper-card-flat px-4 py-5 text-center text-[11px] text-muted">
          {emptyText}
        </div>
      )}
    </section>
  )
}

export function ProfileAchievementsCard({
  unlockedIds,
  eyebrow = 'The collection',
  title = 'Achievements',
  action,
}: {
  unlockedIds: string[]
  eyebrow?: string
  title?: string
  action?: ReactNode
}) {
  const unlockedCount = unlockedIds.length
  return (
    <section>
      <SectionHeading eyebrow={eyebrow} title={title} />
      <div className="paper-card p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ede2c9] text-[#5c4921]">
            <Sparkles size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-forest">
              {unlockedCount} of {ACHIEVEMENTS.length} unlocked
            </p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-forest/10">
              <div
                className="h-full rounded-full bg-terracotta/70 transition-all duration-700"
                style={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }}
              />
            </div>
          </div>
          {action}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {ACHIEVEMENTS.map((achievement) => {
            const Icon = achievement.icon
            const unlocked = unlockedIds.includes(achievement.id)
            return (
              <span
                key={achievement.id}
                role="img"
                aria-label={`${achievement.title}: ${unlocked ? 'Unlocked' : achievement.description}`}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full',
                  !unlocked && 'opacity-30 grayscale',
                )}
                style={{ backgroundColor: achievement.accent, color: achievement.ink }}
                title={`${achievement.title}: ${unlocked ? 'Unlocked' : achievement.description}`}
              >
                <Icon size={16} strokeWidth={1.8} />
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
