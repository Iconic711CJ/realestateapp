// ===== Route Paths =====
export const ROUTES = {
    // Public
    SPLASH: '/',
    ONBOARDING: '/onboarding',
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    RESET_PASSWORD: '/reset-password',

    // Main App
    HOME: '/home',
    SEARCH: '/search',
    SAVED: '/saved',
    MESSAGES: '/messages',
    CONVERSATION: '/messages/:conversationId',
    PROFILE: '/profile',
    SETTINGS: '/settings',
    EDIT_PROFILE: '/profile/edit',
    PUBLIC_PROFILE: '/user/:username',

    // Property
    PROPERTY_DETAIL: '/property/:id',
    ADD_PROPERTY: '/property/new',
    EDIT_PROPERTY: '/property/:id/edit',

    // Reservations
    RESERVATIONS: '/reservations',

    // Seller
    SELLER_DASHBOARD: '/seller/dashboard',
    MY_LISTINGS: '/seller/listings',

    // Admin
    ADMIN_DASHBOARD: '/admin',
    ADMIN_USERS: '/admin/users',
    ADMIN_PROPERTIES: '/admin/properties',
    ADMIN_REPORTS: '/admin/reports',
    ADMIN_RESERVATIONS: '/admin/reservations',
    ADMIN_ACTIVITY_LOG: '/admin/activity',

    // Super Admin
    SUPER_ADMIN_DASHBOARD: '/super-admin',
    SUPER_ADMIN_MANAGE: '/super-admin/manage',
    PLATFORM_SETTINGS: '/super-admin/settings',

    // Error
    NOT_FOUND: '/404',
    UNAUTHORIZED: '/403',
} as const

// ===== User Types =====
export const USER_TYPES = {
    BUYER: 'buyer',
    SELLER: 'seller',
    ADMIN: 'admin',
    SUPER_ADMIN: 'super_admin',
} as const

// ===== Property Types =====
export const PROPERTY_TYPES = [
    { value: 'apartment', label: 'Apartment', icon: '🏢' },
    { value: 'house', label: 'House', icon: '🏠' },
    { value: 'villa', label: 'Villa', icon: '🏡' },
    { value: 'land', label: 'Land', icon: '🌍' },
    { value: 'commercial', label: 'Commercial', icon: '🏪' },
    { value: 'office', label: 'Office', icon: '🏢' },
    { value: 'warehouse', label: 'Warehouse', icon: '🏭' },
    { value: 'farm', label: 'Farm', icon: '🌾' },
    { value: 'townhouse', label: 'Townhouse', icon: '🏘️' },
    { value: 'studio', label: 'Studio', icon: '🛏️' },
] as const

// ===== Listing Types =====
export const LISTING_TYPES = [
    { value: 'sale', label: 'For Sale' },
    { value: 'rent', label: 'For Rent' },
    { value: 'lease', label: 'For Lease' },
    { value: 'short_term_rent', label: 'Short-Term Rent' },
] as const

// ===== Property Status =====
export const PROPERTY_STATUS = {
    DRAFT: 'draft',
    PENDING_REVIEW: 'pending_review',
    ACTIVE: 'active',
    REJECTED: 'rejected',
    SOLD: 'sold',
    RENTED: 'rented',
    ARCHIVED: 'archived',
} as const

// ===== Amenities =====
export const AMENITIES = [
    'Swimming Pool', 'Gym', 'Parking', 'Security', 'Garden',
    'Balcony', 'Elevator', 'Air Conditioning', 'Furnished',
    'Pet Friendly', 'Laundry', 'Storage', 'Fireplace',
    'Terrace', 'CCTV', 'Intercom', 'Generator',
    'Water Tank', 'Solar Panels', 'Smart Home',
] as const

// ===== Currencies =====
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'ZAR', 'NGN', 'KES', 'GHS', 'ZMW'] as const

// ===== Bottom Nav Tabs =====
export const BOTTOM_NAV_TABS = [
    { path: ROUTES.HOME, label: 'Home', icon: 'Home' },
    { path: ROUTES.SEARCH, label: 'Search', icon: 'Search' },
    { path: ROUTES.SAVED, label: 'Saved', icon: 'Heart' },
    { path: ROUTES.MESSAGES, label: 'Messages', icon: 'MessageCircle' },
    { path: ROUTES.PROFILE, label: 'Profile', icon: 'User' },
] as const

// ===== Media Limits =====
export const MEDIA_LIMITS = {
    MAX_IMAGES: 10,
    MAX_VIDEOS: 1,
    MAX_IMAGE_SIZE_MB: 10,
    MAX_VIDEO_SIZE_MB: 200,
    ACCEPTED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    ACCEPTED_VIDEO_TYPES: ['video/mp4', 'video/webm', 'video/quicktime'],
} as const

// ===== Breakpoints =====
export const BREAKPOINTS = {
    SM: 640,
    MD: 768,
    LG: 1024,
    XL: 1280,
} as const
