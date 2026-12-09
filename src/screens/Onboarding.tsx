import { ArrowLeft, ArrowRight, Check, LogIn, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrandLockup, LogoMark } from '../components/Brand'
import { SignInCard } from '../components/SignInCard'
import { INTERESTS, MOTIVATIONS } from '../data/interests'
import { cn } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import type { InterestId, MotivationId } from '../types'

function WelcomeArt() {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-forest/10 bg-[#e7eadc] sm:rounded-[32px]">
      <svg
        viewBox="0 0 500 350"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle cx="379" cy="91" r="56" fill="#c4765b" fillOpacity="0.84" />
        <circle cx="379" cy="91" r="74" stroke="#183b2c" strokeOpacity="0.14" />
        <path
          d="M0 289C92 245 167 267 251 235C339 201 412 222 500 182V350H0V289Z"
          fill="#aebfa2"
          fillOpacity="0.65"
        />
        <path
          d="M0 320C101 279 165 303 255 275C351 245 426 261 500 239V350H0V320Z"
          fill="#183b2c"
          fillOpacity="0.14"
        />
        <path
          d="M213 306V153C213 94 249 59 294 59C339 59 375 94 375 153V306"
          stroke="#183b2c"
          strokeOpacity="0.55"
          strokeWidth="2"
        />
        <path
          d="M232 306V157C232 111 259 84 294 84C329 84 356 111 356 157V306"
          fill="#f5efe3"
          fillOpacity="0.7"
        />
        <path
          d="M78 307C126 269 159 273 188 247C219 219 229 198 265 185"
          stroke="#183b2c"
          strokeOpacity="0.6"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2 10"
        />
        <circle cx="265" cy="185" r="5" fill="#c4765b" />
        <path d="M76 49V79M61 64H91" stroke="#183b2c" strokeOpacity="0.42" strokeWidth="1.5" />
        <path
          d="M448 249C465 241 479 241 497 247"
          stroke="#183b2c"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M30 151C49 143 63 146 81 158"
          stroke="#183b2c"
          strokeOpacity="0.23"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="435" cy="43" r="3" fill="#183b2c" fillOpacity="0.5" />
        <path
          d="M96 106L105 123L123 127L109 138L111 157L96 147L81 157L83 138L69 127L87 123L96 106Z"
          fill="#183b2c"
          fillOpacity="0.55"
        />
      </svg>
      <div className="absolute bottom-4 left-4 rounded-full border border-forest/15 bg-paper/85 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-forest backdrop-blur-sm">
        Field note nº 001
      </div>
      <div className="absolute right-4 top-4 flex h-11 w-11 rotate-6 items-center justify-center rounded-full border border-forest/20 bg-paper/80 text-forest backdrop-blur-sm">
        <Sparkles size={17} strokeWidth={1.7} />
      </div>
    </div>
  )
}

