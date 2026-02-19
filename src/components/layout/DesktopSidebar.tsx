import { useLocation, useNavigate } from 'react-router-dom'
import {
    Home, Search, Heart, MessageCircle, User, LayoutDashboard,
    Building2, ClipboardList, Flag, CalendarCheck, Activity,
    Settings, Shield, ChevronLeft, ChevronRight, LogOut,
} from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

interface NavItem {
    path: string
    label: string
    icon: React.ElementType
    section?: string
    roles?: string[]
}

const navItems: NavItem[] = [
    // Main
    { path: ROUTES.HOME, label: 'Home', icon: Home },
    { path: ROUTES.SEARCH, label: 'Explore', icon: Search },
    { path: ROUTES.SAVED, label: 'Saved', icon: Heart },
    { path: ROUTES.MESSAGES, label: 'Messages', icon: MessageCircle },
    { path: ROUTES.RESERVATIONS, label: 'Reservations', icon: CalendarCheck },
    { path: ROUTES.PROFILE, label: 'Profile', icon: User },

    // Seller
    { path: ROUTES.SELLER_DASHBOARD, label: 'Dashboard', icon: LayoutDashboard, section: 'Seller', roles: ['seller', 'admin', 'super_admin'] },
    { path: ROUTES.MY_LISTINGS, label: 'My Listings', icon: Building2, roles: ['seller', 'admin', 'super_admin'] },

    // Admin
    { path: ROUTES.ADMIN_DASHBOARD, label: 'Admin', icon: Shield, section: 'Admin', roles: ['admin', 'super_admin'] },
    { path: ROUTES.ADMIN_USERS, label: 'Users', icon: User, roles: ['admin', 'super_admin'] },
    { path: ROUTES.ADMIN_PROPERTIES, label: 'Properties', icon: Building2, roles: ['admin', 'super_admin'] },
    { path: ROUTES.ADMIN_REPORTS, label: 'Reports', icon: Flag, roles: ['admin', 'super_admin'] },
    { path: ROUTES.ADMIN_RESERVATIONS, label: 'Reservations', icon: ClipboardList, roles: ['admin', 'super_admin'] },
    { path: ROUTES.ADMIN_ACTIVITY_LOG, label: 'Activity Log', icon: Activity, roles: ['admin', 'super_admin'] },

    // Super Admin
    { path: ROUTES.SUPER_ADMIN_MANAGE, label: 'Manage Admins', icon: Shield, section: 'Super Admin', roles: ['super_admin'] },
    { path: ROUTES.PLATFORM_SETTINGS, label: 'Settings', icon: Settings, roles: ['super_admin'] },
]

