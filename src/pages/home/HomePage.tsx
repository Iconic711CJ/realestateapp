import { useQuery } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { Building2, TrendingUp, MapPin, Clock, ArrowRight, ChevronRight } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import { useIsMobile } from '@/hooks/useIsMobile'
import { supabase } from '@/lib/supabase'
import { PropertyGrid } from '@/components/property/PropertyGrid'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'
import type { PropertySearchResult } from '@/types/property'

export default function HomePage() {
    const navigate = useNavigate()
    const isMobile = useIsMobile()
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
        <div className="space-y-16 lg:space-y-24 pb-20 animate-fade-in">
            {/* Cinematic Hero Section */}
            <section className="relative h-[65dvh] min-h-[500px] flex items-center justify-center overflow-hidden rounded-[40px] shadow-premium">
                {/* Background with overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=2000"
                        alt="Modern Mansion"
                        className="w-full h-full object-cover scale-105 animate-pulse-slow font-inter"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[rgb(var(--color-primary-dark))]/90 via-[rgb(var(--color-primary-dark))]/60 to-transparent" />
                </div>

                {/* Content */}
                <div className="relative z-10 w-full px-10 lg:px-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-premium border-white/20">
                            <span className="w-2 h-2 rounded-full bg-[rgb(var(--color-success))] animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[rgb(var(--color-primary-dark))]">Elite Properties Only</span>
                        </div>
                        <h1 className="text-5xl lg:text-7xl font-extrabold text-white tracking-tightest leading-tight">
                            Find Your <br />
                            <span className="text-[rgb(var(--color-accent))] premium-text-glow">Dream Estate</span>
                        </h1>
                        <p className="text-xl text-slate-200 max-w-lg leading-relaxed font-medium">
                            Experience the pinnacle of luxury living with our curated selection of exclusive properties.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <button
                                onClick={() => navigate(ROUTES.SEARCH)}
                                className="px-8 py-4 rounded-2xl bg-white text-[rgb(var(--color-primary-dark))] font-black tracking-wider uppercase text-sm shadow-xl hover:scale-[1.05] transition-all duration-300"
                            >
                                Start Exploring
                            </button>
                            <button
                                onClick={() => navigate(ROUTES.REGISTER)}
                                className="px-8 py-4 rounded-2xl glass-premium text-white font-black tracking-wider uppercase text-sm border-white/30 hover:bg-white/20 transition-all duration-300"
                            >
                                List Property
                            </button>
                        </div>
                    </div>

                    {/* Quick Stats Overlay (Desktop) */}
                    {!isMobile && (
                        <div className="grid grid-cols-2 gap-6 animate-scale-in" style={{ animationDelay: '200ms' }}>
                            {[
                                { label: 'Active Listings', value: '1.2k+' },
                                { label: 'Verified Sellers', value: '850+' },
                                { label: 'Avg. Value', value: '$4.5M' },
                                { label: 'Support', value: '24/7' },
                            ].map((stat, idx) => (
                                <div key={idx} className="glass-premium p-8 rounded-[32px] border-white/10 shadow-premium group hover:bg-white/20 transition-all duration-500">
                                    <div className="text-3xl font-extrabold text-white mb-1 group-hover:scale-110 transition-transform origin-left">{stat.value}</div>
                                    <div className="text-xs font-black uppercase tracking-widest text-slate-300">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Featured Section Header */}
            <section className="px-2">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-1.5 bg-[rgb(var(--color-primary-light))] rounded-full" />
                            <span className="text-xs font-black uppercase tracking-[0.3em] text-[rgb(var(--color-primary-light))]">Exclusive Selection</span>
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tighter">Featured Collection</h2>
                    </div>
                    <Link to="/search?featured=true" className="group flex items-center gap-3 text-sm font-black uppercase tracking-widest text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-primary-light))] transition-colors">
                        View Catalogue <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <PropertyGrid
                    properties={featuredProperties || []}
                    isLoading={isLoadingFeatured}
                    savedIds={savedPropertyIds}
                    onToggleSave={toggleSave}
                />
            </section>

            {/* Recently Added Section Header */}
            <section className="px-2 pb-24">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
                            <span className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Newly Admitted</span>
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tighter">Latest Additions</h2>
                    </div>
                    <Link to="/search" className="group flex items-center gap-3 text-sm font-black uppercase tracking-widest text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-primary-light))] transition-colors">
                        Explore All <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <PropertyGrid
                    properties={recentProperties || []}
                    isLoading={isLoadingRecent}
                    savedIds={savedPropertyIds}
                    onToggleSave={toggleSave}
                />
            </section>
        </div>
    )
}
