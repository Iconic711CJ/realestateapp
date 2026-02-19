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
            className="fixed bottom-0 left-0 right-0 z-50 glass-premium safe-bottom"
            style={{
                height: 'var(--bottom-nav-height)',
            }}
        >
            <div className="flex items-center justify-around h-full max-w-lg mx-auto px-4">
                {filteredTabs.map(({ path, label, Icon }) => {
                    const isActive = location.pathname === path ||
                        (path === ROUTES.MESSAGES && location.pathname.startsWith('/messages'))
                    const showBadge = path === ROUTES.MESSAGES && totalUnread > 0

                    return (
                        <button
                            key={path}
                            onClick={() => navigate(path)}
                            className={cn(
                                'flex flex-col items-center justify-center gap-1.5 flex-1 py-2 transition-all duration-300 relative',
                                isActive ? 'text-[rgb(var(--color-primary-light))]' : 'text-slate-400 hover:text-slate-600'
                            )}
                        >
                            {isActive && (
                                <div className="absolute top-0 w-8 h-1 bg-[rgb(var(--color-primary-light))] rounded-b-full shadow-[0_0_12px_rgba(59,130,246,0.5)] transition-all duration-300" />
                            )}
                            <div className="relative">
                                <Icon
                                    size={24}
                                    strokeWidth={isActive ? 2.5 : 2}
                                />
                                {showBadge && (
                                    <span
                                        className="absolute -top-1 -right-2 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-black rounded-full px-1 shadow-sm"
                                        style={{
                                            background: 'rgb(var(--color-error))',
                                            color: 'rgb(var(--color-text-inverse))',
                                        }}
                                    >
                                        {totalUnread > 99 ? '99+' : totalUnread}
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{label}</span>
                        </button>
                    )
                })}
            </div>
        </nav>
    )
}
