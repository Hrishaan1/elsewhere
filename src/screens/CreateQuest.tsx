import {
  ArrowRight,
  Check,
  ChevronRight,
  Eye,
  Lock,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { QuestArt } from '../components/QuestArt'
import { QuestMeta } from '../components/QuestMeta'
import { INTEREST_MAP, INTERESTS } from '../data/interests'
import { cn } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { Cost, Difficulty, InterestId, Quest } from '../types'

const DURATIONS = [15, 30, 45, 60, 90, 120, 180]
const COSTS: { id: Cost; label: string }[] = [
  { id: 'Free', label: 'Free' },
  { id: 'Low', label: 'Low cost' },
  { id: 'Treat', label: 'A treat' },
]
const DIFFICULTIES: { id: Difficulty; description: string }[] = [
  { id: 'Easy', description: 'A gentle nudge' },
  { id: 'Medium', description: 'A little effort' },
  { id: 'Bold', description: 'A real stretch' },
]

interface FormState {
  title: string
  description: string
  category: InterestId | ''
  difficulty: Difficulty
  duration: number
  cost: Cost
  xp: number
}

interface FormErrors {
  title?: string
  description?: string
  category?: string
}

const INITIAL_FORM: FormState = {
  title: '',
  description: '',
  category: '',
  difficulty: 'Easy',
  duration: 60,
  cost: 'Free',
  xp: 120,
}

function SuccessArt() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <span
          key={index}
          className="absolute h-1.5 w-1.5 rounded-full bg-terracotta/30"
          style={{
            left: `${12 + index * 15}%`,
            top: `${18 + (index % 3) * 18}%`,
          }}
        />
      ))}
    </div>
  )
}

