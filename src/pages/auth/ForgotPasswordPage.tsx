import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations'
import { supabase } from '@/lib/supabase'
import { ROUTES } from '@/lib/constants'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
    })

    const onSubmit = async (data: ForgotPasswordFormData) => {
        setIsLoading(true)
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
                redirectTo: `${window.location.origin}/reset-password`,
            })
            if (error) throw error
            setSent(true)
            toast.success('Reset link sent!')
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to send reset email'
            toast.error(message)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
            style={{ background: 'rgb(var(--color-bg))' }}
        >
            <div className="w-full max-w-sm animate-fade-in">
                <Link
                    to={ROUTES.LOGIN}
                    className="flex items-center gap-1 text-sm mb-8 transition-opacity hover:opacity-80"
                    style={{ color: 'rgb(var(--color-text-secondary))' }}
                >
                    <ArrowLeft size={16} /> Back to login
                </Link>

                <h1 className="text-2xl font-bold mb-2" style={{ color: 'rgb(var(--color-text))' }}>
                    Forgot Password?
                </h1>
                <p className="text-sm mb-6" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    {sent
                        ? 'Check your email for a password reset link.'
                        : "Enter your email and we'll send you a reset link."
                    }
                </p>

                {!sent && (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="relative">
                            <Mail
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2"
                                style={{ color: 'rgb(var(--color-text-tertiary))' }}
                            />
                            <input
                                {...register('email')}
                                type="email"
                                placeholder="you@example.com"
                                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                                style={{
                                    background: 'rgb(var(--color-bg-tertiary))',
                                    color: 'rgb(var(--color-text))',
                                    border: errors.email ? '1.5px solid rgb(var(--color-error))' : '1.5px solid transparent',
                                }}
                            />
                        </div>
                        {errors.email && (
                            <p className="text-xs" style={{ color: 'rgb(var(--color-error))' }}>{errors.email.message}</p>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
                            style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-primary-dark)))' }}
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                'Send Reset Link'
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}
