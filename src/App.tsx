import { BrowserRouter, Routes, Route, NavLink, Navigate, useParams, useNavigate } from 'react-router-dom'
import { QueryProvider } from '@/lib/queryProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { useAuth } from '@/hooks/useAuth'
import { useFetchPercorsi } from '@/hooks/useFetchPercorsi'

import Home from '@/pages/Home'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import RoutesPage from '@/pages/Routes'
import RouteDetail from '@/pages/RouteDetail'
import ActiveRun from '@/pages/ActiveRun'
import PostRunSummary from '@/pages/PostRunSummary'
import Challenges from '@/pages/Challenges'
import Profile from '@/pages/Profile'
import RunHistory from '@/pages/RunHistory'
import MapPage from '@/pages/MapPage'

function ActiveRunPage() {
  const { routeId } = useParams<{ routeId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: routes } = useFetchPercorsi()
  const route = routes?.find((r) => r.id === routeId)

  if (!route || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!route.path) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 p-6 text-center">
        <p className="text-gray-700 font-medium">Percorso non disponibile</p>
        <p className="text-sm text-gray-400">Il tracciato GPS di questo percorso non è ancora stato caricato.</p>
        <button
          type="button"
          className="mt-2 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm min-h-[44px]"
          onClick={() => navigate('/')}
        >
          Torna alla mappa
        </button>
      </div>
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <ActiveRun route={route as any} userId={user.id} onFinish={() => navigate('/')} />
}

function AppLayout() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className={user ? 'pb-20' : ''}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/percorsi" element={<RoutesPage />} />
          <Route path="/percorsi/:id" element={<RouteDetail />} />
          <Route path="/corsa/:routeId" element={<ActiveRunPage />} />
          <Route path="/sfide" element={<Challenges />} />
          <Route path="/profilo" element={<Profile />} />
          <Route path="/storico" element={<RunHistory />} />
          <Route path="/riepilogo" element={<PostRunSummary />} />
        </Route>

        <Route path="/map" element={<MapPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </main>

      {user && (
        <nav
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
            <NavLink to="/" className={({ isActive }) =>
              `flex flex-col items-center justify-center text-xs min-h-[44px] ${isActive ? 'text-gray-900 font-semibold' : 'text-gray-400'}`
            }>
              <span className="text-xl mb-0.5">🗺️</span>
              Mappa
            </NavLink>
            <NavLink to="/percorsi" className={({ isActive }) =>
              `flex flex-col items-center justify-center text-xs min-h-[44px] ${isActive ? 'text-gray-900 font-semibold' : 'text-gray-400'}`
            }>
              <span className="text-xl mb-0.5">🏃</span>
              Percorsi
            </NavLink>
            <NavLink to="/sfide" className={({ isActive }) =>
              `flex flex-col items-center justify-center text-xs min-h-[44px] ${isActive ? 'text-gray-900 font-semibold' : 'text-gray-400'}`
            }>
              <span className="text-xl mb-0.5">🏆</span>
              Sfide
            </NavLink>
            <NavLink to="/profilo" className={({ isActive }) =>
              `flex flex-col items-center justify-center text-xs min-h-[44px] ${isActive ? 'text-gray-900 font-semibold' : 'text-gray-400'}`
            }>
              <span className="text-xl mb-0.5">👤</span>
              Profilo
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  )
}

export default function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </QueryProvider>
  )
}