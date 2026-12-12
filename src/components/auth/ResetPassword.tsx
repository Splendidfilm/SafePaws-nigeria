'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Loader2, LockKeyhole, CheckCircle2 } from 'lucide-react'
import Button from '@/components/ui/button'

export default function ResetPassword({ token }: { token: string }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!token) {
      setError('This reset link is missing or invalid. Request a new one.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.message ?? 'We could not reset your password.')
        return
      }
      router.replace('/login?password-reset=1')
    } catch {
      setError('We could not reset your password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border/60 bg-surface p-8 shadow-2xl shadow-black/20">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-primary/30">
            <LockKeyhole className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-text">Choose a new password</h1>
          <p className="mt-2 text-sm text-text-sub">Use at least 8 characters, including an uppercase letter and a number.</p>
        </div>
        {error && (
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-error/20 bg-error/10 px-4 py-3">
            <AlertCircle className="shrink-0 text-error" size={17} />
            <p className="text-sm text-error">{error}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-medium text-text">
            New password
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="new-password" required minLength={8} maxLength={72} className="h-12 rounded-xl border border-border bg-bg px-4 text-text outline-none focus:border-primary" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-text">
            Confirm new password
            <input value={confirm} onChange={(event) => setConfirm(event.target.value)} type="password" autoComplete="new-password" required minLength={8} maxLength={72} className="h-12 rounded-xl border border-border bg-bg px-4 text-text outline-none focus:border-primary" />
          </label>
          <Button type="submit" disabled={loading || !token} className="mt-2 w-full justify-center">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Saving password...</> : <><CheckCircle2 size={16} /> Save new password</>}
          </Button>
          <Link href="/login" className="text-center text-sm font-medium text-text-sub hover:text-primary">Back to sign in</Link>
        </form>
      </div>
    </div>
  )
}
