import {
  BookOpen,
  Camera,
  Compass,
  Cpu,
  Dumbbell,
  FlaskConical,
  Landmark,
  Leaf,
  Music2,
  Palette,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import type { InterestId, MotivationId } from '../types'

export interface Interest {
  id: InterestId
  label: string
  description: string
  icon: LucideIcon
  bg: string
  ink: string
  art: string
  artInk: string
  artSoft: string
}

export const INTERESTS: Interest[] = [
  {
    id: 'exploration',
    label: 'Exploration',
    description: 'New corners, near and far',
    icon: Compass,
    bg: '#dde7d5',
    ink: '#2d4f37',
    art: '#a8bda2',
    artInk: '#24402d',
    artSoft: '#dbe5d2',
  },
  {
    id: 'food',
    label: 'Food',
    description: 'Tastes, tables, and making',
    icon: UtensilsCrossed,
    bg: '#f1ddcd',
    ink: '#6a3c26',
    art: '#c27a55',
    artInk: '#4b2919',
    artSoft: '#f2d9c5',
  },
  {
    id: 'technology',
    label: 'Technology',
    description: 'Make, tinker, and build',
    icon: Cpu,
    bg: '#dce3e4',
    ink: '#2e494b',
    art: '#749192',
    artInk: '#1f3536',
    artSoft: '#d9e4e4',
  },
  {
    id: 'science',
    label: 'Science',
    description: 'Ask why, then find out',
    icon: FlaskConical,
    bg: '#d9e6e1',
    ink: '#244c43',
    art: '#609182',
    artInk: '#193a32',
    artSoft: '#d7e8e0',
  },
  {
    id: 'art',
    label: 'Art & Creativity',
    description: 'Make something that did not exist',
    icon: Palette,
    bg: '#f2dad1',
    ink: '#6d3a2b',
    art: '#c4765b',
    artInk: '#4d261b',
    artSoft: '#f3d9ce',
  },
  {
    id: 'music',
    label: 'Music',
    description: 'Listen closer, play louder',
    icon: Music2,
    bg: '#ede2c9',
    ink: '#5c4921',
    art: '#b8964d',
    artInk: '#413312',
    artSoft: '#efe3c6',
  },
  {
    id: 'photography',
    label: 'Photography',
    description: 'Notice what others rush past',
    icon: Camera,
    bg: '#dce2da',
    ink: '#294337',
    art: '#6c8979',
    artInk: '#1d3228',
    artSoft: '#dce5dc',
  },
  {
    id: 'nature',
    label: 'Nature',
    description: 'Outside, or as close as you can get',
    icon: Leaf,
    bg: '#dde7d1',
    ink: '#314c2d',
    art: '#7e9a61',
    artInk: '#24381f',
    artSoft: '#e1ead5',
  },
  {
    id: 'sports',
    label: 'Sports',
    description: 'Move, play, and feel alive',
    icon: Dumbbell,
    bg: '#ead9d3',
    ink: '#603f35',
    art: '#b17b68',
    artInk: '#432a23',
    artSoft: '#eddbd4',
  },
  {
    id: 'learning',
    label: 'Learning',
    description: 'Follow the question',
    icon: BookOpen,
    bg: '#e3e0d6',
    ink: '#3f4338',
    art: '#8a8d76',
    artInk: '#303329',
    artSoft: '#e6e3d8',
  },
  {
    id: 'history',
    label: 'History & Culture',
    description: 'Stories hiding in plain sight',
    icon: Landmark,
    bg: '#ede1ce',
    ink: '#58452b',
    art: '#b28f5d',
    artInk: '#3f301c',
    artSoft: '#eee2cd',
  },
  {
    id: 'social',
    label: 'Social Experiences',
    description: 'Better with other people',
    icon: Users,
    bg: '#f0deda',
    ink: '#633c3e',
    art: '#b77c76',
    artInk: '#48292b',
    artSoft: '#f1dfdb',
  },
]

export const INTEREST_MAP = Object.fromEntries(
  INTERESTS.map((interest) => [interest.id, interest]),
) as Record<InterestId, Interest>

export interface Motivation {
  id: MotivationId
  title: string
  description: string
  icon: LucideIcon
}

export const MOTIVATIONS: Motivation[] = [
  {
    id: 'loved',
    title: 'More of what I love',
    description: 'Familiar things, fresh angles',
    icon: Leaf,
  },
  {
    id: 'curious',
    title: 'Things I want to try',
    description: 'The ideas that keep coming back',
    icon: Compass,
  },
  {
    id: 'wildcard',
    title: 'Total wildcards',
    description: 'Surprise me, within reason',
    icon: Users,
  },
]
