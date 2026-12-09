import {
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  LogOut,
  Palette,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Modal } from '../components/Modal'
import { PageHeader, SectionHeading } from '../components/PageHeader'
import { QuestArt } from '../components/QuestArt'
import { SignInCard } from '../components/SignInCard'
import { ACHIEVEMENTS } from '../data/achievements'
import { INTEREST_MAP, INTERESTS } from '../data/interests'
import { formatShortDate } from '../lib/levels'
import { useInstallPrompt } from '../lib/install'
import { cn } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { InterestId } from '../types'

const AVATAR_COLORS = ['#6f8f74', '#c4765b', '#52777a', '#b28f5d', '#7e6f89', '#a75e43']

export function Profile() {
  const {
    state,
    allQuests,
    totalXp,
    levelInfo,
    updateProfile,
    updateInterests,
    resetDemo,
  } = useAppStore()
  const { account, signOut, resetSocial } = useSocial()
  const { showToast } = useToast()
  const { openQuest } = useUI()
  const { canInstall, installed, promptInstall } = useInstallPrompt()
  const navigate = useNavigate()

  const [editOpen, setEditOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [name, setName] = useState(state.profile.name)
  const [avatarColor, setAvatarColor] = useState(state.profile.avatarColor)
  const [interestIds, setInterestIds] = useState<InterestId[]>(state.interests)
  const [nameError, setNameError] = useState('')
  const [interestError, setInterestError] = useState('')

  useEffect(() => {
    if (!editOpen) return
    setName(state.profile.name)
    setAvatarColor(state.profile.avatarColor)
    setInterestIds(state.interests)
    setNameError('')
    setInterestError('')
  }, [editOpen, state.interests, state.profile.avatarColor, state.profile.name])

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
  const unlockedCount = Object.keys(state.achievements).length

  function toggleInterest(id: InterestId) {
    setInterestIds((current) =>
      current.includes(id) ? current.filter((interest) => interest !== id) : [...current, id],
    )
    setInterestError('')
  }

  function saveProfile() {
    let valid = true
    if (name.trim().length < 2) {
      setNameError('Use at least 2 characters.')
      valid = false
    }
    if (interestIds.length === 0) {
      setInterestError('Keep at least one interest so Discover stays personal.')
      valid = false
    }
    if (!valid) return
    updateProfile({ name: name.trim(), avatarColor })
    updateInterests(interestIds)
    setEditOpen(false)
    showToast('Your profile has been updated.', 'success')
  }

  async function handleInstall() {
    const accepted = await promptInstall()
    if (accepted) showToast('Elsewhere is being installed.', 'success')
  }

  function handleReset() {
    resetDemo()
    resetSocial()
    navigate('/discover')
    showToast('Demo data reset. Welcome back to the beginning.')
  }

  async function handleSignOut() {
    await signOut()
    showToast('Signed out. Your local progress is still here.')
  }

  return (
    <div>
      <PageHeader
        eyebrow="Your corner of elsewhere"
        title="Profile"
        description="The interests that steer you, the person doing the wandering, and the data that stays here."
        action={
          <button
            type="button"
            className="icon-button"
            onClick={() => setEditOpen(true)}
            aria-label="Edit profile"
          >
            <Pencil size={16} />
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-9">
        <div>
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
                <Avatar
                  name={state.profile.name}
                  color={state.profile.avatarColor}
                  size="lg"
                  className="ring-[4px] ring-paper"
                />
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="mb-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-forest/12 bg-paper px-3.5 text-[10.5px] font-bold text-forest transition hover:bg-cream"
                >
                  <Pencil size={12} />
                  Edit
                </button>
              </div>
              <h2 className="mt-3 font-display text-[30px] font-semibold leading-none tracking-[-0.035em] text-forest">
                {state.profile.name}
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
                  <p className="font-display text-[22px] font-semibold leading-none text-forest">{completed.length}</p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">Quests</p>
                </div>
                <div>
                  <p className="font-display text-[22px] font-semibold leading-none text-forest">{unlockedCount}</p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">Badges</p>
                </div>
                <div>
                  <p className="font-display text-[22px] font-semibold leading-none text-forest">
                    {new Set(completed.map(({ quest }) => quest.category)).size}
                  </p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">Categories</p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-forest/10 bg-cream/40 p-3">
                <Sparkles size={13} className="mt-0.5 shrink-0 text-terracotta" />
                <p className="text-[10.5px] leading-relaxed text-forest/65">
                  “{ACHIEVEMENTS.find((achievement) => state.achievements[achievement.id])?.flavor ?? 'There is more out there, and you are on your way.'}”
                </p>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <SectionHeading
              eyebrow="Your compass"
              title="Interests"
              action={
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="flex min-h-[40px] items-center gap-1 px-1 text-[11px] font-bold text-sage-dark hover:text-forest"
                >
                  Edit <Pencil size={11} />
                </button>
              }
            />
            <div className="paper-card p-4">
              <div className="flex flex-wrap gap-1.5">
                {state.interests.length > 0 ? (
                  state.interests.map((id) => {
                    const interest = INTEREST_MAP[id]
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
                  <p className="text-[11px] text-muted">No interests selected yet.</p>
                )}
              </div>
            </div>
          </section>

          <section className="mt-6">
            <SectionHeading
              eyebrow="A small record"
              title="Completed history"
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
                    className="flex w-full items-center gap-2.5 rounded-[14px] border border-forest/10 bg-paper/60 p-2 text-left transition hover:bg-paper"
                  >
                    <QuestArt quest={quest} className="h-10 w-10 shrink-0 overflow-hidden rounded-[9px]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-bold text-forest">{quest.title}</span>
                      <span className="mt-0.5 block text-[9px] text-muted">{formatShortDate(completion.completedAt)}</span>
                    </span>
                    <ChevronRight size={13} className="shrink-0 text-forest/25" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="paper-card-flat px-4 py-5 text-center text-[11px] text-muted">
                Complete a quest to begin your history.
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section>
            <SectionHeading
              eyebrow="Your circle"
              title="Account"
              action={
                <Link
                  to="/community"
                  className="flex min-h-[40px] items-center gap-1 px-1 text-[11px] font-bold text-sage-dark hover:text-forest"
                >
                  Community <ArrowRight size={12} />
                </Link>
              }
            />
            {account ? (
              <div className="paper-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={account.name} color={state.profile.avatarColor} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-forest">{account.name}</p>
                    <p className="truncate text-[10.5px] text-muted">{account.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-sage-soft/70 px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-forest/70">
                    {account.provider === 'google' ? 'Google' : 'Demo'}
                  </span>
                </div>
                <p className="mt-3 rounded-[12px] border border-forest/10 bg-cream/40 px-3 py-2 text-[10.5px] leading-relaxed text-forest/65">
                  {account.provider === 'google'
                    ? 'Your name, level, interests, invites, messages, and shared completions sync to the community circle.'
                    : 'You are exploring the local demo circle. Nothing here leaves this browser.'}
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    to="/community"
                    className="btn-secondary min-h-[40px] flex-1 !px-3 text-[11px]"
                  >
                    <Users size={14} />
                    Open community
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary min-h-[40px] flex-1 !px-3 text-[11px]"
                    onClick={() => void handleSignOut()}
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <SignInCard
                compact
                title="Join the circle"
                description="Sign in with Google to follow people, swap challenges, and share the quests you finish. Your local progress stays on this device."
              />
            )}
          </section>

          <section>
            <SectionHeading eyebrow="Settings" title="Make it feel like yours" />
            <div className="paper-card divide-y divide-line overflow-hidden">
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-cream/45"
                onClick={() => setEditOpen(true)}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-forest">
                  <UserRound size={16} />
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-bold text-forest">Profile & interests</span>
                  <span className="mt-0.5 block text-[10px] text-muted">Name, avatar colour, and what pulls you in</span>
                </span>
                <ChevronRight size={15} className="text-forest/30" />
              </button>

              {canInstall && !installed && (
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-cream/45"
                  onClick={handleInstall}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-forest">
                    <Download size={16} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-xs font-bold text-forest">Install Elsewhere</span>
                    <span className="mt-0.5 block text-[10px] text-muted">Keep it on your home screen, like an app</span>
                  </span>
                  <ChevronRight size={15} className="text-forest/30" />
                </button>
              )}

              <div className="flex items-start gap-3 px-4 py-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft/70 text-forest">
                  <ShieldCheck size={16} />
                </span>
                <div className="flex-1">
                  <p className="text-xs font-bold text-forest">Your progress stays here</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                    Quests, private notes, and photo keepsakes live in this browser. No location
                    tracking. If you sign in, only your name, level, interests, invites, messages,
                    and shared quests sync to the community circle.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-[#f8eee8]"
                onClick={() => setResetOpen(true)}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-terracotta/15 text-[#91513b]">
                  <RotateCcw size={16} />
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-bold text-[#8e4d36]">Reset demo data</span>
                  <span className="mt-0.5 block text-[10px] text-muted">Start fresh, as if you just arrived</span>
                </span>
                <ChevronRight size={15} className="text-forest/25" />
              </button>
            </div>
          </section>

          <section>
            <SectionHeading eyebrow="The collection" title="Achievements" />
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
                <Link
                  to="/progress"
                  className="flex min-h-[40px] items-center gap-1 rounded-full border border-line px-3 text-[10px] font-bold text-forest hover:bg-cream"
                >
                  View <ArrowRight size={11} />
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {ACHIEVEMENTS.map((achievement) => {
                  const Icon = achievement.icon
                  const unlocked = Boolean(state.achievements[achievement.id])
                  return (
                    <span
                      key={achievement.id}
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

          <div className="px-1 text-[9.5px] leading-relaxed text-muted/55">
            <p className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em]">
              <Palette size={10} /> Elsewhere · prototype 1.0
            </p>
            <p className="mt-1">
              Made for curious people. Quests are prompts, not instructions — always stay safe, ask
              when needed, and use your judgement.
            </p>
          </div>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} label="Edit your profile">
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-7 sm:px-7 sm:pb-7">
          <p className="eyebrow mb-1.5">Make it yours</p>
          <h2 className="font-display text-[30px] font-semibold leading-none tracking-[-0.03em] text-forest">
            Profile & compass
          </h2>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            A name, a colour, and the things you are curious about. You can change these whenever
            your interests do.
          </p>

          <label className="mt-5 block">
            <span className="field-label">Your name</span>
            <input
              className={`field ${nameError ? 'field-error' : ''}`}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setNameError('')
              }}
              maxLength={26}
              aria-invalid={Boolean(nameError)}
            />
            {nameError && <p className="form-error">{nameError}</p>}
          </label>

          <fieldset className="mt-5">
            <legend className="field-label">Avatar colour</legend>
            <div className="flex gap-2.5">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full transition',
                    avatarColor === color ? 'ring-2 ring-forest ring-offset-2 ring-offset-paper' : 'opacity-75 hover:opacity-100',
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Choose avatar colour ${color}`}
                  aria-pressed={avatarColor === color}
                >
                  {avatarColor === color && <Check size={14} className="text-cream" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="field-label">What pulls you in?</legend>
            <div className="grid grid-cols-2 gap-2">
              {INTERESTS.map((interest) => {
                const Icon = interest.icon
                const selected = interestIds.includes(interest.id)
                return (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    aria-pressed={selected}
                    className={cn(
                      'flex min-h-[40px] items-center gap-2 rounded-xl border px-2.5 text-left text-[10px] font-bold transition',
                      selected
                        ? 'border-forest bg-forest text-cream'
                        : 'border-line bg-cream/25 text-forest hover:border-forest/25',
                    )}
                  >
                    <Icon size={12} />
                    <span className="truncate">{interest.label}</span>
                    {selected && <Check size={11} className="ml-auto shrink-0" strokeWidth={3} />}
                  </button>
                )
              })}
            </div>
            {interestError && <p className="form-error">{interestError}</p>}
          </fieldset>
        </div>
        <div className="shrink-0 border-t border-line px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
          <button type="button" className="btn-primary w-full" onClick={saveProfile}>
            Save changes
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Start from the beginning?"
        description="This clears your saved quests, completed history, XP, created quests, and achievements from this browser. It cannot be undone."
        confirmLabel="Reset everything"
        destructive
        icon={<Trash2 size={20} />}
      />
    </div>
  )
}
