import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AmbientField } from './AmbientField'
import { BottomNav } from './BottomNav'
import { CompletionModal } from './CompletionModal'
import { QuestDetailModal } from './QuestDetailModal'
import { ShareCardModal } from './ShareCardModal'

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])
  return null
}

export function AppShell() {
  const location = useLocation()

  return (
    <div className="app-shell">
      <AmbientField />
      <ScrollToTop />
      <main className="page-wrap">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <BottomNav />
      <QuestDetailModal />
      <CompletionModal />
      <ShareCardModal />
    </div>
  )
}
