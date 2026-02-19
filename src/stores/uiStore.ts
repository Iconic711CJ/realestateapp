import { create } from 'zustand'

interface UIState {
    theme: 'light' | 'dark' | 'system'
    isSidebarCollapsed: boolean
    isMobileMenuOpen: boolean

    // Modal states
    modals: {
        reservation: boolean
        contactSeller: boolean
        shareProperty: boolean
        report: boolean
        confirmDelete: boolean
        imageLightbox: boolean
        filters: boolean
        pwaInstall: boolean
    }

    // Actions
    setTheme: (theme: 'light' | 'dark' | 'system') => void
    toggleSidebar: () => void
    setSidebarCollapsed: (collapsed: boolean) => void
    setMobileMenuOpen: (open: boolean) => void
    openModal: (modal: keyof UIState['modals']) => void
    closeModal: (modal: keyof UIState['modals']) => void
    closeAllModals: () => void
}

const defaultModals = {
    reservation: false,
    contactSeller: false,
    shareProperty: false,
    report: false,
    confirmDelete: false,
    imageLightbox: false,
    filters: false,
    pwaInstall: false,
}

export const useUIStore = create<UIState>()((set) => ({
    theme: 'dark',
    isSidebarCollapsed: false,
    isMobileMenuOpen: false,
    modals: { ...defaultModals },

    setTheme: (theme) => {
        set({ theme })
        const root = document.documentElement
        if (theme === 'dark') {
            root.classList.add('dark')
        } else if (theme === 'light') {
            root.classList.remove('dark')
        } else {
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                root.classList.add('dark')
            } else {
                root.classList.remove('dark')
            }
        }
    },

    toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
    setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
    setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),

    openModal: (modal) =>
        set((state) => ({
            modals: { ...state.modals, [modal]: true },
        })),

    closeModal: (modal) =>
        set((state) => ({
            modals: { ...state.modals, [modal]: false },
        })),

    closeAllModals: () => set({ modals: { ...defaultModals } }),
}))
