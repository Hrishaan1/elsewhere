import {
  ChevronRight,
  Compass,
  Flame,
  Hand,
  Heart,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { INTEREST_MAP } from '../data/interests'
import { cn, timeAgo } from '../lib/utils'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { FeedCompletion, ReactionKind } from '../types/social'
import type { Quest } from '../types'
import { Avatar } from './Avatar'
import { QuestArt } from './QuestArt'

const REACTIONS: { id: ReactionKind; label: string; icon: LucideIcon }[] = [
  { id: 'spark', label: 'Spark', icon: Sparkles },
  { id: 'heart', label: 'Heart', icon: Heart },
  { id: 'fire', label: 'Fire', icon: Flame },
  { id: 'same', label: 'Same', icon: Hand },
]

export function FeedCard({
  item,
  quest,
  onInvite,
}: {
  item: FeedCompletion
  quest?: Quest
  onInvite: (quest: { id: string; title: string }) => void
}) {
  const { account, reactions, comments, reactToPost, saveComment, deleteComment } = useSocial()
  const { openQuest } = useUI()
  const { showToast } = useToast()
  const [commentOpen, setCommentOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [savingComment, setSavingComment] = useState(false)

  const interest = INTEREST_MAP[item.questCategory]
  const Icon = interest.icon
  const postReactions = reactions.filter((reaction) => reaction.postId === item.id)
  const postComments = comments
    .filter((comment) => comment.postId === item.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  const myReaction = postReactions.find((reaction) => reaction.uid === account?.uid)?.reaction
  const myComment = postComments.find((comment) => comment.uid === account?.uid)

  async function handleReact(kind: ReactionKind) {
    if (!account) return
    try {
      await reactToPost(item.id, myReaction === kind ? null : kind)
    } catch {
      showToast('Could not save that reaction. Please try again.')
    }
  }

  async function handleComment() {
    const clean = draft.trim()
    if (!clean || savingComment) return
    setSavingComment(true)
    try {
      await saveComment(item.id, clean)
      setDraft('')
      setCommentOpen(false)
    } catch {
      showToast('Could not save that comment. Please try again.')
    } finally {
      setSavingComment(false)
    }
  }

  async function handleDeleteComment() {
    try {
      await deleteComment(item.id)
      setDraft('')
      setCommentOpen(false)
    } catch {
      showToast('Could not remove that comment. Please try again.')
    }
  }

  return (
    <article className="paper-card p-4">
      <div className="flex gap-3">
        <Link to={`/people/${item.uid}`} aria-label={`View ${item.name}'s profile`}>
          <Avatar name={item.name} color={item.avatarColor} size="sm" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                to={`/people/${item.uid}`}
                className="block truncate text-[12.5px] font-bold text-forest hover:underline"
              >
                {item.name}
              </Link>
              <p className="text-[10px] text-muted">completed a quest</p>
            </div>
            <span className="shrink-0 text-[9.5px] font-semibold text-muted/70">
              {timeAgo(item.completedAt)}
            </span>
          </div>

          <button
            type="button"
            className="mt-2.5 flex w-full items-center gap-2.5 rounded-[13px] border border-forest/10 bg-cream/40 p-2 text-left transition hover:bg-cream/70"
            onClick={() => quest && openQuest(quest.id)}
          >
            {quest ? (
              <QuestArt quest={quest} className="h-11 w-11 shrink-0 overflow-hidden rounded-[9px]" />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[9px] bg-sage-soft text-forest">
                <Icon size={17} />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11.5px] font-bold text-forest">
                {item.questTitle}
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[9.5px] text-muted">
                <Icon size={10} />
                {interest.label} · +{item.questXp} XP
              </span>
            </span>
            {quest && <ChevronRight size={14} className="shrink-0 text-forest/30" />}
          </button>

          {item.note && (
            <p className="mt-2.5 border-l-2 border-terracotta/35 pl-2.5 font-display text-[14px] italic leading-snug text-forest/70">
              “{item.note}”
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {REACTIONS.map((option) => {
              const ReactionIcon = option.icon
              const count = postReactions.filter((reaction) => reaction.reaction === option.id).length
              const active = myReaction === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => void handleReact(option.id)}
                  aria-pressed={active}
                  aria-label={`${option.label}${count > 0 ? `, ${count}` : ''}`}
                  className={cn(
                    'flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-bold transition',
                    active
                      ? 'border-forest bg-forest text-cream'
                      : 'border-line text-forest hover:bg-cream',
                  )}
                >
                  <ReactionIcon
                    size={12}
                    fill={active && (option.id === 'heart' || option.id === 'fire') ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  {option.label}
                  {count > 0 && (
                    <span className={cn('text-[9px]', active ? 'text-cream/70' : 'text-muted')}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => {
                setCommentOpen((open) => !open)
                if (!commentOpen) setDraft(myComment?.text ?? '')
              }}
              className="flex min-h-[34px] items-center gap-1.5 rounded-full border border-line px-2.5 text-[10px] font-bold text-forest transition hover:bg-cream"
            >
              <MessageCircle size={12} aria-hidden="true" />
              {myComment ? 'Edit comment' : 'Comment'}
            </button>
          </div>

          {postComments.length > 0 && (
            <div className="mt-2.5 space-y-1.5">
              {postComments.map((comment) => {
                const mine = comment.uid === account?.uid
                return (
                  <div
                    key={`${comment.postId}-${comment.uid}`}
                    className="flex items-start gap-2 rounded-[12px] bg-cream/45 px-2.5 py-2"
                  >
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-bold"
                      style={{ backgroundColor: comment.avatarColor ?? '#7e6f89', color: '#f5efe3' }}
                      aria-hidden="true"
                    >
                      {comment.name.slice(0, 1).toUpperCase()}
                    </span>
                    <p className="min-w-0 flex-1 text-[11px] leading-snug text-forest/75">
                      <span className="font-bold text-forest">
                        {mine ? 'You' : comment.name.split(' ')[0]}
                      </span>{' '}
                      {comment.text}
                    </p>
                    {mine && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteComment()}
                        aria-label="Remove your comment"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-terracotta/10 hover:text-ember"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {commentOpen && (
            <div className="mt-2.5 flex items-end gap-2">
              <input
                className="field min-h-[38px] flex-1 py-2 text-[12px]"
                placeholder="Add a short note..."
                value={draft}
                maxLength={180}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void handleComment()
                  }
                }}
                aria-label={`Comment on ${item.name}'s quest`}
              />
              <button
                type="button"
                className="btn-primary min-h-[38px] !px-3 text-[11px]"
                onClick={() => void handleComment()}
                disabled={!draft.trim() || savingComment}
                aria-label="Save comment"
              >
                {savingComment ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              </button>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {quest && (
              <button
                type="button"
                className="flex min-h-[34px] items-center gap-1.5 rounded-full border border-line px-3 text-[10px] font-bold text-forest transition hover:bg-cream"
                onClick={() => openQuest(quest.id)}
              >
                <Compass size={12} />
                Open quest
              </button>
            )}
            <button
              type="button"
              className="flex min-h-[34px] items-center gap-1.5 rounded-full border border-line px-3 text-[10px] font-bold text-forest transition hover:bg-cream"
              onClick={() => onInvite({ id: item.questId, title: item.questTitle })}
            >
              <Send size={11} />
              Challenge a friend
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
