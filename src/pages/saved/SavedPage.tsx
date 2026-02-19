import { useQuery } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PropertyGrid } from '@/components/property/PropertyGrid'
import { useAuthStore } from '@/stores/authStore'
import type { PropertySearchResult } from '@/types/property'

export default function SavedPage() {
    const { savedPropertyIds, toggleSave } = useAuthStore()

    const { data: properties, isLoading } = useQuery({
        queryKey: ['properties', 'saved', savedPropertyIds],
        queryFn: async () => {
            if (savedPropertyIds.length === 0) return []

            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .in('id', savedPropertyIds)
                .eq('status', 'active')

            if (error) throw error
            return data as PropertySearchResult[]
        },
        enabled: true // Always run, if empty it returns [] immediately
    })

    return (
        <div className="flex flex-col gap-6 pb-20 animate-fade-in">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Saved Properties</h1>
                <p className="text-sm text-zinc-500">
                    You have {savedPropertyIds.length} properties saved for later.
                </p>
            </div>

            <PropertyGrid
                properties={properties || []}
                isLoading={isLoading}
                savedIds={savedPropertyIds}
                onToggleSave={toggleSave}
                emptyMessage="No saved properties yet"
            />

            {savedPropertyIds.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20">
                        <Heart size={28} />
                    </div>
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Start exploring!</h2>
                    <p className="max-w-xs text-sm text-zinc-500">
                        Tap the heart icon on any property to save it here for later.
                    </p>
                </div>
            )}
        </div>
    )
}
