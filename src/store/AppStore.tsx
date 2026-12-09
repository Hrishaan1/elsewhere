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
import { eligibleAchievementIds } from '../data/achievements'
import { SEED_QUESTS, SEEDED_COMPLETION_IDS } from '../data/quests'
import { getLevelInfo } from '../lib/levels'
import type {
  Account,
  ActiveQuest,
  AppState,
  Completion,
  CompletionInput,
  CompletionResult,
  InterestId,
  MotivationId,
  Profile,
  Quest,
} from '../types'

const STORAGE_KEY = 'elsewhere.state.v1'
const STATE_VERSION = 1

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString()
}

function createInitialState(): AppState {
  const completions: Completion[] = SEEDED_COMPLETION_IDS.map((questId, index) => ({
    questId,
    completedAt: daysAgo([2, 5, 9][index] ?? 10),
    mood: index === 1 ? 'spark' : index === 2 ? 'worth-it' : undefined,
    note:
      index === 0
        ? 'The smallest exhibit had the best story — a letter written on the back of a train ticket.'
        : index === 1
          ? 'I had no idea how much texture could change a whole meal.'
          : 'Still thinking about it, which feels like a good sign.',
  }))

  return {
    version: STATE_VERSION,
    hasOnboarded: false,
    profile: {
      name: 'Maya',
      avatarColor: '#6f8f74',
    },
    interests: [],
    motivations: [],
    savedQuestIds: [],
    activeQuests: [],
    completions,
    createdQuests: [],
    skippedQuestIds: [],
    achievements: {
      'first-steps': completions[0]?.completedAt ?? new Date().toISOString(),
    },
  }
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (parsed.version !== STATE_VERSION) return createInitialState()

    const initial = createInitialState()
    return {
      ...initial,
      ...parsed,
      profile: { ...initial.profile, ...parsed.profile },
      achievements: parsed.achievements ?? {},
    }
  } catch {
    return createInitialState()
  }
}

export interface CreateQuestInput {
  title: string
  description: string
  category: InterestId
  difficulty: Quest['difficulty']
  duration: number
  cost: Quest['cost']
  xp: number
}

export function getAllQuests(state: AppState): Quest[] {
  return [...state.createdQuests, ...SEED_QUESTS]
}

export function getQuestById(state: AppState, questId: string): Quest | undefined {
  return getAllQuests(state).find((quest) => quest.id === questId)
}

export function getTotalXp(state: AppState): number {
  const questMap = new Map(getAllQuests(state).map((quest) => [quest.id, quest]))
  return state.completions.reduce((total, completion) => {
    return total + (questMap.get(completion.questId)?.xp ?? 0)
  }, 0)
}

