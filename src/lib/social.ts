import { isFirebaseConfigured } from './firebase'
import { getLevelInfo } from './levels'
import { nameFromEmail } from './utils'
import type { CompletionPublishInput } from './offlineQueue'
import type { Account, InterestId } from '../types'
import type {
  ChallengeInvite,
  ChatMessage,
  ChatThread,
  DuoProgress,
  FeedComment,
  FeedCompletion,
  FeedReaction,
  ReactionKind,
  SocialUser,
} from '../types/social'

const SDK_VERSION = '12.3.0'
const SDK_BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`

export interface SocialSnapshot {
  people: SocialUser[]
  followingIds: string[]
  feed: FeedCompletion[]
  invites: ChallengeInvite[]
  threads: ChatThread[]
  reactions: FeedReaction[]
  comments: FeedComment[]
  duoProgress: DuoProgress[]
}

export interface PublicProfile {
  user: SocialUser
  completions: FeedCompletion[]
  followingCount: number
}

interface FirebaseBundle {
  auth: any
  db: any
  authApi: any
  dbApi: any
}

let bundlePromise: Promise<FirebaseBundle> | null = null
const dynamicImport = (url: string): Promise<any> => import(/* @vite-ignore */ url)

function firebaseConfig() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }
}

/**
 * Firebase is loaded from the official CDN at runtime so the static build keeps
 * working without bundling the SDK (and without crashing when keys are absent).
 */
async function getFirebase(): Promise<FirebaseBundle> {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured.')
  if (!bundlePromise) {
    bundlePromise = (async () => {
      const [appModule, authModule, dbModule] = await Promise.all([
        dynamicImport(`${SDK_BASE}/firebase-app.js`),
        dynamicImport(`${SDK_BASE}/firebase-auth.js`),
        dynamicImport(`${SDK_BASE}/firebase-firestore.js`),
      ])
      const app = appModule.initializeApp(firebaseConfig())
      return {
        auth: authModule.getAuth(app),
        db: dbModule.getFirestore(app),
        authApi: authModule,
        dbApi: dbModule,
      }
    })()
  }
  return bundlePromise
}

export function accountFromFirebaseUser(user: any): Account {
  const email = String(user?.email ?? '')
  return {
    uid: String(user?.uid ?? ''),
    email,
    name: nameFromEmail(email, user?.displayName),
    photoURL: user?.photoURL ?? undefined,
    provider: 'google',
  }
}

export async function signInWithGoogle(): Promise<Account> {
  const bundle = await getFirebase()
  const provider = new bundle.authApi.GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const credential = await bundle.authApi.signInWithPopup(bundle.auth, provider)
  return accountFromFirebaseUser(credential.user)
}

export async function signOutOfGoogle(): Promise<void> {
  if (!isFirebaseConfigured) return
  const bundle = await getFirebase()
  await bundle.authApi.signOut(bundle.auth)
}

export function subscribeToGoogleAuth(callback: (account: Account | null) => void): () => void {
  if (!isFirebaseConfigured) {
    callback(null)
    return () => undefined
  }
  let unsubscribe = () => undefined
  let cancelled = false
  getFirebase()
    .then((bundle) => {
      if (cancelled) return
      unsubscribe = bundle.authApi.onAuthStateChanged(bundle.auth, (user: any) => {
        callback(user ? accountFromFirebaseUser(user) : null)
      })
    })
    .catch(() => callback(null))
  return () => {
    cancelled = true
    unsubscribe()
  }
}

function sortFeed(feed: FeedCompletion[]): FeedCompletion[] {
  return feed.sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  )
}

function sortInvites(invites: ChallengeInvite[]): ChallengeInvite[] {
  return invites.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

function sortThreads(threads: ChatThread[]): ChatThread[] {
  return threads.sort(
    (a, b) =>
      new Date(b.lastMessageAt ?? 0).getTime() - new Date(a.lastMessageAt ?? 0).getTime(),
  )
}

function sortMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
}

async function optionalDocs(read: () => Promise<any>): Promise<any[]> {
  try {
    const snap = await read()
    return snap.docs
  } catch {
    // New collections may not have published rules yet; keep the old circle working.
    return []
  }
}

export async function loadSocialSnapshot(account: Account): Promise<SocialSnapshot> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const { collection, getDocs, limit, query, where } = dbApi

  const usersSnap = await getDocs(query(collection(db, 'users'), limit(60)))
  const people: SocialUser[] = usersSnap.docs
    .map((entry: any) => ({ uid: entry.id, ...entry.data() }) as SocialUser)
    .filter((person: SocialUser) => person.uid !== account.uid)

  const followingSnap = await getDocs(collection(db, 'users', account.uid, 'following'))
  const followingIds: string[] = followingSnap.docs.map((entry: any) => entry.id)

  const feed: FeedCompletion[] = []
  if (followingIds.length > 0) {
    // Firestore caps "in" queries at 30 ids; chunk so busy accounts still get a feed.
    for (let index = 0; index < followingIds.length; index += 10) {
      const chunk = followingIds.slice(index, index + 10)
      const feedSnap = await getDocs(
        query(collection(db, 'completions'), where('uid', 'in', chunk), limit(30)),
      )
      for (const entry of feedSnap.docs) {
        feed.push({ id: entry.id, ...entry.data() } as FeedCompletion)
      }
    }
    sortFeed(feed)
  }

  const [incomingSnap, outgoingSnap] = await Promise.all([
    getDocs(query(collection(db, 'invites'), where('toUid', '==', account.uid), limit(40))),
    getDocs(query(collection(db, 'invites'), where('fromUid', '==', account.uid), limit(40))),
  ])
  const inviteMap = new Map<string, ChallengeInvite>()
  for (const entry of [...incomingSnap.docs, ...outgoingSnap.docs]) {
    inviteMap.set(entry.id, { id: entry.id, ...entry.data() } as ChallengeInvite)
  }
  const invites = sortInvites([...inviteMap.values()])

  const threadsSnap = await getDocs(
    query(collection(db, 'threads'), where('participantIds', 'array-contains', account.uid), limit(40)),
  )
  const threads = sortThreads(
    threadsSnap.docs.map((entry: any) => ({ id: entry.id, ...entry.data() }) as ChatThread),
  )

  const [reactionDocs, commentDocs, duoDocs] = await Promise.all([
    optionalDocs(() => getDocs(query(collection(db, 'reactions'), limit(500)))),
    optionalDocs(() => getDocs(query(collection(db, 'comments'), limit(500)))),
    optionalDocs(() => getDocs(query(collection(db, 'duoProgress'), limit(300)))),
  ])
  const reactions: FeedReaction[] = reactionDocs.map(
    (entry: any) => entry.data() as FeedReaction,
  )
  const comments: FeedComment[] = commentDocs.map(
    (entry: any) => entry.data() as FeedComment,
  )
  const duoProgress: DuoProgress[] = duoDocs.map(
    (entry: any) => ({ id: entry.id, ...entry.data() }) as DuoProgress,
  )

  return { people, followingIds, feed, invites, threads, reactions, comments, duoProgress }
}

/**
 * Live community data. Every collection the circle uses is watched with
 * onSnapshot so new posts, reactions, comments, invites and messages appear
 * without a reload. If the SDK cannot subscribe, it falls back to one read.
 */
export function subscribeToSocialSnapshot(
  account: Account,
  onData: (snapshot: SocialSnapshot) => void,
  onError?: (error: unknown) => void,
): () => void {
  let cancelled = false
  let fellBack = false
  const unsubs: Array<() => void> = []
  let feedUnsubs: Array<() => void> = []
  const state: SocialSnapshot = {
    people: [],
    followingIds: [],
    feed: [],
    invites: [],
    threads: [],
    reactions: [],
    comments: [],
    duoProgress: [],
  }

  const emit = () => {
    if (!cancelled) onData({ ...state })
  }

  const cleanup = () => {
    for (const unsub of [...feedUnsubs, ...unsubs]) {
      try {
        unsub()
      } catch {
        // A listener may already be closed.
      }
    }
    feedUnsubs = []
    unsubs.length = 0
  }

  const fallback = (error: unknown) => {
    if (cancelled || fellBack) return
    fellBack = true
    cleanup()
    loadSocialSnapshot(account)
      .then((next) => {
        if (!cancelled) onData(next)
      })
      .catch((fallbackError) => {
        if (!cancelled) onError?.(fallbackError ?? error)
      })
  }

  getFirebase()
    .then(({ db, dbApi }) => {
      if (cancelled) return
      const { collection, limit, onSnapshot, query, where } = dbApi
      if (typeof onSnapshot !== 'function') {
        fallback(new Error('Live updates are not supported by this SDK.'))
        return
      }

      const listen = (ref: any, handler: (snap: any) => void) => {
        const unsubscribe = onSnapshot(ref, handler, (error: unknown) => fallback(error))
        unsubs.push(unsubscribe)
      }

      const listenOptional = (ref: any, handler: (snap: any) => void) => {
        const unsubscribe = onSnapshot(ref, handler, () => undefined)
        unsubs.push(unsubscribe)
      }

      listen(query(collection(db, 'users'), limit(60)), (snap: any) => {
        state.people = snap.docs
          .map((entry: any) => ({ uid: entry.id, ...entry.data() }) as SocialUser)
          .filter((person: SocialUser) => person.uid !== account.uid)
        emit()
      })

      let feedChunks = new Map<number, FeedCompletion[]>()
      listen(collection(db, 'users', account.uid, 'following'), (snap: any) => {
        state.followingIds = snap.docs.map((entry: any) => entry.id)
        for (const unsub of feedUnsubs) {
          try {
            unsub()
          } catch {
            // Ignore closed listeners.
          }
        }
        feedUnsubs = []
        feedChunks = new Map()
        if (state.followingIds.length === 0) {
          state.feed = []
          emit()
          return
        }
        for (let index = 0; index < state.followingIds.length; index += 10) {
          const chunkIndex = index
          const chunk = state.followingIds.slice(index, index + 10)
          const unsubscribe = onSnapshot(
            query(collection(db, 'completions'), where('uid', 'in', chunk), limit(30)),
            (feedSnap: any) => {
              feedChunks.set(
                chunkIndex,
                feedSnap.docs.map(
                  (entry: any) => ({ id: entry.id, ...entry.data() }) as FeedCompletion,
                ),
              )
              state.feed = sortFeed([...feedChunks.values()].flat())
              emit()
            },
            (error: unknown) => fallback(error),
          )
          feedUnsubs.push(unsubscribe)
        }
        emit()
      })

      const incoming = new Map<string, ChallengeInvite>()
      const outgoing = new Map<string, ChallengeInvite>()
      const mergeInvites = () => {
        const merged = new Map<string, ChallengeInvite>([...incoming, ...outgoing])
        state.invites = sortInvites([...merged.values()])
        emit()
      }
      listen(query(collection(db, 'invites'), where('toUid', '==', account.uid), limit(40)), (snap: any) => {
        incoming.clear()
        for (const entry of snap.docs) {
          incoming.set(entry.id, { id: entry.id, ...entry.data() } as ChallengeInvite)
        }
        mergeInvites()
      })
      listen(query(collection(db, 'invites'), where('fromUid', '==', account.uid), limit(40)), (snap: any) => {
        outgoing.clear()
        for (const entry of snap.docs) {
          outgoing.set(entry.id, { id: entry.id, ...entry.data() } as ChallengeInvite)
        }
        mergeInvites()
      })

      listen(
        query(collection(db, 'threads'), where('participantIds', 'array-contains', account.uid), limit(40)),
        (snap: any) => {
          state.threads = sortThreads(
            snap.docs.map((entry: any) => ({ id: entry.id, ...entry.data() }) as ChatThread),
          )
          emit()
        },
      )

      listenOptional(query(collection(db, 'reactions'), limit(500)), (snap: any) => {
        state.reactions = snap.docs.map((entry: any) => entry.data() as FeedReaction)
        emit()
      })
      listenOptional(query(collection(db, 'comments'), limit(500)), (snap: any) => {
        state.comments = snap.docs.map((entry: any) => entry.data() as FeedComment)
        emit()
      })
      listenOptional(query(collection(db, 'duoProgress'), limit(300)), (snap: any) => {
        state.duoProgress = snap.docs.map(
          (entry: any) => ({ id: entry.id, ...entry.data() }) as DuoProgress,
        )
        emit()
      })
    })
    .catch((error) => fallback(error))

  return () => {
    cancelled = true
    cleanup()
  }
}

/**
 * Loads the read-only parts of another person's profile: their public user doc,
 * the quests they have shared with the circle, and how many people they follow.
 * Private journal data (notes, photos, unsent progress) is never fetched.
 */
export async function loadPublicProfile(uid: string): Promise<PublicProfile | null> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle

  const userSnap = await dbApi.getDoc(dbApi.doc(db, 'users', uid))
  if (!userSnap.exists()) return null
  const user = { uid: userSnap.id, ...userSnap.data() } as SocialUser

  const [completionsSnap, followingSnap] = await Promise.all([
    dbApi.getDocs(
      dbApi.query(
        dbApi.collection(db, 'completions'),
        dbApi.where('uid', '==', uid),
        dbApi.limit(100),
      ),
    ),
    dbApi.getDocs(dbApi.collection(db, 'users', uid, 'following')),
  ])

  const completions = sortFeed(
    completionsSnap.docs.map(
      (entry: any) => ({ id: entry.id, ...entry.data() }) as FeedCompletion,
    ),
  )

  return { user, completions, followingCount: followingSnap.size }
}

export async function syncSocialProfile(
  account: Account,
  data: {
    name: string
    avatarColor: string
    interests: InterestId[]
    totalXp: number
  },
): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const level = getLevelInfo(data.totalXp).level
  const ref = dbApi.doc(db, 'users', account.uid)
  const existing = await dbApi.getDoc(ref)
  await dbApi.setDoc(
    ref,
    {
      uid: account.uid,
      name: data.name,
      email: account.email,
      emailLower: account.email.trim().toLowerCase(),
      photoURL: account.photoURL ?? null,
      avatarColor: data.avatarColor,
      interests: data.interests,
      totalXp: data.totalXp,
      level,
      ...(existing.exists() ? {} : { createdAt: new Date().toISOString() }),
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  )
}

export async function findPersonByEmail(
  account: Account,
  value: string,
): Promise<SocialUser | null> {
  const normalized = value.trim().toLowerCase()
  if (!normalized) return null

  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const byEmail = await dbApi.getDocs(
    dbApi.query(
      dbApi.collection(db, 'users'),
      dbApi.where('emailLower', '==', normalized),
      dbApi.limit(1),
    ),
  )
  // Searching your own email should not offer a conversation with yourself.
  if (!byEmail.empty && byEmail.docs[0].id !== account.uid) {
    const entry = byEmail.docs[0]
    return { uid: entry.id, ...entry.data() } as SocialUser
  }

  // Fall back to a light name search across the community list.
  const everyone = await dbApi.getDocs(
    dbApi.query(dbApi.collection(db, 'users'), dbApi.limit(100)),
  )
  const match = everyone.docs
    .map((entry: any) => ({ uid: entry.id, ...entry.data() }) as SocialUser)
    .find(
      (person: SocialUser) =>
        person.uid !== account.uid && person.name.toLowerCase().includes(normalized),
    )
  return match ?? null
}

export async function setFollowing(
  account: Account,
  targetUid: string,
  shouldFollow: boolean,
): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const ref = dbApi.doc(db, 'users', account.uid, 'following', targetUid)
  if (shouldFollow) {
    await dbApi.setDoc(ref, { createdAt: new Date().toISOString() })
  } else {
    await dbApi.deleteDoc(ref)
  }
}

export async function createChallengeInvite(
  account: Account,
  target: SocialUser,
  quest: { id: string; title: string },
  message: string,
  kind: 'challenge' | 'duo' = 'challenge',
): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.addDoc(dbApi.collection(db, 'invites'), {
    fromUid: account.uid,
    fromName: account.name,
    toUid: target.uid,
    toName: target.name,
    questId: quest.id,
    questTitle: quest.title,
    message: message.trim() || null,
    kind,
    status: 'pending',
    createdAt: new Date().toISOString(),
  })
}

export async function respondToChallengeInvite(
  _account: Account,
  inviteId: string,
  status: 'accepted' | 'declined',
): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.updateDoc(dbApi.doc(db, 'invites', inviteId), { status })
}

export async function ensureThread(account: Account, other: SocialUser): Promise<string> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const id = [account.uid, other.uid].sort().join('__')
  const ref = dbApi.doc(db, 'threads', id)
  let exists = false
  try {
    const snap = await dbApi.getDoc(ref)
    exists = snap.exists()
  } catch {
    // Rules deny reads of threads that do not exist yet, so treat that as "new".
    exists = false
  }
  if (!exists) {
    await dbApi.setDoc(
      ref,
      {
        participantIds: [account.uid, other.uid],
        participantNames: { [account.uid]: account.name, [other.uid]: other.name },
        createdAt: new Date().toISOString(),
        lastMessageAt: new Date().toISOString(),
      },
      { merge: true },
    )
  }
  return id
}

export async function loadMessages(_account: Account, threadId: string): Promise<ChatMessage[]> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const snap = await dbApi.getDocs(
    dbApi.query(dbApi.collection(db, 'threads', threadId, 'messages'), dbApi.limit(80)),
  )
  return sortMessages(
    snap.docs.map((entry: any) => ({ id: entry.id, ...entry.data() }) as ChatMessage),
  )
}

export function subscribeToThreadMessages(
  account: Account,
  threadId: string,
  onMessages: (messages: ChatMessage[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  let cancelled = false
  let fellBack = false
  let unsubscribe = () => undefined

  const fallback = (error?: unknown) => {
    if (cancelled || fellBack) return
    fellBack = true
    loadMessages(account, threadId)
      .then((messages) => {
        if (!cancelled) onMessages(messages)
      })
      .catch((loadError) => {
        if (!cancelled) {
          onError?.(loadError ?? error)
          onMessages([])
        }
      })
  }

  getFirebase()
    .then(({ db, dbApi }) => {
      if (cancelled) return
      if (typeof dbApi.onSnapshot !== 'function') {
        fallback()
        return
      }
      unsubscribe = dbApi.onSnapshot(
        dbApi.query(dbApi.collection(db, 'threads', threadId, 'messages'), dbApi.limit(80)),
        (snap: any) => {
          if (cancelled) return
          onMessages(
            sortMessages(
              snap.docs.map((entry: any) => ({ id: entry.id, ...entry.data() }) as ChatMessage),
            ),
          )
        },
        (error: unknown) => fallback(error),
      )
    })
    .catch((error) => fallback(error))

  return () => {
    cancelled = true
    try {
      unsubscribe()
    } catch {
      // Ignore a listener that is already closed.
    }
  }
}

export async function postMessage(
  account: Account,
  threadId: string,
  text: string,
): Promise<void> {
  const clean = text.trim()
  if (!clean) return
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const createdAt = new Date().toISOString()
  await dbApi.addDoc(dbApi.collection(db, 'threads', threadId, 'messages'), {
    senderUid: account.uid,
    senderName: account.name,
    text: clean,
    createdAt,
  })
  await dbApi.updateDoc(dbApi.doc(db, 'threads', threadId), {
    lastMessage: clean,
    lastMessageAt: createdAt,
    lastSenderUid: account.uid,
  })
}

export async function publishCompletion(
  account: Account | undefined,
  input: CompletionPublishInput,
  id?: string,
): Promise<void> {
  if (!account) return
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const payload = {
    uid: account.uid,
    name: account.name,
    avatarColor: input.avatarColor,
    photoURL: account.photoURL ?? null,
    questId: input.questId,
    questTitle: input.questTitle,
    questCategory: input.questCategory,
    questXp: input.questXp,
    note: input.note ?? null,
    completedAt: new Date().toISOString(),
  }
  if (id) {
    await dbApi.setDoc(dbApi.doc(db, 'completions', id), payload)
  } else {
    await dbApi.addDoc(dbApi.collection(db, 'completions'), payload)
  }
}

export async function setPostReaction(
  account: Account,
  postId: string,
  reaction: ReactionKind | null,
): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const ref = dbApi.doc(db, 'reactions', `${postId}__${account.uid}`)
  if (!reaction) {
    await dbApi.deleteDoc(ref)
    return
  }
  await dbApi.setDoc(ref, {
    postId,
    uid: account.uid,
    reaction,
    updatedAt: new Date().toISOString(),
  })
}

export async function savePostComment(
  account: Account,
  postId: string,
  text: string,
  avatarColor: string,
): Promise<void> {
  const clean = text.trim()
  if (!clean) return
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.setDoc(dbApi.doc(db, 'comments', `${postId}__${account.uid}`), {
    postId,
    uid: account.uid,
    name: account.name,
    avatarColor,
    text: clean,
    createdAt: new Date().toISOString(),
  })
}

export async function deletePostComment(account: Account, postId: string): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.deleteDoc(dbApi.doc(db, 'comments', `${postId}__${account.uid}`))
}

export async function recordDuoProgress(
  account: Account,
  invite: ChallengeInvite,
): Promise<void> {
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.setDoc(dbApi.doc(db, 'duoProgress', `${invite.id}__${account.uid}`), {
    inviteId: invite.id,
    uid: account.uid,
    questId: invite.questId,
    questTitle: invite.questTitle,
    completedAt: new Date().toISOString(),
  })
}
