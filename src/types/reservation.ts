export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled_by_buyer' | 'cancelled_by_seller' | 'completed' | 'no_show'

export interface Reservation {
    id: string
    property_id: string
    buyer_id: string
    seller_id: string
    scheduled_at: string
    duration_mins: number
    status: ReservationStatus
    notes: string | null
    seller_notes: string | null
    meeting_type: 'in_person' | 'virtual'
    meeting_link: string | null
    cancelled_at: string | null
    cancelled_by: string | null
    cancellation_reason: string | null
    completed_at: string | null
    reminder_sent: boolean
    created_at: string
    updated_at: string
}
