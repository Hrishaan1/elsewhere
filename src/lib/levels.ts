export const LEVEL_TITLES = [
  'Wanderer',
  'Wayfinder',
  'Explorer',
  'Pathfinder',
  'Voyager',
  'Trailblazer',
  'Horizon Chaser',
  'Old Soul',
]

export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  return (100 * (level - 1) * level) / 2
}

export interface LevelInfo {
  level: number
  title: string
  currentXp: number
  levelStartXp: number
  nextLevelXp: number
  xpIntoLevel: number
  xpForNextLevel: number
  xpRemaining: number
  progress: number
}

export function getLevelInfo(totalXp: number): LevelInfo {
  let level = 1
  while (totalXp >= xpForLevel(level + 1)) {
    level += 1
  }

  const levelStartXp = xpForLevel(level)
  const nextLevelXp = xpForLevel(level + 1)
  const xpIntoLevel = totalXp - levelStartXp
  const xpForNextLevel = nextLevelXp - levelStartXp

  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    currentXp: totalXp,
    levelStartXp,
    nextLevelXp,
    xpIntoLevel,
    xpForNextLevel,
    xpRemaining: Math.max(0, nextLevelXp - totalXp),
    progress: Math.min(1, xpIntoLevel / xpForNextLevel),
  }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (rest === 0) return `${hours} hr${hours > 1 ? 's' : ''}`
  return `${hours} hr ${rest} min`
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso))
}

export function relativeDate(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 86_400_000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return formatShortDate(iso)
}
