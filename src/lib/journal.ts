import { INTEREST_MAP } from '../data/interests'
import { formatDate } from './levels'
import type { AppState, Mood, Quest } from '../types'

export const MOOD_TEXT: Record<Mood, string> = {
  spark: 'A spark',
  'worth-it': 'Worth it',
  'not-for-me': 'Not for me',
}

export interface JournalEntry {
  questId: string
  title: string
  category: string
  categoryId: string
  difficulty: string
  xp: number
  completedAt: string
  mood?: Mood
  moodLabel?: string
  note?: string
  photo?: string
}

export function buildJournalEntries(state: AppState, quests: Quest[]): JournalEntry[] {
  const questMap = new Map(quests.map((quest) => [quest.id, quest]))
  return state.completions
    .map((completion) => {
      const quest = questMap.get(completion.questId)
      if (!quest) return null
      const mood = completion.mood
      const entry: JournalEntry = {
        questId: quest.id,
        title: quest.title,
        category: INTEREST_MAP[quest.category]?.label ?? quest.category,
        categoryId: quest.category,
        difficulty: quest.difficulty,
        xp: quest.xp,
        completedAt: completion.completedAt,
        mood,
        moodLabel: mood ? MOOD_TEXT[mood] : undefined,
        note: completion.note?.trim() || undefined,
        photo: completion.evidence,
      }
      return entry
    })
    .filter((entry): entry is JournalEntry => Boolean(entry))
    .sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    )
}

export function buildJournalReadable(entries: JournalEntry[], name: string): string {
  const lines: string[] = [
    'ELSEWHERE JOURNAL',
    `${name} · Exported ${formatDate(new Date().toISOString())}`,
    `${entries.length} ${entries.length === 1 ? 'quest' : 'quests'} completed`,
    '',
  ]
  if (entries.length === 0) {
    lines.push('No completed quests yet. Your first story is waiting.')
    return lines.join('\n')
  }
  entries.forEach((entry, index) => {
    const meta = [
      `Completed: ${formatDate(entry.completedAt)}`,
      `Category: ${entry.category}`,
      entry.moodLabel ? `Mood: ${entry.moodLabel}` : '',
      `XP: ${entry.xp}`,
    ].filter(Boolean)
    lines.push(`${index + 1}. ${entry.title}`)
    lines.push(`   ${meta.join(' · ')}`)
    if (entry.note) lines.push(`   Note: “${entry.note}”`)
    if (entry.photo) lines.push('   Photo: included in the downloaded file')
    lines.push('')
  })
  return lines.join('\n').trimEnd() + '\n'
}

export function buildJournalMarkdown(entries: JournalEntry[], name: string): string {
  const lines: string[] = [
    `# ${name}'s Elsewhere journal`,
    '',
    `Exported ${formatDate(new Date().toISOString())} · ${entries.length} ${
      entries.length === 1 ? 'quest' : 'quests'
    } completed`,
    '',
  ]
  if (entries.length === 0) {
    lines.push('No completed quests yet. Your first story is waiting.')
    return lines.join('\n') + '\n'
  }
  for (const entry of entries) {
    lines.push(`## ${entry.title}`)
    lines.push('')
    lines.push(`- **Completed:** ${formatDate(entry.completedAt)}`)
    lines.push(`- **Category:** ${entry.category}`)
    if (entry.moodLabel) lines.push(`- **Mood:** ${entry.moodLabel}`)
    lines.push(`- **XP:** ${entry.xp}`)
    if (entry.note) {
      lines.push('')
      lines.push(`> ${entry.note.replace(/\n/g, '\n> ')}`)
    }
    if (entry.photo) {
      lines.push('')
      lines.push(`![Photo from ${entry.title.replace(/[\[\]]/g, '')}](${entry.photo})`)
    }
    lines.push('')
  }
  return lines.join('\n').trimEnd() + '\n'
}

export function buildJournalJson(entries: JournalEntry[], name: string): string {
  return JSON.stringify(
    {
      app: 'Elsewhere',
      name,
      exportedAt: new Date().toISOString(),
      completions: entries,
    },
    null,
    2,
  )
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
