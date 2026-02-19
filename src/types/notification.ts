export type NotificationType =
    | 'reservation_created' | 'reservation_confirmed' | 'reservation_cancelled' | 'reservation_completed'
    | 'new_message' | 'property_approved' | 'property_rejected' | 'property_sold'
    | 'new_inquiry' | 'account_verified' | 'report_resolved' | 'system_announcement'

export interface Notification {
    id: string
    user_id: string
    type: NotificationType
    title: string
    body: string
    is_read: boolean
    read_at: string | null
    action_url: string | null
    metadata: Record<string, unknown>
    created_at: string
}
