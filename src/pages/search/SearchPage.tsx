import { useState, useMemo } from 'react'
import { Search, Filter, X, SlidersHorizontal, MapPin } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { PropertyGrid } from '@/components/property/PropertyGrid'
import { Button } from '@/components/ui/button'
import { usePropertyStore } from '@/stores/propertyStore'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'
import type { PropertySearchResult, PropertyType } from '@/types/property'

export default function SearchPage() {
    const { filters, setFilters, resetFilters, isFiltersOpen, setFiltersOpen } = usePropertyStore()
    const { savedPropertyIds, toggleSave } = useAuthStore()
    const [localQuery, setLocalQuery] = useState(filters.query || '')

    // Fetch properties based on filters
    const { data: properties, isLoading } = useQuery({
        queryKey: ['properties', 'search', filters],
        queryFn: async () => {
            let query = supabase
                .from('properties')
                .select('*')
                .eq('status', 'active')

            if (filters.query) {
                query = query.ilike('title', `%${filters.query}%`)
            }

            if (filters.property_type) {
                query = query.eq('property_type', filters.property_type)
            }

            if (filters.listing_type) {
                query = query.eq('listing_type', filters.listing_type)
            }

            if (filters.min_price) {
                query = query.gte('price', filters.min_price)
            }

            if (filters.max_price) {
                query = query.lte('price', filters.max_price)
            }

            if (filters.city) {
                query = query.eq('city', filters.city)
            }

            // Sort
            if (filters.sort_by === 'price_asc') {
                query = query.order('price', { ascending: true })
            } else if (filters.sort_by === 'price_desc') {
                query = query.order('price', { ascending: false })
            } else {
                query = query.order('created_at', { ascending: false })
            }

            const { data, error } = await query.limit(40)
            if (error) throw error
            return data as PropertySearchResult[]
        }
    })

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setFilters({ query: localQuery })
    }

    const propertyTypes: { label: string, value: PropertyType }[] = [
        { label: 'Apartment', value: 'apartment' },
        { label: 'House', value: 'house' },
        { label: 'Villa', value: 'villa' },
        { label: 'Land', value: 'land' },
        { label: 'Commercial', value: 'commercial' },
    ]

    return (
        <div className="flex flex-col gap-10 pb-20 animate-fade-in px-2">
            {/* Search Header - Cinematic Luxury */}
            <div className="sticky top-[var(--header-height)] z-20 glass-premium -mx-2 px-6 py-8 rounded-[32px] shadow-premium border-white/40 mb-4">
                <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-6">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 group-focus-within:text-[rgb(var(--color-primary-light))] transition-colors" />
                        <input
                            type="text"
                            value={localQuery}
                            onChange={(e) => setLocalQuery(e.target.value)}
                            placeholder="City, neighborhood or estate name..."
                            className="w-full rounded-2xl border border-slate-200/50 bg-white/50 py-4.5 pl-14 pr-12 text-lg font-medium focus:border-[rgb(var(--color-primary-light))] focus:outline-none focus:ring-4 focus:ring-[rgb(var(--color-primary-light))]/5 transition-all"
                        />
                        {localQuery && (
                            <button
                                type="button"
                                onClick={() => { setLocalQuery(''); setFilters({ query: '' }) }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-2 hover:bg-slate-100 transition-colors"
                            >
                                <X className="h-4 w-4 text-slate-500" />
                            </button>
                        )}
                    </div>

                    <div className="flex gap-3 h-[60px]">
                        <button
                            type="button"
                            onClick={() => setFiltersOpen(!isFiltersOpen)}
                            className="flex items-center gap-3 px-8 rounded-2xl border border-slate-200 bg-white font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-50 transition-all shadow-sm"
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                            Filters
                        </button>
                        <button
                            type="submit"
                            className="flex items-center justify-center px-10 rounded-2xl premium-gradient text-white font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            Find Properties
                        </button>
                    </div>
                </form>

                {/* Quick Filter Bubbles - Refined Pills */}
                <div className="mt-8 flex items-center gap-4 overflow-x-auto pb-4 scrollbar-hide no-scrollbar">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 shrink-0">Browse:</span>
                    <button
                        onClick={() => setFilters({ property_type: undefined })}
                        className={cn(
                            "px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all shrink-0 border",
                            !filters.property_type
                                ? "bg-[rgb(var(--color-primary))] text-white border-[rgb(var(--color-primary))] shadow-lg shadow-blue-500/20"
                                : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
                        )}
                    >
                        All Estates
                    </button>
                    {propertyTypes.map((type) => (
                        <button
                            key={type.value}
                            onClick={() => setFilters({ property_type: type.value })}
                            className={cn(
                                "px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all shrink-0 border",
                                filters.property_type === type.value
                                    ? "bg-[rgb(var(--color-primary))] text-white border-[rgb(var(--color-primary))] shadow-lg shadow-blue-500/20"
                                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
                            )}
                        >
                            {type.label}s
                        </button>
                    ))}
                </div>
            </div>

            {/* Results Header */}
            <div className="flex flex-col gap-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 dark:border-slate-900 pb-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-1 bg-[rgb(var(--color-primary-light))] rounded-full" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[rgb(var(--color-primary-light))]">Search Results</span>
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight">
                            {isLoading ? 'Scanning Portfolio...' : `${properties?.length || 0} Exclusive Properties`}
                        </h1>
                    </div>

                    <div className="flex items-center gap-4 bg-slate-100/50 dark:bg-slate-900/50 p-2 rounded-xl border border-slate-200/50">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-2">Arrange:</span>
                        <select
                            className="bg-transparent text-xs font-bold uppercase tracking-widest focus:outline-none cursor-pointer pr-4"
                            value={filters.sort_by}
                            onChange={(e) => setFilters({ sort_by: e.target.value as any })}
                        >
                            <option value="created_at">Newest Listings</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>
                </div>

                <PropertyGrid
                    properties={properties || []}
                    isLoading={isLoading}
                    savedIds={savedPropertyIds}
                    onToggleSave={toggleSave}
                />
            </div>

            {/* Filter Sidebar Placeholder (would normally be a Sheet or Drawer) */}
            {isFiltersOpen && (
                <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-sm bg-white dark:bg-zinc-950 p-6 shadow-2xl animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold">Filters</h2>
                            <Button variant="ghost" size="icon" onClick={() => setFiltersOpen(false)}>
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="space-y-8 overflow-y-auto max-h-[calc(100vh-140px)] pr-2">
                            <div className="space-y-4">
                                <h3 className="font-semibold text-sm">Listing Type</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        variant={filters.listing_type === 'sale' ? 'default' : 'outline'}
                                        onClick={() => setFilters({ listing_type: 'sale' })}
                                        className="rounded-xl h-10"
                                    >
                                        Buy
                                    </Button>
                                    <Button
                                        variant={filters.listing_type === 'rent' ? 'default' : 'outline'}
                                        onClick={() => setFilters({ listing_type: 'rent' })}
                                        className="rounded-xl h-10"
                                    >
                                        Rent
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="font-semibold text-sm">Price Range</h3>
                                <div className="flex gap-4 items-center">
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        value={filters.min_price || ''}
                                        onChange={(e) => setFilters({ min_price: e.target.value ? Number(e.target.value) : undefined })}
                                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                                    />
                                    <span className="text-zinc-400">-</span>
                                    <input
                                        type="number"
                                        placeholder="Max"
                                        value={filters.max_price || ''}
                                        onChange={(e) => setFilters({ max_price: e.target.value ? Number(e.target.value) : undefined })}
                                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex gap-4">
                            <Button variant="outline" className="flex-1 rounded-xl" onClick={resetFilters}>
                                Reset
                            </Button>
                            <Button className="flex-1 rounded-xl" onClick={() => setFiltersOpen(false)}>
                                Show Results
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
