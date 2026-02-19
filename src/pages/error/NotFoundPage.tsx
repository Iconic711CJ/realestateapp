import { useNavigate } from 'react-router-dom'
import { Home, SearchX } from 'lucide-react'
import { ROUTES } from '@/lib/constants'

export default function NotFoundPage() {
    const navigate = useNavigate()

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
            style={{ background: 'rgb(var(--color-bg))' }}
        >
            <div className="animate-fade-in">
                <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{ background: 'rgba(var(--color-error), 0.1)' }}
                >
                    <SearchX size={36} style={{ color: 'rgb(var(--color-error))' }} />
                </div>
                <h1 className="text-6xl font-black mb-2" style={{ color: 'rgb(var(--color-text))' }}>404</h1>
                <p className="text-lg font-semibold mb-2" style={{ color: 'rgb(var(--color-text))' }}>Page Not Found</p>
                <p className="text-sm mb-8 max-w-xs" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <button
                    onClick={() => navigate(ROUTES.HOME)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-primary-dark)))' }}
                >
                    <Home size={18} /> Go Home
                </button>
            </div>
        </div>
    )
}
