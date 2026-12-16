import { localDayKey } from './recap'
import type { Quest } from '../types'

function dailyHash(input: string): number {
  let hash = 0
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash)
}

/**
 * Picks one uncompleted public quest for the local calendar day. The starting
 * point depends only on the date and the full catalogue, so it stays stable
 * all day. If that quest is already done, the next uncompleted one is used.
 */
export function pickQuestOfTheDay(
  quests: Quest[],
  completedIds: Set<string>,
  now = new Date(),
): Quest | undefined {
  const catalogue = quests
    .filter((quest) => !quest.isCreated)
    .sort((a, b) => a.id.localeCompare(b.id))
  if (catalogue.length === 0) return undefined
  const key = localDayKey(now)
  const start = dailyHash(key) % catalogue.length
  for (let offset = 0; offset < catalogue.length; offset += 1) {
    const candidate = catalogue[(start + offset) % catalogue.length]
    if (!completedIds.has(candidate.id)) return candidate
  }
  return undefined
}
