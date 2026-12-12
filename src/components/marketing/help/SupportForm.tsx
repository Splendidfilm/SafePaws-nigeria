'use client'

import { useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react'

export default function SupportForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setStatus(null)
    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Could not send your message.')
      setStatus({ kind: 'success', message: result.message })
      setMessage('')
    } catch (cause) {
      setStatus({ kind: 'error', message: cause instanceof Error ? cause.message : 'Could not send your message.' })
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-text outline-none focus:border-primary'

  return (
    <form onSubmit={submit} className="w-full rounded-3xl border border-border bg-surface p-6 text-left shadow-sm sm:p-8">
      <h3 className="text-xl font-bold text-text">Send the SafePaws team a message</h3>
      <p className="mt-1 text-sm text-text-sub">Use this form for questions about a booking request or your account.</p>
      {status && <p role={status.kind === 'error' ? 'alert' : 'status'} className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm ${status.kind === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>{status.kind === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}{status.message}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">Your name<input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className={inputClass} /></label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">Email address<input required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} /></label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub sm:col-span-2">How can we help?<textarea required minLength={10} maxLength={3000} rows={5} value={message} onChange={(event) => setMessage(event.target.value)} className="w-full rounded-xl border border-border bg-surface p-4 text-sm text-text outline-none focus:border-primary" /></label>
      </div>
      <button type="submit" disabled={loading} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}{loading ? 'Sending...' : 'Send message'}
      </button>
    </form>
  )
}
