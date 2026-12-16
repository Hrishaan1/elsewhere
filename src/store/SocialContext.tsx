import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { isFirebaseConfigured } from '../lib/firebase'
import {
  accountFromFirebaseUser,
  createChallengeInvite,
  deletePostComment,
  ensureThread,
  findPersonByEmail,
  loadMessages,
  loadPublicProfile,
  postMessage,
  publishCompletion,
  recordDuoProgress,
  respondToChallengeInvite,
  savePostComment,
  setFollowing,
  setPostReaction,
  signInWithGoogle,
  signOutOfGoogle,
  subscribeToGoogleAuth,
  subscribeToSocialSnapshot,
  subscribeToThreadMessages,
  syncSocialProfile,
  type SocialSnapshot,
  type PublicProfile,
} from '../lib/social'
import {
  enqueueCompletion,
  readOfflineQueue,
  removeQueuedCompletion,
  type CompletionPublishInput,
} from '../lib/offlineQueue'
import { useAppStore } from './AppStore'
import type { Account, InterestId } from '../types'
import type {
  ChallengeInvite,
  ChatMessage,
  DuoBadge,
  DuoProgress,
  FeedComment,
  FeedReaction,
  ReactionKind,
  SocialUser,
} from '../types/social'

const READS_PREFIX = 'elsewhere.reads.v1.'

export type PublishStatus = 'sent' | 'queued' | 'skipped'

interface SocialContextValue {
  configured: boolean
  authReady: boolean
  account?: Account
  loading: boolean
  online: boolean
  pendingSyncCount: number
  people: SocialUser[]
  followingIds: string[]
  feed: SocialSnapshot['feed']
  reactions: FeedReaction[]
  comments: FeedComment[]
  invites: ChallengeInvite[]
  incomingInvites: ChallengeInvite[]
  outgoingInvites: ChallengeInvite[]
  threads: SocialSnapshot['threads']
  duoBadges: DuoBadge[]
  unreadThreadIds: string[]
  unreadCount: number
  isFollowing: (uid: string) => boolean
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
  refresh: () => void
  toggleFollow: (person: SocialUser) => Promise<void>
  findPerson: (query: string) => Promise<SocialUser | null>
  invite: (
    person: SocialUser,
    quest: { id: string; title: string },
    message: string,
    kind?: 'challenge' | 'duo',
  ) => Promise<void>
  respondInvite: (inviteId: string, status: 'accepted' | 'declined') => Promise<void>
  startThread: (person: SocialUser) => Promise<string>
  fetchMessages: (threadId: string) => Promise<ChatMessage[]>
  subscribeMessages: (
    threadId: string,
    onMessages: (messages: ChatMessage[]) => void,
  ) => () => void
  sendMessage: (threadId: string, text: string) => Promise<void>
  markThreadRead: (threadId: string) => void
  publish: (input: {
    questId: string
    questTitle: string
    questCategory: InterestId
    questXp: number
    note?: string
  }) => Promise<PublishStatus>
  reactToPost: (postId: string, reaction: ReactionKind | null) => Promise<void>
  saveComment: (postId: string, text: string) => Promise<void>
  deleteComment: (postId: string) => Promise<void>
  getPublicProfile: (uid: string) => Promise<PublicProfile | null>
}

const SocialContext = createContext<SocialContextValue | null>(null)

const EMPTY_SNAPSHOT: SocialSnapshot = {
  people: [],
  followingIds: [],
  feed: [],
  invites: [],
  threads: [],
  reactions: [],
  comments: [],
  duoProgress: [],
}

