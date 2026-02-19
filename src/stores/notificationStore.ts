import { create } from 'zustand'
import type { Notification } from '@/types/notification'

interface NotificationState {
    notifications: Notification[]
    unreadCount: number

    setNotifications: (notifications: Notification[]) => void
    addNotification: (notification: Notification) => void
    markAsRead: (id: string) => void
    markAllAsRead: () => void
    setUnreadCount: (count: number) => void
    removeNotification: (id: string) => void
    clearAll: () => void
}

export const useNotificationStore = create<NotificationState>()((set) => ({
    notifications: [],
    unreadCount: 0,

    setNotifications: (notifications) =>
        set({
            notifications,
            unreadCount: notifications.filter((n) => !n.is_read).length,
        }),

    addNotification: (notification) =>
        set((state) => ({
            notifications: [notification, ...state.notifications],
            unreadCount: state.unreadCount + (notification.is_read ? 0 : 1),
        })),

    markAsRead: (id) =>
        set((state) => ({
            notifications: state.notifications.map((n) =>
                n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
        })),

    markAllAsRead: () =>
        set((state) => ({
            notifications: state.notifications.map((n) => ({
                ...n,
                is_read: true,
                read_at: new Date().toISOString(),
            })),
            unreadCount: 0,
        })),

    setUnreadCount: (count) => set({ unreadCount: count }),

    removeNotification: (id) =>
        set((state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: state.notifications.find((n) => n.id === id && !n.is_read)
                ? state.unreadCount - 1
                : state.unreadCount,
        })),

    clearAll: () => set({ notifications: [], unreadCount: 0 }),
}))
