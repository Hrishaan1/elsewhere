import { ArrowLeft, Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { PageHeader, SectionHeading } from '../components/PageHeader'
import {
  ProfileAchievementsCard,
  ProfileHero,
  ProfileHistoryCard,
  ProfileInterestsCard,
} from '../components/ProfilePanels'
import { ACHIEVEMENTS, achievementIdsFromCompletions } from '../data/achievements'
import { getLevelInfo } from '../lib/levels'
import type { PublicProfile as PublicProfileData } from '../lib/social'
import { useAppStore } from '../store/AppStore'
import { useSocial } from '../store/SocialContext'
import { useUI } from '../store/UIContext'

function memberSince(iso?: string): string {
  if (!iso) return 'New'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'New'
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
}

export function PublicProfile() {
  const { uid } = useParams<{ uid: string }>()
  const { account, getPublicProfile } = useSocial()
  const { allQuests } = useAppStore()
  const { openQuest } = useUI()

  const [data, setData] = useState<PublicProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isSelf = Boolean(account && uid && account.uid === uid)

  useEffect(() => {
    if (!uid || !account || isSelf) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    setError('')
    setData(null)
    getPublicProfile(uid)
      .then((profile) => {
        if (!active) return
        if (profile) setData(profile)
        else setError('That profile could not be found.')
      })
      .catch(() => {
        if (active) setError('That profile could not be loaded right now.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [account, getPublicProfile, isSelf, uid])

  const questMap = useMemo(() => new Map(allQuests.map((quest) => [quest.id, quest])), [allQuests])
  const totalXp = data?.user.totalXp ?? 0
  const levelInfo = useMemo(() => getLevelInfo(totalXp), [totalXp])
  const unlockedIds = useMemo(
    () => (data ? achievementIdsFromCompletions(data.completions) : []),
    [data],
  )
  const categories = useMemo(
    () => (data ? new Set(data.completions.map((entry) => entry.questCategory)).size : 0),
    [data],
  )
  const quote =
    ACHIEVEMENTS.find((achievement) => unlockedIds.includes(achievement.id))?.flavor ??
    'There is more out there, and they are on their way.'
  const historyItems = useMemo(
    () =>
      (data?.completions ?? []).map((completion) => ({
        id: completion.id,
        questId: completion.questId,
        title: completion.questTitle,
        category: completion.questCategory,
        completedAt: completion.completedAt,
        quest: questMap.get(completion.questId),
      })),
    [data, questMap],
  )

  // Your own card lives at /profile; guests have no public profile to view.
  if (!account) return <Navigate to="/community" replace />
  if (isSelf) return <Navigate to="/profile" replace />

  if (loading) {
    return (
      <div>
        <PageHeader
          eyebrow="People & shared quests"
          title="Profile"
          description="Pulling their trail from the circle."
        />
        <div className="paper-card flex items-center justify-center gap-2 px-5 py-10 text-[12px] text-muted">
          <Loader2 size={16} className="animate-spin" />
          Loading profile…
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div>
        <PageHeader
          eyebrow="People & shared quests"
          title="Profile"
          description="The people you share a circle with."
          action={
            <Link to="/community" className="icon-button" aria-label="Back to community">
              <ArrowLeft size={16} />
            </Link>
          }
        />
        <div className="paper-card px-5 py-8 text-center">
          <h2 className="font-display text-[22px] font-semibold text-forest">
            {error || 'Profile not found'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-[360px] text-[12px] leading-relaxed text-muted">
            This person may not have joined the circle yet, or the link is out of date.
          </p>
          <Link to="/community" className="btn-primary mt-4">
            Back to community
          </Link>
        </div>
      </div>
    )
  }

  const person = data.user

  return (
    <div>
      <PageHeader
        eyebrow="A fellow wanderer"
        title={person.name}
        description="The interests that steer them and the quests they have shared with the circle."
        action={
          <Link to="/community" className="icon-button" aria-label="Back to community">
            <ArrowLeft size={16} />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-9">
        <div>
          <ProfileHero
            name={person.name}
            avatarColor={person.avatarColor || '#6f8f74'}
            levelInfo={levelInfo}
            totalXp={totalXp}
            quests={data.completions.length}
            badges={unlockedIds.length}
            categories={categories}
            quote={quote}
          />

          <ProfileInterestsCard
            interests={person.interests ?? []}
            eyebrow="Their compass"
            title="Interests"
            emptyText="No interests shared yet."
          />

          <ProfileHistoryCard
            items={historyItems}
            eyebrow="A shared record"
            title="Completed history"
            onOpen={(questId) => {
              if (questMap.has(questId)) openQuest(questId)
            }}
            emptyText="No completed quests have been shared with the circle yet."
          />
        </div>

        <div className="space-y-6">
          <section>
            <SectionHeading eyebrow="Their circle" title="In the community" />
            <div className="paper-card p-4">
              <div className="flex items-center gap-3">
                <Avatar name={person.name} color={person.avatarColor || '#6f8f74'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-forest">{person.name}</p>
                  <p className="truncate text-[10.5px] text-muted">
                    Level {levelInfo.level} · {levelInfo.title}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-sage-soft/70 px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-forest/70">
                  Google
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-line border-y border-line py-3 text-center">
                <div>
                  <p className="font-display text-[20px] font-semibold leading-none text-forest">
                    {data.completions.length}
                  </p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
                    Shared
                  </p>
                </div>
                <div>
                  <p className="font-display text-[20px] font-semibold leading-none text-forest">
                    {data.followingCount}
                  </p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
                    Following
                  </p>
                </div>
                <div>
                  <p className="font-display text-[20px] font-semibold leading-none text-forest">
                    {memberSince(person.createdAt)}
                  </p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted">
                    Member
                  </p>
                </div>
              </div>

              <p className="mt-3 rounded-[12px] border border-forest/10 bg-cream/40 px-3 py-2 text-[10.5px] leading-relaxed text-forest/65">
                Only their shared profile and completed quests are visible here. Private notes and
                photos stay on their device.
              </p>
            </div>
          </section>

          <ProfileAchievementsCard unlockedIds={unlockedIds} />
        </div>
      </div>
    </div>
  )
}
