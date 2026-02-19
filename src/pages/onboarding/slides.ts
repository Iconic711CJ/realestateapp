import { Building2, Search, Heart } from 'lucide-react'

export interface OnboardingSlide {
    icon: React.ElementType
    title: string
    description: string
    gradient: string
}

export const slides: OnboardingSlide[] = [
    {
        icon: Building2,
        title: 'Discover Properties',
        description: 'Browse thousands of listings from verified sellers. Find homes, apartments, land, and commercial spaces.',
        gradient: 'rgb(var(--color-primary))',
    },
    {
        icon: Search,
        title: 'Smart Search',
        description: 'Filter by price, location, type, and amenities. Use map view to find properties near you.',
        gradient: 'rgb(var(--color-primary-light))',
    },
    {
        icon: Heart,
        title: 'Save & Connect',
        description: 'Save your favorites, book viewings, and message sellers directly — all in one app.',
        gradient: 'rgb(var(--color-secondary))',
    },
]
