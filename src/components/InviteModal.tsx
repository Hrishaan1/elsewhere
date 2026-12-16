import { Check, Loader2, Send, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { cn } from '../lib/utils'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import type { SocialUser } from '../types/social'
import { Avatar } from './Avatar'
import { Modal } from './Modal'

export function InviteModal({
  open,
  onClose,
  quest,
  mode = 'challenge',
}: {
  open: boolean
  onClose: () => void
  quest: { id: string; title: string } | null
  mode?: 'challenge' | 'duo'
}) {
  const isDuo = mode === 'duo'
  const { people, followingIds, invite, configured, account } = useSocial()
  const { showToast } = useToast()
  const [selectedUid, setSelectedUid] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const sorted = useMemo(() => {
    return [...people].sort((a, b) => {
      const aFollow = followingIds.includes(a.uid) ? 0 : 1
      const bFollow = followingIds.includes(b.uid) ? 0 : 1
      return aFollow - bFollow || a.name.localeCompare(b.name)
    })
  }, [followingIds, people])

  useEffect(() => {
    if (!open) return
    setSelectedUid('')
    setMessage('')
    setError('')
    setSending(false)
  }, [open])

  async function handleSend() {
    const person = sorted.find((candidate) => candidate.uid === selectedUid)
    if (!person || !quest || sending) return
    setSending(true)
    setError('')
    try {
      await invite(person, quest, message, mode)
      showToast(
        `${isDuo ? 'Duo invite' : 'Challenge'} sent to ${person.name.split(' ')[0]}.`,
        'success',
      )
      onClose()
    } catch {
      setError('That invite could not be sent. Please try again.')
    } finally {
      setSending(false)
    }
  }

  if (!quest) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      label={isDuo ? `Invite a duo partner for ${quest.title}` : `Invite someone to ${quest.title}`}
      className="sm:max-w-[520px]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <p className="eyebrow mb-1.5">{isDuo ? 'Do it together' : 'Pass it on'}</p>
        <h2 className="font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.03em] text-forest sm:text-[32px]">
          {isDuo ? 'Invite a duo partner' : 'Invite someone along'}
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          {isDuo ? (
            <>
              Pick a person from your circle to take on{' '}
              <span className="font-semibold text-forest">{quest.title}</span> with you. When you
              both finish it, you both earn a duo badge.
            </>
          ) : (
            <>
              Pick a person from your circle to take on{' '}
              <span className="font-semibold text-forest">{quest.title}</span> too. They will see
              it in their invites.
            </>
          )}
        </p>

        {!account ? (
          <div className="mt-5 rounded-[16px] border border-forest/10 bg-cream/50 p-4 text-[12px] text-muted">
            Sign in first so people know who the challenge is from.
          </div>
        ) : sorted.length === 0 ? (
          <div className="mt-5 flex items-start gap-3 rounded-[16px] border border-forest/10 bg-cream/50 p-4">
            <Users size={18} className="mt-0.5 shrink-0 text-forest/60" />
            <p className="text-[12px] leading-relaxed text-muted">
              {configured
                ? 'Nobody else has joined yet. Once someone signs in, they will appear here.'
                : 'Follow someone from the People tab first, then come back to send a challenge.'}
            </p>
          </div>
        ) : (
          <>
            <div className="mt-5 space-y-2">
              {sorted.map((person: SocialUser) => {
                const selected = selectedUid === person.uid
                return (
                  <button
                    key={person.uid}
                    type="button"
                    onClick={() => setSelectedUid(person.uid)}
                    aria-pressed={selected}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[15px] border p-2.5 text-left transition',
                      selected
                        ? 'border-forest bg-forest/[0.055]'
                        : 'border-line bg-paper/60 hover:border-forest/25 hover:bg-paper',
                    )}
                  >
                    <Avatar name={person.name} color={person.avatarColor} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-forest">{person.name}</span>
                      <span className="mt-0.5 block truncate text-[10px] text-muted">
                        Level {person.level}
                        {followingIds.includes(person.uid) ? ' · Following' : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition',
                        selected
                          ? 'border-forest bg-forest text-cream'
                          : 'border-forest/20 bg-transparent text-transparent',
                      )}
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                  </button>
                )
              })}
            </div>

            <label className="mt-4 block">
              <span className="field-label">Add a note <span className="font-normal text-muted">(optional)</span></span>
              <textarea
                className="field min-h-[74px] resize-none"
                placeholder="Saturday morning? I will bring the camera."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={220}
              />
            </label>
            {error && <p className="form-error">{error}</p>}
          </>
        )}
      </div>
      <div className="shrink-0 border-t border-line px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-5">
        <button
          type="button"
          className="btn-primary w-full"
          onClick={handleSend}
          disabled={!selectedUid || sending || sorted.length === 0}
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
          {sending ? 'Sending...' : isDuo ? 'Send duo invite' : 'Send challenge'}
        </button>
      </div>
    </Modal>
  )
}
