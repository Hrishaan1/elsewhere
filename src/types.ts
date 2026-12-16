export type InterestId =
  | 'exploration'
  | 'food'
  | 'technology'
  | 'science'
  | 'art'
  | 'music'
  | 'photography'
  | 'nature'
  | 'sports'
  | 'learning'
  | 'history'
  | 'social'

export type MotivationId = 'loved' | 'curious' | 'wildcard'

export type Difficulty = 'Easy' | 'Medium' | 'Bold'

export type Cost = 'Free' | 'Low' | 'Treat'

export type Setting = 'At home' | 'Out & about' | 'Either'

export type Company = 'Solo' | 'With others' | 'Either'

export type Mood = 'spark' | 'worth-it' | 'not-for-me'

export interface Quest {
  id: string
  title: string
  description: string
  category: InterestId
  difficulty: Difficulty
  duration: number
  cost: Cost
  xp: number
  setting: Setting
  company: Company
  steps: string[]
  tips: string[]
  featured?: boolean
  isCreated?: boolean
  createdAt?: string
}

export interface QuestStep {
  id: string
  text: string
}

export interface ActiveQuest {
  questId: string
  acceptedAt: string
  startedAt?: string
  customSteps?: QuestStep[]
  doneStepIds?: string[]
}

export interface SavedDiscoverFilter {
  id: string
  category: InterestId | 'all'
  query: string
  createdAt: string
}

export interface Completion {
  questId: string
  completedAt: string
  mood?: Mood
  note?: string
  evidence?: string
}

export interface Profile {
  name: string
  avatarColor: string
}

export interface Account {
  uid: string
  name: string
  email: string
  photoURL?: string
  provider: 'google'
}

export interface AppState {
  version: number
  hasOnboarded: boolean
  profile: Profile
  account?: Account
  interests: InterestId[]
  motivations: MotivationId[]
  savedQuestIds: string[]
  activeQuests: ActiveQuest[]
  completions: Completion[]
  createdQuests: Quest[]
  skippedQuestIds: string[]
  achievements: Record<string, string>
  savedDiscoverFilters: SavedDiscoverFilter[]
}

export interface CompletionInput {
  questId: string
  mood?: Mood
  note?: string
  evidence?: string
}

export interface CompletionResult {
  xpEarned: number
  previousLevel: number
  newLevel: number
  unlockedAchievementIds: string[]
}
