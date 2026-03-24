'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Logo } from '@/components/ui/Logo'
import { Eye, EyeOff, AlertCircle, Check } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'BIDDER' as 'BIDDER' | 'SELLER' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Registration failed.')
        return
      }

      // Auto sign in
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (result?.ok) {
        router.push(formData.role === 'BIDDER' ? '/register/bidder' : '/dashboard')
      }
    } catch (e) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Logo size="lg" className="justify-center mb-6 block" />
          <h1 className="font-grotesk font-bold text-2xl text-brand-offwhite">Create your account</h1>
          <p className="text-brand-secondary mt-2">Free forever. No hidden fees.</p>
        </div>

        <div className="bg-brand-card border border-brand-border rounded-2xl p-8">
          {/* Google OAuth */}
          <button
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            className="w-full flex items-center justify-center gap-3 border border-brand-border rounded-xl py-3.5 text-sm font-medium text-brand-offwhite hover:bg-white/5 transition-colors mb-6"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign up with Google
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-brand-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-brand-card px-4 text-xs text-brand-secondary">or create with email</span>
            </div>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { role: 'BIDDER' as const, label: '🔍 I want to buy', desc: 'Browse and bid on homes' },
              { role: 'SELLER' as const, label: '🏠 I want to sell', desc: 'List my home for auction' },
            ].map(({ role, label, desc }) => (
              <button
                key={role}
                type="button"
                onClick={() => setFormData(f => ({ ...f, role }))}
                className={`border rounded-xl p-4 text-left transition-colors ${
                  formData.role === role ? 'border-brand-green bg-brand-green/10' : 'border-brand-border hover:border-brand-green/30'
                }`}
              >
                <div className="text-sm font-medium text-brand-offwhite mb-1">{label}</div>
                <div className="text-xs text-brand-secondary">{desc}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-brand-secondary mb-2">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                required
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
              />
            </div>

            <div>
              <label className="block text-sm text-brand-secondary mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                required
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
              />
            </div>

            <div>
              <label className="block text-sm text-brand-secondary mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={e => setFormData(f => ({ ...f, password: e.target.value }))}
                  placeholder="Min 8 characters"
                  required
                  className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 pr-12 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-secondary"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm text-brand-secondary mb-2">Confirm Password</label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={e => setFormData(f => ({ ...f, confirmPassword: e.target.value }))}
                placeholder="Repeat password"
                required
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-green text-black font-semibold py-3.5 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-xs text-brand-secondary text-center">
              By signing up, you agree to our{' '}
              <Link href="/terms" className="text-brand-green hover:underline">Terms of Service</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-brand-green hover:underline">Privacy Policy</Link>
            </p>
          </form>
        </div>

        <p className="text-center text-sm text-brand-secondary mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-brand-green hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
