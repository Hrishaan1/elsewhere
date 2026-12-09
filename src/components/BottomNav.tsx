import { Bookmark, Compass, Plus, TrendingUp, UserRound, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/quests', label: 'My Quests', icon: Bookmark },
  { to: '/create', label: 'Create', icon: Plus },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <div className="flex items-stretch gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isCreate = item.to === '/create'
          return (
            <NavLink key={item.to} to={item.to} className="nav-item" aria-label={item.label}>
              {({ isActive }) => (
                <>
                  <span
                    className={
                      isCreate
                        ? `nav-icon flex h-6 w-6 items-center justify-center rounded-full ${
                            isActive ? 'bg-cream/15' : 'bg-sage-soft'
                          }`
                        : 'nav-icon'
                    }
                  >
                    <Icon
                      size={isCreate ? 16 : 19}
                      strokeWidth={isCreate ? 2.5 : isActive ? 2.1 : 1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
