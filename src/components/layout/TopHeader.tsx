import { useNavigate } from 'react-router-dom'
import { Bell, Search, Building2 } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { useIsMobile } from '@/hooks/useIsMobile'
import { getInitials } from '@/lib/utils'

export function TopHeader() {
    const navigate = useNavigate()
    const isMobile = useIsMobile()
    const { profile, session } = useAuthStore()
    const { unreadCount } = useNotificationStore()
    const isAuthenticated = !!session

    return (
        <header
            className="sticky top-0 z-30 glass-premium safe-top w-full"
            style={{
                height: 'var(--header-height)',
            }}
        >
            <div className="grid grid-cols-[auto_1fr_auto] items-center h-full px-6 max-w-7xl mx-auto gap-8">
                {/* Left: Logo (mobile only) */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center shadow-glow">
                        <Building2 size={22} color="white" strokeWidth={2} />
                    </div>
                    {isMobile ? (
                        <span className="font-bold text-xl tracking-tight text-[rgb(var(--color-primary-dark))]">Real<span className="text-[rgb(var(--color-primary-light))]">Estate</span></span>
                    ) : null}
                </div>

                {/* Center: Search (desktop) */}
                {!isMobile && (
                    <div className="flex-1 max-w-xl">
                        <button
                            onClick={() => navigate(ROUTES.SEARCH)}
                            className="w-full flex items-center gap-3 px-6 py-3 rounded-2xl bg-[rgb(var(--color-bg-secondary))] border border-[rgb(var(--color-border))] hover:border-[rgb(var(--color-primary-light))] hover:bg-white transition-all duration-300 shadow-sm hover:shadow-md group"
                        >
                            <Search size={18} className="text-[rgb(var(--color-text-tertiary))] group-hover:text-[rgb(var(--color-primary-light))]" />
                            <span className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">Search by location, property type, or price range...</span>
                        </button>
                    </div>
                )}

                {/* Right: Actions */}
                <div className="flex items-center justify-end gap-4">
                    {isAuthenticated ? (
                        <>
                            {/* Notifications */}
                            <button
                                onClick={() => {/* TODO: open notifications */ }}
                                className="relative p-2.5 rounded-xl hover:bg-[rgb(var(--color-bg-secondary))] transition-all duration-200"
                                style={{ color: 'rgb(var(--color-text-secondary))' }}
                            >
                                <Bell size={22} strokeWidth={2} />
                                {unreadCount > 0 && (
                                    <span
                                        className="absolute top-2 right-2 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-black rounded-full px-1 shadow-sm"
                                        style={{
                                            background: 'rgb(var(--color-error))',
                                            color: 'rgb(var(--color-text-inverse))',
                                        }}
                                    >
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Avatar */}
                            <button
                                onClick={() => navigate(ROUTES.PROFILE)}
                                className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold shrink-0 border-2 border-[rgb(var(--color-border))] hover:border-[rgb(var(--color-primary-light))] transition-all duration-300 shadow-sm"
                                style={{
                                    background: profile?.avatar_url ? 'transparent' : 'rgb(var(--color-primary))',
                                    color: 'rgb(var(--color-text-inverse))',
                                }}
                            >
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    getInitials(profile?.full_name || 'U')
                                )}
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => navigate(ROUTES.LOGIN)}
                                className="px-5 py-2.5 text-sm font-bold text-[rgb(var(--color-text))] hover:text-[rgb(var(--color-primary-light))] transition-colors"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate(ROUTES.REGISTER)}
                                className="px-6 py-2.5 rounded-xl text-sm font-black text-white premium-gradient shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 uppercase tracking-wider"
                            >
                                Join Now
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
