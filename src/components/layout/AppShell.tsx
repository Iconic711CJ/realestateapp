import { Outlet } from 'react-router-dom'
import { useIsMobile } from '@/hooks/useIsMobile'
import { BottomNav } from './BottomNav'
import { DesktopSidebar } from './DesktopSidebar'
import { TopHeader } from './TopHeader'
import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/utils'

export function AppShell() {
    const isMobile = useIsMobile()
    const { isSidebarCollapsed } = useUIStore()

    return (
        <div
            className={cn(
                "min-h-screen bg-[rgb(var(--color-bg))]",
                !isMobile && "grid transition-all duration-300 ease-in-out",
                !isMobile && (isSidebarCollapsed ? "grid-cols-[var(--sidebar-collapsed-width)_1fr]" : "grid-cols-[var(--sidebar-width)_1fr]")
            )}
        >
            {/* Desktop Layout */}
            {!isMobile && (
                <>
                    <DesktopSidebar />
                    <div className="flex flex-col min-h-screen">
                        <TopHeader />
                        <main className="flex-1 p-6 pt-2 overflow-x-hidden">
                            <Outlet />
                        </main>
                    </div>
                </>
            )}

            {/* Mobile Layout */}
            {isMobile && (
                <div className="flex flex-col min-h-screen">
                    <TopHeader />
                    <main
                        className="flex-1 px-4 pt-2 overflow-x-hidden"
                        style={{
                            paddingBottom: 'calc(var(--bottom-nav-height) + 1.5rem)',
                        }}
                    >
                        <Outlet />
                    </main>
                    <BottomNav />
                </div>
            )}
        </div>
    )
}