export function DesktopSidebar() {
    const location = useLocation()
    const navigate = useNavigate()
    const { isSidebarCollapsed, toggleSidebar } = useUIStore()
    const { profile, session, logout } = useAuthStore()

    const userType = profile?.user_type || 'buyer'
    const isAuthenticated = !!session

    const filteredItems = navItems.filter((item) => {
        // Handle role-based access
        if (item.roles && !item.roles.includes(userType)) return false

        // Handle guest-based access (hide protected tabs for non-authenticated users)
        const protectedPaths: string[] = [ROUTES.SAVED, ROUTES.MESSAGES, ROUTES.RESERVATIONS, ROUTES.PROFILE]
        if (!isAuthenticated && protectedPaths.includes(item.path)) return false

        return true
    })

    let lastSection: string | undefined

    return (
        <aside
            className="h-screen sticky top-0 flex flex-col transition-all duration-300 z-40 overflow-hidden bg-[rgb(var(--color-primary-dark))] shadow-[4px_0_24px_rgba(0,0,0,0.2)]"
            style={{
                width: isSidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
            }}
        >
            {/* Logo area */}
            <div
                className="flex items-center gap-4 px-6 shrink-0"
                style={{ height: 'var(--header-height)' }}
            >
                <div
                    className="w-10 h-10 flex items-center justify-center shrink-0 premium-gradient rounded-xl shadow-lg shadow-blue-500/20"
                >
                    <Building2 size={22} color="white" strokeWidth={2} />
                </div>
                {!isSidebarCollapsed && (
                    <span className="font-extrabold text-2xl tracking-tighter text-white">Real<span className="text-[rgb(var(--color-accent))]">Estate</span></span>
                )}
            </div>

            {/* Nav Items */}
            <nav className="flex-1 overflow-y-auto py-8 px-3 no-scrollbar space-y-1">
                {filteredItems.map((item) => {
                    const isActive = location.pathname === item.path
                    const showSection = item.section && item.section !== lastSection
                    if (item.section) lastSection = item.section

                    return (
                        <div key={item.path} className="space-y-2">
                            {showSection && !isSidebarCollapsed && (
                                <div
                                    className="text-[11px] font-black uppercase tracking-[0.2em] px-4 pt-6 pb-2 text-slate-400/60"
                                >
                                    {item.section}
                                </div>
                            )}
                            {showSection && isSidebarCollapsed && (
                                <div className="my-4 mx-4 border-t border-slate-700/50" />
                            )}
                            <button
                                onClick={() => navigate(item.path)}
                                className={cn(
                                    'w-full flex items-center gap-4 transition-all duration-300 rounded-xl group relative',
                                    isSidebarCollapsed ? 'justify-center p-4' : 'px-4 py-3.5',
                                    isActive
                                        ? 'bg-white/10 text-white font-bold shadow-lg'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                )}
                                title={isSidebarCollapsed ? item.label : undefined}
                            >
                                {isActive && (
                                    <div className="absolute left-0 w-1 h-6 bg-[rgb(var(--color-primary-light))] rounded-r-full shadow-[0_0_12px_rgba(59,130,246,0.5)]" />
                                )}
                                <item.icon size={isActive ? 20 : 18} strokeWidth={2} className={cn("transition-transform duration-300", isActive && "scale-110")} />
                                {!isSidebarCollapsed && (
                                    <span className="text-sm tracking-tight">{item.label}</span>
                                )}
                            </button>
                        </div>
                    )
                })}
            </nav>

            {/* Bottom area */}
            <div className="shrink-0 p-4 border-t border-slate-700/50 bg-black/10">
                {isAuthenticated ? (
                    <button
                        onClick={() => {
                            logout()
                            navigate(ROUTES.LOGIN)
                        }}
                        className={cn(
                            'w-full flex items-center gap-4 transition-all duration-300 rounded-xl hover:bg-red-500/10 text-red-400',
                            isSidebarCollapsed ? 'justify-center p-4' : 'px-4 py-3.5'
                        )}
                    >
                        <LogOut size={18} strokeWidth={2} />
                        {!isSidebarCollapsed && <span className="text-sm font-bold">Logout</span>}
                    </button>
                ) : (
                    <button
                        onClick={() => navigate(ROUTES.LOGIN)}
                        className={cn(
                            'w-full flex items-center gap-4 transition-all duration-300 premium-gradient text-white rounded-xl shadow-lg',
                            isSidebarCollapsed ? 'justify-center p-4' : 'px-4 py-3.5'
                        )}
                    >
                        <User size={18} strokeWidth={2.5} />
                        {!isSidebarCollapsed && <span className="text-sm font-black uppercase tracking-wider">Sign In</span>}
                    </button>
                )}

                <button
                    onClick={toggleSidebar}
                    className={cn(
                        'w-full flex items-center gap-4 transition-all duration-300 rounded-xl mt-2 text-slate-400 hover:bg-white/5 hover:text-white',
                        isSidebarCollapsed ? 'justify-center p-4' : 'px-4 py-3.5'
                    )}
                >
                    {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    {!isSidebarCollapsed && <span className="text-sm font-medium">Collapse</span>}
                </button>
            </div>
        </aside>
    )
}
