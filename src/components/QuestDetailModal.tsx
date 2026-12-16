import {
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  Lightbulb,
  Play,
  Plus,
  Send,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { INTEREST_MAP } from '../data/interests'
import { formatDate, formatDuration } from '../lib/levels'
import { cn } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { Mood } from '../types'
import { InviteModal } from './InviteModal'
import { Modal } from './Modal'
import { QuestArt } from './QuestArt'
import { QuestMeta } from './QuestMeta'

const MOOD_LABELS: Record<Mood, string> = {
  spark: 'Loved it',
  'worth-it': 'Worth doing',
  'not-for-me': 'Not for me',
}

export function QuestDetailModal() {
  const {
    state,
    allQuests,
    saveQuest,
    removeSavedQuest,
    acceptQuest,
    startQuest,
    addActiveStep,
    toggleActiveStep,
  } = useAppStore()
  const { duoBadges } = useSocial()
  const { detailQuestId, closeQuest, openCompletion, openShareCard } = useUI()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteMode, setInviteMode] = useState<'challenge' | 'duo'>('challenge')
  const [newStep, setNewStep] = useState('')

  const quest = allQuests.find((candidate) => candidate.id === detailQuestId)
  if (!quest) return null

  const interest = INTEREST_MAP[quest.category]
  const CategoryIcon = interest.icon
  const saved = state.savedQuestIds.includes(quest.id)
  const active = state.activeQuests.find((entry) => entry.questId === quest.id)
  const completion = state.completions.find((entry) => entry.questId === quest.id)
  const duoBadge = duoBadges.find((badge) => badge.questId === quest.id)
  const doneStepIds = new Set(active?.doneStepIds ?? [])
  const customSteps = active?.customSteps ?? []

  function handleSave() {
    if (saved) {
      removeSavedQuest(quest!.id)
      showToast('Removed from saved quests.')
    } else {
      saveQuest(quest!.id)
      showToast('Saved for later — it is waiting in My Quests.', 'success')
    }
  }

  function handleAccept() {
    acceptQuest(quest!.id)
    showToast('Quest accepted. It is waiting in My Quests.', 'success')
    closeQuest()
  }

  function handleStart() {
    startQuest(quest!.id)
    showToast('Quest started. Take your time.', 'success')
  }

  function goToProgress() {
    closeQuest()
    navigate('/progress')
  }

  function handleAddStep() {
    if (!newStep.trim() || !active) return
    addActiveStep(quest!.id, newStep)
    setNewStep('')
  }

  return (
    <>
    <Modal open={Boolean(detailQuestId)} onClose={closeQuest} showClose label={`Quest details: ${quest.title}`}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="relative">
          <QuestArt quest={quest} className="h-[214px] w-full sm:h-[248px]" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-paper/90 to-transparent" />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-bold text-forest shadow-sm backdrop-blur">
            <CategoryIcon size={13} strokeWidth={2} />
            {interest.label}
          </span>
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full bg-forest px-3 py-1.5 text-[10px] font-bold text-cream shadow-sm">
            <Sparkles size={11} />
            +{quest.xp} XP
          </span>
        </div>

        <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-7">
          {quest.isCreated && (
            <p className="mb-2 inline-flex items-center rounded-full border border-terracotta/25 bg-terracotta/10 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.13em] text-ember">
              Your private quest
            </p>
          )}
          <h2 className="font-display text-[32px] font-semibold leading-[1.02] tracking-[-0.035em] text-forest sm:text-[38px]">
            {quest.title}
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted sm:text-sm">
            {quest.description}
          </p>

          <QuestMeta quest={quest} className="mt-4" />

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-[15px] border border-forest/12 bg-cream/40 p-2.5 text-left transition hover:border-forest/25 hover:bg-cream/70"
              onClick={() => {
                setInviteMode('challenge')
                setInviteOpen(true)
              }}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-soft text-forest">
                <Send size={14} />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold leading-tight text-forest">
                  Challenge a friend
                </span>
                <span className="mt-0.5 block text-[9.5px] leading-snug text-muted">
                  Pass it on
                </span>
              </span>
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-[15px] border border-forest/12 bg-cream/40 p-2.5 text-left transition hover:border-forest/25 hover:bg-cream/70"
              onClick={() => {
                setInviteMode('duo')
                setInviteOpen(true)
              }}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-gold">
                <Users size={14} />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold leading-tight text-forest">
                  Duo quest
                </span>
                <span className="mt-0.5 block text-[9.5px] leading-snug text-muted">
                  Do it together
                </span>
              </span>
            </button>
          </div>

          <section className="mt-7">
            <h3 className="mb-3 flex items-center gap-2 font-display text-[21px] font-semibold text-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-soft text-[10px] font-bold text-forest">
                01
              </span>
              What you&apos;ll do
            </h3>
            {active ? (
              <div className="space-y-2">
                <p className="mb-2 text-[10.5px] leading-relaxed text-muted">
                  Check off steps as you go, and add your own if the quest needs them.
                </p>
                {quest.steps.map((step, index) => {
                  const stepId = `base-${index}`
                  const done = doneStepIds.has(stepId)
                  return (
                    <button
                      key={stepId}
                      type="button"
                      onClick={() => toggleActiveStep(quest.id, stepId)}
                      aria-pressed={done}
                      className="flex w-full items-start gap-3 rounded-[12px] border border-line bg-cream/25 p-2.5 text-left transition hover:bg-cream/50"
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold transition',
                          done
                            ? 'border-forest bg-forest text-cream'
                            : 'border-forest/20 bg-paper text-forest/60',
                        )}
                      >
                        {done ? <Check size={11} strokeWidth={3} /> : index + 1}
                      </span>
                      <span
                        className={cn(
                          'text-[13px] leading-relaxed',
                          done ? 'text-muted line-through' : 'text-ink/80',
                        )}
                      >
                        {step}
                      </span>
                    </button>
                  )
                })}
                {customSteps.map((step, index) => {
                  const done = doneStepIds.has(step.id)
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleActiveStep(quest.id, step.id)}
                      aria-pressed={done}
                      className="flex w-full items-start gap-3 rounded-[12px] border border-line bg-cream/25 p-2.5 text-left transition hover:bg-cream/50"
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold transition',
                          done
                            ? 'border-forest bg-forest text-cream'
                            : 'border-forest/20 bg-paper text-forest/60',
                        )}
                      >
                        {done ? <Check size={11} strokeWidth={3} /> : quest.steps.length + index + 1}
                      </span>
                      <span
                        className={cn(
                          'text-[13px] leading-relaxed',
                          done ? 'text-muted line-through' : 'text-ink/80',
                        )}
                      >
                        {step.text}
                      </span>
                    </button>
                  )
                })}
                <form
                  className="flex items-center gap-2 pt-1"
                  onSubmit={(event) => {
                    event.preventDefault()
                    handleAddStep()
                  }}
                >
                  <input
                    className="field min-h-[40px] flex-1 py-2 text-[12px]"
                    placeholder="Add your own step..."
                    value={newStep}
                    maxLength={120}
                    onChange={(event) => setNewStep(event.target.value)}
                    aria-label="Add your own step"
                  />
                  <button
                    type="submit"
                    className="btn-secondary min-h-[40px] !px-3 text-[11px]"
                    disabled={!newStep.trim()}
                  >
                    <Plus size={14} />
                    Add
                  </button>
                </form>
              </div>
            ) : (
              <ol className="space-y-3">
                {quest.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-[13px] leading-relaxed text-ink/80">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-forest/15 bg-cream text-[9px] font-bold text-forest/70">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {quest.tips.length > 0 && (
            <section className="mt-6 rounded-[17px] border border-forest/10 bg-sand/65 p-4">
              <h3 className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-forest/65">
                <Lightbulb size={14} />
                A little field wisdom
              </h3>
              <ul className="mt-2 space-y-1.5">
                {quest.tips.map((tip) => (
                  <li key={tip} className="flex gap-2 text-[12px] leading-relaxed text-forest/70">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-terracotta" />
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {completion && (
            <section className="mt-6 rounded-[18px] border border-forest/10 bg-sage-soft/45 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-cream">
                    <Check size={16} strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-forest">Completed</p>
                    <p className="text-[10px] text-muted">{formatDate(completion.completedAt)}</p>
                  </div>
                </div>
                {completion.mood && (
                  <span className="rounded-full border border-forest/10 bg-paper/70 px-2.5 py-1 text-[10px] font-bold text-forest">
                    {MOOD_LABELS[completion.mood]}
                  </span>
                )}
              </div>
              {completion.note && (
                <p className="mt-3 border-t border-forest/10 pt-3 font-display text-[16px] italic leading-relaxed text-forest/75">
                  “{completion.note}”
                </p>
              )}
              {completion.evidence && (
                <img
                  src={completion.evidence}
                  alt="Your memory from this quest"
                  className="mt-3 h-36 w-full rounded-xl object-cover"
                />
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-forest/10 pt-3">
                <button
                  type="button"
                  className="btn-secondary min-h-[38px] !px-3 text-[11px]"
                  onClick={() => openShareCard(quest.id)}
                >
                  <Share2 size={13} />
                  Share card
                </button>
                {duoBadge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/25 bg-terracotta/10 px-3 py-1.5 text-[10px] font-bold text-ember">
                    <Users size={12} />
                    Duo badge with {duoBadge.partnerName.split(' ')[0]}
                  </span>
                )}
              </div>
            </section>
          )}

          <div className="mt-6 flex items-center gap-2 text-[10.5px] text-muted/75">
            <Clock3 size={12} />
            Estimated time: {formatDuration(quest.duration)}. It is okay to take longer.
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-paper/95 px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-4">
        {completion ? (
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1" onClick={closeQuest}>
              Keep exploring
            </button>
            <button type="button" className="btn-primary flex-1" onClick={goToProgress}>
              See progress
              <ChevronRight size={15} />
            </button>
          </div>
        ) : active ? (
          <div className="flex gap-2">
            {!active.startedAt ? (
              <button type="button" className="btn-secondary flex-1" onClick={handleStart}>
                <Play size={15} />
                Start quest
              </button>
            ) : (
              <button type="button" className="btn-secondary flex-1" onClick={closeQuest}>
                Come back later
              </button>
            )}
            <button
              type="button"
              className="btn-primary flex-[1.15]"
              onClick={() => openCompletion(quest.id)}
            >
              <Check size={16} />
              Complete quest
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              className={`btn-secondary flex-1 ${saved ? 'border-forest/25 bg-sage-soft/55' : ''}`}
              onClick={handleSave}
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved for later' : 'Save for later'}
            </button>
            <button type="button" className="btn-primary flex-[1.15]" onClick={handleAccept}>
              Accept quest
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </Modal>
    <InviteModal
      open={inviteOpen}
      onClose={() => setInviteOpen(false)}
      quest={{ id: quest.id, title: quest.title }}
      mode={inviteMode}
    />
    </>
  )
}
