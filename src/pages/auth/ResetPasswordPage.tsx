import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { resetPasswordSchema, type ResetPasswordFormData } from '@/lib/validations'
import { supabase } from '@/lib/supabase'
import { ROUTES } from '@/lib/constants'
import toast from 'react-hot-toast'

export default function ResetPasswordPage() {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
    })

    const onSubmit = async (data: ResetPasswordFormData) => {
        setIsLoading(true)
        try {
            const { error } = await supabase.auth.updateUser({ password: data.password })
            if (error) throw error
            toast.success('Password updated successfully!')
            navigate(ROUTES.LOGIN, { replace: true })
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to reset password'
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
                <h1 className="text-2xl font-bold mb-2" style={{ color: 'rgb(var(--color-text))' }}>
                    Reset Password
                </h1>
                <p className="text-sm mb-6" style={{ color: 'rgb(var(--color-text-secondary))' }}>
                    Enter your new password below.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* New Password */}
                    <div>
                        <label className="text-sm font-medium mb-1.5 block" style={{ color: 'rgb(var(--color-text))' }}>New Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--color-text-tertiary))' }} />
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
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--color-text-tertiary))' }}>
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {errors.password && <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>{errors.password.message}</p>}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="text-sm font-medium mb-1.5 block" style={{ color: 'rgb(var(--color-text))' }}>Confirm Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--color-text-tertiary))' }} />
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
                        {errors.confirm_password && <p className="text-xs mt-1" style={{ color: 'rgb(var(--color-error))' }}>{errors.confirm_password.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-primary-dark)))' }}
                    >
                        {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    )
}
