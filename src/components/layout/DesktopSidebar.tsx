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
            className="h-screen sticky top-0 flex flex-col transition-all duration-300 z-40 overflow-hidden"
            style={{
                width: isSidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
                background: 'rgb(var(--color-surface))',
                borderRight: '1px solid rgb(var(--color-border))',
            }}
        >
            {/* Logo */}
            <div
                className="flex items-center gap-3 px-4 shrink-0"
                style={{ height: 'var(--header-height)', borderBottom: '1px solid rgb(var(--color-border))' }}
            >
                <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 gradient-primary"
                >
                    <Building2 size={18} color="white" />
                </div>
                {!isSidebarCollapsed && (
                    <span className="font-bold text-lg gradient-text">RealEstate</span>
                )}
            </div>

            {/* Nav Items */}
            <nav className="flex-1 overflow-y-auto py-3 px-2 no-scrollbar">
                {filteredItems.map((item) => {
                    const isActive = location.pathname === item.path
                    const showSection = item.section && item.section !== lastSection
                    if (item.section) lastSection = item.section

                    return (
                        <div key={item.path}>
                            {showSection && !isSidebarCollapsed && (
                                <div
                                    className="text-[11px] font-semibold uppercase tracking-wider px-3 pt-4 pb-1"
                                    style={{ color: 'rgb(var(--color-text-tertiary))' }}
                                >
                                    {item.section}
                                </div>
                            )}
                            {showSection && isSidebarCollapsed && (
                                <div className="my-2 mx-2 border-t" style={{ borderColor: 'rgb(var(--color-border))' }} />
                            )}
                            <button
                                onClick={() => navigate(item.path)}
                                className={cn(
                                    'w-full flex items-center gap-3 rounded-lg transition-all duration-200 mb-0.5',
                                    isSidebarCollapsed ? 'justify-center p-3' : 'px-3 py-2.5',
                                    isActive ? 'font-medium' : 'hover:opacity-80'
                                )}
                                style={{
                                    background: isActive ? 'rgba(var(--color-primary), 0.1)' : 'transparent',
                                    color: isActive ? 'rgb(var(--color-primary))' : 'rgb(var(--color-text-secondary))',
                                }}
                                title={isSidebarCollapsed ? item.label : undefined}
                            >
                                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                                {!isSidebarCollapsed && (
                                    <span className="text-sm">{item.label}</span>
                                )}
                            </button>
                        </div>
                    )
                })}
            </nav>

            {/* Bottom area */}
            <div className="shrink-0 p-2 border-t" style={{ borderColor: 'rgb(var(--color-border))' }}>
                {isAuthenticated ? (
                    <button
                        onClick={() => {
                            logout()
                            navigate(ROUTES.LOGIN)
                        }}
                        className={cn(
                            'w-full flex items-center gap-3 rounded-lg transition-all duration-200 hover:opacity-80',
                            isSidebarCollapsed ? 'justify-center p-3' : 'px-3 py-2.5'
                        )}
                        style={{ color: 'rgb(var(--color-error))' }}
                    >
                        <LogOut size={20} />
                        {!isSidebarCollapsed && <span className="text-sm">Logout</span>}
                    </button>
                ) : (
                    <button
                        onClick={() => navigate(ROUTES.LOGIN)}
                        className={cn(
                            'w-full flex items-center gap-3 rounded-lg transition-all duration-200 hover:opacity-80 gradient-primary',
                            isSidebarCollapsed ? 'justify-center p-3' : 'px-3 py-2.5'
                        )}
                        style={{ color: 'white' }}
                    >
                        <User size={20} />
                        {!isSidebarCollapsed && <span className="text-sm font-medium">Sign In</span>}
                    </button>
                )}

                <button
                    onClick={toggleSidebar}
                    className={cn(
                        'w-full flex items-center gap-3 rounded-lg transition-all duration-200 mt-1',
                        isSidebarCollapsed ? 'justify-center p-3' : 'px-3 py-2.5'
                    )}
                    style={{ color: 'rgb(var(--color-text-tertiary))' }}
                >
                    {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                    {!isSidebarCollapsed && <span className="text-sm">Collapse</span>}
                </button>
            </div>
        </aside>
    )
}
