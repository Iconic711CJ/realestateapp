import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session } from '@supabase/supabase-js'
import type { Profile, UserType } from '@/types/user'

interface AuthState {
    session: Session | null
    profile: Profile | null
    isLoading: boolean
    isInitialized: boolean

    // Actions
    setSession: (session: Session | null) => void
    setProfile: (profile: Profile | null) => void
    setLoading: (loading: boolean) => void
    setInitialized: (initialized: boolean) => void
    signIn: (session: Session, profile: Profile) => void
    logout: () => void

    // Computed (as functions)
    isAuthenticated: () => boolean
    getUserType: () => UserType | null
    isSeller: () => boolean
    isAdmin: () => boolean
    isSuperAdmin: () => boolean
    savedPropertyIds: string[]
    toggleSave: (propertyId: string) => void
    setSavedProperties: (ids: string[]) => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            session: null,
            profile: null,
            isLoading: true,
            isInitialized: false,

            setSession: (session) => set({ session }),
            setProfile: (profile) => set({ profile }),
            setLoading: (isLoading) => set({ isLoading }),
            setInitialized: (isInitialized) => set({ isInitialized }),
            signIn: (session, profile) => set({ session, profile, isAuthenticated: () => true }),
            logout: () => set({ session: null, profile: null }),

            isAuthenticated: () => !!get().session,
            getUserType: () => get().profile?.user_type ?? null,
            isSeller: () => {
                const type = get().profile?.user_type
                return type === 'seller' || type === 'admin' || type === 'super_admin'
            },
            isAdmin: () => {
                const type = get().profile?.user_type
                return type === 'admin' || type === 'super_admin'
            },
            isSuperAdmin: () => get().profile?.user_type === 'super_admin',
            savedPropertyIds: [],
            setSavedProperties: (savedPropertyIds) => set({ savedPropertyIds }),
            toggleSave: (propertyId) => {
                const { savedPropertyIds } = get()
                const isSaved = savedPropertyIds.includes(propertyId)
                if (isSaved) {
                    set({ savedPropertyIds: savedPropertyIds.filter(id => id !== propertyId) })
                } else {
                    set({ savedPropertyIds: [...savedPropertyIds, propertyId] })
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                session: state.session,
                profile: state.profile,
            }),
        }
    )
)
