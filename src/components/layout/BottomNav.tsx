import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Search, Heart, MessageCircle, User } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import { useConversationStore } from '@/stores/conversationStore'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

const tabs = [
    { path: ROUTES.HOME, label: 'Home', Icon: Home },
    { path: ROUTES.SEARCH, label: 'Search', Icon: Search },
    { path: ROUTES.SAVED, label: 'Saved', Icon: Heart },
    { path: ROUTES.MESSAGES, label: 'Messages', Icon: MessageCircle },
    { path: ROUTES.PROFILE, label: 'Profile', Icon: User },
]

export function BottomNav() {
    const location = useLocation()
    const navigate = useNavigate()
    const { totalUnread } = useConversationStore()
    const { session } = useAuthStore()

    const isAuthenticated = !!session
    const filteredTabs = tabs.filter(tab => {
        const protectedPaths: string[] = [ROUTES.SAVED, ROUTES.MESSAGES, ROUTES.PROFILE]
        if (!isAuthenticated && protectedPaths.includes(tab.path)) return false
        return true
    })

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-50 glass-strong safe-bottom"
            style={{
                height: 'var(--bottom-nav-height)',
                borderTop: '1px solid rgba(var(--color-border), 0.3)',
            }}
        >
            <div className="flex items-center justify-around h-full max-w-lg mx-auto px-2">
                {filteredTabs.map(({ path, label, Icon }) => {
                    const isActive = location.pathname === path ||
                        (path === ROUTES.MESSAGES && location.pathname.startsWith('/messages'))
                    const showBadge = path === ROUTES.MESSAGES && totalUnread > 0

                    return (
                        <button
                            key={path}
                            onClick={() => navigate(path)}
                            className={cn(
                                'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 rounded-xl transition-all duration-200',
                                isActive ? 'scale-105' : 'opacity-60 hover:opacity-80'
                            )}
                            style={{
                                color: isActive ? 'rgb(var(--color-primary))' : 'rgb(var(--color-text-secondary))',
                            }}
                        >
                            <div className="relative">
                                <Icon
                                    size={22}
                                    strokeWidth={isActive ? 2.5 : 2}
                                    fill={isActive && (path === ROUTES.HOME || path === ROUTES.SAVED) ? 'currentColor' : 'none'}
                                />
                                {showBadge && (
                                    <span
                                        className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold rounded-full px-1"
                                        style={{
                                            background: 'rgb(var(--color-error))',
                                            color: 'rgb(var(--color-text-inverse))',
                                        }}
                                    >
                                        {totalUnread > 99 ? '99+' : totalUnread}
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium leading-tight">{label}</span>
                            {isActive && (
                                <div
                                    className="w-1 h-1 rounded-full mt-0.5"
                                    style={{ background: 'rgb(var(--color-primary))' }}
                                />
                            )}
                        </button>
                    )
                })}
            </div>
        </nav>
    )
}
