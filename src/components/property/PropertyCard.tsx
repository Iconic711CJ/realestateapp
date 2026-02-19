import { Link, useNavigate } from 'react-router-dom'
import { Heart, MapPin, BedDouble, Bath, Square } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import type { PropertySearchResult } from '@/types/property'
import { cn, formatPrice } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'react-hot-toast'

interface PropertyCardProps {
    property: PropertySearchResult
    isSaved?: boolean
    onToggleSave?: (id: string) => void
    viewMode?: 'grid' | 'list'
}

export function PropertyCard({
    property,
    isSaved = false,
    onToggleSave,
    viewMode = 'grid'
}: PropertyCardProps) {
    const navigate = useNavigate()
    const { session } = useAuthStore()
    const isAuthenticated = !!session
    const isList = viewMode === 'list'

    const handleToggleSave = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (!isAuthenticated) {
            toast.error('Please sign in to save properties')
            navigate(ROUTES.LOGIN)
            return
        }

        onToggleSave?.(property.id)
    }

    return (
        <Card className={cn(
            "group relative flex flex-col overflow-hidden transition-all duration-500 hover:shadow-premium bg-[rgb(var(--color-surface))] border-[rgb(var(--color-border))] border pb-2 rounded-[24px]",
            isList ? "md:flex-row md:h-[320px]" : "h-full"
        )}>
            {/* Image Container */}
            <Link
                to={`/property/${property.id}`}
                className={cn(
                    "relative overflow-hidden",
                    isList ? "md:w-[400px] shrink-0 h-[240px] md:h-full" : "aspect-[4/3]"
                )}
            >
                <img
                    src={property.cover_image_url || '/placeholder-property.jpg'}
                    alt={property.title}
                    className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />

                {/* Image Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {property.featured && (
                        <div className="glass-premium px-4 py-1.5 rounded-full flex items-center gap-2 border-white/30 backdrop-blur-md">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                            <span className="text-[9px] font-black tracking-[0.2em] uppercase text-[rgb(var(--color-primary-dark))]">Elite Selection</span>
                        </div>
                    )}
                    <div className="bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20">
                        <span className="text-[9px] font-black tracking-[0.2em] uppercase text-[rgb(var(--color-primary-dark))]">{property.property_type}</span>
                    </div>
                </div>

                {/* Save Button */}
                <button
                    onClick={handleToggleSave}
                    className={cn(
                        "absolute top-4 right-4 z-10 h-10 w-10 rounded-full glass-premium border-white/30 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group/save shadow-lg",
                        isSaved ? "bg-white" : "bg-white/20"
                    )}
                >
                    <Heart className={cn("h-4 w-4 transition-colors", isSaved ? "text-red-500 fill-red-500" : "text-white group-hover/save:text-red-400")} />
                </button>

                {/* Listing Type Badge */}
                <div className="absolute bottom-4 left-4">
                    <div className="premium-gradient px-4 py-1 rounded-lg shadow-lg">
                        <span className="text-[10px] font-black tracking-widest uppercase text-white">For {property.listing_type}</span>
                    </div>
                </div>
            </Link>

            {/* Content */}
            <div className="flex flex-col flex-1 p-6 md:p-8">
                <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <h3 className="text-xl lg:text-2xl font-extrabold tracking-tightest leading-none text-[rgb(var(--color-text))] group-hover:text-[rgb(var(--color-primary-light))] transition-colors line-clamp-2">
                            {property.title}
                        </h3>
                    </div>

                    <div className="flex items-center gap-2 text-slate-400">
                        <MapPin size={16} className="shrink-0 text-[rgb(var(--color-primary-light))]" />
                        <span className="text-sm font-medium tracking-tight line-clamp-1">{property.city}, {property.country}</span>
                    </div>

                    <p className="text-3xl font-black tracking-tighter text-[rgb(var(--color-primary-dark))]">
                        {formatPrice(property.price, property.currency)}
                        {property.listing_type === 'rent' && <span className="text-sm font-bold text-slate-400 ml-1">/ mo</span>}
                    </p>
                </div>

                <div className="flex-1 min-h-[1.5rem]" />

                {/* Amenities Grid */}
                <div className="grid grid-cols-3 gap-2 py-6 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 group/item hover:bg-[rgb(var(--color-primary))]/5 transition-colors">
                        <BedDouble size={18} className="text-slate-400 group-hover/item:text-[rgb(var(--color-primary-light))] transition-colors" />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">{property.bedrooms || '—'}</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Beds</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 group/item hover:bg-[rgb(var(--color-primary))]/5 transition-colors">
                        <Bath size={18} className="text-slate-400 group-hover/item:text-[rgb(var(--color-primary-light))] transition-colors" />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">{property.bathrooms || '—'}</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Baths</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 group/item hover:bg-[rgb(var(--color-primary))]/5 transition-colors">
                        <Square size={16} className="text-slate-400 group-hover/item:text-[rgb(var(--color-primary-light))] transition-colors" />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">{property.area_sqft || '—'}</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Sqft</span>
                    </div>
                </div>

                {/* View Details Button (Desktop) */}
                <button
                    onClick={() => navigate(`/property/${property.id}`)}
                    className="w-full py-4 rounded-xl border-2 border-[rgb(var(--color-primary-light))] text-[rgb(var(--color-primary-light))] font-black text-xs uppercase tracking-widest hover:bg-[rgb(var(--color-primary-light))] hover:text-white transition-all duration-300"
                >
                    View Estate Details
                </button>
            </div>
        </Card>
    )
}

export function PropertyCardSkeleton({ viewMode = 'grid' }: { viewMode?: 'grid' | 'list' }) {
    const isList = viewMode === 'list'

    return (
        <Card className={cn(
            "flex flex-col overflow-hidden border-[rgb(var(--color-border))] border rounded-[24px] bg-white dark:bg-slate-900",
            isList ? "md:flex-row md:h-[320px]" : ""
        )}>
            <Skeleton className={cn(isList ? "md:w-[400px] h-[240px] md:h-full shrink-0" : "aspect-[4/3]")} />
            <div className="flex flex-1 flex-col p-8 space-y-6">
                <div className="space-y-4">
                    <Skeleton className="h-10 w-3/4 rounded-lg" />
                    <Skeleton className="h-6 w-1/2 rounded-lg" />
                    <Skeleton className="h-12 w-1/3 rounded-lg" />
                </div>
                <div className="flex-1" />
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <Skeleton className="h-16 w-full rounded-2xl" />
                    <Skeleton className="h-16 w-full rounded-2xl" />
                    <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
                <Skeleton className="h-12 w-full rounded-xl" />
            </div>
        </Card>
    )
}
