'use client'
import { useState } from 'react'
import Logo from '@/components/ui/Logo'
import Button from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Mail, Lock, Eye, EyeOff, PawPrint, AlertCircle, Loader2 } from 'lucide-react'

export default function LoginForm() {
  const router = useRouter()
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })
      if (result?.error) {
        setError('Email or password is incorrect, or your email still needs verification.')
        return
      }
      router.replace('/dashboard')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">

        {/* Logo + brand */}
        <div className="mb-7 flex flex-col items-center text-center">
          <Logo />
          <p className="mt-3 text-sm" style={{ color: 'var(--color-text-sub)' }}>
            Safe, reliable pet transportation across Nigeria
          </p>
        </div>

        {/* Card */}
        <div
          className="overflow-hidden rounded-3xl shadow-[0_24px_70px_rgba(20,45,34,0.12)]"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          {/* Card header */}
          <div
            className="px-6 py-6 sm:px-8"
            style={{ borderBottom: '1px solid var(--color-border)' }}
          >
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
              Welcome back
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-text-sub)' }}>
              Sign in to your SafePaws account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 py-6 sm:px-8 sm:py-8">

            {/* Error banner */}
            {error && (
              <div
                className="flex items-center gap-3 rounded-xl px-4 py-3"
                style={{
                  background: 'color-mix(in srgb, var(--color-error) 10%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--color-error) 25%, transparent)',
                }}
              >
                <AlertCircle size={16} style={{ color: 'var(--color-error)', flexShrink: 0 }} />
                <p className="text-sm" style={{ color: 'var(--color-error)' }}>{error}</p>
              </div>
            )}

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--color-text-muted)' }}
                />
                <input
                  type="email"
                  id="login-email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="h-12 w-full rounded-xl pl-11 pr-4 text-sm outline-none transition-all disabled:opacity-50"
                  style={{
                    background: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)'
                    e.currentTarget.style.boxShadow = '0 0 0 3px color-mix(in srgb, var(--color-primary) 15%, transparent)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium transition-colors hover:underline"
                  style={{ color: 'var(--color-primary)' }}
                >
                  Forgot password?
                </Link>
              </div>
              <div
                className="flex h-12 w-full items-center rounded-xl transition-all"
                style={{
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                }}
                onFocus={(e: React.FocusEvent<HTMLDivElement>) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)'
                  e.currentTarget.style.boxShadow = '0 0 0 3px color-mix(in srgb, var(--color-primary) 15%, transparent)'
                }}
                onBlur={(e: React.FocusEvent<HTMLDivElement>) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    e.currentTarget.style.borderColor = 'var(--color-border)'
                    e.currentTarget.style.boxShadow = 'none'
                  }
                }}
              >
                <Lock
                  size={16}
                  className="ml-4 shrink-0"
                  style={{ color: 'var(--color-text-muted)' }}
                />
                <input
                  type={visible ? 'text' : 'password'}
                  id="login-password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="h-full flex-1 bg-transparent pl-3 pr-2 text-sm outline-none disabled:opacity-50"
                  style={{ color: 'var(--color-text)' }}
                />
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  className="flex items-center justify-center px-4 transition-colors"
                  style={{ color: 'var(--color-text-muted)' }}
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-primary)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)')}
                >
                  {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              size="md"
              variant="primary"
              disabled={loading}
              className="w-full justify-center mt-1"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <PawPrint size={16} />
                  Sign In
                </span>
              )}
            </Button>

          </form>

          {/* Card footer */}
          <div
            className="px-6 py-4 text-center sm:px-8"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            <p className="text-sm" style={{ color: 'var(--color-text-sub)' }}>
              New to SafePaws?{' '}
              <Link
                href="/register"
                className="font-semibold hover:underline transition-colors"
                style={{ color: 'var(--color-primary)' }}
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
          &copy; 2026 SafePaws Nigeria. All rights reserved.
        </p>
    </div>
  )
}
