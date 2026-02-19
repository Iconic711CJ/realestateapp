import { useQuery } from '@tanstack/react-query'
import { Building2, TrendingUp, MapPin, Clock, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { PropertyGrid } from '@/components/property/PropertyGrid'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'
import type { PropertySearchResult } from '@/types/property'

export default function HomePage() {
    const { savedPropertyIds, toggleSave } = useAuthStore()

    // Fetch Featured Properties
    const { data: featuredProperties, isLoading: isLoadingFeatured } = useQuery({
        queryKey: ['properties', 'featured'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .eq('featured', true)
                .eq('status', 'active')
                .limit(6)

            if (error) throw error
            return data as PropertySearchResult[]
        }
    })

    // Fetch Recently Added
    const { data: recentProperties, isLoading: isLoadingRecent } = useQuery({
        queryKey: ['properties', 'recent'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .eq('status', 'active')
                .order('created_at', { ascending: false })
                .limit(8)

            if (error) throw error
            return data as PropertySearchResult[]
        }
    })

    return (
        <div className="grid gap-y-16 pb-20 animate-fade-in content-start">
            {/* Hero Search */}
            <section className="relative overflow-hidden rounded-[2.5rem] bg-indigo-600 px-6 py-20 text-center text-white shadow-2xl flex flex-col items-center justify-center min-h-[400px]">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80')] opacity-30 bg-cover bg-center mix-blend-overlay" />
                <div className="relative z-10 mx-auto max-w-3xl space-y-8 animate-slide-up">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-shadow-sm">
                            Find Your <span className="text-indigo-200">Dream Home</span>
                        </h1>
                        <p className="mx-auto max-w-xl text-lg text-indigo-50 text-shadow-xs">
                            Discover thousands of hand-picked properties for sale and rent in your favorite neighborhoods.
                        </p>
                    </div>

                    <div className="mx-auto grid grid-cols-[auto_1fr_auto] max-w-xl items-center gap-2 rounded-2xl bg-white/95 p-2 text-zinc-900 shadow-2xl backdrop-blur-md focus-within:ring-4 focus-within:ring-indigo-300 transition-all duration-300">
                        <MapPin className="ml-3 h-5 w-5 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search by city, neighborhood..."
                            className="w-full border-none bg-transparent px-2 py-3 text-base focus:outline-none"
                        />
                        <Button className="rounded-xl px-8 h-12 text-base font-bold shadow-lg gradient-primary">Search</Button>
                    </div>
                </div>
            </section>

            {/* Quick Stats */}
            <section className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-8 max-w-7xl mx-auto w-full px-4">
                {[
                    { icon: Building2, label: 'Properties', value: '2,500+', color: 'indigo' },
                    { icon: TrendingUp, label: 'Active Listings', value: '1,800+', color: 'emerald' },
                    { icon: MapPin, label: 'Cities', value: '50+', color: 'amber' },
                    { icon: Clock, label: 'This Week', value: '120 New', color: 'rose' },
                ].map(({ icon: Icon, label, value, color }) => (
                    <div
                        key={label}
                        className="group flex flex-col items-center rounded-3xl border border-zinc-100 bg-white/50 p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:border-zinc-800 dark:bg-zinc-950/50 backdrop-blur-sm"
                    >
                        <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-${color}-100 text-${color}-600 dark:bg-${color}-900/20 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                            <Icon size={28} />
                        </div>
                        <p className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">{value}</p>
                        <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">{label}</p>
                    </div>
                ))}
            </section>

            {/* Featured Properties */}
            <section className="max-w-7xl mx-auto w-full px-4 space-y-8">
                <div className="flex items-end justify-between border-b border-zinc-100 dark:border-zinc-800 pb-6">
                    <div className="space-y-2">
                        <div className="h-1 w-12 bg-indigo-600 rounded-full" />
                        <h2 className="text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Featured Properties</h2>
                        <p className="text-zinc-500 font-medium font-inter">Hand-picked premium listings for you</p>
                    </div>
                    <Button variant="ghost" className="hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-bold group" asChild>
                        <Link to="/search?featured=true" className="flex items-center gap-2">
                            See All <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </Button>
                </div>
                <div className="grid">
                    <PropertyGrid
                        properties={featuredProperties || []}
                        isLoading={isLoadingFeatured}
                        savedIds={savedPropertyIds}
                        onToggleSave={toggleSave}
                    />
                </div>
            </section>

            {/* Recently Added */}
            <section className="max-w-7xl mx-auto w-full px-4 space-y-8">
                <div className="flex items-end justify-between border-b border-zinc-100 dark:border-zinc-800 pb-6">
                    <div className="space-y-2">
                        <div className="h-1 w-12 bg-emerald-500 rounded-full" />
                        <h2 className="text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Recently Added</h2>
                        <p className="text-zinc-500 font-medium font-inter">The latest listings added to the platform</p>
                    </div>
                    <Button variant="ghost" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 font-bold group" asChild>
                        <Link to="/search" className="flex items-center gap-2">
                            Explore More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </Button>
                </div>
                <div className="grid">
                    <PropertyGrid
                        properties={recentProperties || []}
                        isLoading={isLoadingRecent}
                        savedIds={savedPropertyIds}
                        onToggleSave={toggleSave}
                    />
                </div>
            </section>
        </div>
    )
}
