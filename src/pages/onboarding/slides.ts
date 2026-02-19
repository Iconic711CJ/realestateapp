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
        gradient: 'linear-gradient(135deg, rgb(99, 102, 241), rgb(79, 70, 229))',
    },
    {
        icon: Search,
        title: 'Smart Search',
        description: 'Filter by price, location, type, and amenities. Use map view to find properties near you.',
        gradient: 'linear-gradient(135deg, rgb(236, 72, 153), rgb(219, 39, 119))',
    },
    {
        icon: Heart,
        title: 'Save & Connect',
        description: 'Save your favorites, book viewings, and message sellers directly — all in one app.',
        gradient: 'linear-gradient(135deg, rgb(34, 211, 238), rgb(6, 182, 212))',
    },
]
