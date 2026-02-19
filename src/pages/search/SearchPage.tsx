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
        <div className="flex flex-col gap-6 pb-20 animate-fade-in">
            {/* Search Header */}
            <div className="sticky top-16 z-20 bg-white/80 backdrop-blur-lg dark:bg-zinc-950/80 -mx-4 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            value={localQuery}
                            onChange={(e) => setLocalQuery(e.target.value)}
                            placeholder="City, address or neighborhood..."
                            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        {localQuery && (
                            <button
                                type="button"
                                onClick={() => { setLocalQuery(''); setFilters({ query: '' }) }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                            >
                                <X className="h-3 w-3 text-zinc-500" />
                            </button>
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl px-3"
                        onClick={() => setFiltersOpen(!isFiltersOpen)}
                    >
                        <SlidersHorizontal className="h-4 w-4" />
                    </Button>
                </form>

                {/* Quick Filter Bubbles */}
                <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    <Button
                        variant={!filters.property_type ? 'default' : 'outline'}
                        size="sm"
                        className="rounded-full h-8 text-xs shrink-0"
                        onClick={() => setFilters({ property_type: undefined })}
                    >
                        All
                    </Button>
                    {propertyTypes.map((type) => (
                        <Button
                            key={type.value}
                            variant={filters.property_type === type.value ? 'default' : 'outline'}
                            size="sm"
                            className="rounded-full h-8 text-xs shrink-0"
                            onClick={() => setFilters({ property_type: type.value })}
                        >
                            {type.label}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Results */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-zinc-500">
                        {isLoading ? 'Searching...' : `${properties?.length || 0} properties found`}
                    </p>
                    <select
                        className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
                        value={filters.sort_by}
                        onChange={(e) => setFilters({ sort_by: e.target.value as any })}
                    >
                        <option value="created_at">Sort: Newest</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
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
