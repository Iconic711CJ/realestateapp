import { useNavigate } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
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
            className="sticky top-0 z-30 glass-strong safe-top w-full"
            style={{
                height: 'var(--header-height)',
                borderBottom: '1px solid rgba(var(--color-border), 0.3)',
            }}
        >
            <div className="grid grid-cols-[auto_1fr_auto] items-center h-full px-4 max-w-7xl mx-auto gap-4">
                {/* Left: Logo (mobile only) */}
                {isMobile && (
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-lg gradient-text">RealEstate</span>
                    </div>
                )}

                {/* Center: Search (desktop) / spacer (mobile) */}
                {!isMobile && (
                    <div className="flex-1 max-w-md">
                        <button
                            onClick={() => navigate(ROUTES.SEARCH)}
                            className="w-full flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200"
                            style={{
                                background: 'rgb(var(--color-bg-tertiary))',
                                color: 'rgb(var(--color-text-tertiary))',
                            }}
                        >
                            <Search size={16} />
                            <span className="text-sm">Search properties...</span>
                        </button>
                    </div>
                )}

                {/* Right: Actions */}
                <div className="flex items-center justify-end gap-3">
                    {/* Search button (mobile) */}
                    {isMobile && (
                        <button
                            onClick={() => navigate(ROUTES.SEARCH)}
                            className="p-2 rounded-full transition-all duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            style={{ color: 'rgb(var(--color-text-secondary))' }}
                        >
                            <Search size={20} />
                        </button>
                    )}

                    {isAuthenticated ? (
                        <>
                            {/* Notifications */}
                            <button
                                onClick={() => {/* TODO: open notifications */ }}
                                className="relative p-2 rounded-full transition-all duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                style={{ color: 'rgb(var(--color-text-secondary))' }}
                            >
                                <Bell size={20} />
                                {unreadCount > 0 && (
                                    <span
                                        className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold rounded-full px-1"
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
                                className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold shrink-0 ring-2 ring-transparent hover:ring-indigo-500 transition-all duration-200"
                                style={{
                                    background: profile?.avatar_url ? 'transparent' : 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-secondary)))',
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
                        <div className="flex items-center gap-2">
                            {!isMobile && (
                                <button
                                    onClick={() => navigate(ROUTES.LOGIN)}
                                    className="px-4 py-2 text-sm font-medium transition-all duration-200 hover:text-indigo-600"
                                >
                                    Sign In
                                </button>
                            )}
                            <button
                                onClick={() => navigate(ROUTES.REGISTER)}
                                className="px-4 py-2 rounded-full text-sm font-bold text-white transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 gradient-primary"
                            >
                                Sign Up
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
