import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Building2, Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginFormData } from '@/lib/validations'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/lib/constants'
import toast from 'react-hot-toast'
import '@/styles/animations.css'

export default function LoginPage() {
    const navigate = useNavigate()
    const { setSession, setProfile } = useAuthStore()
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    })

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true)
        try {
            const { data: authData, error } = await supabase.auth.signInWithPassword({
                email: data.email,
                password: data.password,
            })

            if (error) throw error

            if (authData.session) {
                setSession(authData.session)

                // Fetch profile
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', authData.session.user.id)
                    .single()

                if (profile) setProfile(profile)
                toast.success('Welcome back!')
                navigate(ROUTES.HOME, { replace: true })
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Login failed'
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
                {/* Logo */}
                <div className="text-center mb-8">
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-secondary)))' }}
                    >
                        <Building2 size={32} color="white" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-2xl font-bold" style={{ color: 'rgb(var(--color-text))' }}>
                        Welcome Back
                    </h1>
                    <p className="text-sm mt-1" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                        Sign in to your account
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Email */}
                    <div>
                        <label className="text-sm font-medium mb-1.5 block" style={{ color: 'rgb(var(--color-text))' }}>
                            Email
                        </label>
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
                            <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="text-sm font-medium mb-1.5 block" style={{ color: 'rgb(var(--color-text))' }}>
                            Password
                        </label>
                        <div className="relative">
                            <Lock
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2"
                                style={{ color: 'rgb(var(--color-text-tertiary))' }}
                            />
                            <input
                                {...register('password')}
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-12 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                                style={{
                                    background: 'rgb(var(--color-bg-tertiary))',
                                    color: 'rgb(var(--color-text))',
                                    border: errors.password ? '1.5px solid rgb(var(--color-error))' : '1.5px solid transparent',
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2"
                                style={{ color: 'rgb(var(--color-text-tertiary))' }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Forgot Password */}
                    <div className="flex justify-end">
                        <Link
                            to={ROUTES.FORGOT_PASSWORD}
                            className="text-sm font-medium transition-opacity hover:opacity-80"
                            style={{ color: 'rgb(var(--color-primary))' }}
                        >
                            Forgot Password?
                        </Link>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-primary-dark)))' }}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                {/* Register link */}
                <p className="text-center text-sm mt-6" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    Don't have an account?{' '}
                    <Link
                        to={ROUTES.REGISTER}
                        className="font-semibold transition-opacity hover:opacity-80"
                        style={{ color: 'rgb(var(--color-primary))' }}
                    >
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    )
}
