import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { setSession, setProfile, setInitialized, setLoading } = useAuthStore()

    useEffect(() => {
        // 1. Check for initial session
        const initAuth = async () => {
            try {
                setLoading(true)
                const { data: { session } } = await supabase.auth.getSession()

                if (session) {
                    setSession(session)

                    // Fetch profile if session exists
                    const { data: profile, error } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', session.user.id)
                        .single()

                    if (!error && profile) {
                        setProfile(profile)
                    }
                }
            } catch (error) {
                console.error('Error initializing auth:', error)
            } finally {
                setLoading(false)
                setInitialized(true)
            }
        }

        initAuth()

        // 2. Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            setSession(session)

            if (session) {
                // Fetch or update profile on sign in / session change
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()

                if (profile) {
                    setProfile(profile)
                }
            } else {
                setProfile(null)
            }

            setInitialized(true)
            setLoading(false)
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [setSession, setProfile, setInitialized, setLoading])

    return <>{children}</>
}
