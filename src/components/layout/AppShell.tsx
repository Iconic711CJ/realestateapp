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
                    <div className="flex flex-col min-h-screen relative">
                        <TopHeader />
                        <main className="flex-1 overflow-x-hidden bg-[rgb(var(--color-bg-secondary))] px-8 py-10 lg:px-12">
                            <div className="max-w-6xl mx-auto w-full">
                                <Outlet />
                            </div>
                        </main>
                    </div>
                </>
            )}

            {/* Mobile Layout */}
            {isMobile && (
                <div className="flex flex-col min-h-screen bg-[rgb(var(--color-bg-secondary))] pb-[var(--bottom-nav-height)]">
                    <TopHeader />
                    <main className="flex-1 overflow-x-hidden px-5 py-8">
                        <div className="max-w-md mx-auto">
                            <Outlet />
                        </div>
                    </main>
                    <BottomNav />
                </div>
            )}
        </div>
    )
}
