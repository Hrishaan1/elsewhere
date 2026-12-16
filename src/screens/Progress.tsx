import {
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  Compass,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, SectionHeading } from '../components/PageHeader'
import { PassportSection } from '../components/PassportSection'
import { MemoryCard, WeeklyRecapCard } from '../components/ProgressRecap'
import { QuestArt } from '../components/QuestArt'
import { ACHIEVEMENTS, achievementProgress } from '../data/achievements'
import { INTEREST_MAP, INTERESTS } from '../data/interests'
import { formatDate, formatShortDate, LEVEL_TITLES } from '../lib/levels'
import { getResurfacedMemory } from '../lib/recap'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import { useUI } from '../store/UIContext'

export function Progress() {
  const { state, allQuests, levelInfo } = useAppStore()
  const { duoBadges } = useSocial()
  const { openQuest } = useUI()

  const questMap = useMemo(() => new Map(allQuests.map((quest) => [quest.id, quest])), [allQuests])

  const completed = useMemo(
    () =>
      state.completions
        .map((completion) => ({ completion, quest: questMap.get(completion.questId) }))
        .filter((entry): entry is { completion: (typeof state.completions)[number]; quest: NonNullable<ReturnType<typeof questMap.get>> } =>
          Boolean(entry.quest),
        )
        .sort(
          (a, b) =>
            new Date(b.completion.completedAt).getTime() -
            new Date(a.completion.completedAt).getTime(),
        ),
    [questMap, state.completions],
  )

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const { quest } of completed) {
      counts.set(quest.category, (counts.get(quest.category) ?? 0) + 1)
    }
    return [...counts.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
  }, [completed])

  const memory = useMemo(() => getResurfacedMemory(completed), [completed])
  const maxCategoryCount = Math.max(1, ...categoryCounts.map((entry) => entry.count))
  const unlockedAchievements = ACHIEVEMENTS.filter(
    (achievement) => Boolean(state.achievements[achievement.id]),
  )
  const categoriesExplored = categoryCounts.length
  const nextLevelTitle = LEVEL_TITLES[Math.min(levelInfo.level, LEVEL_TITLES.length - 1)]

  return (
    <div>
      <PageHeader
        eyebrow="The trail so far"
        title="Your progress"
        description="A record of what you have noticed, tried, and collected. Not a score to chase."
      />

      <section className="forest-panel relative mb-6 overflow-hidden rounded-[26px] bg-forest p-5 text-cream shadow-[0_16px_44px_rgba(24,59,44,0.16)] sm:mb-8 sm:p-7">
        <svg
          viewBox="0 0 900 320"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <path
              key={index}
              d={`M${-50 + index * 25} ${235 + index * 5}C${100 + index * 15} ${100 - index * 4} ${280 + index * 19} ${300 - index * 8} ${454 + index * 21} ${160 + index * 3}C${612 + index * 24} ${40 - index * 2} ${760 + index * 27} ${220 - index * 3} ${970 - index * 11} ${110 + index * 5}`}
              stroke="#f5efe3"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
          ))}
          <circle cx="810" cy="52" r="3" fill="#c4765b" />
        </svg>

        <div className="relative">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-cream/55">
                <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                Field record · {formatDate(new Date().toISOString())}
              </p>
              <h2 className="mt-2 font-display text-[36px] font-semibold leading-[1] tracking-[-0.04em] sm:text-[48px]">
                {levelInfo.title}
              </h2>
              <p className="mt-2 max-w-[360px] text-[12px] leading-relaxed text-cream/65">
                Level {levelInfo.level} of your own small expedition. {levelInfo.xpRemaining} XP
                until you become a {nextLevelTitle}.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="relative flex h-[92px] w-[92px] items-center justify-center sm:h-[106px] sm:w-[106px]">
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                  <circle cx="50" cy="50" r="43" fill="none" stroke="rgba(245,239,227,0.14)" strokeWidth="3" />
                  <circle
                    cx="50"
                    cy="50"
                    r="43"
                    fill="none"
                    stroke="#aebfa2"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.max(2, levelInfo.progress * 270.2)} 270.2`}
                  />
                </svg>
                <span className="relative text-center">
                  <span className="block text-[8px] font-extrabold uppercase tracking-[0.16em] text-cream/45">
                    Level
                  </span>
                  <span className="block font-display text-[34px] font-semibold leading-none">
                    {String(levelInfo.level).padStart(2, '0')}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-end justify-between gap-2 text-[10px] font-semibold text-cream/55">
              <span>{levelInfo.xpIntoLevel} XP into this level</span>
              <span>{levelInfo.currentXp} XP total</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream/12">
              <div
                className="h-full rounded-full bg-[#aebfa2] transition-all duration-700"
                style={{ width: `${Math.max(3, levelInfo.progress * 100)}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-cream/10 border-t border-cream/10 pt-4">
            <div className="pr-3">
              <p className="font-display text-[24px] font-semibold leading-none">{completed.length}</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.11em] text-cream/45">
                Quests complete
              </p>
            </div>
            <div className="px-3">
              <p className="font-display text-[24px] font-semibold leading-none">
                {categoriesExplored}
                <span className="text-[13px] text-cream/35">/{INTERESTS.length}</span>
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.11em] text-cream/45">
                Categories
              </p>
            </div>
            <div className="pl-3">
              <p className="font-display text-[24px] font-semibold leading-none">
                {unlockedAchievements.length}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.11em] text-cream/45">
                Achievements
              </p>
            </div>
          </div>
        </div>
      </section>

      <WeeklyRecapCard completed={completed} />
      {memory && <MemoryCard memory={memory} onOpen={openQuest} />}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
        <div>
          <section className="mb-8">
            <SectionHeading
              eyebrow="What you have explored"
              title="Your map so far"
              action={
                <span className="flex items-center gap-1 text-[10px] font-bold text-muted/65">
                  <Compass size={12} />
                  {completed.length} total
                </span>
              }
            />
            <div className="paper-card p-4 sm:p-5">
              {categoryCounts.length > 0 ? (
                <div className="space-y-3.5">
                  {categoryCounts.map(({ category, count }) => {
                    const interest = INTEREST_MAP[category as keyof typeof INTEREST_MAP]
                    if (!interest) return null
                    const Icon = interest.icon
                    return (
                      <div key={category} className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: interest.bg, color: interest.ink }}
                        >
                          <Icon size={14} strokeWidth={1.9} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-[11.5px] font-bold text-forest">
                              {interest.label}
                            </span>
                            <span className="shrink-0 text-[10px] font-semibold text-muted">
                              {count} {count === 1 ? 'quest' : 'quests'}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-forest/8">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{
                                width: `${Math.max(8, (count / maxCategoryCount) * 100)}%`,
                                backgroundColor: interest.art,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="py-6 text-center">
                  <Compass className="mx-auto text-forest/30" size={26} />
                  <p className="mt-2 text-xs font-semibold text-forest">Your map is still blank.</p>
                  <p className="mt-1 text-[11px] text-muted">Complete a quest to start drawing it.</p>
                </div>
              )}
              {categoryCounts.length > 0 && (
                <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[10px] text-muted/70">
                  <Sparkles size={11} className="text-terracotta" />
                  Every category you try adds a different kind of day.
                </div>
              )}
            </div>
          </section>

          <section>
            <SectionHeading
              eyebrow="Recently collected"
              title="Recent quests"
              action={
                <Link
                  to="/quests?tab=completed"
                  className="flex min-h-[40px] items-center gap-1 px-1 text-[11px] font-bold text-sage-dark hover:text-forest"
                >
                  All <ArrowRight size={12} />
                </Link>
              }
            />
            {completed.length > 0 ? (
              <div className="space-y-2">
                {completed.slice(0, 4).map(({ quest, completion }) => (
                  <button
                    key={quest.id}
                    type="button"
                    onClick={() => openQuest(quest.id)}
                    className="paper-card flex w-full items-center gap-3 overflow-hidden p-2.5 text-left transition hover:bg-paper/80 sm:p-3"
                  >
                    <QuestArt
                      quest={quest}
                      className="h-[62px] w-[62px] shrink-0 overflow-hidden rounded-[12px]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[16.5px] font-semibold leading-tight text-forest">
                        {quest.title}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-muted">
                        {formatShortDate(completion.completedAt)}
                        <span className="h-0.5 w-0.5 rounded-full bg-muted/40" />
                        {INTEREST_MAP[quest.category]?.label}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-sage-soft/70 px-2 py-1 text-[9.5px] font-bold text-forest">
                      <Sparkles size={9} /> +{quest.xp}
                    </span>
                    <ChevronRight size={14} className="shrink-0 text-forest/25" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="paper-card-flat p-5 text-center text-xs text-muted">
                Your completed quests will collect here.
              </div>
            )}
          </section>
        </div>

        <section>
          <SectionHeading
            eyebrow="Marks along the way"
            title="Achievements"
            action={
              <span className="flex items-center gap-1 text-[10px] font-bold text-muted/65">
                <Trophy size={12} />
                {unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </span>
            }
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {ACHIEVEMENTS.map((achievement) => {
              const unlockedAt = state.achievements[achievement.id]
              const progress = achievementProgress(
                achievement,
                allQuests,
                state.completions.map((completion) => completion.questId),
              )
              const Icon = achievement.icon
              return (
                <div
                  key={achievement.id}
                  className={`relative overflow-hidden rounded-[18px] border p-4 transition ${
                    unlockedAt
                      ? 'border-forest/12 bg-paper shadow-[0_8px_24px_rgba(24,59,44,0.045)]'
                      : 'border-forest/8 bg-paper/45'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                        unlockedAt ? '' : 'grayscale'
                      }`}
                      style={{
                        backgroundColor: unlockedAt
                          ? achievement.accent
                          : 'var(--color-locked)',
                        color: unlockedAt ? achievement.ink : 'var(--color-locked-ink)',
                      }}
                    >
                      <Icon size={19} strokeWidth={1.7} />
                      {unlockedAt && (
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-paper bg-forest text-cream">
                          <Check size={9} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`font-display text-[17px] font-semibold leading-tight ${unlockedAt ? 'text-forest' : 'text-forest/50'}`}>
                          {achievement.title}
                        </h3>
                        {unlockedAt && (
                          <Award size={14} className="mt-0.5 shrink-0 text-terracotta" aria-label="Unlocked" />
                        )}
                      </div>
                      <p className={`mt-1 text-[10.5px] leading-snug ${unlockedAt ? 'text-muted' : 'text-muted/60'}`}>
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                  {unlockedAt ? (
                    <p className="mt-3 border-t border-line pt-2 text-[9px] font-bold uppercase tracking-[0.12em] text-sage-dark">
                      Unlocked · {formatShortDate(unlockedAt)}
                    </p>
                  ) : (
                    <div className="mt-3">
                      <div className="h-1 overflow-hidden rounded-full bg-forest/8">
                        <div
                          className="h-full rounded-full bg-forest/25"
                          style={{ width: `${(progress.current / progress.target) * 100}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[9px] font-semibold text-muted/65">
                        {progress.current} of {progress.target}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-forest/10 bg-sand/60 p-4">
            <Trophy size={16} className="mt-0.5 shrink-0 text-gold" />
            <p className="text-[11px] leading-relaxed text-forest/65">
              Achievements unlock quietly as you go. There is no timer running — your pace is the
              right one. Streaks are a gentle record, never a debt.
            </p>
          </div>
        </section>
      </div>

      <PassportSection completed={completed} onOpen={openQuest} />

      {duoBadges.length > 0 && (
        <section className="mt-8" aria-label="Duo badges">
          <SectionHeading
            eyebrow="Finished together"
            title="Duo badges"
            action={
              <span className="flex items-center gap-1 text-[10px] font-bold text-muted/65">
                <Users size={12} />
                {duoBadges.length}
              </span>
            }
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {duoBadges.map((badge) => (
              <button
                key={`${badge.inviteId}-${badge.questId}`}
                type="button"
                onClick={() => openQuest(badge.questId)}
                className="paper-card flex items-center gap-3 p-3 text-left transition hover:bg-paper/80"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sand text-gold">
                  <Users size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[17px] font-semibold leading-tight text-forest">
                    {badge.questTitle}
                  </span>
                  <span className="mt-0.5 block text-[10px] font-semibold text-muted">
                    Duo with {badge.partnerName.split(' ')[0]} · {formatShortDate(badge.completedAt)}
                  </span>
                </span>
                <ChevronRight size={14} className="shrink-0 text-forest/25" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
