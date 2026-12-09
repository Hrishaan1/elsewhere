import { AlertCircle, Loader2, LogIn, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useSocial } from '../store/SocialContext'

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.08-1.92 3.27-4.74 3.27-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.29 9.14 5.38 12 5.38Z"
      />
    </svg>
  )
}

export function SignInCard({
  title = 'Join the circle',
  description = 'Sign in with Google to follow people, swap challenges, and keep up with the quests they finish. Your local progress stays on this device.',
  compact = false,
}: {
  title?: string
  description?: string
  compact?: boolean
}) {
  const { configured, signInWithGoogle, useDemoAccount, account } = useSocial()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (account) return null

  async function handleGoogle() {
    setBusy(true)
    setError('')
    const result = await signInWithGoogle()
    if (!result.ok) setError(result.error ?? 'Sign-in did not complete.')
    setBusy(false)
  }

  return (
    <div className="paper-card relative overflow-hidden px-5 py-6 sm:px-7 sm:py-7">
      <div className="pointer-events-none absolute -right-10 -top-14 h-38 w-38 rounded-full border border-forest/10" />
      <div className="pointer-events-none absolute -right-4 -top-8 h-24 w-24 rounded-full border border-forest/[0.07]" />
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-soft text-forest">
        <Sparkles size={19} strokeWidth={1.8} />
      </span>
      <h2 className="mt-4 font-display text-[26px] font-semibold leading-[1.05] tracking-[-0.03em] text-forest sm:text-[29px]">
        {title}
      </h2>
      <p className="mt-2 max-w-[430px] text-[12.5px] leading-relaxed text-muted">{description}</p>

      <div className={compact ? 'mt-4 space-y-2' : 'mt-5 space-y-2'}>
        <button
          type="button"
          className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-[14px] border border-forest/15 bg-paper px-4 text-[13px] font-bold text-forest shadow-sm transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-60"
          onClick={handleGoogle}
          disabled={busy}
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <GoogleGlyph />}
          Continue with Google
        </button>
        <button
          type="button"
          className="btn-secondary min-h-[44px] w-full text-[12px]"
          onClick={() => useDemoAccount()}
          disabled={busy}
        >
          <LogIn size={15} />
          Try the demo account
        </button>
      </div>

      {!configured && (
        <p className="mt-3 flex items-start gap-1.5 rounded-[12px] border border-terracotta/20 bg-terracotta/[0.07] px-3 py-2 text-[10.5px] leading-relaxed text-[#8e4d36]">
          <AlertCircle size={13} className="mt-0.5 shrink-0" />
          Google sign-in is not configured in this build. Add the VITE_FIREBASE_* environment
          variables, or explore the demo circle with the local account.
        </p>
      )}
      {error && <p className="form-error mt-2">{error}</p>}

      <p className="mt-3 text-[10px] leading-relaxed text-muted/70">
        Only your display name, email, level, interests, shared quests, and messages are stored in
        the shared circle. Your photo keepsakes never leave this device.
      </p>
    </div>
  )
}
