import type { PropertySearchResult } from '@/types/property'
import { PropertyCard, PropertyCardSkeleton } from './PropertyCard'
import { cn } from '@/lib/utils'

interface PropertyGridProps {
    properties: PropertySearchResult[]
    isLoading?: boolean
    viewMode?: 'grid' | 'list'
    savedIds?: string[]
    onToggleSave?: (id: string) => void
    emptyMessage?: string
}

export function PropertyGrid({
    properties,
    isLoading,
    viewMode = 'grid',
    savedIds = [],
    onToggleSave,
    emptyMessage = "No properties found matching your criteria."
}: PropertyGridProps) {
    if (isLoading) {
        return (
            <div className={cn(
                "grid gap-6",
                viewMode === 'grid'
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    : "grid-cols-1"
            )}>
                {Array.from({ length: 8 }).map((_, i) => (
                    <PropertyCardSkeleton key={i} viewMode={viewMode} />
                ))}
            </div>
        )
    }

    if (properties.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))]">
                <div className="border border-[rgb(var(--color-border))] bg-white p-6 dark:bg-[rgb(var(--color-surface))]">
                    <svg
                        className="h-10 w-10 text-[rgb(var(--color-primary))]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
                        />
                    </svg>
                </div>
                <h3 className="mt-6 text-xl font-black text-zinc-900 dark:text-zinc-50 uppercase tracking-tight">
                    {emptyMessage}
                </h3>
                <p className="mt-2 text-sm font-bold text-zinc-500 uppercase tracking-widest">
                    Adjust filters or expand your search area.
                </p>
            </div>
        )
    }

    return (
        <div className={cn(
            "grid gap-6",
            viewMode === 'grid'
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
        )}>
            {properties.map((property) => (
                <PropertyCard
                    key={property.id}
                    property={property}
                    isSaved={savedIds.includes(property.id)}
                    onToggleSave={onToggleSave}
                    viewMode={viewMode}
                />
            ))}
        </div>
    )
}
