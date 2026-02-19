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
            "group relative grid overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800",
            isList ? "grid-cols-[260px_1fr] h-52" : "grid-rows-[auto_1fr]"
        )}>
            {/* Save Button */}
            <Button
                variant="ghost"
                size="icon"
                className={cn(
                    "absolute right-3 top-3 z-10 h-10 w-10 rounded-full bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md shadow-sm transition-all hover:bg-white dark:hover:bg-zinc-700 hover:scale-110",
                    isSaved ? "text-red-500 fill-red-500" : "text-zinc-400"
                )}
                onClick={handleToggleSave}
            >
                <Heart className={cn("h-5 w-5", isSaved && "fill-current")} />
            </Button>

            {/* Image Container */}
            <Link
                to={`/property/${property.id}`}
                className={cn("relative overflow-hidden", isList ? "w-64 shrink-0" : "aspect-[4/3]")}
            >
                <img
                    src={property.cover_image_url || '/placeholder-property.jpg'}
                    alt={property.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute bottom-2 left-2 flex gap-1">
                    {property.featured && (
                        <Badge variant="warning" className="bg-amber-500/90 text-white backdrop-blur-sm">
                            Featured
                        </Badge>
                    )}
                    <Badge className="bg-black/60 text-white backdrop-blur-sm">
                        {property.property_type}
                    </Badge>
                </div>
            </Link>

            {/* Content */}
            <div className={cn("grid grid-rows-[auto_1fr_auto] p-4", isList && "py-5")}>
                <Link
                    to={`/property/${property.id}`}
                    className="space-y-1"
                >
                    <div className="flex items-center justify-between">
                        <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                            {formatPrice(property.price, property.currency)}
                            {property.listing_type === 'rent' && <span className="text-sm font-normal text-zinc-500">/mo</span>}
                        </p>
                    </div>
                    <h3 className="line-clamp-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {property.title}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="line-clamp-1">{property.city}, {property.country}</span>
                    </div>
                </Link>

                <div className="flex-1" /> {/* Spacer */}

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {property.bedrooms && (
                        <div className="flex items-center gap-1.5 justify-center">
                            <BedDouble className="h-4 w-4 text-zinc-400" />
                            <span className="font-medium text-zinc-700 dark:text-zinc-300">{property.bedrooms}</span>
                        </div>
                    )}
                    {property.bathrooms && (
                        <div className="flex items-center gap-1.5 justify-center">
                            <Bath className="h-4 w-4 text-zinc-400" />
                            <span className="font-medium text-zinc-700 dark:text-zinc-300">{property.bathrooms}</span>
                        </div>
                    )}
                    {property.area_sqft && (
                        <div className="flex items-center gap-1.5 justify-center">
                            <Square className="h-4 w-4 text-zinc-400" />
                            <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">{property.area_sqft}</span>
                        </div>
                    )}
                </div>
            </div>
        </Card>
    )
}

export function PropertyCardSkeleton({ viewMode = 'grid' }: { viewMode?: 'grid' | 'list' }) {
    const isList = viewMode === 'list'

    return (
        <Card className={cn(
            "flex overflow-hidden",
            isList ? "flex-row h-48" : "flex-col"
        )}>
            <Skeleton className={cn(isList ? "w-64 shrink-0" : "aspect-[4/3]")} />
            <div className="flex flex-1 flex-col p-4 space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
                <div className="flex gap-4 pt-2">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-12" />
                </div>
            </div>
        </Card>
    )
}