export function CreateQuest() {
  const { createQuest } = useAppStore()
  const { showToast } = useToast()
  const { openQuest } = useUI()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [previewOpen, setPreviewOpen] = useState(false)
  const [published, setPublished] = useState<Quest | null>(null)

  const interest = form.category ? INTEREST_MAP[form.category] : null
  const CategoryIcon = interest?.icon

  const previewQuest = useMemo<Quest>(
    () => ({
      id: 'quest-preview',
      title: form.title.trim() || 'A quest with your name on it',
      description:
        form.description.trim() ||
        'The details you add will appear here, just as they will when you look back on this quest later.',
      category: form.category || 'exploration',
      difficulty: form.difficulty,
      duration: form.duration,
      cost: form.cost,
      xp: form.xp,
      setting: 'Either',
      company: 'Either',
      steps: [
        'Take a minute to make a simple plan.',
        'Go do the thing — at your own pace.',
        'Notice one detail you want to remember.',
      ],
      tips: [],
      isCreated: true,
    }),
    [form],
  )

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    if (key in errors) {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  function validate(): boolean {
    const next: FormErrors = {}
    if (form.title.trim().length < 4) next.title = 'Give your quest a title of at least 4 characters.'
    if (form.description.trim().length < 12) {
      next.description = 'Add a little more description — at least 12 characters.'
    }
    if (!form.category) next.category = 'Choose the closest category.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handlePreview(event: FormEvent) {
    event.preventDefault()
    if (validate()) setPreviewOpen(true)
  }

  function handlePublish() {
    if (!form.category) return
    if (!validate()) {
      setPreviewOpen(false)
      return
    }
    const quest = createQuest({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      difficulty: form.difficulty,
      duration: form.duration,
      cost: form.cost,
      xp: form.xp,
    })
    setPublished(quest)
    setPreviewOpen(false)
    showToast('Your private quest is ready.', 'success')
  }

  function startAnother() {
    setForm(INITIAL_FORM)
    setErrors({})
    setPublished(null)
  }

  if (published) {
    return (
      <div className="mx-auto max-w-[600px]">
        <div className="paper-card relative overflow-hidden">
          <SuccessArt />
          <div className="relative px-6 py-9 text-center sm:px-9 sm:py-12">
            <div className="success-orbit relative mx-auto flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-forest/15" />
              <span className="absolute inset-[7px] rounded-full border border-dashed border-forest/20" />
              <span className="absolute inset-[14px] rounded-full bg-forest" />
              <Check className="success-check relative text-cream" size={28} strokeWidth={2.5} />
            </div>
            <p className="mt-5 eyebrow">Published privately</p>
            <h1 className="mt-1 font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] text-forest sm:text-[42px]">
              A quest of your own.
            </h1>
            <p className="mx-auto mt-3 max-w-[380px] text-sm leading-relaxed text-muted">
              “{published.title}” now lives in your private collection. Only you can see it, and you
              can open or accept it from My Quests.
            </p>
            <div className="mt-6 overflow-hidden rounded-[18px] border border-forest/10 bg-cream/40 text-left">
              <QuestArt quest={published} className="h-[116px] w-full" />
              <div className="p-4">
                <h2 className="font-display text-[22px] font-semibold text-forest">{published.title}</h2>
                <QuestMeta quest={published} compact className="mt-2" />
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn-primary flex-1" onClick={() => navigate('/quests')}>
                View my quests
                <ArrowRight size={15} />
              </button>
              <button type="button" className="btn-secondary flex-1" onClick={startAnother}>
                <Plus size={15} />
                Make another
              </button>
            </div>
            <button
              type="button"
              className="mt-3 text-[11px] font-bold text-sage-dark hover:text-forest"
              onClick={() => {
                openQuest(published.id)
              }}
            >
              Open the full quest <ChevronRight size={12} className="inline" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Leave your own trail"
        title="Make a quest"
        description="A small idea is enough. Give it a shape, decide how it should feel, and make it yours."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(330px,0.85fr)] lg:items-start lg:gap-9">
        <form onSubmit={handlePreview} noValidate>
          <div className="paper-card p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-soft text-[10px] font-bold text-forest">
                1
              </span>
              <h2 className="font-display text-[22px] font-semibold text-forest">The idea</h2>
            </div>

            <label className="block">
              <span className="field-label">Quest title</span>
              <input
                className={cn('field', errors.title && 'field-error')}
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                placeholder="e.g. Draw the view from a window"
                maxLength={64}
                aria-invalid={Boolean(errors.title)}
              />
              <span className="mt-1 flex items-center justify-between gap-2">
                {errors.title ? <span className="form-error">{errors.title}</span> : <span />}
                <span className="text-[10px] text-muted/55">{form.title.length}/64</span>
              </span>
            </label>

            <label className="mt-4 block">
              <span className="field-label">What is the invitation?</span>
              <textarea
                className={cn('field min-h-[106px] resize-none', errors.description && 'field-error')}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="What should someone actually do? Keep it kind, clear, and a little inviting."
                maxLength={280}
                aria-invalid={Boolean(errors.description)}
              />
              <span className="mt-1 flex items-start justify-between gap-2">
                {errors.description ? (
                  <span className="form-error">{errors.description}</span>
                ) : (
                  <span className="text-[10px] text-muted/65">Simple is good.</span>
                )}
                <span className="shrink-0 text-[10px] text-muted/55">{form.description.length}/280</span>
              </span>
            </label>
          </div>

          <div className="paper-card mt-3 p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-soft text-[10px] font-bold text-forest">
                2
              </span>
              <h2 className="font-display text-[22px] font-semibold text-forest">The shape</h2>
            </div>

            <fieldset>
              <legend className="field-label">Category</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {INTERESTS.map((option) => {
                  const Icon = option.icon
                  const selected = form.category === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => update('category', option.id)}
                      aria-pressed={selected}
                      className={cn(
                        'flex min-h-[43px] items-center gap-2 rounded-xl border px-2.5 text-left text-[10.5px] font-bold transition',
                        selected
                          ? 'border-forest bg-forest text-cream'
                          : 'border-line bg-cream/25 text-forest hover:border-forest/25 hover:bg-cream/60',
                      )}
                    >
                      <Icon size={13} strokeWidth={2} />
                      <span className="truncate">{option.label}</span>
                    </button>
                  )
                })}
              </div>
              {errors.category && <p className="form-error">{errors.category}</p>}
            </fieldset>

            <fieldset className="mt-5">
              <legend className="field-label">Difficulty</legend>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTIES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => update('difficulty', option.id)}
                    aria-pressed={form.difficulty === option.id}
                    className={cn(
                      'flex min-h-[58px] flex-col items-center justify-center rounded-xl border px-2 text-center transition',
                      form.difficulty === option.id
                        ? 'border-forest bg-forest text-cream'
                        : 'border-line bg-cream/25 text-forest hover:border-forest/25',
                    )}
                  >
                    <span className="text-[11px] font-bold">{option.id}</span>
                    <span
                      className={cn(
                        'mt-0.5 text-[9px]',
                        form.difficulty === option.id ? 'text-cream/60' : 'text-muted',
                      )}
                    >
                      {option.description}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Estimated time</span>
                <select
                  className="field appearance-none bg-[right_13px_center] bg-no-repeat pr-9"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='m1 1.5 5 5 5-5' stroke='%23183b2c' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
                  }}
                  value={form.duration}
                  onChange={(event) => update('duration', Number(event.target.value))}
                >
                  {DURATIONS.map((duration) => (
                    <option key={duration} value={duration}>
                      {duration < 60 ? `${duration} minutes` : `${duration / 60} hour${duration > 60 ? 's' : ''}`}
                    </option>
                  ))}
                </select>
              </label>

              <fieldset>
                <legend className="field-label">Cost level</legend>
                <div className="flex gap-1.5">
                  {COSTS.map((cost) => (
                    <button
                      key={cost.id}
                      type="button"
                      className={cn(
                        'min-h-[48px] flex-1 rounded-xl border text-[10.5px] font-bold transition',
                        form.cost === cost.id
                          ? 'border-forest bg-forest text-cream'
                          : 'border-line bg-cream/25 text-forest hover:border-forest/25',
                      )}
                      onClick={() => update('cost', cost.id)}
                      aria-pressed={form.cost === cost.id}
                    >
                      {cost.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <label className="field-label mb-0" htmlFor="xp-reward">
                  XP reward
                </label>
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-1 text-[11px] font-bold text-forest">
                  <Sparkles size={11} />
                  {form.xp} XP
                </span>
              </div>
              <input
                id="xp-reward"
                type="range"
                min={50}
                max={300}
                step={10}
                value={form.xp}
                onChange={(event) => update('xp', Number(event.target.value))}
                className="range-slider mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-forest/15 accent-[#4f6f57]"
              />
              <div className="mt-1.5 flex justify-between text-[9px] font-semibold text-muted/60">
                <span>A gentle nudge</span>
                <span>A proper adventure</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 px-1">
            <Lock size={13} className="mt-0.5 shrink-0 text-forest/45" />
            <p className="text-[10.5px] leading-relaxed text-muted/75">
              This quest is private to you. It will appear in My Quests, and nowhere else.
            </p>
          </div>

          <div className="mt-5 flex gap-2.5">
            <button type="submit" className="btn-primary flex-1">
              <Eye size={16} />
              Preview quest
            </button>
          </div>
        </form>

        <aside className="hidden lg:sticky lg:top-8 lg:block">
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow">Live preview</p>
            <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.13em] text-muted/60">
              <Lock size={10} /> private
            </span>
          </div>
          <div className="paper-card overflow-hidden">
            <div className="relative">
              <QuestArt quest={previewQuest} className="h-[158px] w-full" />
              <span className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1.5 text-[9.5px] font-bold text-forest backdrop-blur">
                {CategoryIcon && <CategoryIcon size={11} />}
                {interest?.label ?? 'Choose a category'}
              </span>
              <span className="absolute right-3.5 top-3.5 flex items-center gap-1 rounded-full bg-forest px-2.5 py-1.5 text-[9.5px] font-bold text-cream">
                <Sparkles size={10} /> +{form.xp} XP
              </span>
            </div>
            <div className="p-5">
              <h3 className="font-display text-[25px] font-semibold leading-[1.05] tracking-[-0.025em] text-forest">
                {previewQuest.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-muted">
                {previewQuest.description}
              </p>
              <QuestMeta quest={previewQuest} compact className="mt-3.5" />
              <div className="mt-4 border-t border-line pt-3">
                <div className="flex items-center gap-2 text-[10px] text-muted">
                  <Sparkles size={11} className="text-terracotta" />
                  Your words, your rules. Preview before publishing.
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        label="Preview your quest"
        className="sm:max-w-[560px]"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="relative">
            <QuestArt quest={previewQuest} className="h-[180px] w-full" />
            <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-bold text-forest backdrop-blur">
              <Eye size={12} />
              Preview
            </span>
          </div>
          <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-7">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted">
                {CategoryIcon && <CategoryIcon size={11} />}
                {interest?.label}
              </span>
              <span className="h-0.5 w-0.5 rounded-full bg-muted/40" />
              <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted">
                Private
              </span>
            </div>
            <h2 className="mt-2 font-display text-[32px] font-semibold leading-[1.02] tracking-[-0.03em] text-forest">
              {previewQuest.title}
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{previewQuest.description}</p>
            <QuestMeta quest={previewQuest} className="mt-4" />
            <div className="mt-6 rounded-[16px] border border-forest/10 bg-sage-soft/40 p-4">
              <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.15em] text-forest/65">
                <Sparkles size={11} />
                What comes next
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-forest/65">
                We will add a simple three-step guide and a couple of gentle tips. You can always
                create another quest when inspiration strikes.
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => setPreviewOpen(false)}>
                Keep editing
              </button>
              <button type="button" className="btn-primary flex-1" onClick={handlePublish}>
                Publish quest
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
