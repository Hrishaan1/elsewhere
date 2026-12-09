import {
  Check,
  ChevronRight,
  Compass,
  Inbox,
  Loader2,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { InviteModal } from '../components/InviteModal'
import { MessageThreadModal } from '../components/MessageThreadModal'
import { PageHeader } from '../components/PageHeader'
import { QuestArt } from '../components/QuestArt'
import { SignInCard } from '../components/SignInCard'
import { INTEREST_MAP } from '../data/interests'
import { cn, timeAgo } from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import { useToast } from '../store/ToastContext'
import { useUI } from '../store/UIContext'
import type { ChallengeInvite, ChatThread, SocialUser } from '../types/social'

type Tab = 'feed' | 'people' | 'invites' | 'messages'

const TABS: { id: Tab; label: string }[] = [
  { id: 'feed', label: 'Feed' },
  { id: 'people', label: 'People' },
  { id: 'invites', label: 'Invites' },
  { id: 'messages', label: 'Messages' },
]

function StatusPill({ status }: { status: ChallengeInvite['status'] }) {
  const label = status === 'pending' ? 'Waiting' : status === 'accepted' ? 'Accepted' : 'Declined'
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em]',
        status === 'pending' && 'bg-[#efe6cf] text-[#6f5a25]',
        status === 'accepted' && 'bg-sage-soft text-forest',
        status === 'declined' && 'bg-forest/[0.06] text-muted',
      )}
    >
      {label}
    </span>
  )
}

