import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/lib/constants'
import type { UserType } from '@/types/user'

interface RoleRouteProps {
    children: React.ReactNode
    allowedRoles: UserType[]
}

const ROLE_HIERARCHY: Record<UserType, number> = {
    buyer: 0,
    seller: 1,
    admin: 2,
    super_admin: 3,
}

export function RoleRoute({ children, allowedRoles }: RoleRouteProps) {
    const { profile } = useAuthStore()

    if (!profile) {
        return <Navigate to={ROUTES.LOGIN} replace />
    }

    const userRole = profile.user_type
    const hasAccess = allowedRoles.some(
        (role) => ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[role]
    )

    if (!hasAccess) {
        return <Navigate to={ROUTES.UNAUTHORIZED} replace />
    }

    return <>{children}</>
}
