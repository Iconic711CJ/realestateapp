import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import { slides } from './slides'
import '@/styles/animations.css'

export default function OnboardingPage() {
    const navigate = useNavigate()
    const [currentSlide, setCurrentSlide] = useState(0)

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(currentSlide + 1)
        } else {
            handleFinish()
        }
    }

    const handleSkip = () => handleFinish()

    const handleFinish = () => {
        localStorage.setItem('hasOnboarded', 'true')
        navigate(ROUTES.LOGIN, { replace: true })
    }

    const slide = slides[currentSlide]
    const Icon = slide.icon
    const isLast = currentSlide === slides.length - 1

    return (
        <div className="min-h-screen grid grid-rows-[auto_1fr_auto] p-10 max-w-xl mx-auto bg-[rgb(var(--color-bg))] overflow-hidden">
            {/* Skip button - Elegant & Subtle */}
            <div className="flex justify-end animate-fade-in">
                <button
                    onClick={handleSkip}
                    className="text-sm font-bold tracking-widest uppercase px-5 py-2.5 rounded-full border border-[rgb(var(--color-border))] text-[rgb(var(--color-text-tertiary))] hover:text-[rgb(var(--color-primary-light))] hover:border-[rgb(var(--color-primary-light))] transition-all duration-300"
                >
                    Skip
                </button>
            </div>

            {/* Slide content - Centered & Spacious */}
            <div className="flex flex-col items-center justify-center text-center animate-fade-in px-4" key={currentSlide}>
                {/* Icon square - Refined with glow */}
                <div
                    className="w-40 h-40 flex items-center justify-center mb-12 animate-scale-in rounded-3xl shadow-premium border border-white/20 relative group"
                    style={{ background: slide.gradient }}
                >
                    <div className="absolute inset-0 rounded-3xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Icon size={72} color="white" strokeWidth={1} className="drop-shadow-lg" />
                </div>

                {/* Text - High-end typography */}
                <h2
                    className="text-4xl lg:text-5xl font-extrabold mb-6 animate-slide-up tracking-tight leading-tight"
                    style={{ color: 'rgb(var(--color-text))' }}
                >
                    {slide.title}
                </h2>
                <p
                    className="text-xl leading-relaxed animate-slide-up max-w-md mx-auto"
                    style={{ color: 'rgb(var(--color-text-secondary))', animationDelay: '100ms' }}
                >
                    {slide.description}
                </p>
            </div>

            {/* Bottom: Dots + Button - Refined controls */}
            <div className="grid gap-10 animate-slide-up" style={{ animationDelay: '200ms' }}>
                {/* Dots - Modern elongated pills */}
                <div className="flex items-center justify-center gap-2.5">
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentSlide(i)}
                            className="transition-all duration-500 rounded-full"
                            style={{
                                width: i === currentSlide ? 40 : 10,
                                height: 10,
                                background: i === currentSlide
                                    ? 'rgb(var(--color-primary))'
                                    : 'rgb(var(--color-border))',
                                boxShadow: i === currentSlide ? '0 0 15px rgba(30, 58, 138, 0.3)' : 'none'
                            }}
                        />
                    ))}
                </div>

                {/* Action button - Premium oversized */}
                <button
                    onClick={handleNext}
                    className="w-full py-6 rounded-2xl font-black text-white flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] premium-gradient shadow-premium group"
                >
                    <span className="text-lg tracking-[0.1em] uppercase">{isLast ? 'Enter Platform' : 'Continue'}</span>
                    <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                </button>
            </div>
        </div>
    )
}
