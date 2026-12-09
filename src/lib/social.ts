import { isFirebaseConfigured } from './firebase'
import { getLevelInfo } from './levels'
import { nameFromEmail } from './utils'
import type { Account, InterestId } from '../types'
import type {
  ChallengeInvite,
  ChatMessage,
  ChatThread,
  FeedCompletion,
  SocialUser,
} from '../types/social'
import {
  DEMO_CURRENT_UID,
  DEMO_FEED,
  DEMO_INITIAL_FOLLOWING,
  DEMO_INITIAL_INVITES,
  DEMO_INITIAL_MESSAGES,
  DEMO_INITIAL_THREADS,
  DEMO_PEOPLE,
} from '../data/socialDemo'

const DEMO_KEY = 'elsewhere.social.v1'
const SDK_VERSION = '12.3.0'
const SDK_BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`

interface DemoState {
  followingIds: string[]
  invites: ChallengeInvite[]
  threads: ChatThread[]
  messages: Record<string, ChatMessage[]>
}

export interface SocialSnapshot {
  people: SocialUser[]
  followingIds: string[]
  feed: FeedCompletion[]
  invites: ChallengeInvite[]
  threads: ChatThread[]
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
  const provider = (user?.providerData ?? []).some(
    (entry: any) => entry?.providerId === 'google.com',
  )
  return {
    uid: String(user?.uid ?? ''),
    email,
    name: nameFromEmail(email, user?.displayName),
    photoURL: user?.photoURL ?? undefined,
    provider: provider || user?.providerId === 'google.com' ? 'google' : 'demo',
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

function readDemo(): DemoState {
  try {
    const raw = localStorage.getItem(DEMO_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoState>
      return {
        followingIds: parsed.followingIds ?? [...DEMO_INITIAL_FOLLOWING],
        invites: parsed.invites ?? [...DEMO_INITIAL_INVITES],
        threads: parsed.threads ?? [...DEMO_INITIAL_THREADS],
        messages: parsed.messages ?? { ...DEMO_INITIAL_MESSAGES },
      }
    }
  } catch {
    // Fall through to the seeded demo state.
  }
  return {
    followingIds: [...DEMO_INITIAL_FOLLOWING],
    invites: [...DEMO_INITIAL_INVITES],
    threads: [...DEMO_INITIAL_THREADS],
    messages: { ...DEMO_INITIAL_MESSAGES },
  }
}

function writeDemo(state: DemoState) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(state))
  } catch {
    // Social interactions still work for the session without storage.
  }
}

export function resetDemoSocial(): void {
  try {
    localStorage.removeItem(DEMO_KEY)
  } catch {
    // Ignore storage errors while resetting.
  }
}

function demoPeopleFor(account: Account): SocialUser[] {
  return DEMO_PEOPLE.filter((person) => person.uid !== account.uid)
}

export async function loadSocialSnapshot(account: Account): Promise<SocialSnapshot> {
  if (account.provider === 'demo') {
    const demo = readDemo()
    return {
      people: demoPeopleFor(account),
      followingIds: demo.followingIds,
      feed: DEMO_FEED.filter((item) => demo.followingIds.includes(item.uid)),
      invites: demo.invites.filter(
        (invite) => invite.toUid === account.uid || invite.fromUid === account.uid,
      ),
      threads: demo.threads.filter((thread) => thread.participantIds.includes(account.uid)),
    }
  }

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
    feed.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
  }

  const [incomingSnap, outgoingSnap] = await Promise.all([
    getDocs(query(collection(db, 'invites'), where('toUid', '==', account.uid), limit(40))),
    getDocs(query(collection(db, 'invites'), where('fromUid', '==', account.uid), limit(40))),
  ])
  const inviteMap = new Map<string, ChallengeInvite>()
  for (const entry of [...incomingSnap.docs, ...outgoingSnap.docs]) {
    inviteMap.set(entry.id, { id: entry.id, ...entry.data() } as ChallengeInvite)
  }
  const invites = [...inviteMap.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  const threadsSnap = await getDocs(
    query(collection(db, 'threads'), where('participantIds', 'array-contains', account.uid), limit(40)),
  )
  const threads = threadsSnap.docs
    .map((entry: any) => ({ id: entry.id, ...entry.data() }) as ChatThread)
    .sort(
      (a: ChatThread, b: ChatThread) =>
        new Date(b.lastMessageAt ?? 0).getTime() - new Date(a.lastMessageAt ?? 0).getTime(),
    )

  return { people, followingIds, feed, invites, threads }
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
  if (account.provider === 'demo') return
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

  if (account.provider === 'demo') {
    return (
      DEMO_PEOPLE.find(
        (person) =>
          person.uid !== account.uid &&
          (person.email.toLowerCase() === normalized ||
            person.name.toLowerCase().includes(normalized)),
      ) ?? null
    )
  }

  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const byEmail = await dbApi.getDocs(
    dbApi.query(
      dbApi.collection(db, 'users'),
      dbApi.where('emailLower', '==', normalized),
      dbApi.limit(1),
    ),
  )
  if (!byEmail.empty) {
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
  if (account.provider === 'demo') {
    const demo = readDemo()
    demo.followingIds = shouldFollow
      ? [...new Set([...demo.followingIds, targetUid])]
      : demo.followingIds.filter((uid) => uid !== targetUid)
    writeDemo(demo)
    return
  }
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
): Promise<void> {
  if (account.provider === 'demo') {
    const demo = readDemo()
    demo.invites.unshift({
      id: `invite-${Date.now()}`,
      fromUid: account.uid,
      fromName: account.name,
      toUid: target.uid,
      toName: target.name,
      questId: quest.id,
      questTitle: quest.title,
      message: message.trim() || undefined,
      status: 'pending',
      createdAt: new Date().toISOString(),
    })
    writeDemo(demo)
    return
  }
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
    status: 'pending',
    createdAt: new Date().toISOString(),
  })
}

export async function respondToChallengeInvite(
  account: Account,
  inviteId: string,
  status: 'accepted' | 'declined',
): Promise<void> {
  if (account.provider === 'demo') {
    const demo = readDemo()
    demo.invites = demo.invites.map((invite) =>
      invite.id === inviteId ? { ...invite, status } : invite,
    )
    writeDemo(demo)
    return
  }
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.updateDoc(dbApi.doc(db, 'invites', inviteId), { status })
}

export async function ensureThread(account: Account, other: SocialUser): Promise<string> {
  if (account.provider === 'demo') {
    const demo = readDemo()
    const existing = demo.threads.find(
      (thread) =>
        thread.participantIds.includes(account.uid) && thread.participantIds.includes(other.uid),
    )
    if (existing) return existing.id
    const id = `thread-${Date.now()}`
    demo.threads.unshift({
      id,
      participantIds: [account.uid, other.uid],
      participantNames: { [account.uid]: account.name, [other.uid]: other.name },
      lastMessageAt: new Date().toISOString(),
    })
    demo.messages[id] = []
    writeDemo(demo)
    return id
  }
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

export async function loadMessages(account: Account, threadId: string): Promise<ChatMessage[]> {
  if (account.provider === 'demo') {
    return readDemo().messages[threadId] ?? []
  }
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  const snap = await dbApi.getDocs(
    dbApi.query(dbApi.collection(db, 'threads', threadId, 'messages'), dbApi.limit(80)),
  )
  return snap.docs
    .map((entry: any) => ({ id: entry.id, ...entry.data() }) as ChatMessage)
    .sort(
      (a: ChatMessage, b: ChatMessage) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
}

export async function postMessage(
  account: Account,
  threadId: string,
  text: string,
): Promise<void> {
  const clean = text.trim()
  if (!clean) return
  if (account.provider === 'demo') {
    const demo = readDemo()
    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderUid: account.uid,
      senderName: account.name,
      text: clean,
      createdAt: new Date().toISOString(),
    }
    demo.messages[threadId] = [...(demo.messages[threadId] ?? []), message]
    demo.threads = demo.threads.map((thread) =>
      thread.id === threadId
        ? { ...thread, lastMessage: clean, lastMessageAt: message.createdAt }
        : thread,
    )
    writeDemo(demo)
    return
  }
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
  })
}

export async function publishCompletion(
  account: Account | undefined,
  input: {
    questId: string
    questTitle: string
    questCategory: InterestId
    questXp: number
    note?: string
    avatarColor: string
  },
): Promise<void> {
  if (!account || account.provider === 'demo') return
  const bundle = await getFirebase()
  const { db, dbApi } = bundle
  await dbApi.addDoc(dbApi.collection(db, 'completions'), {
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
  })
}

export function demoAccount(email = 'maya.chen@elsewhere.app'): Account {
  return {
    uid: DEMO_CURRENT_UID,
    email,
    name: nameFromEmail(email),
    provider: 'demo',
  }
}
