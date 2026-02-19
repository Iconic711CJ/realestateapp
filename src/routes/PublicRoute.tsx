import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/lib/constants'

interface PublicRouteProps {
    children: React.ReactNode
}

export function PublicRoute({ children }: PublicRouteProps) {
    const { session, isInitialized } = useAuthStore()

    if (!isInitialized) {
        return null
    }

    if (session) {
        return <Navigate to={ROUTES.HOME} replace />
    }

    return <>{children}</>
}
