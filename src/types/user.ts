export type UserType = 'buyer' | 'seller' | 'admin' | 'super_admin'

export interface Profile {
    id: string
    full_name: string | null
    username: string | null
    avatar_url: string | null
    cover_photo_url: string | null
    phone: string | null
    whatsapp: string | null
    email: string | null
    user_type: UserType
    bio: string | null
    website: string | null
    location_city: string | null
    location_country: string | null
    verified: boolean
    is_banned: boolean
    ban_reason: string | null
    total_listings: number
    total_sales: number
    response_rate: number | null
    response_time_hours: number | null
    rating: number | null
    total_reviews: number
    last_seen_at: string | null
    push_token: string | null
    notification_prefs: {
        new_message: boolean
        reservation_updates: boolean
        property_updates: boolean
        marketing: boolean
    }
    created_at: string
    updated_at: string
}

export interface PublicProfile {
    id: string
    full_name: string | null
    username: string | null
    avatar_url: string | null
    cover_photo_url: string | null
    bio: string | null
    user_type: UserType
    verified: boolean
    total_listings: number
    rating: number | null
    total_reviews: number
    response_rate: number | null
    member_since: string
}
