import type { ChallengeInvite, ChatMessage, ChatThread, FeedCompletion, SocialUser } from '../types/social'

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString()
}

export const DEMO_CURRENT_UID = 'demo-maya'

export const DEMO_PEOPLE: SocialUser[] = [
  {
    uid: 'noor',
    name: 'Noor Haddad',
    email: 'noor.haddad@elsewhere.app',
    avatarColor: '#c4765b',
    level: 6,
    totalXp: 1420,
    interests: ['exploration', 'food', 'history'],
    followingCount: 14,
    followerCount: 22,
    createdAt: hoursAgo(24 * 90),
  },
  {
    uid: 'elias',
    name: 'Elias Park',
    email: 'elias.park@elsewhere.app',
    avatarColor: '#52777a',
    level: 4,
    totalXp: 810,
    interests: ['art', 'music', 'photography'],
    followingCount: 9,
    followerCount: 17,
    createdAt: hoursAgo(24 * 70),
  },
  {
    uid: 'june',
    name: 'June Okafor',
    email: 'june.okafor@elsewhere.app',
    avatarColor: '#6f8f74',
    level: 3,
    totalXp: 560,
    interests: ['nature', 'science', 'learning'],
    followingCount: 11,
    followerCount: 12,
    createdAt: hoursAgo(24 * 45),
  },
  {
    uid: 'sam',
    name: 'Sam Rivera',
    email: 'sam.rivera@elsewhere.app',
    avatarColor: '#b28f5d',
    level: 2,
    totalXp: 260,
    interests: ['sports', 'social', 'technology'],
    followingCount: 6,
    followerCount: 8,
    createdAt: hoursAgo(24 * 21),
  },
  {
    uid: 'priya',
    name: 'Priya Nair',
    email: 'priya.nair@elsewhere.app',
    avatarColor: '#7e6f89',
    level: 5,
    totalXp: 1050,
    interests: ['food', 'learning', 'history'],
    followingCount: 18,
    followerCount: 15,
    createdAt: hoursAgo(24 * 120),
  },
]

export const DEMO_FEED: FeedCompletion[] = [
  {
    id: 'feed-noor-museum',
    uid: 'noor',
    name: 'Noor Haddad',
    avatarColor: '#c4765b',
    questId: 'q-museum',
    questTitle: 'The unfamiliar museum',
    questCategory: 'history',
    questXp: 160,
    note: 'The smallest exhibit had the best story — a letter written on the back of a train ticket.',
    completedAt: hoursAgo(3),
  },
  {
    id: 'feed-june-flower',
    uid: 'june',
    name: 'June Okafor',
    avatarColor: '#6f8f74',
    questId: 'q-press-a-flower',
    questTitle: 'Press a small season',
    questCategory: 'nature',
    questXp: 120,
    note: 'Pressed a fern and a maple leaf. Already planning a tiny field guide.',
    completedAt: hoursAgo(27),
  },
  {
    id: 'feed-noor-forage',
    uid: 'noor',
    name: 'Noor Haddad',
    avatarColor: '#c4765b',
    questId: 'q-five-dollar',
    questTitle: 'The five-pound forage',
    questCategory: 'food',
    questXp: 140,
    completedAt: hoursAgo(50),
  },
  {
    id: 'feed-elias-zine',
    uid: 'elias',
    name: 'Elias Park',
    avatarColor: '#52777a',
    questId: 'q-mini-zine',
    questTitle: 'Make a mini zine',
    questCategory: 'art',
    questXp: 150,
    note: 'Eight pages about bus-ride window portraits. Rough, but it exists.',
    completedAt: hoursAgo(76),
  },
  {
    id: 'feed-priya-photo',
    uid: 'priya',
    name: 'Priya Nair',
    avatarColor: '#7e6f89',
    questId: 'q-archive-photo',
    questTitle: 'Then and now',
    questCategory: 'photography',
    questXp: 150,
    note: 'Recreated a photo from when I was seven. Same tree, much taller.',
    completedAt: hoursAgo(100),
  },
]

export const DEMO_INITIAL_FOLLOWING = ['noor', 'june']

export const DEMO_INITIAL_INVITES: ChallengeInvite[] = [
  {
    id: 'invite-noor-forage',
    fromUid: 'noor',
    fromName: 'Noor Haddad',
    toUid: DEMO_CURRENT_UID,
    toName: 'Maya Chen',
    questId: 'q-five-dollar',
    questTitle: 'The five-pound forage',
    message: 'Want to try this on Saturday? I will bring the scoring card.',
    status: 'pending',
    createdAt: hoursAgo(5),
  },
  {
    id: 'invite-elias-sky',
    fromUid: DEMO_CURRENT_UID,
    fromName: 'Maya Chen',
    toUid: 'elias',
    toName: 'Elias Park',
    questId: 'q-cloud-atlas',
    questTitle: 'Read the sky',
    message: 'Read the sky with me this week? I need a second pair of eyes.',
    status: 'pending',
    createdAt: hoursAgo(26),
  },
]

export const DEMO_INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread-noor',
    participantIds: [DEMO_CURRENT_UID, 'noor'],
    participantNames: { [DEMO_CURRENT_UID]: 'Maya Chen', noor: 'Noor Haddad' },
    lastMessage: 'Yes — I just sent you an invite.',
    lastMessageAt: hoursAgo(2),
  },
  {
    id: 'thread-june',
    participantIds: [DEMO_CURRENT_UID, 'june'],
    participantNames: { [DEMO_CURRENT_UID]: 'Maya Chen', june: 'June Okafor' },
    lastMessage: 'Send a photo when it is dry?',
    lastMessageAt: hoursAgo(22),
  },
  {
    id: 'thread-elias',
    participantIds: [DEMO_CURRENT_UID, 'elias'],
    participantNames: { [DEMO_CURRENT_UID]: 'Maya Chen', elias: 'Elias Park' },
    lastMessage: 'That zine sounds great.',
    lastMessageAt: hoursAgo(30),
  },
]

export const DEMO_INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'thread-noor': [
    {
      id: 'msg-noor-1',
      senderUid: 'noor',
      senderName: 'Noor Haddad',
      text: 'That museum quest was so good. The tiny letter exhibit!',
      createdAt: hoursAgo(6),
    },
    {
      id: 'msg-noor-2',
      senderUid: DEMO_CURRENT_UID,
      senderName: 'Maya Chen',
      text: 'Adding it to my list. Want to do the food forage next week?',
      createdAt: hoursAgo(4),
    },
    {
      id: 'msg-noor-3',
      senderUid: 'noor',
      senderName: 'Noor Haddad',
      text: 'Yes — I just sent you an invite.',
      createdAt: hoursAgo(2),
    },
  ],
  'thread-june': [
    {
      id: 'msg-june-1',
      senderUid: 'june',
      senderName: 'June Okafor',
      text: 'The flower press turned out better than expected.',
      createdAt: hoursAgo(24),
    },
    {
      id: 'msg-june-2',
      senderUid: DEMO_CURRENT_UID,
      senderName: 'Maya Chen',
      text: 'Send a photo when it is dry?',
      createdAt: hoursAgo(22),
    },
  ],
  'thread-elias': [
    {
      id: 'msg-elias-1',
      senderUid: 'elias',
      senderName: 'Elias Park',
      text: 'That zine sounds great.',
      createdAt: hoursAgo(30),
    },
  ],
}