export function Onboarding() {
  const { finishOnboarding } = useAppStore()
  const { account, signOut, isDemo } = useSocial()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [interests, setInterests] = useState<InterestId[]>([])
  const [motivations, setMotivations] = useState<MotivationId[]>([])

  function toggleInterest(id: InterestId) {
    setInterests((current) =>
      current.includes(id) ? current.filter((interest) => interest !== id) : [...current, id],
    )
  }

  function toggleMotivation(id: MotivationId) {
    setMotivations((current) =>
      current.includes(id) ? current.filter((motivation) => motivation !== id) : [...current, id],
    )
  }

  function finish() {
    finishOnboarding(interests, motivations)
    navigate('/discover')
  }

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-[-140px] h-[420px] w-[420px] rounded-full border border-forest/[0.055]" />
      <div className="pointer-events-none absolute -left-20 top-[-80px] h-[300px] w-[300px] rounded-full border border-forest/[0.06]" />
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[980px] flex-col px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-9 sm:pt-8">
        <header className="flex items-center justify-between">
          <BrandLockup />
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
            <span>{String(step + 1).padStart(2, '0')}</span>
            <span className="h-px w-5 bg-forest/20" />
            <span className="text-forest/35">04</span>
          </div>
        </header>

        {step === 0 && (
          <div className="flex flex-1 flex-col justify-center py-6 sm:py-8">
            <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="order-2 lg:order-1">
                <p className="eyebrow mb-4 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                  A field guide to a bigger life
                </p>
                <h1 className="font-display text-[50px] font-semibold leading-[0.95] tracking-[-0.05em] text-forest sm:text-[64px] lg:text-[78px]">
                  There&apos;s
                  <br />
                  more{' '}
                  <span className="relative inline-block italic text-sage-dark">
                    out there.
                    <svg
                      viewBox="0 0 180 14"
                      className="absolute -bottom-2 left-0 w-full text-terracotta/60"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 9C43 3 91 10 177 5"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>
                <p className="mt-6 max-w-[450px] text-[15px] leading-[1.65] text-muted sm:text-base">
                  Elsewhere turns your curiosity into real-world quests. Discover something new,
                  save what sparks, and collect the kind of days you actually remember.
                </p>
                <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-semibold text-forest/60">
                  <span className="flex items-center gap-1.5">
                    <Check size={13} strokeWidth={2.5} /> No experience needed
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check size={13} strokeWidth={2.5} /> Works at your pace
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check size={13} strokeWidth={2.5} /> Free to start
                  </span>
                </div>
              </div>
              <div className="order-1 h-[260px] w-full lg:order-2 lg:h-[430px]">
                <WelcomeArt />
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
              <p className="order-2 text-center text-[11px] text-muted/80 sm:order-1 sm:text-left">
                Your progress stays on this device.
              </p>
              <button
                type="button"
                className="btn-primary order-1 w-full gap-2 px-7 sm:order-2 sm:w-auto"
                onClick={() => setStep(1)}
              >
                Find my kind of adventure
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-1 flex-col py-7 sm:py-10">
            <div className="mx-auto w-full max-w-[760px]">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-forest/60 transition hover:text-forest"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <p className="eyebrow mb-3">01 — Your compass</p>
              <h1 className="max-w-[600px] font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.04em] text-forest sm:text-[52px]">
                What pulls you in?
              </h1>
              <p className="mt-3 max-w-[520px] text-sm leading-relaxed text-muted sm:text-[15px]">
                Choose a few things you are curious about. We will use them to shape your
                discoveries — you can change them whenever you like.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                {INTERESTS.map((interest) => {
                  const Icon = interest.icon
                  const selected = interests.includes(interest.id)
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      className={cn(
                        'group relative flex min-h-[105px] flex-col items-start justify-between rounded-[17px] border p-3.5 text-left transition-all duration-200 sm:min-h-[116px] sm:p-4',
                        selected
                          ? 'border-forest bg-forest text-cream shadow-[0_8px_20px_rgba(24,59,44,0.14)]'
                          : 'border-line bg-paper/72 text-forest hover:-translate-y-0.5 hover:border-forest/30 hover:bg-paper',
                      )}
                      onClick={() => toggleInterest(interest.id)}
                      aria-pressed={selected}
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full sm:h-9 sm:w-9"
                        style={{
                          backgroundColor: selected ? 'rgba(255,252,245,0.13)' : interest.bg,
                          color: selected ? '#f5efe3' : interest.ink,
                        }}
                      >
                        <Icon size={16} strokeWidth={1.9} />
                      </span>
                      <span>
                        <span className="block text-[12.5px] font-bold leading-tight sm:text-[13.5px]">
                          {interest.label}
                        </span>
                        <span
                          className={cn(
                            'mt-0.5 hidden text-[10px] leading-snug sm:block',
                            selected ? 'text-cream/65' : 'text-muted',
                          )}
                        >
                          {interest.description}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'absolute right-3 top-3 flex h-4.5 w-4.5 items-center justify-center rounded-full border transition',
                          selected
                            ? 'border-cream/30 bg-cream text-forest'
                            : 'border-forest/15 bg-transparent text-transparent',
                        )}
                      >
                        <Check size={10} strokeWidth={3} />
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="sticky bottom-2 mx-auto mt-auto flex w-full max-w-[760px] items-center justify-between gap-4 pt-7">
              <p className="text-xs font-semibold text-muted">
                {interests.length === 0
                  ? 'Pick at least one'
                  : `${interests.length} selected`}
              </p>
              <button
                type="button"
                className="btn-primary min-w-[145px]"
                disabled={interests.length === 0}
                onClick={() => setStep(2)}
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-1 flex-col py-7 sm:py-10">
            <div className="mx-auto w-full max-w-[680px]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-forest/60 transition hover:text-forest"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <p className="eyebrow mb-3">02 — Your appetite</p>
              <h1 className="max-w-[620px] font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.04em] text-forest sm:text-[52px]">
                What do you want more of?
              </h1>
              <p className="mt-3 max-w-[500px] text-sm leading-relaxed text-muted sm:text-[15px]">
                There is no right answer. This helps us decide whether to lean familiar, nudge
                you toward a someday-thing, or surprise you completely.
              </p>

              <div className="mt-8 space-y-3">
                {MOTIVATIONS.map((motivation) => {
                  const Icon = motivation.icon
                  const selected = motivations.includes(motivation.id)
                  return (
                    <button
                      key={motivation.id}
                      type="button"
                      onClick={() => toggleMotivation(motivation.id)}
                      aria-pressed={selected}
                      className={cn(
                        'flex w-full items-center gap-4 rounded-[18px] border p-4 text-left transition-all duration-200 sm:p-5',
                        selected
                          ? 'border-forest bg-forest text-cream shadow-[0_10px_26px_rgba(24,59,44,0.14)]'
                          : 'border-line bg-paper/70 text-forest hover:border-forest/30 hover:bg-paper',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
                          selected ? 'bg-cream/12' : 'bg-sage-soft',
                        )}
                      >
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[21px] font-semibold leading-tight sm:text-[23px]">
                          {motivation.title}
                        </span>
                        <span
                          className={cn(
                            'mt-0.5 block text-xs',
                            selected ? 'text-cream/65' : 'text-muted',
                          )}
                        >
                          {motivation.description}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition',
                          selected
                            ? 'border-cream/30 bg-cream text-forest'
                            : 'border-forest/15 text-transparent',
                        )}
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-7 flex items-start gap-3 rounded-[16px] border border-forest/10 bg-sage-soft/40 p-4">
                <LogoMark className="h-8 w-8 shrink-0" />
                <p className="text-[11.5px] leading-relaxed text-forest/65">
                  That&apos;s it. We&apos;ll open your journal with a little history already inside,
                  so you can see how progress works before your first quest.
                </p>
              </div>
            </div>

            <div className="sticky bottom-2 mx-auto mt-auto flex w-full max-w-[680px] items-center justify-between gap-4 pt-7">
              <p className="text-xs font-semibold text-muted">
                {motivations.length === 0 ? 'Choose at least one' : 'A good place to begin'}
              </p>
              <button
                type="button"
                className="btn-primary min-w-[160px]"
                disabled={motivations.length === 0}
                onClick={() => setStep(3)}
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-1 flex-col py-7 sm:py-10">
            <div className="mx-auto w-full max-w-[640px]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-forest/60 transition hover:text-forest"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <p className="eyebrow mb-3">03 — Your circle</p>
              <h1 className="max-w-[600px] font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.04em] text-forest sm:text-[52px]">
                Want to bring people along?
              </h1>
              <p className="mt-3 max-w-[520px] text-sm leading-relaxed text-muted sm:text-[15px]">
                Sign in with Google to follow friends, swap challenges, and see what they have been
                up to. We will use your Google name, so you can start wandering right away.
              </p>

              <div className="mt-6">
                {account ? (
                  <div className="paper-card relative overflow-hidden p-5 sm:p-6">
                    <div className="pointer-events-none absolute -right-10 -top-12 h-34 w-34 rounded-full border border-forest/10" />
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest text-xl font-bold text-cream">
                        {account.name
                          .trim()
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join('')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.15em] text-sage-dark">
                          <Check size={12} strokeWidth={3} />
                          You are in
                        </p>
                        <p className="mt-0.5 truncate font-display text-[23px] font-semibold leading-tight text-forest">
                          {account.name}
                        </p>
                        <p className="truncate text-[10.5px] text-muted">{account.email}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 rounded-[13px] border border-forest/10 bg-cream/45 px-3 py-2.5">
                      <p className="text-[10.5px] leading-relaxed text-forest/65">
                        {isDemo
                          ? 'Demo circle: local people, invites, and messages.'
                          : 'Your name and shared quests live in the community circle.'}
                      </p>
                      <button
                        type="button"
                        className="shrink-0 rounded-full border border-forest/15 bg-paper px-3 py-1.5 text-[9.5px] font-bold text-forest transition hover:bg-cream"
                        onClick={() => void signOut()}
                      >
                        Switch
                      </button>
                    </div>
                  </div>
                ) : (
                  <SignInCard
                    compact
                    title="Join with Google"
                    description="One tap, no password. Your keepsake photos and private notes stay on this device."
                  />
                )}
              </div>

              <button
                type="button"
                className="mt-4 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[13px] text-[11px] font-semibold text-muted transition hover:text-forest"
                onClick={finish}
              >
                <LogIn size={12} />
                Skip for now — I can sign in later from Profile
              </button>
            </div>

            <div className="sticky bottom-2 mx-auto mt-auto flex w-full max-w-[640px] items-center justify-between gap-4 pt-6">
              <p className="text-xs font-semibold text-muted">
                {account ? 'Your circle is ready' : 'Optional, always'}
              </p>
              <button type="button" className="btn-primary min-w-[170px]" onClick={finish}>
                Open Elsewhere <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
