import {
  Compass,
  Footprints,
  Palette,
  Sparkles,
  UtensilsCrossed,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { InterestId, Quest } from '../types'

export interface AchievementDefinition {
  id: string
  title: string
  description: string
  flavor: string
  icon: LucideIcon
  target: number
  category?: InterestId
  accent: string
  ink: string
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-steps',
    title: 'First Steps',
    description: 'Complete your first quest.',
    flavor: 'The map was always in your hands.',
    icon: Footprints,
    target: 1,
    accent: '#dde7d5',
    ink: '#2d4f37',
  },
  {
    id: 'curious-mind',
    title: 'Curious Mind',
    description: 'Complete five quests.',
    flavor: 'A habit of wondering, well begun.',
    icon: Sparkles,
    target: 5,
    accent: '#ede2c9',
    ink: '#5c4921',
  },
  {
    id: 'explorer',
    title: 'Explorer',
    description: 'Complete five exploration quests.',
    flavor: 'You keep finding the door in the wall.',
    icon: Compass,
    target: 5,
    category: 'exploration',
    accent: '#dce2da',
    ink: '#294337',
  },
  {
    id: 'creative-spark',
    title: 'Creative Spark',
    description: 'Complete five creative quests.',
    flavor: 'A small fire, fed often.',
    icon: Palette,
    target: 5,
    category: 'art',
    accent: '#f2dad1',
    ink: '#6d3a2b',
  },
  {
    id: 'food-for-thought',
    title: 'Food for Thought',
    description: 'Complete four food quests.',
    flavor: 'Every table is a place to begin.',
    icon: UtensilsCrossed,
    target: 4,
    category: 'food',
    accent: '#f1ddcd',
    ink: '#6a3c26',
  },
  {
    id: 'social-butterfly',
    title: 'Better Together',
    description: 'Complete three social quests.',
    flavor: 'The best stories tend to have company.',
    icon: Users,
    target: 3,
    category: 'social',
    accent: '#f0deda',
    ink: '#633c3e',
  },
]

export function achievementProgress(
  achievement: AchievementDefinition,
  quests: Quest[],
  completedQuestIds: string[],
): { current: number; target: number; complete: boolean } {
  const questMap = new Map(quests.map((quest) => [quest.id, quest]))
  const matching = completedQuestIds.filter((id) => {
    const quest = questMap.get(id)
    if (!quest) return false
    return achievement.category ? quest.category === achievement.category : true
  })

  return {
    current: Math.min(matching.length, achievement.target),
    target: achievement.target,
    complete: matching.length >= achievement.target,
  }
}

export function eligibleAchievementIds(quests: Quest[], completedQuestIds: string[]): string[] {
  return ACHIEVEMENTS.filter(
    (achievement) => achievementProgress(achievement, quests, completedQuestIds).complete,
  ).map((achievement) => achievement.id)
}

/**
 * Public profiles only know the shared completions (and their categories),
 * not the full local quest records. This derives earned achievements from
 * those categories so their badge display matches their shared stats.
 */
export function achievementIdsFromCompletions(
  completions: Array<{ questCategory: InterestId }>,
): string[] {
  return ACHIEVEMENTS.filter((achievement) => {
    const matching = completions.filter(
      (completion) => !achievement.category || completion.questCategory === achievement.category,
    )
    return matching.length >= achievement.target
  }).map((achievement) => achievement.id)
}
