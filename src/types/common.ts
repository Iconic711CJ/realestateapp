export interface PaginatedResponse<T> {
    data: T[]
    total_count: number
    page: number
    page_size: number
    has_more: boolean
}

export interface ApiError {
    message: string
    code?: string
    details?: string
}

export type SortDirection = 'asc' | 'desc'
