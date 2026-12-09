import type { InterestId } from '../types'

export interface SocialUser {
  uid: string
  name: string
  email: string
  photoURL?: string
  avatarColor: string
  level: number
  totalXp: number
  interests: InterestId[]
  followingCount?: number
  followerCount?: number
  createdAt: string
}

export interface FeedCompletion {
  id: string
  uid: string
  name: string
  avatarColor: string
  photoURL?: string
  questId: string
  questTitle: string
  questCategory: InterestId
  questXp: number
  note?: string
  completedAt: string
}

export interface ChallengeInvite {
  id: string
  fromUid: string
  fromName: string
  toUid: string
  toName: string
  questId: string
  questTitle: string
  message?: string
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
}

export interface ChatMessage {
  id: string
  senderUid: string
  senderName: string
  text: string
  createdAt: string
}

export interface ChatThread {
  id: string
  participantIds: string[]
  participantNames: Record<string, string>
  lastMessage?: string
  lastMessageAt?: string
}
