import { Navigate, Outlet } from 'react-router-dom'
import { useUserStore } from '@/stores/userStore'

export function ProtectedRoute() {
  const { user, isLoading } = useUserStore()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}