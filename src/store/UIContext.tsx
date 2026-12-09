import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

interface UIContextValue {
  detailQuestId: string | null
  completionQuestId: string | null
  openQuest: (questId: string) => void
  closeQuest: () => void
  openCompletion: (questId: string) => void
  closeCompletion: () => void
}

const UIContext = createContext<UIContextValue | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [detailQuestId, setDetailQuestId] = useState<string | null>(null)
  const [completionQuestId, setCompletionQuestId] = useState<string | null>(null)

  const openQuest = useCallback((questId: string) => {
    setDetailQuestId(questId)
  }, [])

  const closeQuest = useCallback(() => {
    setDetailQuestId(null)
  }, [])

  const openCompletion = useCallback((questId: string) => {
    setDetailQuestId(null)
    setCompletionQuestId(questId)
  }, [])

  const closeCompletion = useCallback(() => {
    setCompletionQuestId(null)
  }, [])

  const value = useMemo(
    () => ({
      detailQuestId,
      completionQuestId,
      openQuest,
      closeQuest,
      openCompletion,
      closeCompletion,
    }),
    [detailQuestId, completionQuestId, openQuest, closeQuest, openCompletion, closeCompletion],
  )

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export function useUI(): UIContextValue {
  const context = useContext(UIContext)
  if (!context) throw new Error('useUI must be used inside UIProvider')
  return context
}
