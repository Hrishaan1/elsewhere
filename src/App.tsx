import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LogoMark } from './components/Brand'
import { AppShell } from './components/AppShell'
import { Community } from './screens/Community'
import { CreateQuest } from './screens/CreateQuest'
import { Discover } from './screens/Discover'
import { MyQuests } from './screens/MyQuests'
import { Onboarding } from './screens/Onboarding'
import { Profile } from './screens/Profile'
import { Progress } from './screens/Progress'
import { PublicProfile } from './screens/PublicProfile'
import { AppStoreProvider, useAppStore } from './store/AppStore'
import { SocialProvider, useSocial } from './store/SocialContext'
import { ToastProvider } from './store/ToastContext'
import { UIProvider } from './store/UIContext'

function AppLoading() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-cream">
      <LogoMark className="h-11 w-11 animate-pulse" />
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted">Elsewhere</p>
    </div>
  )
}

function AppRoutes() {
  const { state } = useAppStore()
  const { authReady } = useSocial()

  // Wait for Firebase to restore (or rule out) a session so a returning account
  // never flashes onboarding before its own journal is loaded.
  if (!authReady) {
    return <AppLoading />
  }

  if (!state.hasOnboarded) {
    return <Onboarding />
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/discover" element={<Discover />} />
        <Route path="/quests" element={<MyQuests />} />
        <Route path="/create" element={<CreateQuest />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/community" element={<Community />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/people/:uid" element={<PublicProfile />} />
        <Route path="*" element={<Navigate to="/discover" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AppStoreProvider>
      <SocialProvider>
        <ToastProvider>
          <UIProvider>
            <HashRouter>
              <AppRoutes />
            </HashRouter>
          </UIProvider>
        </ToastProvider>
      </SocialProvider>
    </AppStoreProvider>
  )
}