export function Community() {
  const { allQuests, acceptQuest } = useAppStore()
  const {
    account,
    loading,
    people,
    followingIds,
    feed,
    incomingInvites,
    outgoingInvites,
    threads,
    findPerson,
    toggleFollow,
    respondInvite,
    startThread,
  } = useSocial()
  const { openQuest } = useUI()
  const { showToast } = useToast()

  const [tab, setTab] = useState<Tab>('feed')
  const [query, setQuery] = useState('')
  const [searchStatus, setSearchStatus] = useState<'idle' | 'searching' | 'found' | 'none'>('idle')
  const [searchResult, setSearchResult] = useState<SocialUser | null>(null)
  const [busyUid, setBusyUid] = useState('')
  const [inviteQuest, setInviteQuest] = useState<{ id: string; title: string } | null>(null)
  const [threadId, setThreadId] = useState<string | null>(null)

  const questMap = useMemo(() => new Map(allQuests.map((quest) => [quest.id, quest])), [allQuests])
  const personMap = useMemo(() => new Map(people.map((person) => [person.uid, person])), [people])

  const suggested = useMemo(
    () =>
      [...people].sort((a, b) => {
        const aFollow = followingIds.includes(a.uid) ? 1 : 0
        const bFollow = followingIds.includes(b.uid) ? 1 : 0
        return aFollow - bFollow || a.name.localeCompare(b.name)
      }),
    [followingIds, people],
  )

  function threadTitle(thread: ChatThread) {
    return (
      thread.participantIds
        .filter((uid) => uid !== account?.uid)
        .map((uid) => thread.participantNames[uid])
        .filter(Boolean)
        .join(', ') || 'Conversation'
    )
  }

  function threadAvatar(thread: ChatThread) {
    const otherUid = thread.participantIds.find((uid) => uid !== account?.uid)
    const person = otherUid ? personMap.get(otherUid) : undefined
    return {
      name: threadTitle(thread),
      color: person?.avatarColor ?? '#7e6f89',
    }
  }

  async function handleFollow(person: SocialUser) {
    setBusyUid(person.uid)
    try {
      await toggleFollow(person)
    } catch {
      showToast('Could not update that connection. Please try again.')
    } finally {
      setBusyUid('')
    }
  }

  async function handleSearch() {
    if (!query.trim()) return
    setSearchStatus('searching')
    setSearchResult(null)
    try {
      const person = await findPerson(query)
      if (person) {
        setSearchResult(person)
        setSearchStatus('found')
      } else {
        setSearchStatus('none')
      }
    } catch {
      setSearchStatus('none')
    }
  }

  async function handleMessage(person: SocialUser) {
    try {
      const id = await startThread(person)
      setThreadId(id)
    } catch {
      showToast('Could not start that conversation.')
    }
  }

  async function handleRespond(invite: ChallengeInvite, status: 'accepted' | 'declined') {
    try {
      await respondInvite(invite.id, status)
      if (status === 'accepted') {
        if (questMap.has(invite.questId)) {
          acceptQuest(invite.questId)
          showToast('Challenge accepted — added to My Quests.', 'success')
        } else {
          showToast('Challenge accepted.', 'success')
        }
      } else {
        showToast('Invite declined.')
      }
    } catch {
      showToast('Could not update that invite. Please try again.')
    }
  }

  const header = (
    <PageHeader
      eyebrow="People & shared quests"
      title="Community"
      description="See what the people you follow are finishing, pass a quest along, and compare notes."
    />
  )

  if (!account) {
    return (
      <div>
        {header}
        <SignInCard />
      </div>
    )
  }

  return (
    <div>
      {header}

      <div className="mb-5 flex items-center gap-2.5 rounded-[15px] border border-forest/10 bg-paper/60 px-3 py-2">
        <Avatar
          name={account.name}
          color="#52777a"
          size="sm"
          className="h-8 w-8 text-[11px]"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-bold text-forest">{account.name}</p>
          <p className="truncate text-[9.5px] text-muted">{account.email}</p>
        </div>
        <span className="shrink-0 rounded-full bg-sage-soft/70 px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-forest/70">
          Google
        </span>
      </div>

      <div
        className="mb-5 grid grid-cols-4 gap-1 rounded-[16px] border border-line bg-paper/70 p-1"
        role="tablist"
        aria-label="Community sections"
      >
        {TABS.map((item) => {
          const active = tab === item.id
          const badge =
            item.id === 'invites'
              ? incomingInvites.length
              : item.id === 'messages'
                ? threads.length
                : 0
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                'relative flex min-h-[40px] items-center justify-center gap-1 rounded-[12px] text-[10.5px] font-bold transition',
                active
                  ? 'bg-forest text-cream shadow-[0_5px_14px_rgba(24,59,44,0.16)]'
                  : 'text-forest/65 hover:bg-forest/[0.05] hover:text-forest',
              )}
            >
              {item.label}
              {badge > 0 && (
                <span
                  className={cn(
                    'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[8px] font-extrabold',
                    active ? 'bg-cream/20 text-cream' : 'bg-terracotta/15 text-[#8e4d36]',
                  )}
                >
                  {badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {loading && (
        <div className="mb-4 flex items-center gap-2 text-[11px] text-muted">
          <Loader2 size={13} className="animate-spin" />
          Gathering the circle...
        </div>
      )}

      {tab === 'feed' && (
        <section aria-label="Following feed" className="space-y-3">
          {feed.length === 0 ? (
            <div className="paper-card px-5 py-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-forest">
                <Compass size={20} />
              </span>
              <h2 className="mt-3 font-display text-[22px] font-semibold text-forest">
                The feed is waiting
              </h2>
              <p className="mx-auto mt-1.5 max-w-[360px] text-[12px] leading-relaxed text-muted">
                Follow a few people and their finished quests will show up here, notes and all.
              </p>
              <button type="button" className="btn-primary mt-4" onClick={() => setTab('people')}>
                <Users size={15} />
                Find people
              </button>
            </div>
          ) : (
            feed.map((item) => {
              const interest = INTEREST_MAP[item.questCategory]
              const Icon = interest.icon
              const quest = questMap.get(item.questId)
              return (
                <article key={item.id} className="paper-card p-4">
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
                          onClick={() =>
                            setInviteQuest({ id: item.questId, title: item.questTitle })
                          }
                        >
                          <Send size={11} />
                          Challenge a friend
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </section>
      )}

      {tab === 'people' && (
        <section aria-label="People" className="space-y-4">
          <form
            className="paper-card p-4"
            onSubmit={(event) => {
              event.preventDefault()
              void handleSearch()
            }}
          >
            <label className="field-label" htmlFor="people-search">
              Find someone by name or email
            </label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/60"
                />
                <input
                  id="people-search"
                  className="field !pl-9"
                  placeholder="friend@example.com"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setSearchStatus('idle')
                  }}
                  autoComplete="off"
                />
              </div>
              <button
                type="submit"
                className="btn-primary min-w-[84px] !px-4"
                disabled={!query.trim() || searchStatus === 'searching'}
              >
                {searchStatus === 'searching' ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  'Search'
                )}
              </button>
            </div>

            {searchStatus === 'found' && searchResult && (
              <div className="mt-3 flex items-center gap-3 rounded-[14px] border border-forest/15 bg-sage-soft/35 p-3">
                <Link
                  to={`/people/${searchResult.uid}`}
                  aria-label={`View ${searchResult.name}'s profile`}
                >
                  <Avatar name={searchResult.name} color={searchResult.avatarColor} size="sm" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/people/${searchResult.uid}`}
                    className="block truncate text-xs font-bold text-forest hover:underline"
                  >
                    {searchResult.name}
                  </Link>
                  <p className="truncate text-[10px] text-muted">{searchResult.email}</p>
                </div>
                <button
                  type="button"
                  className="flex min-h-[34px] items-center gap-1 rounded-full bg-forest px-3 text-[10px] font-bold text-cream"
                  onClick={() => void handleMessage(searchResult)}
                >
                  <MessageCircle size={12} />
                  Message
                </button>
              </div>
            )}
            {searchStatus === 'none' && (
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                <X size={13} className="mt-0.5 shrink-0 text-terracotta" />
                No one found yet. Check the spelling, or invite them to join Elsewhere and their
                profile will appear here once they sign in.
              </p>
            )}
          </form>

          <div className="space-y-2">
            {suggested.length === 0 ? (
              <div className="paper-card px-5 py-7 text-center text-[12px] leading-relaxed text-muted">
                No one else has joined yet. Share Elsewhere with a friend and their profile will
                appear here once they sign in.
              </div>
            ) : (
              suggested.map((person) => {
                const follows = followingIds.includes(person.uid)
                const busy = busyUid === person.uid
                return (
                  <div
                    key={person.uid}
                    className="flex items-center gap-3 rounded-[16px] border border-line bg-paper/75 p-3"
                  >
                    <Link to={`/people/${person.uid}`} aria-label={`View ${person.name}'s profile`}>
                      <Avatar name={person.name} color={person.avatarColor} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/people/${person.uid}`}
                        className="block truncate text-[12.5px] font-bold text-forest hover:underline"
                      >
                        {person.name}
                      </Link>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[9.5px] text-muted">
                        <span>Level {person.level}</span>
                        {person.interests.slice(0, 2).map((id) => (
                          <span key={id} className="rounded-full bg-cream px-1.5 py-0.5">
                            {INTEREST_MAP[id]?.label ?? id}
                          </span>
                        ))}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        className={cn(
                          'flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 text-[10px] font-bold transition',
                          follows
                            ? 'border-forest/15 bg-forest/[0.055] text-forest'
                            : 'border-forest bg-forest text-cream',
                        )}
                        onClick={() => void handleFollow(person)}
                        disabled={busy}
                      >
                        {busy ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : follows ? (
                          <UserCheck size={12} />
                        ) : (
                          <UserPlus size={12} />
                        )}
                        {follows ? 'Following' : 'Follow'}
                      </button>
                      <button
                        type="button"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-forest transition hover:bg-cream"
                        onClick={() => void handleMessage(person)}
                        aria-label={`Message ${person.name}`}
                      >
                        <MessageCircle size={14} />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>
      )}

      {tab === 'invites' && (
        <section aria-label="Challenge invites" className="space-y-5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="font-display text-[21px] font-semibold text-forest">Waiting for you</h2>
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                {incomingInvites.length} pending
              </span>
            </div>
            {incomingInvites.length === 0 ? (
              <div className="paper-card flex items-start gap-3 px-4 py-5">
                <Inbox size={18} className="mt-0.5 shrink-0 text-forest/55" />
                <div>
                  <p className="text-xs font-bold text-forest">No open invites</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    When someone challenges you to a quest, it will land here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {incomingInvites.map((invite) => (
                  <article key={invite.id} className="paper-card p-4">
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-muted">
                      <Sparkles size={12} className="text-terracotta" />
                      {invite.fromName} invited you · {timeAgo(invite.createdAt)}
                    </div>
                    <h3 className="mt-1.5 font-display text-[19px] font-semibold leading-tight text-forest">
                      {invite.questTitle}
                    </h3>
                    {invite.message && (
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-forest/65">
                        “{invite.message}”
                      </p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        className="btn-primary min-h-[38px] flex-1 !px-3 text-[11.5px]"
                        onClick={() => void handleRespond(invite, 'accepted')}
                      >
                        <Check size={14} />
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn-secondary min-h-[38px] flex-1 !px-3 text-[11.5px]"
                        onClick={() => void handleRespond(invite, 'declined')}
                      >
                        <X size={14} />
                        Decline
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-2.5 font-display text-[21px] font-semibold text-forest">Sent by you</h2>
            {outgoingInvites.length === 0 ? (
              <div className="paper-card-flat px-4 py-5 text-center text-[11px] leading-relaxed text-muted">
                No challenges sent yet. Open a quest and choose “Challenge a friend”.
              </div>
            ) : (
              <div className="space-y-2">
                {outgoingInvites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center gap-2.5 rounded-[14px] border border-line bg-paper/70 px-3 py-2.5"
                  >
                    <Send size={13} className="shrink-0 text-forest/45" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-bold text-forest">
                        {invite.questTitle}
                      </p>
                      <p className="truncate text-[9.5px] text-muted">
                        To {invite.toName} · {timeAgo(invite.createdAt)}
                      </p>
                    </div>
                    <StatusPill status={invite.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {tab === 'messages' && (
        <section aria-label="Messages" className="space-y-3">
          {threads.length === 0 ? (
            <div className="paper-card px-5 py-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-forest">
                <MessageCircle size={20} />
              </span>
              <h2 className="mt-3 font-display text-[22px] font-semibold text-forest">
                No conversations yet
              </h2>
              <p className="mx-auto mt-1.5 max-w-[350px] text-[12px] leading-relaxed text-muted">
                Start a thread from the People tab, or send a challenge and follow up with a
                message.
              </p>
              <button type="button" className="btn-primary mt-4" onClick={() => setTab('people')}>
                <Users size={15} />
                Find people
              </button>
            </div>
          ) : (
            threads.map((thread) => {
              const avatar = threadAvatar(thread)
              return (
                <button
                  key={thread.id}
                  type="button"
                  className="flex w-full items-center gap-3 rounded-[16px] border border-line bg-paper/75 p-3 text-left transition hover:border-forest/20 hover:bg-paper"
                  onClick={() => setThreadId(thread.id)}
                >
                  <Avatar name={avatar.name} color={avatar.color} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[12.5px] font-bold text-forest">
                        {threadTitle(thread)}
                      </span>
                      {thread.lastMessageAt && (
                        <span className="shrink-0 text-[9px] font-semibold text-muted/70">
                          {timeAgo(thread.lastMessageAt)}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                      {thread.lastMessage ?? 'Say hello'}
                    </span>
                  </span>
                  <ChevronRight size={14} className="shrink-0 text-forest/25" />
                </button>
              )
            })
          )}
        </section>
      )}

      <InviteModal open={Boolean(inviteQuest)} onClose={() => setInviteQuest(null)} quest={inviteQuest} />
      <MessageThreadModal threadId={threadId} onClose={() => setThreadId(null)} />
    </div>
  )
}
