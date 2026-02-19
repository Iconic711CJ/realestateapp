import { create } from 'zustand'
import type { PropertyFilters } from '@/types/property'

interface PropertyState {
    filters: PropertyFilters
    isFiltersOpen: boolean

    setFilters: (filters: Partial<PropertyFilters>) => void
    resetFilters: () => void
    setFiltersOpen: (open: boolean) => void
}

const defaultFilters: PropertyFilters = {
    query: '',
    sort_by: 'created_at',
}

export const usePropertyStore = create<PropertyState>()((set) => ({
    filters: defaultFilters,
    isFiltersOpen: false,

    setFilters: (filters) =>
        set((state) => ({
            filters: { ...state.filters, ...filters },
        })),

    resetFilters: () => set({ filters: defaultFilters }),

    setFiltersOpen: (isFiltersOpen) => set({ isFiltersOpen }),
}))
