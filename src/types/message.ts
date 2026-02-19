export interface Conversation {
    id: string
    property_id: string | null
    property_title: string | null
    property_cover: string | null
    other_user_id: string
    other_user_name: string | null
    other_user_avatar: string | null
    last_message: string | null
    last_message_at: string | null
    unread_count: number
}

export interface Message {
    id: string
    conversation_id: string
    sender_id: string
    content: string | null
    attachment_url: string | null
    attachment_type: string | null
    is_read: boolean
    read_at: string | null
    is_deleted: boolean
    created_at: string
}
