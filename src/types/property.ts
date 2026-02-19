export type PropertyType = 'apartment' | 'house' | 'villa' | 'land' | 'commercial' | 'office' | 'warehouse' | 'farm' | 'townhouse' | 'studio'
export type ListingType = 'sale' | 'rent' | 'lease' | 'short_term_rent'
export type PropertyStatus = 'draft' | 'pending_review' | 'active' | 'rejected' | 'sold' | 'rented' | 'archived'
export type PropertyCondition = 'new' | 'excellent' | 'good' | 'fair' | 'needs_renovation'
export type FurnishingStatus = 'unfurnished' | 'semi_furnished' | 'fully_furnished'
export type MediaType = 'image' | 'video' | 'floor_plan' | 'virtual_tour'

export interface Property {
    id: string
    seller_id: string
    title: string
    slug: string | null
    description: string | null
    property_type: PropertyType
    listing_type: ListingType
    status: PropertyStatus
    price: number
    price_negotiable: boolean
    currency: string
    price_per_sqft: number | null
    condition: PropertyCondition | null
    furnishing: FurnishingStatus | null
    address: string | null
    city: string
    state: string | null
    country: string
    zip_code: string | null
    latitude: number | null
    longitude: number | null
    bedrooms: number | null
    bathrooms: number | null
    toilets: number | null
    parking_spaces: number | null
    floors: number | null
    floor_number: number | null
    area_sqft: number | null
    lot_area_sqft: number | null
    year_built: number | null
    amenities: string[]
    nearby: string[]
    tags: string[]
    cover_image_url: string | null
    featured: boolean
    featured_until: string | null
    rejection_reason: string | null
    admin_notes: string | null
    reviewed_by: string | null
    reviewed_at: string | null
    views_count: number
    saves_count: number
    inquiries_count: number
    reservations_count: number
    available_from: string | null
    is_deleted: boolean
    created_at: string
    updated_at: string
}

export interface PropertyMedia {
    id: string
    property_id: string
    url: string
    storage_path: string
    media_type: MediaType
    is_cover: boolean
    caption: string | null
    width: number | null
    height: number | null
    duration_sec: number | null
    file_size_kb: number | null
    sort_order: number
    created_at: string
}

export interface PropertySearchResult {
    id: string
    title: string
    slug: string | null
    property_type: PropertyType
    listing_type: ListingType
    status: PropertyStatus
    price: number
    currency: string
    city: string
    country: string
    bedrooms: number | null
    bathrooms: number | null
    area_sqft: number | null
    cover_image_url: string | null
    featured: boolean
    views_count: number
    saves_count: number
    created_at: string
    seller_id: string
    seller_name: string | null
    seller_avatar: string | null
    seller_verified: boolean
    is_saved: boolean
    total_count: number
}

export interface PropertyFilters {
    query?: string
    property_type?: PropertyType
    listing_type?: ListingType
    min_price?: number
    max_price?: number
    city?: string
    country?: string
    bedrooms_min?: number
    bathrooms_min?: number
    area_min?: number
    area_max?: number
    amenities?: string[]
    featured_only?: boolean
    lat?: number
    lng?: number
    radius_km?: number
    sort_by?: 'price_asc' | 'price_desc' | 'created_at' | 'views'
}

export interface PropertyDetail {
    property: Property
    seller: {
        id: string
        full_name: string | null
        avatar_url: string | null
        phone: string | null
        whatsapp: string | null
        verified: boolean
        total_listings: number
        response_rate: number | null
        rating: number | null
        member_since: string
    }
    media: PropertyMedia[]
    is_saved: boolean
    reviews: {
        id: string
        rating: number
        comment: string | null
        created_at: string
        reviewer_name: string | null
        reviewer_avatar: string | null
    }[]
}
