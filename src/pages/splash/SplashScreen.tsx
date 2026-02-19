import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import '@/styles/animations.css'

export default function SplashScreen() {
    const navigate = useNavigate()
    const [fadeOut, setFadeOut] = useState(false)

    useEffect(() => {
        const hasOnboarded = localStorage.getItem('hasOnboarded')

        const fadeTimer = setTimeout(() => setFadeOut(true), 1800)
        const navTimer = setTimeout(() => {
            navigate(hasOnboarded ? ROUTES.LOGIN : ROUTES.ONBOARDING, { replace: true })
        }, 2300)

        return () => {
            clearTimeout(fadeTimer)
            clearTimeout(navTimer)
        }
    }, [navigate])

    return (
        <div
            className={`fixed inset-0 flex flex-col items-center justify-center z-50 ${fadeOut ? 'animate-splash-fade-out' : ''}`}
            style={{
                background: 'linear-gradient(135deg, rgb(10, 10, 26) 0%, rgb(30, 27, 75) 50%, rgb(10, 10, 26) 100%)',
            }}
        >
            {/* Ambient glow */}
            <div
                className="absolute w-64 h-64 rounded-full opacity-30 blur-3xl"
                style={{
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.6), transparent)',
                    top: '30%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                }}
            />

            {/* Logo */}
            <div className="animate-splash-logo relative">
                <div
                    className="w-24 h-24 rounded-3xl flex items-center justify-center animate-pulse-glow"
                    style={{
                        background: 'linear-gradient(135deg, rgb(99, 102, 241), rgb(236, 72, 153))',
                    }}
                >
                    <Building2 size={48} color="white" strokeWidth={1.5} />
                </div>
            </div>

            {/* Text */}
            <div className="mt-6 text-center animate-splash-text">
                <h1 className="text-3xl font-bold text-white tracking-tight">
                    Real<span style={{ color: 'rgb(129, 140, 248)' }}>Estate</span>
                </h1>
                <p className="text-sm mt-2" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                    Find your perfect property
                </p>
            </div>

            {/* Loading dots */}
            <div className="flex gap-1.5 mt-10 animate-splash-text">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{
                            background: 'rgba(129, 140, 248, 0.6)',
                            animation: `float 1.2s ease-in-out ${i * 0.2}s infinite`,
                        }}
                    />
                ))}
            </div>
        </div>
    )
}