function readThreadReads(uid?: string): Record<string, string> {
  if (!uid) return {}
  try {
    const raw = localStorage.getItem(`${READS_PREFIX}${uid}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function writeThreadReads(uid: string, reads: Record<string, string>): void {
  try {
    localStorage.setItem(`${READS_PREFIX}${uid}`, JSON.stringify(reads))
  } catch {
    // Read markers are only a convenience.
  }
}

export function SocialProvider({ children }: { children: ReactNode }) {
  const { state, totalXp, linkAccount, unlinkAccount } = useAppStore()
  const account = state.account
  const accountRef = useRef<Account | undefined>(account)
  accountRef.current = account
  const stateRef = useRef(state)
  stateRef.current = state

  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [snapshot, setSnapshot] = useState<SocialSnapshot | null>(null)
  const [loading, setLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  const [pendingSyncCount, setPendingSyncCount] = useState(0)
  const [threadReads, setThreadReads] = useState<Record<string, string>>({})
  const snapshotRef = useRef<SocialSnapshot | null>(snapshot)
  snapshotRef.current = snapshot
  const writtenDuoRef = useRef<Set<string>>(new Set())

  const refresh = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const flushQueue = useCallback(async () => {
    const current = accountRef.current
    if (!current || !isFirebaseConfigured || !navigator.onLine) return
    const items = readOfflineQueue(current.uid)
    for (const item of items) {
      try {
        await publishCompletion(current, item.input, item.id)
        removeQueuedCompletion(current.uid, item.id)
        if (accountRef.current?.uid === current.uid) {
          setPendingSyncCount(readOfflineQueue(current.uid).length)
        }
      } catch (error) {
        console.warn('An offline update is still waiting to sync.', error)
        break
      }
    }
  }, [])

  useEffect(() => {
    return subscribeToGoogleAuth((next) => {
      if (next) {
        linkAccount(next)
      } else if (accountRef.current) {
        unlinkAccount()
      }
      setAuthReady(true)
    })
  }, [linkAccount, unlinkAccount])

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    if (!account) {
      setSnapshot(null)
      setLoading(false)
      return
    }
    if (!isFirebaseConfigured) {
      setSnapshot(EMPTY_SNAPSHOT)
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    const unsubscribe = subscribeToSocialSnapshot(
      account,
      (next) => {
        if (!active) return
        setSnapshot(next)
        setLoading(false)
      },
      (error) => {
        console.warn('Could not load community data.', error)
        if (!active) return
        setSnapshot(EMPTY_SNAPSHOT)
        setLoading(false)
      },
    )
    return () => {
      active = false
      unsubscribe()
    }
  }, [account, reloadKey])

  useEffect(() => {
    if (!account) {
      setThreadReads({})
      setPendingSyncCount(0)
      return
    }
    setThreadReads(readThreadReads(account.uid))
    setPendingSyncCount(readOfflineQueue(account.uid).length)
  }, [account])

  useEffect(() => {
    if (account && online) void flushQueue()
  }, [account, online, flushQueue])

  useEffect(() => {
    if (!account) return
    const timer = window.setTimeout(() => {
      syncSocialProfile(account, {
        name: state.profile.name,
        avatarColor: state.profile.avatarColor,
        interests: state.interests,
        totalXp,
      }).catch(() => undefined)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [account, state.profile.name, state.profile.avatarColor, state.interests, totalXp])

  // Once a duo invite is accepted and I have finished the quest, write my
  // half of the duo record. Both halves unlock the badge for both people.
  useEffect(() => {
    const current = accountRef.current
    if (!current || !isFirebaseConfigured || !online) return
    const completedIds = new Set(stateRef.current.completions.map((completion) => completion.questId))
    const accepted = (snapshot?.invites ?? []).filter(
      (invite) =>
        invite.kind === 'duo' &&
        invite.status === 'accepted' &&
        (invite.fromUid === current.uid || invite.toUid === current.uid) &&
        completedIds.has(invite.questId),
    )
    for (const invite of accepted) {
      const key = `${invite.id}:${current.uid}`
      if (writtenDuoRef.current.has(key)) continue
      if (
        snapshot?.duoProgress.some(
          (progress) => progress.inviteId === invite.id && progress.uid === current.uid,
        )
      ) {
        writtenDuoRef.current.add(key)
        continue
      }
      writtenDuoRef.current.add(key)
      recordDuoProgress(current, invite).catch(() => {
        writtenDuoRef.current.delete(key)
      })
    }
  }, [account, online, snapshot?.duoProgress, snapshot?.invites, state.completions])

  const signIn = useCallback(async () => {
    if (!isFirebaseConfigured) {
      return {
        ok: false,
        error:
          'Google sign-in needs Firebase keys. Add the VITE_FIREBASE_* environment variables to enable it.',
      }
    }
    try {
      const next = await signInWithGoogle()
      linkAccount(next)
      return { ok: true }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google sign-in did not complete.'
      return {
        ok: false,
        error: message.includes('popup')
          ? 'The Google window was blocked. Allow pop-ups and try again.'
          : 'Google sign-in did not complete. Please try again.',
      }
    }
  }, [linkAccount])

  const signOut = useCallback(async () => {
    if (accountRef.current) {
      await signOutOfGoogle().catch(() => undefined)
    }
    unlinkAccount()
    setSnapshot(null)
  }, [unlinkAccount])

  const toggleFollow = useCallback(
    async (person: SocialUser) => {
      const current = accountRef.current
      if (!current) return
      const follows = Boolean(snapshotRef.current?.followingIds.includes(person.uid))
      await setFollowing(current, person.uid, !follows)
      refresh()
    },
    [refresh],
  )

  const findPerson = useCallback(async (value: string) => {
    const current = accountRef.current
    if (!current || !value.trim()) return null
    return findPersonByEmail(current, value)
  }, [])

  const invite = useCallback(
    async (
      person: SocialUser,
      quest: { id: string; title: string },
      message: string,
      kind: 'challenge' | 'duo' = 'challenge',
    ) => {
      const current = accountRef.current
      if (!current) return
      await createChallengeInvite(current, person, quest, message, kind)
      refresh()
    },
    [refresh],
  )

  const respondInvite = useCallback(
    async (inviteId: string, status: 'accepted' | 'declined') => {
      const current = accountRef.current
      if (!current) return
      await respondToChallengeInvite(current, inviteId, status)
      refresh()
    },
    [refresh],
  )

  const startThread = useCallback(
    async (person: SocialUser) => {
      const current = accountRef.current
      if (!current) throw new Error('Sign in to send a message.')
      const threadId = await ensureThread(current, person)
      // Add the new thread to the snapshot so the conversation shows the
      // person's name and appears in the Messages tab straight away.
      refresh()
      return threadId
    },
    [refresh],
  )

  const fetchMessages = useCallback(async (threadId: string) => {
    const current = accountRef.current
    if (!current) return []
    return loadMessages(current, threadId)
  }, [])

  const subscribeMessages = useCallback(
    (threadId: string, onMessages: (messages: ChatMessage[]) => void) => {
      const current = accountRef.current
      if (!current) {
        onMessages([])
        return () => undefined
      }
      return subscribeToThreadMessages(current, threadId, onMessages)
    },
    [],
  )

  const sendMessage = useCallback(async (threadId: string, text: string) => {
    const current = accountRef.current
    if (!current) throw new Error('Sign in to send a message.')
    await postMessage(current, threadId, text)
  }, [])

  const markThreadRead = useCallback((threadId: string) => {
    const current = accountRef.current
    if (!current) return
    const stamp = new Date().toISOString()
    setThreadReads((previous) => {
      if (previous[threadId] && previous[threadId] >= stamp) return previous
      const next = { ...previous, [threadId]: stamp }
      writeThreadReads(current.uid, next)
      return next
    })
  }, [])

  const publish = useCallback(
    async (input: {
      questId: string
      questTitle: string
      questCategory: InterestId
      questXp: number
      note?: string
    }): Promise<PublishStatus> => {
      const current = accountRef.current
      if (!current || !isFirebaseConfigured) return 'skipped'
      const payload: CompletionPublishInput = {
        ...input,
        avatarColor: stateRef.current?.profile.avatarColor ?? '#6f8f74',
      }
      if (!navigator.onLine) {
        enqueueCompletion(current.uid, payload)
        setPendingSyncCount(readOfflineQueue(current.uid).length)
        return 'queued'
      }
      try {
        await publishCompletion(current, payload)
        return 'sent'
      } catch (error) {
        console.warn('Completion could not be shared now. It will retry later.', error)
        enqueueCompletion(current.uid, payload)
        setPendingSyncCount(readOfflineQueue(current.uid).length)
        return 'queued'
      }
    },
    [],
  )

  const reactToPost = useCallback(async (postId: string, reaction: ReactionKind | null) => {
    const current = accountRef.current
    if (!current) throw new Error('Sign in to react to a post.')
    await setPostReaction(current, postId, reaction)
  }, [])

  const saveComment = useCallback(async (postId: string, text: string) => {
    const current = accountRef.current
    if (!current) throw new Error('Sign in to comment on a post.')
    await savePostComment(current, postId, text, stateRef.current.profile.avatarColor)
  }, [])

  const deleteComment = useCallback(async (postId: string) => {
    const current = accountRef.current
    if (!current) throw new Error('Sign in to change a comment.')
    await deletePostComment(current, postId)
  }, [])

  const followingIds = snapshot?.followingIds ?? []
  const invites = snapshot?.invites ?? []
  const reactions = snapshot?.reactions ?? []
  const comments = snapshot?.comments ?? []
  const threads = snapshot?.threads ?? []
  const incomingInvites = useMemo(
    () =>
      invites.filter((invite) => invite.toUid === account?.uid && invite.status === 'pending'),
    [account?.uid, invites],
  )

  const unreadThreadIds = useMemo(() => {
    if (!account) return []
    return threads
      .filter((thread) => {
        if (!thread.lastMessage || !thread.lastMessageAt) return false
        if (thread.lastSenderUid === account.uid) return false
        const readAt = threadReads[thread.id]
        return !readAt || readAt < thread.lastMessageAt
      })
      .map((thread) => thread.id)
  }, [account, threadReads, threads])

  const duoBadges = useMemo(() => {
    if (!account) return []
    const progressByInvite = new Map<string, DuoProgress[]>()
    for (const progress of snapshot?.duoProgress ?? []) {
      const list = progressByInvite.get(progress.inviteId) ?? []
      list.push(progress)
      progressByInvite.set(progress.inviteId, list)
    }
    const badges: DuoBadge[] = []
    const seen = new Set<string>()
    for (const invite of invites) {
      if (
        invite.kind !== 'duo' ||
        invite.status !== 'accepted' ||
        (invite.fromUid !== account.uid && invite.toUid !== account.uid)
      ) {
        continue
      }
      const partnerUid = invite.fromUid === account.uid ? invite.toUid : invite.fromUid
      const partnerName = invite.fromUid === account.uid ? invite.toName : invite.fromName
      const progress = progressByInvite.get(invite.id) ?? []
      const mine = progress.find(
        (entry) => entry.uid === account.uid && entry.questId === invite.questId,
      )
      const theirs = progress.find(
        (entry) => entry.uid === partnerUid && entry.questId === invite.questId,
      )
      if (!mine || !theirs) continue
      const key = `${invite.questId}:${partnerUid}`
      if (seen.has(key)) continue
      seen.add(key)
      badges.push({
        inviteId: invite.id,
        questId: invite.questId,
        questTitle: invite.questTitle,
        partnerUid,
        partnerName,
        completedAt: new Date(
          Math.max(new Date(mine.completedAt).getTime(), new Date(theirs.completedAt).getTime()),
        ).toISOString(),
      })
    }
    return badges.sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    )
  }, [account, invites, snapshot?.duoProgress])

  const getPublicProfile = useCallback(async (uid: string) => {
    const current = accountRef.current
    if (!current || !uid) return null
    return loadPublicProfile(uid)
  }, [])

  const value = useMemo<SocialContextValue>(
    () => ({
      configured: isFirebaseConfigured,
      authReady,
      account,
      loading,
      online,
      pendingSyncCount,
      people: snapshot?.people ?? [],
      followingIds,
      feed: snapshot?.feed ?? [],
      reactions,
      comments,
      invites,
      incomingInvites,
      outgoingInvites: invites.filter((invite) => invite.fromUid === account?.uid),
      threads,
      duoBadges,
      unreadThreadIds,
      unreadCount: incomingInvites.length + unreadThreadIds.length,
      isFollowing: (uid: string) => followingIds.includes(uid),
      signInWithGoogle: signIn,
      signOut,
      refresh,
      toggleFollow,
      findPerson,
      invite,
      respondInvite,
      startThread,
      fetchMessages,
      subscribeMessages,
      sendMessage,
      markThreadRead,
      publish,
      reactToPost,
      saveComment,
      deleteComment,
      getPublicProfile,
    }),
    [
      account,
      authReady,
      comments,
      duoBadges,
      fetchMessages,
      findPerson,
      followingIds,
      getPublicProfile,
      incomingInvites,
      invite,
      invites,
      loading,
      online,
      pendingSyncCount,
      publish,
      reactions,
      reactToPost,
      refresh,
      respondInvite,
      saveComment,
      deleteComment,
      sendMessage,
      signIn,
      signOut,
      snapshot,
      startThread,
      subscribeMessages,
      threads,
      toggleFollow,
      unreadThreadIds,
      markThreadRead,
    ],
  )

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>
}

export function useSocial(): SocialContextValue {
  const context = useContext(SocialContext)
  if (!context) throw new Error('useSocial must be used inside SocialProvider')
  return context
}

export { accountFromFirebaseUser }
