import {
  ArrowRight,
  Bookmark,
  Check,
  Compass,
  Plus,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PageHeader, SectionHeading } from '../components/PageHeader'
import { QuestArt } from '../components/QuestArt'
import { INTEREST_MAP } from '../data/interests'
import { formatShortDate, relativeDate } from '../lib/levels'
import { cn } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { Quest } from '../types'

type Tab = 'saved' | 'progress' | 'completed'

const TABS: { id: Tab; label: string }[] = [
  { id: 'saved', label: 'Saved' },
  { id: 'progress', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
]

const MOOD_LABELS = {
  spark: 'A spark',
  'worth-it': 'Worth it',
  'not-for-me': 'Not for me',
} as const

function QuestListCard({
  quest,
  mode,
  onOpen,
  onAccept,
  onRemove,
  onStart,
  onComplete,
  onAbandon,
  started,
  completedAt,
  mood,
  note,
  xp,
}: {
  quest: Quest
  mode: Tab
  onOpen: () => void
  onAccept?: () => void
  onRemove?: () => void
  onStart?: () => void
  onComplete?: () => void
  onAbandon?: () => void
  started?: boolean
  completedAt?: string
  mood?: keyof typeof MOOD_LABELS
  note?: string
  xp?: number
}) {
  const interest = INTEREST_MAP[quest.category]
  const Icon = interest.icon

  return (
    <article className="paper-card overflow-hidden">
      <div className="flex min-h-[132px]">
        <button
          type="button"
          className="relative w-[92px] shrink-0 text-left sm:w-[112px]"
          onClick={onOpen}
          aria-label={`Open quest: ${quest.title}`}
        >
          <QuestArt quest={quest} className="absolute inset-0 h-full w-full" />
        </button>
        <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.13em] text-muted">
              <Icon size={11} style={{ color: interest.ink }} />
              {interest.label}
            </span>
            {mode === 'completed' && completedAt && (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-sage-soft/70 px-2 py-0.5 text-[9px] font-bold text-forest">
                <Check size={9} strokeWidth={3} />
                {formatShortDate(completedAt)}
              </span>
            )}
            {mode === 'saved' && onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-terracotta/10 hover:text-[#91513b]"
                aria-label={`Remove ${quest.title} from saved quests`}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <button type="button" className="mt-1 block text-left" onClick={onOpen}>
            <h3 className="line-clamp-2 font-display text-[20px] font-semibold leading-[1.08] tracking-[-0.02em] text-forest sm:text-[22px]">
              {quest.title}
            </h3>
          </button>
          <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 text-[10px] font-semibold text-muted">
            <span>{quest.difficulty}</span>
            <span className="h-0.5 w-0.5 rounded-full bg-muted/50" />
            <span>{quest.duration} min</span>
            <span className="h-0.5 w-0.5 rounded-full bg-muted/50" />
            <span className="flex items-center gap-0.5 text-forest/60">
              <Sparkles size={9} /> +{xp ?? quest.xp} XP
            </span>
          </div>

          {mode === 'saved' && (
            <div className="mt-2.5 flex gap-2">
              <button type="button" className="btn-secondary min-h-[36px] flex-1 px-2.5 py-1.5 text-[11px]" onClick={onAccept}>
                Accept quest
              </button>
              <button
                type="button"
                className="btn-ghost min-h-[36px] px-2 text-[11px]"
                onClick={onOpen}
              >
                Details
                <ArrowRight size={12} />
              </button>
            </div>
          )}

          {mode === 'progress' && (
            <div className="mt-2.5 flex gap-2">
              {!started ? (
                <button
                  type="button"
                  className="btn-primary min-h-[36px] flex-1 px-3 py-1.5 text-[11px]"
                  onClick={onStart}
                >
                  Start quest
                  <ArrowRight size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary min-h-[36px] flex-1 px-3 py-1.5 text-[11px]"
                  onClick={onComplete}
                >
                  <Check size={13} />
                  Complete quest
                </button>
              )}
              <button
                type="button"
                onClick={onAbandon}
                className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-line px-2.5 text-[10.5px] font-bold text-muted transition hover:border-terracotta/30 hover:text-[#91513b]"
              >
                <Undo2 size={12} />
                Abandon
              </button>
            </div>
          )}

          {mode === 'completed' && (
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-2.5">
              <div className="flex items-center gap-2 text-[10px] text-muted">
                {mood && (
                  <span className="font-semibold text-forest/65">{MOOD_LABELS[mood]}</span>
                )}
                <span>{relativeDate(completedAt ?? '')}</span>
              </div>
              <button type="button" className="btn-ghost min-h-[36px] px-2 text-[10.5px]" onClick={onOpen}>
                View memory
                <ArrowRight size={12} />
              </button>
            </div>
          )}
        </div>
      </div>
      {mode === 'completed' && note && (
        <button
          type="button"
          onClick={onOpen}
          className="block w-full border-t border-line bg-cream/30 px-4 py-2.5 text-left"
        >
          <p className="line-clamp-2 font-display text-[13px] italic leading-relaxed text-forest/65">
            “{note}”
          </p>
        </button>
      )}
    </article>
  )
}

export function MyQuests() {
  const {
    state,
    allQuests,
    acceptQuest,
    removeSavedQuest,
    startQuest,
    abandonQuest,
    deleteCreatedQuest,
  } = useAppStore()
  const { openQuest, openCompletion } = useUI()
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [confirm, setConfirm] = useState<{ type: 'abandon' | 'delete'; questId: string } | null>(null)

  const requestedTab = searchParams.get('tab')
  const activeTab: Tab = TABS.some((tab) => tab.id === requestedTab)
    ? (requestedTab as Tab)
    : 'saved'

  const questMap = new Map(allQuests.map((quest) => [quest.id, quest]))
  const savedQuests = state.savedQuestIds
    .map((id) => questMap.get(id))
    .filter((quest): quest is Quest => Boolean(quest))
  const activeQuests = state.activeQuests
    .map((active) => ({ active, quest: questMap.get(active.questId) }))
    .filter((entry): entry is { active: (typeof state.activeQuests)[number]; quest: Quest } =>
      Boolean(entry.quest),
    )
  const completedQuests = state.completions
    .map((completion) => ({ completion, quest: questMap.get(completion.questId) }))
    .filter(
      (entry): entry is { completion: (typeof state.completions)[number]; quest: Quest } =>
        Boolean(entry.quest),
    )
    .sort(
      (a, b) =>
        new Date(b.completion.completedAt).getTime() - new Date(a.completion.completedAt).getTime(),
    )

  const counts: Record<Tab, number> = {
    saved: savedQuests.length,
    progress: activeQuests.length,
    completed: completedQuests.length,
  }

  const confirmQuest = confirm ? questMap.get(confirm.questId) : null

  function setTab(tab: Tab) {
    setSearchParams({ tab }, { replace: true })
  }

  function handleAccept(questId: string) {
    acceptQuest(questId)
    showToast('Quest accepted. It is waiting in progress.', 'success')
    setTab('progress')
  }

  function handleRemove(questId: string) {
    removeSavedQuest(questId)
    showToast('Removed from saved quests.')
  }

  function handleStart(questId: string) {
    startQuest(questId)
    showToast('Quest started. Take your time.', 'success')
  }

  function handleConfirm() {
    if (!confirm) return
    if (confirm.type === 'abandon') {
      abandonQuest(confirm.questId)
      showToast('Quest abandoned. It can still be found in Discover.')
    } else {
      deleteCreatedQuest(confirm.questId)
      showToast('Your private quest was deleted.')
    }
    setConfirm(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Your field journal"
        title="My quests"
        description="The things you saved, the ones in motion, and the stories you have already collected."
        action={
          <Link
            to="/create"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-forest text-cream shadow-sm transition hover:bg-forest-soft active:scale-95"
            aria-label="Create a new quest"
          >
            <Plus size={19} />
          </Link>
        }
      />

      {state.createdQuests.length > 0 && (
        <section className="mb-7">
          <SectionHeading
            eyebrow="Private to you"
            title="Made by you"
            action={
              <Link to="/create" className="flex min-h-[40px] items-center gap-1 px-1 text-[11px] font-bold text-sage-dark hover:text-forest">
                New <Plus size={13} />
              </Link>
            }
          />
          <div className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
            {state.createdQuests.map((quest) => {
              const interest = INTEREST_MAP[quest.category]
              const Icon = interest.icon
              return (
                <div
                  key={quest.id}
                  className="relative w-[230px] shrink-0 snap-start overflow-hidden rounded-[18px] border border-forest/10 bg-paper"
                >
                  <button
                    type="button"
                    className="block w-full text-left"
                    onClick={() => openQuest(quest.id)}
                    aria-label={`Open your quest: ${quest.title}`}
                  >
                    <QuestArt quest={quest} className="h-[74px] w-full" />
                    <div className="p-3">
                      <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.13em] text-muted">
                        <Icon size={10} />
                        {interest.label}
                      </span>
                      <h3 className="mt-1 line-clamp-1 font-display text-[17px] font-semibold text-forest">
                        {quest.title}
                      </h3>
                      <p className="mt-1 text-[10px] font-semibold text-muted">
                        {quest.duration} min · +{quest.xp} XP
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-paper/90 text-muted backdrop-blur transition hover:bg-paper hover:text-[#91513b]"
                    onClick={() => setConfirm({ type: 'delete', questId: quest.id })}
                    aria-label={`Delete ${quest.title}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <div className="segmented sticky top-2 z-20 mb-5 bg-cream/85 backdrop-blur-md" role="tablist" aria-label="Quest sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`quest-panel-${tab.id}`}
            className="segmented-item"
            data-active={activeTab === tab.id}
            onClick={() => setTab(tab.id)}
          >
            {tab.label}
            <span
              className={cn(
                'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold',
                activeTab === tab.id ? 'bg-sage-soft text-forest' : 'bg-forest/8 text-muted',
              )}
            >
              {counts[tab.id]}
            </span>
          </button>
        ))}
      </div>

      <div
        id={`quest-panel-${activeTab}`}
        role="tabpanel"
        aria-label={`${activeTab} quests`}
        className="mx-auto max-w-[820px]"
      >
        {activeTab === 'saved' &&
          (savedQuests.length > 0 ? (
            <div className="space-y-3">
              {savedQuests.map((quest) => (
                <QuestListCard
                  key={quest.id}
                  quest={quest}
                  mode="saved"
                  onOpen={() => openQuest(quest.id)}
                  onAccept={() => handleAccept(quest.id)}
                  onRemove={() => handleRemove(quest.id)}
                />
              ))}
              <Link
                to="/discover"
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-[16px] border border-dashed border-forest/20 text-xs font-bold text-sage-dark transition hover:border-forest/35 hover:bg-paper/50"
              >
                <Compass size={15} />
                Find something else
              </Link>
            </div>
          ) : (
            <EmptyState
              icon={Bookmark}
              title="Nothing saved yet"
              description="When a quest catches your eye, save it here. No pressure — saved quests keep waiting until the timing feels right."
              actionLabel="Explore quests"
              actionTo="/discover"
            />
          ))}

        {activeTab === 'progress' &&
          (activeQuests.length > 0 ? (
            <div className="space-y-3">
              {activeQuests.map(({ active, quest }) => (
                <QuestListCard
                  key={quest.id}
                  quest={quest}
                  mode="progress"
                  onOpen={() => openQuest(quest.id)}
                  onStart={() => handleStart(quest.id)}
                  onComplete={() => openCompletion(quest.id)}
                  onAbandon={() => setConfirm({ type: 'abandon', questId: quest.id })}
                  started={Boolean(active.startedAt)}
                />
              ))}
              <p className="px-2 py-2 text-center text-[10px] text-muted/70">
                Accepted {relativeDate(activeQuests[0]?.active.acceptedAt ?? new Date().toISOString())}
                {activeQuests.length > 1 ? ` · ${activeQuests.length} quests in motion` : ''}
              </p>
            </div>
          ) : (
            <EmptyState
              icon={Compass}
              title="No quests in motion"
              description="Accept a quest from Discover when you are ready to give it a real place in your day. You can start small."
              actionLabel="Find your next quest"
              actionTo="/discover"
            />
          ))}

        {activeTab === 'completed' &&
          (completedQuests.length > 0 ? (
            <div className="space-y-3">
              {completedQuests.map(({ completion, quest }) => (
                <QuestListCard
                  key={quest.id}
                  quest={quest}
                  mode="completed"
                  onOpen={() => openQuest(quest.id)}
                  completedAt={completion.completedAt}
                  mood={completion.mood}
                  note={completion.note}
                  xp={quest.xp}
                />
              ))}
              <div className="paper-card-flat flex items-center gap-3 px-4 py-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-forest">
                  <Sparkles size={16} />
                </span>
                <p className="text-[11px] leading-relaxed text-muted">
                  <span className="font-bold text-forest">
                    {new Set(completedQuests.map(({ quest }) => quest.category)).size} categories
                  </span>{' '}
                  explored so far. Every completed quest is one more place you have been.
                </p>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Check}
              title="Your first story is waiting"
              description="Completed quests live here with their XP, reflections, and little keepsakes. The first one is always the best place to begin."
              actionLabel="Open Discover"
              actionTo="/discover"
            />
          ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirm && confirmQuest)}
        onClose={() => setConfirm(null)}
        onConfirm={handleConfirm}
        title={confirm?.type === 'abandon' ? 'Let this quest go?' : 'Delete this quest?'}
        description={
          confirm?.type === 'abandon'
            ? `“${confirmQuest?.title ?? 'This quest'}” will leave your in-progress list. You can still find and accept it again from Discover.`
            : `“${confirmQuest?.title ?? 'This quest'}” is private to you and will be removed permanently. Any XP earned from it will no longer count.`
        }
        confirmLabel={confirm?.type === 'abandon' ? 'Abandon quest' : 'Delete quest'}
        destructive
      />
    </div>
  )
}
