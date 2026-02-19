import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/lib/constants'

interface ProtectedRouteProps {
    children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { session, isLoading, isInitialized } = useAuthStore()
    const location = useLocation()

    if (!isInitialized || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen" style={{ background: 'rgb(var(--color-bg))' }}>
                <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'rgb(var(--color-primary))', borderTopColor: 'transparent' }} />
            </div>
        )
    }

    if (!session) {
        return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
    }

    return <>{children}</>
}
