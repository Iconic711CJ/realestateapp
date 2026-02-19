import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local')
}

const isValidUrl = (url: string) => {
    try {
        return url.startsWith('https://')
    } catch {
        return false
    }
}

const finalUrl = (supabaseUrl && isValidUrl(supabaseUrl)) ? supabaseUrl : 'https://placeholder.supabase.co'
const finalKey = (supabaseAnonKey && supabaseAnonKey !== 'your_supabase_anon_key_here') ? supabaseAnonKey : 'placeholder-key'

export const supabase = createClient(
    finalUrl,
    finalKey,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
        },
        realtime: {
            params: {
                eventsPerSecond: 10,
            },
        },
    }
)
