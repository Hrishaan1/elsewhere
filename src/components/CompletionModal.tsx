import {
  ArrowRight,
  Camera,
  Check,
  Cloud,
  Share2,
  Sparkles,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ACHIEVEMENTS } from '../data/achievements'
import { INTEREST_MAP } from '../data/interests'
import { cn, readFileAsCompressedDataUrl } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { CompletionResult, Mood } from '../types'
import { LogoMark } from './Brand'
import { Modal } from './Modal'
import { QuestArt } from './QuestArt'

const MOODS: { id: Mood; label: string; icon: typeof Sparkles }[] = [
  { id: 'spark', label: 'A spark', icon: Sparkles },
  { id: 'worth-it', label: 'Worth it', icon: ThumbsUp },
  { id: 'not-for-me', label: 'Not for me', icon: Cloud },
]

const CONFETTI_COLORS = ['#6f8f74', '#c4765b', '#b8964d', '#183b2c', '#d8c49c']

export function CompletionModal() {
  const { allQuests, completeQuest, levelInfo } = useAppStore()
  const { account, publish } = useSocial()
  const { completionQuestId, closeCompletion, openShareCard } = useUI()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const quest = allQuests.find((candidate) => candidate.id === completionQuestId)

  const [stage, setStage] = useState<'reflect' | 'celebrate'>('reflect')
  const [mood, setMood] = useState<Mood | undefined>()
  const [note, setNote] = useState('')
  const [evidence, setEvidence] = useState<string | undefined>()
  const [readingPhoto, setReadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<CompletionResult | null>(null)
  const [publishState, setPublishState] = useState<'idle' | 'sending' | 'sent' | 'queued'>('idle')

  useEffect(() => {
    if (!completionQuestId) return
    setStage('reflect')
    setMood(undefined)
    setNote('')
    setEvidence(undefined)
    setPhotoError('')
    setSubmitting(false)
    setResult(null)
    setPublishState('idle')
  }, [completionQuestId])

  const unlockedAchievements = useMemo(() => {
    if (!result) return []
    return result.unlockedAchievementIds
      .map((id) => ACHIEVEMENTS.find((achievement) => achievement.id === id))
      .filter((achievement): achievement is (typeof ACHIEVEMENTS)[number] => Boolean(achievement))
  }, [result])

  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => ({
        left: `${(index * 41 + 7) % 98}%`,
        delay: `${(index % 8) * 75}ms`,
        drift: `${(index % 2 === 0 ? 1 : -1) * (16 + ((index * 13) % 90))}px`,
        spin: `${140 + ((index * 37) % 340)}deg`,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      })),
    [],
  )

  if (!quest) return null

  const interest = INTEREST_MAP[quest.category]
  const CategoryIcon = interest.icon

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setReadingPhoto(true)
    setPhotoError('')
    try {
      const dataUrl = await readFileAsCompressedDataUrl(file)
      setEvidence(dataUrl)
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'That photo could not be added.')
    } finally {
      setReadingPhoto(false)
      event.target.value = ''
    }
  }

  function handleComplete() {
    if (!quest || submitting) return
    setSubmitting(true)
    const completion = completeQuest({
      questId: quest.id,
      mood,
      note: note.trim() || undefined,
      evidence,
    })
    if (completion.xpEarned === 0) {
      showToast('This quest has already been completed.')
      closeCompletion()
      return
    }
    setResult(completion)
    setStage('celebrate')
    setSubmitting(false)
    if (account) {
      setPublishState('sending')
      void publish({
        questId: quest.id,
        questTitle: quest.title,
        questCategory: quest.category,
        questXp: completion.xpEarned,
        note: note.trim() || undefined,
      })
        .then((status) => {
          if (status === 'sent') setPublishState('sent')
          else if (status === 'queued') setPublishState('queued')
          else setPublishState('idle')
        })
        .catch(() => setPublishState('queued'))
    }
  }

  function finishAndGo(path: string) {
    closeCompletion()
    navigate(path)
  }

  return (
    <Modal
      open={Boolean(completionQuestId)}
      onClose={closeCompletion}
      showClose={stage === 'reflect'}
      label={stage === 'reflect' ? `Complete quest: ${quest.title}` : 'Quest complete'}
      className="sm:max-w-[560px]"
    >
      {stage === 'reflect' ? (
        <>
          <div className="relative shrink-0">
            <QuestArt quest={quest} className="h-[132px] w-full" />
            <div className="absolute inset-0 bg-[#183b2c]/16" />
            <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-bold text-forest shadow-sm backdrop-blur">
              <CategoryIcon size={12} />
              {interest.label}
            </span>
            <span className="absolute bottom-3 right-4 rounded-full bg-forest/85 px-3 py-1.5 text-[10px] font-bold text-cream backdrop-blur">
              +{quest.xp} XP
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            <p className="eyebrow mb-1.5">The good part</p>
            <h2 className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.03em] text-forest sm:text-[34px]">
              How was it?
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Nothing here is required. A few words now will make the memory easier to find later.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {MOODS.map((option) => {
                const Icon = option.icon
                const selected = mood === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMood(selected ? undefined : option.id)}
                    aria-pressed={selected}
                    className={cn(
                      'flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-[14px] border px-2 text-[11px] font-bold transition',
                      selected
                        ? 'border-forest bg-forest text-cream'
                        : 'border-line bg-cream/40 text-forest hover:border-forest/25 hover:bg-cream',
                    )}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {option.label}
                  </button>
                )
              })}
            </div>

            <label className="mt-5 block">
              <span className="field-label">What did you discover? <span className="font-normal text-muted">(optional)</span></span>
              <textarea
                className="field min-h-[90px] resize-none"
                placeholder="A detail, a feeling, something you would do differently..."
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={420}
              />
              <span className="mt-1 block text-right text-[10px] text-muted/60">
                {note.length}/420
              </span>
            </label>

            <div className="mt-2">
              <span className="field-label">A keepsake <span className="font-normal text-muted">(optional)</span></span>
              {evidence ? (
                <div className="relative overflow-hidden rounded-[14px] border border-line">
                  <img src={evidence} alt="Your selected keepsake" className="h-36 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setEvidence(undefined)}
                    className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-forest/85 text-cream backdrop-blur transition hover:bg-forest"
                    aria-label="Remove photo"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-[64px] cursor-pointer items-center gap-3 rounded-[14px] border border-dashed border-forest/20 bg-cream/35 px-4 transition hover:border-forest/35 hover:bg-cream/60">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-forest">
                    <Camera size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-forest">
                      {readingPhoto ? 'Adding photo...' : 'Add a photo'}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-muted">
                      Stored only on this device. Never shared.
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhoto}
                    disabled={readingPhoto}
                  />
                </label>
              )}
              {photoError && <p className="form-error">{photoError}</p>}
            </div>
          </div>
          <div className="shrink-0 border-t border-line px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
            <button
              type="button"
              className="btn-primary w-full"
              onClick={handleComplete}
              disabled={submitting || readingPhoto}
            >
              <Check size={17} strokeWidth={2.5} />
              {submitting ? 'Completing...' : `Complete quest · +${quest.xp} XP`}
            </button>
            <button
              type="button"
              className="mx-auto mt-2 flex min-h-[32px] items-center justify-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-forest"
              onClick={closeCompletion}
            >
              <X size={12} />
              Keep it in progress for now
            </button>
          </div>
        </>
      ) : (
        <div className="relative overflow-hidden">
          <div className="relative overflow-hidden bg-sage-soft/60 px-5 pb-5 pt-8 text-center sm:px-7">
            {confetti.map((piece, index) => (
              <span
                key={index}
                className="confetti-piece"
                style={{
                  left: piece.left,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                  ['--drift' as string]: piece.drift,
                  ['--spin' as string]: piece.spin,
                }}
              />
            ))}
            <div className="success-orbit relative mx-auto flex h-24 w-24 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-forest/15" />
              <span className="absolute inset-[7px] rounded-full border border-dashed border-forest/20" />
              <span className="absolute inset-[15px] rounded-full bg-forest shadow-[0_10px_30px_rgba(24,59,44,0.23)]" />
              <Check className="success-check relative text-cream" size={34} strokeWidth={2.4} />
            </div>
            <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-sage-dark">
              Quest complete
            </p>
            <h2 className="mx-auto mt-1 max-w-[400px] font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] text-forest sm:text-[40px]">
              {quest.title}
            </h2>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-paper/75 px-4 py-2 text-sm font-bold text-forest shadow-sm">
              <Sparkles size={14} className="text-terracotta" />
              +{result?.xpEarned ?? quest.xp} XP
            </div>
            {account && (
              <p className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted/70">
                {publishState === 'queued'
                  ? 'Saved on this device. It will sync when you are online.'
                  : publishState === 'sending'
                    ? 'Sharing with your community...'
                    : 'Shared with your community'}
              </p>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
            {result && result.newLevel > result.previousLevel && (
              <div className="mb-4 rounded-[17px] border border-terracotta/20 bg-terracotta/10 p-4 text-center">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-ember">
                  Level up
                </p>
                <p className="mt-1 font-display text-[24px] font-semibold text-forest">
                  You are now a {levelInfo.title}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">Level {result.newLevel} · The map keeps growing.</p>
              </div>
            )}

            <div className="rounded-[17px] border border-forest/10 bg-cream/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-forest">
                  Level {levelInfo.level} · {levelInfo.title}
                </span>
                <span className="text-[10px] font-semibold text-muted">
                  {levelInfo.xpIntoLevel} / {levelInfo.xpForNextLevel} XP
                </span>
              </div>
              <div className="progress-track mt-2">
                <div className="progress-fill" style={{ width: `${Math.max(3, levelInfo.progress * 100)}%` }} />
              </div>
              <p className="mt-1.5 text-[10px] text-muted">
                {levelInfo.xpRemaining} XP until level {levelInfo.level + 1}
              </p>
            </div>

            {unlockedAchievements.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-sage-dark">
                  <Sparkles size={12} />
                  Achievement unlocked
                </p>
                <div className="space-y-2">
                  {unlockedAchievements.map((achievement) => {
                    const Icon = achievement.icon
                    return (
                      <div
                        key={achievement.id}
                        className="flex items-center gap-3 rounded-[14px] border border-forest/10 bg-paper px-3.5 py-3"
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: achievement.accent, color: achievement.ink }}
                        >
                          <Icon size={16} strokeWidth={1.8} />
                        </span>
                        <span>
                          <span className="block text-xs font-bold text-forest">{achievement.title}</span>
                          <span className="block text-[10px] text-muted">{achievement.description}</span>
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {note.trim() && (
              <p className="mt-4 text-center font-display text-[15px] italic leading-relaxed text-forest/65">
                “{note.trim()}”
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => finishAndGo('/progress')}
              >
                See how far you have come
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => openShareCard(quest.id)}
              >
                <Share2 size={15} />
                Share card
              </button>
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => finishAndGo('/quests?tab=completed')}
              >
                Back to my quests
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 pb-[env(safe-area-inset-bottom)] text-[9px] font-semibold uppercase tracking-[0.12em] text-muted/55">
              <LogoMark className="h-4 w-4" />
              Another story for the collection
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}
