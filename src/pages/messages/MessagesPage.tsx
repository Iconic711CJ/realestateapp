import { MessageCircle } from 'lucide-react'

export default function MessagesPage() {
    return (
        <div className="animate-fade-in">
            <h1 className="text-xl font-bold mb-4" style={{ color: 'rgb(var(--color-text))' }}>Messages</h1>
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                    style={{ background: 'rgba(var(--color-primary), 0.1)' }}
                >
                    <MessageCircle size={28} style={{ color: 'rgb(var(--color-primary))' }} />
                </div>
                <h2 className="text-lg font-semibold mb-1" style={{ color: 'rgb(var(--color-text))' }}>No messages yet</h2>
                <p className="text-sm max-w-xs" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    Contact a seller to start a conversation about a property.
                </p>
            </div>
        </div>
    )
}