interface AppStoreContextValue {
  state: AppState
  allQuests: Quest[]
  totalXp: number
  levelInfo: ReturnType<typeof getLevelInfo>
  finishOnboarding: (interests: InterestId[], motivations: MotivationId[]) => void
  saveQuest: (questId: string) => void
  removeSavedQuest: (questId: string) => void
  acceptQuest: (questId: string) => void
  startQuest: (questId: string) => void
  abandonQuest: (questId: string) => void
  skipQuest: (questId: string) => void
  clearSkippedQuests: () => void
  completeQuest: (input: CompletionInput) => CompletionResult
  createQuest: (input: CreateQuestInput) => Quest
  deleteCreatedQuest: (questId: string) => void
  updateProfile: (profile: Partial<Profile>) => void
  updateInterests: (interests: InterestId[]) => void
  linkAccount: (account: Account, options?: { setName?: boolean }) => void
  unlinkAccount: () => void
  resetDemo: () => void
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // A full browser storage should never prevent the app from working.
      console.warn('Elsewhere could not save to local storage.')
    }
  }, [state])

  const commit = useCallback((updater: (current: AppState) => AppState) => {
    setState((current) => {
      const next = updater(current)
      stateRef.current = next
      return next
    })
  }, [])

  const finishOnboarding = useCallback(
    (interests: InterestId[], motivations: MotivationId[]) => {
      commit((current) => {
        const next = {
          ...current,
          hasOnboarded: true,
          interests,
          motivations,
        }
        const newlyEligible = eligibleAchievementIds(
          getAllQuests(next),
          next.completions.map((completion) => completion.questId),
        )
        const achievements = { ...next.achievements }
        for (const id of newlyEligible) {
          if (!achievements[id]) achievements[id] = new Date().toISOString()
        }
        return { ...next, achievements }
      })
    },
    [commit],
  )

  const saveQuest = useCallback(
    (questId: string) => {
      commit((current) => {
        if (
          current.savedQuestIds.includes(questId) ||
          current.completions.some((completion) => completion.questId === questId)
        ) {
          return current
        }
        return {
          ...current,
          savedQuestIds: [questId, ...current.savedQuestIds],
          skippedQuestIds: current.skippedQuestIds.filter((id) => id !== questId),
        }
      })
    },
    [commit],
  )

  const removeSavedQuest = useCallback(
    (questId: string) => {
      commit((current) => ({
        ...current,
        savedQuestIds: current.savedQuestIds.filter((id) => id !== questId),
      }))
    },
    [commit],
  )

  const acceptQuest = useCallback(
    (questId: string) => {
      commit((current) => {
        if (
          current.completions.some((completion) => completion.questId === questId) ||
          current.activeQuests.some((active) => active.questId === questId)
        ) {
          return current
        }
        const activeQuest: ActiveQuest = {
          questId,
          acceptedAt: new Date().toISOString(),
        }
        return {
          ...current,
          savedQuestIds: current.savedQuestIds.filter((id) => id !== questId),
          activeQuests: [activeQuest, ...current.activeQuests],
          skippedQuestIds: current.skippedQuestIds.filter((id) => id !== questId),
        }
      })
    },
    [commit],
  )

  const startQuest = useCallback(
    (questId: string) => {
      commit((current) => ({
        ...current,
        activeQuests: current.activeQuests.map((active) =>
          active.questId === questId && !active.startedAt
            ? { ...active, startedAt: new Date().toISOString() }
            : active,
        ),
      }))
    },
    [commit],
  )

  const abandonQuest = useCallback(
    (questId: string) => {
      commit((current) => ({
        ...current,
        activeQuests: current.activeQuests.filter((active) => active.questId !== questId),
      }))
    },
    [commit],
  )

  const skipQuest = useCallback(
    (questId: string) => {
      commit((current) => {
        if (current.skippedQuestIds.includes(questId)) return current
        return {
          ...current,
          skippedQuestIds: [questId, ...current.skippedQuestIds],
        }
      })
    },
    [commit],
  )

  const clearSkippedQuests = useCallback(() => {
    commit((current) => ({ ...current, skippedQuestIds: [] }))
  }, [commit])

  const completeQuest = useCallback(
    (input: CompletionInput): CompletionResult => {
      const current = stateRef.current
      const quest = getQuestById(current, input.questId)
      const emptyResult: CompletionResult = {
        xpEarned: 0,
        previousLevel: getLevelInfo(getTotalXp(current)).level,
        newLevel: getLevelInfo(getTotalXp(current)).level,
        unlockedAchievementIds: [],
      }
      if (!quest || current.completions.some((completion) => completion.questId === input.questId)) {
        return emptyResult
      }

      const completedAt = new Date().toISOString()
      const previousXp = getTotalXp(current)
      const previousLevel = getLevelInfo(previousXp).level
      const completions = [{ ...input, completedAt }, ...current.completions]
      const allQuests = getAllQuests(current)
      const eligible = eligibleAchievementIds(
        allQuests,
        completions.map((completion) => completion.questId),
      )
      const achievements = { ...current.achievements }
      const unlockedAchievementIds = eligible.filter((id) => !achievements[id])
      for (const id of unlockedAchievementIds) achievements[id] = completedAt

      const next: AppState = {
        ...current,
        completions,
        savedQuestIds: current.savedQuestIds.filter((id) => id !== input.questId),
        activeQuests: current.activeQuests.filter((active) => active.questId !== input.questId),
        achievements,
      }
      setState(next)
      stateRef.current = next
      const newXp = getTotalXp(next)
      return {
        xpEarned: quest.xp,
        previousLevel,
        newLevel: getLevelInfo(newXp).level,
        unlockedAchievementIds,
      }
    },
    [],
  )

  const createQuest = useCallback(
    (input: CreateQuestInput): Quest => {
      const id = `created-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const quest: Quest = {
        ...input,
        id,
        setting: 'Either',
        company: 'Either',
        isCreated: true,
        createdAt: new Date().toISOString(),
        steps: [
          'Take a minute to make a simple plan.',
          'Go do the thing — at your own pace.',
          'Notice one detail you want to remember.',
        ],
        tips: [
          'There is no wrong way to do this. Make it yours.',
          'Invite someone along if it would make it more fun.',
        ],
      }
      commit((current) => ({
        ...current,
        createdQuests: [quest, ...current.createdQuests],
      }))
      return quest
    },
    [commit],
  )

  const deleteCreatedQuest = useCallback(
    (questId: string) => {
      commit((current) => ({
        ...current,
        createdQuests: current.createdQuests.filter((quest) => quest.id !== questId),
        savedQuestIds: current.savedQuestIds.filter((id) => id !== questId),
        activeQuests: current.activeQuests.filter((active) => active.questId !== questId),
        completions: current.completions.filter((completion) => completion.questId !== questId),
        skippedQuestIds: current.skippedQuestIds.filter((id) => id !== questId),
      }))
    },
    [commit],
  )

  const updateProfile = useCallback(
    (profile: Partial<Profile>) => {
      commit((current) => ({
        ...current,
        profile: { ...current.profile, ...profile },
      }))
    },
    [commit],
  )

  const updateInterests = useCallback(
    (interests: InterestId[]) => {
      commit((current) => ({ ...current, interests }))
    },
    [commit],
  )

  const linkAccount = useCallback(
    (account: Account, options?: { setName?: boolean }) => {
      commit((current) => ({
        ...current,
        account,
        profile: options?.setName
          ? { ...current.profile, name: account.name }
          : current.profile,
      }))
    },
    [commit],
  )

  const unlinkAccount = useCallback(() => {
    commit((current) => {
      const { account: _account, ...rest } = current
      return rest
    })
  }, [commit])

  const resetDemo = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors while resetting.
    }
    const next = createInitialState()
    setState(next)
    stateRef.current = next
  }, [])

  const allQuests = useMemo(() => getAllQuests(state), [state])
  const totalXp = useMemo(() => getTotalXp(state), [state])
  const levelInfo = useMemo(() => getLevelInfo(totalXp), [totalXp])

  const value = useMemo<AppStoreContextValue>(
    () => ({
      state,
      allQuests,
      totalXp,
      levelInfo,
      finishOnboarding,
      saveQuest,
      removeSavedQuest,
      acceptQuest,
      startQuest,
      abandonQuest,
      skipQuest,
      clearSkippedQuests,
      completeQuest,
      createQuest,
      deleteCreatedQuest,
      updateProfile,
      updateInterests,
      linkAccount,
      unlinkAccount,
      resetDemo,
    }),
    [
      state,
      allQuests,
      totalXp,
      levelInfo,
      finishOnboarding,
      saveQuest,
      removeSavedQuest,
      acceptQuest,
      startQuest,
      abandonQuest,
      skipQuest,
      clearSkippedQuests,
      completeQuest,
      createQuest,
      deleteCreatedQuest,
      updateProfile,
      updateInterests,
      linkAccount,
      unlinkAccount,
      resetDemo,
    ],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore(): AppStoreContextValue {
  const context = useContext(AppStoreContext)
  if (!context) throw new Error('useAppStore must be used inside AppStoreProvider')
  return context
}
