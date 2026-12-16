import type { InterestId } from '../types'

export interface CompletionPublishInput {
  questId: string
  questTitle: string
  questCategory: InterestId
  questXp: number
  note?: string
  avatarColor: string
}

export interface QueuedCompletion {
  id: string
  uid: string
  input: CompletionPublishInput
  createdAt: string
}

const QUEUE_PREFIX = 'elsewhere.offline.v1.'

function queueKey(uid: string): string {
  return `${QUEUE_PREFIX}${uid}`
}

export function readOfflineQueue(uid: string): QueuedCompletion[] {
  if (!uid) return []
  try {
    const raw = localStorage.getItem(queueKey(uid))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as QueuedCompletion[]) : []
  } catch {
    return []
  }
}

function writeOfflineQueue(uid: string, items: QueuedCompletion[]): void {
  try {
    localStorage.setItem(queueKey(uid), JSON.stringify(items))
  } catch {
    // Storage may be full or blocked; the local journal still has the quest.
  }
}

export function enqueueCompletion(uid: string, input: CompletionPublishInput): QueuedCompletion {
  const item: QueuedCompletion = {
    id: `completion-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    uid,
    input,
    createdAt: new Date().toISOString(),
  }
  const next = [...readOfflineQueue(uid), item]
  writeOfflineQueue(uid, next)
  return item
}

export function removeQueuedCompletion(uid: string, id: string): QueuedCompletion[] {
  const next = readOfflineQueue(uid).filter((item) => item.id !== id)
  writeOfflineQueue(uid, next)
  return next
}
