import { create } from 'zustand'
import type { Conversation } from '@/types/message'

interface ConversationState {
    activeConversation: Conversation | null
    conversations: Conversation[]
    totalUnread: number

    setActiveConversation: (conversation: Conversation | null) => void
    setConversations: (conversations: Conversation[]) => void
    updateConversation: (id: string, updates: Partial<Conversation>) => void
    setTotalUnread: (count: number) => void
}

export const useConversationStore = create<ConversationState>()((set) => ({
    activeConversation: null,
    conversations: [],
    totalUnread: 0,

    setActiveConversation: (activeConversation) => set({ activeConversation }),

    setConversations: (conversations) =>
        set({
            conversations,
            totalUnread: conversations.reduce((acc, c) => acc + c.unread_count, 0),
        }),

    updateConversation: (id, updates) =>
        set((state) => ({
            conversations: state.conversations.map((c) =>
                c.id === id ? { ...c, ...updates } : c
            ),
        })),

    setTotalUnread: (totalUnread) => set({ totalUnread }),
}))
