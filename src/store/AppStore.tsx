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
import { SEED_QUESTS } from '../data/quests'
import { getLevelInfo } from '../lib/levels'
import type {
  Account,
  ActiveQuest,
  AppState,
  CompletionInput,
  CompletionResult,
  InterestId,
  MotivationId,
  Profile,
  Quest,
  SavedDiscoverFilter,
} from '../types'

const STATE_VERSION = 2
const GUEST_STORAGE_KEY = 'elsewhere.state.v2.guest'
const ACCOUNT_STORAGE_PREFIX = 'elsewhere.state.v2.account.'
const LEGACY_STORAGE_KEYS = ['elsewhere.state.v1', 'elsewhere.social.v1']
const DEFAULT_PROFILE_NAME = 'Wanderer'
const DEFAULT_AVATAR_COLOR = '#6f8f74'

function createInitialState(): AppState {
  // A brand-new journal is genuinely empty. The shared quest catalogue is
  // content, not progress, so it is never written into a person's state.
  return {
    version: STATE_VERSION,
    hasOnboarded: false,
    profile: { name: DEFAULT_PROFILE_NAME, avatarColor: DEFAULT_AVATAR_COLOR },
    interests: [],
    motivations: [],
    savedQuestIds: [],
    activeQuests: [],
    completions: [],
    createdQuests: [],
    skippedQuestIds: [],
    achievements: {},
    savedDiscoverFilters: [],
  }
}

function storageKeyFor(account?: Account): string {
  return account ? `${ACCOUNT_STORAGE_PREFIX}${account.uid}` : GUEST_STORAGE_KEY
}

function normalizeState(parsed: Partial<AppState>): AppState {
  const initial = createInitialState()
  return {
    ...initial,
    ...parsed,
    version: STATE_VERSION,
    hasOnboarded: Boolean(parsed.hasOnboarded),
    profile: { ...initial.profile, ...parsed.profile },
    interests: parsed.interests ?? [],
    motivations: parsed.motivations ?? [],
    savedQuestIds: parsed.savedQuestIds ?? [],
    activeQuests: (parsed.activeQuests ?? []).map((active) => ({
      ...active,
      customSteps: active.customSteps ?? [],
      doneStepIds: active.doneStepIds ?? [],
    })),
    completions: parsed.completions ?? [],
    createdQuests: parsed.createdQuests ?? [],
    skippedQuestIds: parsed.skippedQuestIds ?? [],
    achievements: parsed.achievements ?? {},
    savedDiscoverFilters: Array.isArray(parsed.savedDiscoverFilters)
      ? parsed.savedDiscoverFilters
      : [],
  }
}

function readScopedState(account?: Account): AppState | null {
  try {
    const raw = localStorage.getItem(storageKeyFor(account))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (parsed.version !== STATE_VERSION) return null
    const normalized = normalizeState(parsed)
    return account ? { ...normalized, account } : { ...normalized, account: undefined }
  } catch {
    return null
  }
}

