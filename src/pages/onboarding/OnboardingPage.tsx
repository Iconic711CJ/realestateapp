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
        <div
            className="min-h-screen flex flex-col items-center justify-between px-6 py-12"
            style={{ background: 'rgb(var(--color-bg))' }}
        >
            {/* Skip button */}
            <div className="w-full flex justify-end">
                <button
                    onClick={handleSkip}
                    className="text-sm font-medium px-4 py-2 rounded-full transition-all duration-200"
                    style={{ color: 'rgb(var(--color-text-secondary))' }}
                >
                    Skip
                </button>
            </div>

            {/* Slide content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-sm text-center animate-fade-in" key={currentSlide}>
                {/* Icon circle */}
                <div
                    className="w-32 h-32 rounded-full flex items-center justify-center mb-8 animate-scale-in"
                    style={{ background: slide.gradient }}
                >
                    <Icon size={56} color="white" strokeWidth={1.5} />
                </div>

                {/* Text */}
                <h2
                    className="text-2xl font-bold mb-3 animate-slide-up"
                    style={{ color: 'rgb(var(--color-text))' }}
                >
                    {slide.title}
                </h2>
                <p
                    className="text-base leading-relaxed animate-slide-up"
                    style={{ color: 'rgb(var(--color-text-secondary))', animationDelay: '100ms' }}
                >
                    {slide.description}
                </p>
            </div>

            {/* Bottom: Dots + Button */}
            <div className="w-full max-w-sm">
                {/* Dots */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentSlide(i)}
                            className="rounded-full transition-all duration-300"
                            style={{
                                width: i === currentSlide ? 24 : 8,
                                height: 8,
                                background: i === currentSlide
                                    ? 'rgb(var(--color-primary))'
                                    : 'rgb(var(--color-border))',
                            }}
                        />
                    ))}
                </div>

                {/* Action button */}
                <button
                    onClick={handleNext}
                    className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-secondary)))' }}
                >
                    {isLast ? 'Get Started' : 'Next'}
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    )
}
