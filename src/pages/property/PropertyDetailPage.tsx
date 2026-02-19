import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
    Heart, Share2, MapPin, BedDouble, Bath, Square,
    Calendar, Info, Phone, MessageSquare, ChevronLeft,
    CheckCircle2, Star
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@/stores/authStore'
import { formatPrice, formatDate } from '@/lib/utils'
import type { PropertyDetail } from '@/types/property'

export default function PropertyDetailPage() {
    const { id } = useParams<{ id: string }>()
    const { savedPropertyIds, toggleSave } = useAuthStore()
    const isSaved = id ? savedPropertyIds.includes(id) : false

    const { data, isLoading, error } = useQuery({
        queryKey: ['property', id],
        queryFn: async () => {
            // 1. Fetch main property data
            const { data: property, error: propError } = await supabase
                .from('properties')
                .select('*')
                .eq('id', id)
                .single()

            if (propError) throw propError

            // 2. Fetch media
            const { data: media } = await supabase
                .from('property_media')
                .select('*')
                .eq('property_id', id)
                .order('sort_order', { ascending: true })

            // 3. Fetch seller info
            const { data: seller } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', property.seller_id)
                .single()

            return {
                property,
                media: media || [],
                seller: seller || {
                    id: property.seller_id,
                    full_name: 'Unknown Seller',
                    avatar_url: null,
                    verified: false,
                    member_since: property.created_at
                },
                is_saved: isSaved,
                reviews: [] // Placeholder
            } as PropertyDetail
        },
        enabled: !!id
    })

    if (isLoading) return <PropertyDetailSkeleton />
    if (error || !data) return <div className="py-20 text-center">Property not found.</div>

    const { property, media, seller } = data

    return (
        <div className="flex flex-col gap-6 pb-24 animate-fade-in -mx-4">
            {/* Mobile Header Overlays */}
            <div className="sticky top-16 z-20 flex items-center justify-between px-4 py-2 pointer-events-none">
                <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full bg-white/80 backdrop-blur-md pointer-events-auto"
                    onClick={() => window.history.back()}
                >
                    <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full bg-white/80 backdrop-blur-md pointer-events-auto"
                        onClick={() => {/* Share logic */ }}
                    >
                        <Share2 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        className={cn(
                            "rounded-full bg-white/80 backdrop-blur-md pointer-events-auto",
                            isSaved && "text-red-500"
                        )}
                        onClick={() => toggleSave(property.id)}
                    >
                        <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
                    </Button>
                </div>
            </div>

            {/* Hero Image Gallery */}
            <div className="-mt-14 h-72 w-full overflow-hidden bg-zinc-200 sm:h-[450px] sm:rounded-3xl sm:mx-4 sm:w-[calc(100%-2rem)]">
                <img
                    src={property.cover_image_url || '/placeholder-property.jpg'}
                    alt={property.title}
                    className="h-full w-full object-cover"
                />
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col gap-8 px-4 sm:flex-row sm:gap-12">
                <div className="flex-1 space-y-8">
                    {/* Title & Price */}
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="success" className="rounded-lg">{property.listing_type === 'sale' ? 'For Sale' : 'For Rent'}</Badge>
                            <Badge variant="outline" className="rounded-lg">{property.property_type}</Badge>
                            {property.featured && <Badge variant="warning" className="rounded-lg">Featured</Badge>}
                        </div>
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div className="space-y-1">
                                <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">{property.title}</h1>
                                <div className="flex items-center gap-1 text-zinc-500">
                                    <MapPin className="h-4 w-4" />
                                    <span>{property.address}, {property.city}</span>
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-indigo-600">
                                {formatPrice(property.price, property.currency)}
                                {property.listing_type === 'rent' && <span className="text-sm font-normal text-zinc-500"> / mo</span>}
                            </div>
                        </div>
                    </div>

                    {/* Quick Specs */}
                    <div className="grid grid-cols-2 gap-4 rounded-2xl border border-zinc-100 bg-zinc-50 p-6 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex flex-col items-center gap-1">
                            <BedDouble className="h-5 w-5 text-zinc-400" />
                            <span className="text-sm font-semibold">{property.bedrooms || '--'} Bedrooms</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <Bath className="h-5 w-5 text-zinc-400" />
                            <span className="text-sm font-semibold">{property.bathrooms || '--'} Bathrooms</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <Square className="h-5 w-5 text-zinc-400" />
                            <span className="text-sm font-semibold">{property.area_sqft || '--'} sqft</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <Calendar className="h-5 w-5 text-zinc-400" />
                            <span className="text-sm font-semibold">{property.year_built || 'N/A'} Built</span>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold">About this property</h2>
                        <p className="whitespace-pre-line leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {property.description}
                        </p>
                    </div>

                    {/* Amenities */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold">Amenities</h2>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                            {property.amenities.map(amenity => (
                                <div key={amenity} className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                    <span>{amenity}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar / Seller Card */}
                <div className="w-full shrink-0 sm:w-80">
                    <div className="sticky top-24 space-y-6 rounded-3xl border border-zinc-100 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="h-14 w-14 overflow-hidden rounded-full bg-zinc-200">
                                    <img src={seller.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${seller.id}`} alt={seller.full_name || 'Seller'} />
                                </div>
                                {seller.verified && (
                                    <div className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 dark:bg-zinc-950">
                                        <CheckCircle2 className="h-4 w-4 fill-indigo-600 text-white" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <Link to={`/seller/${seller.id}`} className="block font-bold hover:text-indigo-600 transition-colors">
                                    {seller.full_name}
                                </Link>
                                <div className="flex items-center gap-1 text-xs text-zinc-500">
                                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                    <span>4.9 (42 reviews)</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 border-t border-zinc-100 pt-6 dark:border-zinc-800">
                            <Button className="w-full rounded-xl gap-2 h-12">
                                <MessageSquare className="h-4 w-4" />
                                Message Seller
                            </Button>
                            <Button variant="outline" className="w-full rounded-xl gap-2 h-12">
                                <Phone className="h-4 w-4" />
                                Call Seller
                            </Button>
                        </div>

                        <div className="flex flex-col gap-2 pt-4">
                            <div className="flex justify-between text-xs">
                                <span className="text-zinc-500">Member since</span>
                                <span className="font-semibold">{formatDate(seller.member_since)}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-zinc-500">Response Rate</span>
                                <span className="font-semibold">98%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function PropertyDetailSkeleton() {
    return (
        <div className="flex flex-col gap-6 pb-24 animate-fade-in -mx-4 px-4 sm:px-0">
            <div className="h-72 w-full overflow-hidden bg-zinc-100 sm:h-[450px] sm:rounded-3xl" />
            <div className="flex flex-col gap-8 sm:flex-row sm:gap-12">
                <div className="flex-1 space-y-8">
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-4 w-1/3" />
                    </div>
                    <Skeleton className="h-32 w-full rounded-2xl" />
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                </div>
                <div className="w-full shrink-0 sm:w-80">
                    <Skeleton className="h-64 w-full rounded-3xl" />
                </div>
            </div>
        </div>
    )
}

// Importing CN since it's used in one place above if I decide to use it, although I didn't use it in final JSX.
import { cn } from '@/lib/utils'
