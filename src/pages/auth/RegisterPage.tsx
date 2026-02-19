import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Building2, Eye, EyeOff, Mail, Lock, User, Users } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterFormData } from '@/lib/validations'
import { supabase } from '@/lib/supabase'
import { ROUTES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import '@/styles/animations.css'

export default function RegisterPage() {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: { user_type: 'buyer' },
    })

    const selectedType = watch('user_type')

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true)
        try {
            const { error } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        full_name: data.full_name,
                        user_type: data.user_type,
                    },
                },
            })

            if (error) throw error

            toast.success('Account created! Check your email to verify.')
            navigate(ROUTES.LOGIN, { replace: true })
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Registration failed'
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
                <div className="text-center mb-6">
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-secondary)))' }}
                    >
                        <Building2 size={32} color="white" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-2xl font-bold" style={{ color: 'rgb(var(--color-text))' }}>
                        Create Account
                    </h1>
                    <p className="text-sm mt-1" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                        Join thousands finding their dream property
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Role Selection */}
                    <div>
                        <label className="text-sm font-medium mb-2 block" style={{ color: 'rgb(var(--color-text))' }}>
                            I want to
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { value: 'buyer' as const, label: 'Buy / Rent', icon: User, desc: 'Find properties' },
                                { value: 'seller' as const, label: 'Sell / List', icon: Users, desc: 'List properties' },
                            ].map(({ value, label, icon: Icon, desc }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setValue('user_type', value)}
                                    className={cn(
                                        'flex flex-col items-center gap-1.5 p-4 rounded-xl transition-all duration-200 border-2',
                                    )}
                                    style={{
                                        borderColor: selectedType === value ? 'rgb(var(--color-primary))' : 'rgb(var(--color-border))',
                                        background: selectedType === value ? 'rgba(var(--color-primary), 0.08)' : 'rgb(var(--color-bg-tertiary))',
                                        color: selectedType === value ? 'rgb(var(--color-primary))' : 'rgb(var(--color-text-secondary))',
                                    }}
                                >
                                    <Icon size={22} />
                                    <span className="text-sm font-semibold">{label}</span>
                                    <span className="text-[11px] opacity-70">{desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Full Name */}
                    <div>
                        <label className="text-sm font-medium mb-1.5 block" style={{ color: 'rgb(var(--color-text))' }}>
                            Full Name
                        </label>
                        <div className="relative">
                            <User
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2"
                                style={{ color: 'rgb(var(--color-text-tertiary))' }}
                            />
                            <input
                                {...register('full_name')}
                                type="text"
                                placeholder="John Doe"
                                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                                style={{
                                    background: 'rgb(var(--color-bg-tertiary))',
                                    color: 'rgb(var(--color-text))',
                                    border: errors.full_name ? '1.5px solid rgb(var(--color-error))' : '1.5px solid transparent',
                                }}
                            />
                        </div>
                        {errors.full_name && (
                            <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>{errors.full_name.message}</p>
                        )}
                    </div>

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
                            <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>{errors.email.message}</p>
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
                                placeholder="Min. 6 characters"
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
                            <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>{errors.password.message}</p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="text-sm font-medium mb-1.5 block" style={{ color: 'rgb(var(--color-text))' }}>
                            Confirm Password
                        </label>
                        <div className="relative">
                            <Lock
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2"
                                style={{ color: 'rgb(var(--color-text-tertiary))' }}
                            />
                            <input
                                {...register('confirm_password')}
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Repeat password"
                                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                                style={{
                                    background: 'rgb(var(--color-bg-tertiary))',
                                    color: 'rgb(var(--color-text))',
                                    border: errors.confirm_password ? '1.5px solid rgb(var(--color-error))' : '1.5px solid transparent',
                                }}
                            />
                        </div>
                        {errors.confirm_password && (
                            <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>{errors.confirm_password.message}</p>
                        )}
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
                            'Create Account'
                        )}
                    </button>
                </form>

                {/* Login link */}
                <p className="text-center text-sm mt-6" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    Already have an account?{' '}
                    <Link
                        to={ROUTES.LOGIN}
                        className="font-semibold transition-opacity hover:opacity-80"
                        style={{ color: 'rgb(var(--color-primary))' }}
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    )
}