function loadState(account?: Account): AppState {
  const stored = readScopedState(account)
  const base = stored ?? createInitialState()
  return account ? { ...base, account } : { ...base, account: undefined }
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
  addActiveStep: (questId: string, text: string) => void
  toggleActiveStep: (questId: string, stepId: string) => void
  abandonQuest: (questId: string) => void
  skipQuest: (questId: string) => void
  clearSkippedQuests: () => void
  saveDiscoverFilter: (filter: { category: InterestId | 'all'; query: string }) => void
  removeDiscoverFilter: (filterId: string) => void
  completeQuest: (input: CompletionInput) => CompletionResult
  createQuest: (input: CreateQuestInput) => Quest
  deleteCreatedQuest: (questId: string) => void
  updateProfile: (profile: Partial<Profile>) => void
  updateInterests: (interests: InterestId[]) => void
  linkAccount: (account: Account) => void
  unlinkAccount: () => void
  resetProgress: () => void
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const stateRef = useRef(state)
  stateRef.current = state

  // The previous release shipped a demo journal. Clear its keys once so no
  // seeded progress can leak into a real account or a fresh install.
  useEffect(() => {
    for (const key of LEGACY_STORAGE_KEYS) {
      try {
        localStorage.removeItem(key)
      } catch {
        // Ignore storage errors while tidying up.
      }
    }
  }, [])

  useEffect(() => {
    try {
      // Progress is scoped to the signed-in account so two Google accounts on
      // the same device never share a journal. Signed-out use gets its own key.
      localStorage.setItem(storageKeyFor(state.account), JSON.stringify(state))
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

  const addActiveStep = useCallback(
    (questId: string, text: string) => {
      const clean = text.trim()
      if (!clean) return
      commit((current) => ({
        ...current,
        activeQuests: current.activeQuests.map((active) =>
          active.questId === questId
            ? {
                ...active,
                customSteps: [
                  ...(active.customSteps ?? []),
                  {
                    id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    text: clean,
                  },
                ],
              }
            : active,
        ),
      }))
    },
    [commit],
  )

  const toggleActiveStep = useCallback(
    (questId: string, stepId: string) => {
      commit((current) => ({
        ...current,
        activeQuests: current.activeQuests.map((active) => {
          if (active.questId !== questId) return active
          const done = active.doneStepIds ?? []
          return {
            ...active,
            doneStepIds: done.includes(stepId)
              ? done.filter((id) => id !== stepId)
              : [...done, stepId],
          }
        }),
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

  const saveDiscoverFilter = useCallback(
    (filter: { category: InterestId | 'all'; query: string }) => {
      const query = filter.query.trim()
      if (filter.category === 'all' && !query) return
      commit((current) => {
        const exists = current.savedDiscoverFilters.some(
          (saved) =>
            saved.category === filter.category &&
            saved.query.toLowerCase() === query.toLowerCase(),
        )
        if (exists) return current
        const saved: SavedDiscoverFilter = {
          id: `filter-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          category: filter.category,
          query,
          createdAt: new Date().toISOString(),
        }
        return {
          ...current,
          savedDiscoverFilters: [saved, ...current.savedDiscoverFilters].slice(0, 12),
        }
      })
    },
    [commit],
  )

  const removeDiscoverFilter = useCallback(
    (filterId: string) => {
      commit((current) => ({
        ...current,
        savedDiscoverFilters: current.savedDiscoverFilters.filter(
          (saved) => saved.id !== filterId,
        ),
      }))
    },
    [commit],
  )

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

  const linkAccount = useCallback((account: Account) => {
    const stored = readScopedState(account)
    setState((current) => {
      // Re-auth callbacks for the same person should refresh the profile
      // details without discarding progress that is still being written.
      if (current.account?.uid === account.uid) {
        return { ...current, account }
      }
      if (stored) {
        return { ...stored, account }
      }

      // A first-time account starts at zero. Onboarding choices already made on
      // this device are carried over so the person is not asked twice.
      const base = createInitialState()
      const inheritOnboarding = !current.account ? current : null
      return {
        ...base,
        account,
        hasOnboarded: inheritOnboarding?.hasOnboarded ?? false,
        interests: inheritOnboarding?.interests ?? [],
        motivations: inheritOnboarding?.motivations ?? [],
        profile: {
          name: account.name || base.profile.name,
          avatarColor: current.profile.avatarColor || base.profile.avatarColor,
        },
      }
    })
  }, [])

  const unlinkAccount = useCallback(() => {
    setState((current) => {
      const guest = readScopedState()
      if (guest?.hasOnboarded) return guest
      if (current.hasOnboarded) {
        // Signing out should not drop the person back into onboarding. Keep the
        // device-level choices, but start a clean signed-out journal.
        const base = createInitialState()
        return {
          ...base,
          hasOnboarded: true,
          interests: current.interests,
          motivations: current.motivations,
          profile: { ...base.profile, avatarColor: current.profile.avatarColor },
        }
      }
      return guest ?? createInitialState()
    })
  }, [])

  const resetProgress = useCallback(() => {
    commit((current) => ({
      ...current,
      savedQuestIds: [],
      activeQuests: [],
      completions: [],
      createdQuests: [],
      skippedQuestIds: [],
      achievements: {},
    }))
  }, [commit])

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
      addActiveStep,
      toggleActiveStep,
      abandonQuest,
      skipQuest,
      clearSkippedQuests,
      saveDiscoverFilter,
      removeDiscoverFilter,
      completeQuest,
      createQuest,
      deleteCreatedQuest,
      updateProfile,
      updateInterests,
      linkAccount,
      unlinkAccount,
      resetProgress,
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
      addActiveStep,
      toggleActiveStep,
      abandonQuest,
      skipQuest,
      clearSkippedQuests,
      saveDiscoverFilter,
      removeDiscoverFilter,
      completeQuest,
      createQuest,
      deleteCreatedQuest,
      updateProfile,
      updateInterests,
      linkAccount,
      unlinkAccount,
      resetProgress,
    ],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore(): AppStoreContextValue {
  const context = useContext(AppStoreContext)
  if (!context) throw new Error('useAppStore must be used inside AppStoreProvider')
  return context
}
