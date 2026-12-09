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
  demoAccount,
  ensureThread,
  findPersonByEmail,
  loadMessages,
  loadSocialSnapshot,
  postMessage,
  publishCompletion,
  resetDemoSocial,
  respondToChallengeInvite,
  setFollowing,
  signInWithGoogle,
  signOutOfGoogle,
  subscribeToGoogleAuth,
  syncSocialProfile,
  type SocialSnapshot,
} from '../lib/social'
import { useAppStore } from './AppStore'
import type { Account, InterestId } from '../types'
import type { ChallengeInvite, ChatMessage, SocialUser } from '../types/social'

interface SocialContextValue {
  configured: boolean
  authReady: boolean
  account?: Account
  isDemo: boolean
  loading: boolean
  people: SocialUser[]
  followingIds: string[]
  feed: SocialSnapshot['feed']
  invites: ChallengeInvite[]
  incomingInvites: ChallengeInvite[]
  outgoingInvites: ChallengeInvite[]
  threads: SocialSnapshot['threads']
  isFollowing: (uid: string) => boolean
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>
  useDemoAccount: (email?: string) => void
  signOut: () => Promise<void>
  refresh: () => void
  toggleFollow: (person: SocialUser) => Promise<void>
  findPerson: (query: string) => Promise<SocialUser | null>
  invite: (
    person: SocialUser,
    quest: { id: string; title: string },
    message: string,
  ) => Promise<void>
  respondInvite: (inviteId: string, status: 'accepted' | 'declined') => Promise<void>
  startThread: (person: SocialUser) => Promise<string>
  fetchMessages: (threadId: string) => Promise<ChatMessage[]>
  sendMessage: (threadId: string, text: string) => Promise<void>
  publish: (input: {
    questId: string
    questTitle: string
    questCategory: InterestId
    questXp: number
    note?: string
  }) => Promise<void>
  resetSocial: () => void
}

const SocialContext = createContext<SocialContextValue | null>(null)

const EMPTY_SNAPSHOT: SocialSnapshot = {
  people: [],
  followingIds: [],
  feed: [],
  invites: [],
  threads: [],
}

export function SocialProvider({ children }: { children: ReactNode }) {
  const {
    state,
    totalXp,
    linkAccount,
    unlinkAccount,
  } = useAppStore()
  const account = state.account
  const accountRef = useRef<Account | undefined>(account)
  accountRef.current = account
  const stateRef = useRef(state)
  stateRef.current = state

  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [snapshot, setSnapshot] = useState<SocialSnapshot | null>(null)
  const [loading, setLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const snapshotRef = useRef<SocialSnapshot | null>(snapshot)
  snapshotRef.current = snapshot

  const refresh = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  useEffect(() => {
    return subscribeToGoogleAuth((next) => {
      setAuthReady(true)
      if (next) {
        const setN = accountRef.current?.uid !== next.uid
        linkAccount(next, { setName: setN })
        return
      }
      if (accountRef.current?.provider === 'google') {
        unlinkAccount()
      }
    })
  }, [linkAccount, unlinkAccount])

  useEffect(() => {
    if (!account) {
      setSnapshot(null)
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    loadSocialSnapshot(account)
      .then((next) => {
        if (active) setSnapshot(next)
      })
      .catch((error) => {
        console.warn('Could not load community data.', error)
        if (active) setSnapshot(EMPTY_SNAPSHOT)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [account, reloadKey])

  useEffect(() => {
    if (!account || account.provider === 'demo') return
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

  const signIn = useCallback(async () => {
    if (!isFirebaseConfigured) {
      return {
        ok: false,
        error:
          'Google sign-in needs Firebase keys. Use the demo account for now, or add the VITE_FIREBASE_* variables.',
      }
    }
    try {
      const next = await signInWithGoogle()
      linkAccount(next, { setName: accountRef.current?.uid !== next.uid })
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

  const useDemo = useCallback(
    (email?: string) => {
      const next = demoAccount(email)
      linkAccount(next, { setName: true })
    },
    [linkAccount],
  )

  const signOut = useCallback(async () => {
    if (accountRef.current?.provider === 'google') {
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
    async (person: SocialUser, quest: { id: string; title: string }, message: string) => {
      const current = accountRef.current
      if (!current) return
      await createChallengeInvite(current, person, quest, message)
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

  const startThread = useCallback(async (person: SocialUser) => {
    const current = accountRef.current
    if (!current) throw new Error('Sign in to send a message.')
    return ensureThread(current, person)
  }, [])

  const fetchMessages = useCallback(async (threadId: string) => {
    const current = accountRef.current
    if (!current) return []
    return loadMessages(current, threadId)
  }, [])

  const sendMessage = useCallback(
    async (threadId: string, text: string) => {
      const current = accountRef.current
      if (!current) throw new Error('Sign in to send a message.')
      await postMessage(current, threadId, text)
      refresh()
    },
    [refresh],
  )

  const publish = useCallback(
    async (input: {
      questId: string
      questTitle: string
      questCategory: InterestId
      questXp: number
      note?: string
    }) => {
      const current = accountRef.current
      if (!current) return
      await publishCompletion(current, {
        ...input,
        avatarColor: stateRef.current?.profile.avatarColor ?? '#6f8f74',
      })
    },
    [],
  )

  const resetSocial = useCallback(() => {
    resetDemoSocial()
    refresh()
  }, [refresh])

  const followingIds = snapshot?.followingIds ?? []
  const invites = snapshot?.invites ?? []

  const value = useMemo<SocialContextValue>(
    () => ({
      configured: isFirebaseConfigured,
      authReady,
      account,
      isDemo: account?.provider === 'demo',
      loading,
      people: snapshot?.people ?? [],
      followingIds,
      feed: snapshot?.feed ?? [],
      invites,
      incomingInvites: invites.filter(
        (invite) => invite.toUid === account?.uid && invite.status === 'pending',
      ),
      outgoingInvites: invites.filter((invite) => invite.fromUid === account?.uid),
      threads: snapshot?.threads ?? [],
      isFollowing: (uid: string) => followingIds.includes(uid),
      signInWithGoogle: signIn,
      useDemoAccount: useDemo,
      signOut,
      refresh,
      toggleFollow,
      findPerson,
      invite,
      respondInvite,
      startThread,
      fetchMessages,
      sendMessage,
      publish,
      resetSocial,
    }),
    [
      account,
      authReady,
      followingIds,
      invites,
      loading,
      snapshot,
      signIn,
      signOut,
      useDemo,
      refresh,
      toggleFollow,
      findPerson,
      invite,
      respondInvite,
      startThread,
      fetchMessages,
      sendMessage,
      publish,
      resetSocial,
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
