'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, MailCheck, XCircle } from 'lucide-react'

export default function Verify({ token, sent }: { token: string; sent: boolean }) {
  const [status, setStatus] = useState<'loading' | 'sent' | 'success' | 'error'>(token ? 'loading' : sent ? 'sent' : 'error')
  const [message, setMessage] = useState(token ? '' : sent ? 'Open the verification link we sent to your email address.' : 'This verification link is invalid.')

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const data = await response.json()
        if (cancelled) return
        setMessage(data.message ?? 'We could not verify this email address.')
        setStatus(response.ok ? 'success' : 'error')
      })
      .catch(() => {
        if (cancelled) return
        setMessage('We could not verify this email address. Please try again.')
        setStatus('error')
      })
    return () => { cancelled = true }
  }, [token])

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border/60 bg-surface p-8 text-center shadow-2xl shadow-black/20">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-primary/30">
          {status === 'loading' ? <Loader2 className="animate-spin text-primary" /> : status === 'success' ? <MailCheck className="text-success" /> : <XCircle className="text-error" />}
        </div>
        <h1 className="text-2xl font-bold text-text">
          {status === 'loading' ? 'Verifying your email' : status === 'success' ? 'Email verified' : status === 'sent' ? 'Check your inbox' : 'Verification failed'}
        </h1>
        <p className="mt-3 text-sm text-text-sub">
          {status === 'loading' ? 'This will only take a moment.' : message}
        </p>
        {(status === 'success' || status === 'sent') && (
          <Link href="/login" className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">
            {status === 'success' ? 'Go to sign in' : 'Back to sign in'}
          </Link>
        )}
        {status === 'error' && (
          <Link href="/register" className="mt-6 inline-flex rounded-xl border border-border px-5 py-3 text-sm font-bold text-text">
            Create an account again
          </Link>
        )}
      </div>
    </div>
  )
}
