import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Pin,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { QuestArt } from '../components/QuestArt'
import { QuestMeta } from '../components/QuestMeta'
import { QuestOfTheDay } from '../components/QuestOfTheDay'
import { SectionHeading } from '../components/PageHeader'
import { SwipeDeck } from '../components/SwipeDeck'
import { INTEREST_MAP, INTERESTS } from '../data/interests'
import { pickQuestOfTheDay } from '../lib/daily'
import { formatDuration, LEVEL_TITLES } from '../lib/levels'
import { cn, greetingForTime } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { InterestId, Quest } from '../types'

function dayStamp(): string {
  return new Date().toISOString().slice(0, 10)
}

function stableNoise(id: string): number {
  let hash = 0
  const input = `${id}-${dayStamp()}`
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash % 1000) / 1000
}

function MiniQuestCard({ quest, saved, active }: { quest: Quest; saved: boolean; active: boolean }) {
  const { openQuest } = useUI()
  const interest = INTEREST_MAP[quest.category]
  const Icon = interest.icon
  return (
    <button
      type="button"
      onClick={() => openQuest(quest.id)}
      className="group relative flex flex-col overflow-hidden rounded-[18px] border border-forest/10 bg-paper/80 text-left transition duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-[0_12px_26px_rgba(24,59,44,0.09)]"
      aria-label={`Open quest: ${quest.title}`}
    >
      <div className="relative">
        <QuestArt quest={quest} className="h-[104px] w-full" />
        <span
          className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-paper/90 text-forest shadow-sm backdrop-blur"
          aria-hidden="true"
        >
          <Icon size={13} strokeWidth={2} />
        </span>
        {(saved || active) && (
          <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-forest text-cream shadow-sm">
            {saved ? <Bookmark size={12} fill="currentColor" /> : <Check size={13} strokeWidth={2.5} />}
            <span className="sr-only">{saved ? 'Saved' : 'In progress'}</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 font-display text-[16.5px] font-semibold leading-[1.13] tracking-[-0.015em] text-forest">
          {quest.title}
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 text-[10px] font-semibold text-muted">
          <span>{formatDuration(quest.duration)}</span>
          <span className="flex items-center gap-0.5 text-forest/70">
            <Sparkles size={10} /> {quest.xp}
          </span>
        </div>
      </div>
    </button>
  )
}

export function Discover() {
  const {
    state,
    allQuests,
    totalXp,
    levelInfo,
    saveQuest,
    skipQuest,
    clearSkippedQuests,
    saveDiscoverFilter,
    removeDiscoverFilter,
  } = useAppStore()
  const { openQuest } = useUI()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<InterestId | 'all'>('all')
  const [query, setQuery] = useState('')
  const [featuredOffset, setFeaturedOffset] = useState(0)

  const completedIds = useMemo(
    () => new Set(state.completions.map((completion) => completion.questId)),
    [state.completions],
  )
  const savedIds = useMemo(() => new Set(state.savedQuestIds), [state.savedQuestIds])
  const activeIds = useMemo(
    () => new Set(state.activeQuests.map((active) => active.questId)),
    [state.activeQuests],
  )
  const skippedIds = useMemo(() => new Set(state.skippedQuestIds), [state.skippedQuestIds])

  const publicQuests = useMemo(() => allQuests.filter((quest) => !quest.isCreated), [allQuests])
  const dailyPick = pickQuestOfTheDay(publicQuests, completedIds)
  const search = query.trim().toLowerCase()

  const scored = useMemo(() => {
    return [...publicQuests]
      .filter((quest) => !completedIds.has(quest.id))
      .filter((quest) => quest.id !== dailyPick?.id)
      .filter((quest) => filter === 'all' || quest.category === filter)
      .filter(
        (quest) =>
          !search ||
          quest.title.toLowerCase().includes(search) ||
          quest.description.toLowerCase().includes(search),
      )
      .sort((a, b) => {
        const aInterest = state.interests.includes(a.category) ? 10 : 0
        const bInterest = state.interests.includes(b.category) ? 10 : 0
        const aScore = aInterest + (a.featured ? 2 : 0) + stableNoise(a.id)
        const bScore = bInterest + (b.featured ? 2 : 0) + stableNoise(b.id)
        return bScore - aScore
      })
  }, [completedIds, dailyPick?.id, filter, publicQuests, search, state.interests])

  const fallbackCandidates = publicQuests
    .filter((quest) => !completedIds.has(quest.id) && quest.id !== dailyPick?.id)
    .slice(0, 6)
  const featuredCandidates = scored.length > 0 ? scored : fallbackCandidates
  const featured =
    featuredCandidates.length > 0
      ? featuredCandidates[featuredOffset % featuredCandidates.length]
      : undefined

  useEffect(() => {
    setFeaturedOffset(0)
  }, [filter, query])

  const deck = useMemo(
    () =>
      scored.filter(
        (quest) =>
          quest.id !== featured?.id &&
          !savedIds.has(quest.id) &&
          !activeIds.has(quest.id) &&
          !skippedIds.has(quest.id),
      ),
    [activeIds, featured?.id, savedIds, scored, skippedIds],
  )

  const recommended = useMemo(() => {
    const visible = scored.filter((quest) => !skippedIds.has(quest.id))
    return visible
      .filter(
        (quest) =>
          quest.id !== featured?.id && quest.id !== deck[0]?.id && quest.id !== deck[1]?.id,
      )
      .slice(0, 6)
  }, [deck, featured?.id, scored, skippedIds])

  const availableFilters = useMemo(() => {
    const priority = state.interests
    const ordered = [...INTERESTS].sort((a, b) => {
      const aIndex = priority.indexOf(a.id)
      const bIndex = priority.indexOf(b.id)
      if (aIndex === -1 && bIndex === -1) return 0
      if (aIndex === -1) return 1
      if (bIndex === -1) return -1
      return aIndex - bIndex
    })
    return ordered
  }, [state.interests])

  function handleSave(questId: string) {
    if (savedIds.has(questId)) {
      showToast('Already saved. Find it in My Quests.')
      return
    }
    if (activeIds.has(questId)) {
      showToast('Already in progress. Find it in My Quests.')
      return
    }
    saveQuest(questId)
    showToast('Saved for later — it is waiting in My Quests.', 'success')
  }

  function handleShuffle() {
    if (featuredCandidates.length < 2) return
    setFeaturedOffset((current) => current + 1)
  }

  const activeSavedFilter = state.savedDiscoverFilters.find(
    (saved) => saved.category === filter && saved.query.trim().toLowerCase() === search,
  )
  const canSaveFilter = filter !== 'all' || Boolean(search)

  function handleToggleSavedFilter() {
    if (activeSavedFilter) {
      removeDiscoverFilter(activeSavedFilter.id)
      showToast('Filter removed from saved filters.')
      return
    }
    if (!canSaveFilter) return
    saveDiscoverFilter({ category: filter, query: query.trim() })
    showToast('Filter saved for next time.', 'success')
  }

  function applySavedFilter(saved: (typeof state.savedDiscoverFilters)[number]) {
    setFilter(saved.category)
    setQuery(saved.query)
  }

  function clearFilters() {
    setFilter('all')
    setQuery('')
  }

  const noSearchMatches = Boolean(search) && scored.length === 0

  const featuredInterest = featured ? INTEREST_MAP[featured.category] : null
  const FeaturedIcon = featuredInterest?.icon
  const featuredSaved = featured ? savedIds.has(featured.id) : false
  const featuredActive = featured ? activeIds.has(featured.id) : false

  return (
    <div>
      <header className="mb-5 flex items-start justify-between gap-4 sm:mb-7">
        <div>
          <p className="eyebrow mb-2 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
            {new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' }).format(
              new Date(),
            )}
          </p>
          <h1 className="font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.04em] text-forest sm:text-[44px]">
            {greetingForTime()}, {state.profile.name}.
          </h1>
          <p className="mt-1.5 text-sm text-muted">There&apos;s more out there. Where to next?</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="mt-0.5 shrink-0 rounded-full transition hover:scale-[1.03] active:scale-95"
          aria-label="Open your profile"
        >
          <Avatar name={state.profile.name} color={state.profile.avatarColor} size="md" />
        </button>
      </header>

      <Link
        to="/progress"
        className="group mb-6 flex items-center gap-3 rounded-[17px] border border-forest/10 bg-paper/65 p-3 backdrop-blur-sm transition hover:bg-paper sm:mb-8 sm:max-w-[520px]"
        aria-label={`Level ${levelInfo.level}, ${levelInfo.currentXp} XP. View progress`}
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          <svg viewBox="0 0 40 40" className="absolute inset-0 h-10 w-10 -rotate-90" aria-hidden="true">
            <circle cx="20" cy="20" r="16.5" fill="none" stroke="var(--color-line)" strokeWidth="2.5" />
            <circle
              cx="20"
              cy="20"
              r="16.5"
              fill="none"
              stroke="var(--color-sage-dark)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={`${Math.max(2, levelInfo.progress * 103.7)} 103.7`}
            />
          </svg>
          <span className="font-display text-[15px] font-bold text-forest">{levelInfo.level}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-forest">
              Level {levelInfo.level} · {levelInfo.title}
            </span>
            <span className="text-[10px] font-semibold text-muted">{totalXp} XP</span>
          </span>
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-forest/10">
            <span
              className="block h-full rounded-full bg-sage-dark transition-all duration-700"
              style={{ width: `${Math.max(3, levelInfo.progress * 100)}%` }}
            />
          </span>
          <span className="mt-1 block text-[9.5px] text-muted">
            {levelInfo.xpRemaining} XP to{' '}
            {LEVEL_TITLES[Math.min(levelInfo.level, LEVEL_TITLES.length - 1)]}
          </span>
        </span>
        <ChevronRight size={15} className="shrink-0 text-forest/30 transition group-hover:translate-x-0.5 group-hover:text-forest/60" />
      </Link>

      {dailyPick && (
        <QuestOfTheDay
          quest={dailyPick}
          saved={savedIds.has(dailyPick.id)}
          active={activeIds.has(dailyPick.id)}
          onOpen={() => openQuest(dailyPick.id)}
          onSave={() => handleSave(dailyPick.id)}
        />
      )}

      <div className="mb-6 space-y-3 sm:mb-8">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/60"
              aria-hidden="true"
            />
            <input
              className="field !pl-9 !pr-9"
              placeholder="Search quests by title or description"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search quests"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-forest/5 hover:text-forest"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleToggleSavedFilter}
            disabled={!canSaveFilter && !activeSavedFilter}
            aria-pressed={Boolean(activeSavedFilter)}
            aria-label={activeSavedFilter ? 'Remove saved filter' : 'Save this filter'}
            className={cn(
              'flex h-[46px] shrink-0 items-center gap-1.5 rounded-[14px] border px-3 text-[10.5px] font-bold transition disabled:cursor-not-allowed disabled:opacity-45',
              activeSavedFilter
                ? 'border-forest bg-forest text-cream'
                : 'border-line bg-paper/60 text-forest hover:bg-paper',
            )}
          >
            <Pin size={13} fill={activeSavedFilter ? 'currentColor' : 'none'} />
            <span className="hidden sm:inline">
              {activeSavedFilter ? 'Saved' : 'Save filter'}
            </span>
          </button>
        </div>

        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button
            type="button"
            className="chip"
            data-active={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            <Compass size={13} strokeWidth={2} />
            All
          </button>
          {availableFilters.map((interest) => {
            const Icon = interest.icon
            return (
              <button
                key={interest.id}
                type="button"
                className="chip"
                data-active={filter === interest.id}
                onClick={() => setFilter(interest.id)}
              >
                <Icon size={13} strokeWidth={2} />
                {interest.label}
              </button>
            )
          })}
        </div>

        {state.savedDiscoverFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted/70">
              Saved filters
            </span>
            {state.savedDiscoverFilters.map((saved) => {
              const label = [
                saved.category !== 'all'
                  ? INTEREST_MAP[saved.category]?.label ?? saved.category
                  : 'All',
                saved.query ? `“${saved.query}”` : '',
              ]
                .filter(Boolean)
                .join(' · ')
              const active =
                saved.category === filter && saved.query.trim().toLowerCase() === search
              return (
                <span
                  key={saved.id}
                  className={cn(
                    'inline-flex items-center overflow-hidden rounded-full border text-[10px] font-bold transition',
                    active
                      ? 'border-forest bg-forest text-cream'
                      : 'border-forest/10 bg-paper/60 text-forest',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => applySavedFilter(saved)}
                    className="min-h-[30px] px-2.5 py-1 text-left hover:opacity-80"
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDiscoverFilter(saved.id)}
                    className={cn(
                      'flex h-[30px] w-7 items-center justify-center transition',
                      active
                        ? 'text-cream/70 hover:bg-cream/15 hover:text-cream'
                        : 'text-muted hover:bg-forest/5 hover:text-ember',
                    )}
                    aria-label={`Remove saved filter ${label}`}
                  >
                    <X size={11} />
                  </button>
                </span>
              )
            })}
          </div>
        )}
      </div>

      {featured && (
        <section aria-labelledby="featured-heading" className="mb-8 sm:mb-10">
          <SectionHeading
            eyebrow="Today's invitation"
            title="Start here"
            id="featured-heading"
            action={
              featuredCandidates.length > 1 ? (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleShuffle}
                  aria-label="Show another featured quest"
                >
                  <RefreshCw size={13} />
                  <span className="hidden sm:inline">Another</span>
                </button>
              ) : undefined
            }
          />
          <article className="paper-card card-lift grid grid-cols-1 overflow-hidden lg:grid-cols-[1.06fr_0.94fr]">
            <button
              type="button"
              onClick={() => openQuest(featured.id)}
              className="relative min-h-[230px] text-left sm:min-h-[280px] lg:min-h-[328px]"
              aria-label={`Open featured quest: ${featured.title}`}
            >
              <QuestArt quest={featured} className="absolute inset-0 h-full w-full" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-bold text-forest shadow-sm backdrop-blur">
                {FeaturedIcon && <FeaturedIcon size={13} strokeWidth={2} />}
                {featuredInterest?.label}
              </span>
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-forest/85 px-3 py-1.5 text-[10px] font-bold text-cream backdrop-blur">
                <Sparkles size={11} />
                {featured.xp} XP
              </span>
              <span className="absolute bottom-4 right-4 hidden rounded-full border border-forest/15 bg-paper/80 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-forest backdrop-blur sm:inline-flex">
                Featured quest
              </span>
            </button>
            <div className="flex flex-col p-5 sm:p-7">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-clay">
                  A small push beyond the usual
                </p>
                <h2 className="font-display text-[30px] font-semibold leading-[1.02] tracking-[-0.03em] text-forest sm:text-[36px]">
                  {featured.title}
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-muted sm:text-sm">
                  {featured.description}
                </p>
                <QuestMeta quest={featured} className="mt-4" />
              </div>
              <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => openQuest(featured.id)}
                  className="btn-primary flex-1"
                >
                  See the quest
                  <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  className={cn(
                    'flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[14px] border transition',
                    featuredSaved
                      ? 'border-forest bg-sage-soft text-forest'
                      : 'border-line text-forest hover:bg-forest/5',
                  )}
                  onClick={() => {
                    if (featuredSaved) {
                      showToast('Already saved. Find it in My Quests.')
                    } else {
                      handleSave(featured.id)
                    }
                  }}
                  aria-label={featuredSaved ? 'Saved for later' : `Save ${featured.title}`}
                >
                  {featuredActive ? (
                    <Check size={18} />
                  ) : (
                    <Bookmark size={18} fill={featuredSaved ? 'currentColor' : 'none'} />
                  )}
                </button>
              </div>
            </div>
          </article>
        </section>
      )}

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-10">
        <section aria-labelledby="deck-heading">
          <SectionHeading
            eyebrow="Follow your curiosity"
            title="See what finds you"
            action={
              <span className="flex items-center gap-1 rounded-full border border-forest/10 bg-paper/60 px-2.5 py-1 text-[10px] font-bold text-forest/65">
                <Sparkles size={10} />
                {deck.length} left
              </span>
            }
          />
          <span id="deck-heading" className="sr-only">
            Swipeable quest recommendations
          </span>
          {deck.length > 0 ? (
            <SwipeDeck
              key={`${filter}:${search}`}
              deck={deck}
              onOpen={openQuest}
              onSave={handleSave}
              onSkip={skipQuest}
              onReset={clearSkippedQuests}
            />
          ) : (
            <div className="paper-card flex flex-col items-center px-6 py-10 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-forest">
                <Compass size={24} strokeWidth={1.6} />
              </div>
              <h3 className="font-display text-[25px] font-semibold text-forest">
                {noSearchMatches
                  ? 'No quests match that search'
                  : search
                    ? 'The best match is above'
                    : filter === 'all'
                      ? 'That’s the whole trail'
                      : scored.length > 0
                        ? 'A short trail'
                        : 'A quiet corner'}
              </h3>
              <p className="mt-2 max-w-[310px] text-sm leading-relaxed text-muted">
                {noSearchMatches
                  ? `Nothing in the catalogue matches “${query.trim()}”. Try another word, or clear the search.`
                  : search
                    ? 'That match is featured above. Try another word, or clear the search to see everything again.'
                    : filter === 'all'
                      ? 'You have seen every quest for now. Revisit the ones you passed, or look through your saved list.'
                      : scored.length > 0
                        ? 'The quests that fit are shown above. Try the whole map for more.'
                        : 'No unseen quests in this category right now. Try the whole map instead.'}
              </p>
              {filter === 'all' && !search ? (
                <button
                  type="button"
                  className="btn-secondary mt-5"
                  onClick={() => {
                    clearSkippedQuests()
                    showToast('Skipped quests are back in the deck.')
                  }}
                >
                  Revisit passed quests
                </button>
              ) : (
                <button type="button" className="btn-secondary mt-5" onClick={clearFilters}>
                  Clear search and filters
                </button>
              )}
            </div>
          )}
        </section>

        <section aria-labelledby="recommended-heading">
          <SectionHeading
            eyebrow="A few more ideas"
            title="Worth wandering into"
            action={
              <Link
                to="/quests"
                className="flex min-h-[40px] items-center gap-1 px-1 text-[11px] font-bold text-sage-dark hover:text-forest"
              >
                My Quests <ArrowRight size={13} />
              </Link>
            }
          />
          <span id="recommended-heading" className="sr-only">
            Recommended quests
          </span>
          {recommended.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {recommended.map((quest) => (
                <MiniQuestCard
                  key={quest.id}
                  quest={quest}
                  saved={savedIds.has(quest.id)}
                  active={activeIds.has(quest.id)}
                />
              ))}
            </div>
          ) : (
            <div className="paper-card-flat p-5 text-sm leading-relaxed text-muted">
              You have explored this part of the map. Change the filter, or revisit a saved quest
              for another look.
            </div>
          )}
          <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-forest/10 bg-sage-soft/45 px-4 py-3.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-forest">
              <Sparkles size={13} />
            </span>
            <p className="text-[11px] leading-relaxed text-forest/65">
              Not sure? Save a few and let them sit. The right quest has a way of finding the right
              day.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-10 border-t border-forest/10 pt-4 text-center text-[10px] font-semibold uppercase tracking-[0.13em] text-muted/60">
        There&apos;s more out there.
      </div>
    </div>
  )
}
