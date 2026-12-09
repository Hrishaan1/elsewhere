import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Community } from './screens/Community'
import { CreateQuest } from './screens/CreateQuest'
import { Discover } from './screens/Discover'
import { MyQuests } from './screens/MyQuests'
import { Onboarding } from './screens/Onboarding'
import { Profile } from './screens/Profile'
import { Progress } from './screens/Progress'
import { AppStoreProvider, useAppStore } from './store/AppStore'
import { SocialProvider } from './store/SocialContext'
import { ToastProvider } from './store/ToastContext'
import { UIProvider } from './store/UIContext'

function AppRoutes() {
  const { state } = useAppStore()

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
