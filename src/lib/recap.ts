import { INTEREST_MAP } from '../data/interests'
import type { Completion, InterestId, Quest } from '../types'

export function localDayKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function startOfLocalDay(date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addLocalDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12)
}

export interface StreakInfo {
  current: number
  longest: number
  completedToday: boolean
}

/**
 * Counts consecutive local calendar days with at least one completion.
 * Today is still "in progress", so a streak that includes yesterday but not
 * today is kept alive until the day ends.
 */
export function getStreakInfo(completions: Completion[], now = new Date()): StreakInfo {
  const days = new Set(completions.map((completion) => localDayKey(new Date(completion.completedAt))))
  const today = startOfLocalDay(now)
  const todayKey = localDayKey(today)
  const completedToday = days.has(todayKey)

  let current = 0
  let cursor = addLocalDays(today, completedToday ? 0 : -1)
  while (days.has(localDayKey(cursor))) {
    current += 1
    cursor = addLocalDays(cursor, -1)
  }

  const sorted = [...days].sort()
  let longest = 0
  let run = 0
  let previous: Date | null = null
  for (const key of sorted) {
    const date = new Date(`${key}T12:00:00`)
    if (previous && localDayKey(addLocalDays(previous, 1)) === key) run += 1
    else run = 1
    longest = Math.max(longest, run)
    previous = date
  }

  return { current, longest: Math.max(longest, current), completedToday }
}

export interface WeeklyRecap {
  weekStart: Date
  weekEnd: Date
  questsFinished: number
  xpGained: number
  categories: { id: InterestId; label: string; count: number }[]
}

export function getWeeklyRecap(
  completed: { completion: Completion; quest: Quest }[],
  now = new Date(),
): WeeklyRecap {
  const today = startOfLocalDay(now)
  const daysSinceMonday = (today.getDay() + 6) % 7
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysSinceMonday)
  const weekEnd = new Date(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate() + 6,
    23,
    59,
    59,
    999,
  )
  const entries = completed.filter(({ completion }) => {
    const time = new Date(completion.completedAt).getTime()
    return time >= weekStart.getTime() && time <= weekEnd.getTime()
  })

  const categoryCounts = new Map<InterestId, number>()
  let xpGained = 0
  for (const { quest } of entries) {
    xpGained += quest.xp
    categoryCounts.set(quest.category, (categoryCounts.get(quest.category) ?? 0) + 1)
  }
  const categories = [...categoryCounts.entries()]
    .map(([id, count]) => ({
      id,
      label: INTEREST_MAP[id]?.label ?? id,
      count,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))

  return {
    weekStart,
    weekEnd,
    questsFinished: entries.length,
    xpGained,
    categories,
  }
}

export interface ResurfacedMemory {
  kind: 'anniversary' | 'journal'
  completion: Completion
  quest: Quest
}

/**
 * Finds a past completion worth bringing back. An exact month-and-day
 * anniversary from an earlier year comes first. Otherwise it picks one older
 * journal entry that has a note, mood, or photo, changing with the day.
 */
export function getResurfacedMemory(
  completed: { completion: Completion; quest: Quest }[],
  now = new Date(),
): ResurfacedMemory | null {
  if (completed.length === 0) return null
  const month = now.getMonth()
  const day = now.getDate()
  const year = now.getFullYear()

  const anniversary = completed
    .filter(({ completion }) => {
      const date = new Date(completion.completedAt)
      return date.getFullYear() < year && date.getMonth() === month && date.getDate() === day
    })
    .sort(
      (a, b) =>
        new Date(b.completion.completedAt).getTime() - new Date(a.completion.completedAt).getTime(),
    )[0]
  if (anniversary) return { kind: 'anniversary', ...anniversary }

  const cutoff = now.getTime() - 14 * 86_400_000
  const withStory = completed.filter(({ completion }) => {
    const time = new Date(completion.completedAt).getTime()
    return time < cutoff && Boolean(completion.note?.trim() || completion.mood || completion.evidence)
  })
  if (withStory.length === 0) return null

  let hash = 0
  const seed = localDayKey(now)
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(index)
    hash |= 0
  }
  const picked = withStory[Math.abs(hash) % withStory.length]
  return { kind: 'journal', ...picked }
}
