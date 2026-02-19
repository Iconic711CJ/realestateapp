import { z } from 'zod'

// ===== Auth =====
export const loginSchema = z.object({
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
    full_name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirm_password: z.string(),
    user_type: z.enum(['buyer', 'seller']),
}).refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
})

export const forgotPasswordSchema = z.object({
    email: z.string().email('Please enter a valid email'),
})

export const resetPasswordSchema = z.object({
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
})

// ===== Profile =====
export const profileEditSchema = z.object({
    full_name: z.string().min(2, 'Name must be at least 2 characters'),
    username: z.string().min(3, 'Username must be at least 3 characters').regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores'),
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
    bio: z.string().max(500, 'Bio must be under 500 characters').optional(),
    website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
    location_city: z.string().optional(),
    location_country: z.string().optional(),
})

// ===== Property =====
export const propertyBasicInfoSchema = z.object({
    title: z.string().min(5, 'Title must be at least 5 characters').max(200),
    description: z.string().min(20, 'Description must be at least 20 characters').max(5000),
    property_type: z.enum(['apartment', 'house', 'villa', 'land', 'commercial', 'office', 'warehouse', 'farm', 'townhouse', 'studio']),
    listing_type: z.enum(['sale', 'rent', 'lease', 'short_term_rent']),
    price: z.number().positive('Price must be positive'),
    currency: z.string().default('USD'),
    price_negotiable: z.boolean().default(false),
    condition: z.enum(['new', 'excellent', 'good', 'fair', 'needs_renovation']).optional(),
    furnishing: z.enum(['unfurnished', 'semi_furnished', 'fully_furnished']).optional(),
    bedrooms: z.number().min(0).optional(),
    bathrooms: z.number().min(0).optional(),
    toilets: z.number().min(0).optional(),
    parking_spaces: z.number().min(0).optional(),
    area_sqft: z.number().positive('Area must be positive').optional(),
    lot_area_sqft: z.number().positive().optional(),
    year_built: z.number().min(1800).max(new Date().getFullYear()).optional(),
    amenities: z.array(z.string()).default([]),
})

export const propertyLocationSchema = z.object({
    address: z.string().min(5, 'Please enter a valid address'),
    city: z.string().min(2, 'City is required'),
    state: z.string().optional(),
    country: z.string().min(2, 'Country is required'),
    zip_code: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
})

// ===== Reservation =====
export const reservationSchema = z.object({
    scheduled_at: z.string().min(1, 'Please select a date and time'),
    notes: z.string().max(500).optional(),
    meeting_type: z.enum(['in_person', 'virtual']).default('in_person'),
    duration_mins: z.number().default(60),
})

// ===== Contact Seller =====
export const contactSellerSchema = z.object({
    message: z.string().min(5, 'Message must be at least 5 characters').max(1000),
})

// ===== Report =====
export const reportSchema = z.object({
    reason: z.string().min(5, 'Please describe the issue'),
    description: z.string().max(2000).optional(),
})

// ===== Types =====
export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type ProfileEditFormData = z.infer<typeof profileEditSchema>
export type PropertyBasicInfoFormData = z.infer<typeof propertyBasicInfoSchema>
export type PropertyLocationFormData = z.infer<typeof propertyLocationSchema>
export type ReservationFormData = z.infer<typeof reservationSchema>
export type ContactSellerFormData = z.infer<typeof contactSellerSchema>
export type ReportFormData = z.infer<typeof reportSchema>
