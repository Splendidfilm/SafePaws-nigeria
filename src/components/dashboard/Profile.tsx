'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertCircle, CheckCircle2, Loader2, Save, ShieldCheck } from 'lucide-react'
import { accountRoleLabel } from '@/lib/roles'

type ProfileProps = {
  fullName: string
  email: string
  phoneNumber: string
  emailVerified: boolean
  role: string
}

export default function Profile({ fullName: initialName, email, phoneNumber: initialPhone, emailVerified, role }: ProfileProps) {
  const [fullName, setFullName] = useState(initialName)
  const [phoneNumber, setPhoneNumber] = useState(initialPhone)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phoneNumber }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not save your profile.')
      setFullName(data.user.fullName)
      setPhoneNumber(data.user.phoneNumber ?? '')
      setMessage('Your profile has been updated.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-text">Profile</h1>
        <p className="mt-1 text-sm text-text-sub">Update the contact details SafePaws uses for your booking requests.</p>
      </div>
      {message && <p role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 size={16} />{message}</p>}
      {error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-error/10 px-4 py-3 text-sm text-error"><AlertCircle size={16} />{error}</p>}
      <form onSubmit={saveProfile} className="rounded-2xl border border-border bg-surface p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">Full name
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={2} maxLength={100} className="h-11 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary" />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub">Phone number
            <input value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} type="tel" maxLength={30} className="h-11 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary" />
          </label>
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub sm:col-span-2">Email address
            <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border bg-surface-raised px-3 text-sm text-text">
              <span className="truncate">{email}</span>
              <span className={`inline-flex shrink-0 items-center gap-1 text-xs ${emailVerified ? 'text-emerald-700' : 'text-amber-700'}`}><ShieldCheck size={14} />{emailVerified ? 'Verified' : 'Unverified'}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-text-sub sm:col-span-2">Account type
            <div className="flex min-h-11 items-center rounded-xl border border-border bg-surface-raised px-3 text-sm text-text">{accountRoleLabel(role)}</div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{saving ? 'Saving...' : 'Save profile'}
          </button>
          <Link href="/forgot-password" className="text-sm font-semibold text-primary hover:underline">Reset password</Link>
        </div>
      </form>
    </div>
  )
}
