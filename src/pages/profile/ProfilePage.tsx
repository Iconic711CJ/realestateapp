import { useAuthStore } from '@/stores/authStore'
import { User, Building2, Settings, CalendarCheck, ChevronRight, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/lib/constants'
import { getInitials } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function ProfilePage() {
    const { profile, logout } = useAuthStore()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        logout()
        toast.success('Logged out')
        navigate(ROUTES.LOGIN, { replace: true })
    }

    const menuItems = [
        { icon: User, label: 'Edit Profile', path: ROUTES.EDIT_PROFILE },
        { icon: CalendarCheck, label: 'My Reservations', path: ROUTES.RESERVATIONS },
        { icon: Settings, label: 'Settings', path: ROUTES.SETTINGS },
        ...(profile?.user_type && ['seller', 'admin', 'super_admin'].includes(profile.user_type)
            ? [{ icon: Building2, label: 'Seller Dashboard', path: ROUTES.SELLER_DASHBOARD }]
            : []),
    ]

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Profile Header */}
            <div className="text-center pt-4">
                <div
                    className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-xl font-bold mb-3"
                    style={{
                        background: profile?.avatar_url ? 'transparent' : 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-secondary)))',
                        color: 'rgb(var(--color-text-inverse))',
                        overflow: 'hidden',
                    }}
                >
                    {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                        getInitials(profile?.full_name || 'U')
                    )}
                </div>
                <h1 className="text-xl font-bold" style={{ color: 'rgb(var(--color-text))' }}>
                    {profile?.full_name || 'User'}
                </h1>
                <p className="text-sm capitalize" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    {profile?.user_type?.replace('_', ' ') || 'Buyer'}
                </p>
                {profile?.verified && (
                    <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-2"
                        style={{ background: 'rgba(var(--color-success), 0.1)', color: 'rgb(var(--color-success))' }}
                    >
                        ✓ Verified
                    </span>
                )}
            </div>

            {/* Menu */}
            <div className="space-y-1">
                {menuItems.map(({ icon: Icon, label, path }) => (
                    <button
                        key={path}
                        onClick={() => navigate(path)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200"
                        style={{ color: 'rgb(var(--color-text))' }}
                    >
                        <Icon size={20} style={{ color: 'rgb(var(--color-text-secondary))' }} />
                        <span className="flex-1 text-left text-sm font-medium">{label}</span>
                        <ChevronRight size={16} style={{ color: 'rgb(var(--color-text-tertiary))' }} />
                    </button>
                ))}
            </div>

            {/* Logout */}
            <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200"
                style={{ color: 'rgb(var(--color-error))' }}
            >
                <LogOut size={20} />
                <span className="text-sm font-medium">Log Out</span>
            </button>
        </div>
    )
}
