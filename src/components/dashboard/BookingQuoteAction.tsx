'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, Check, Loader2, X } from 'lucide-react'

export default function BookingQuoteAction({ bookingId, amount }: { bookingId: string; amount: number | null }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function respond(status: 'ACCEPTED' | 'CANCELLED') {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not update your booking request.')
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update your booking request.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
      <h2 className="font-bold text-violet-950">{amount == null ? 'Booking request sent' : `Your quote: ₦${amount.toLocaleString('en-NG')}`}</h2>
      <p className="mt-1 text-sm text-violet-900">{amount == null ? 'If your plans change, you can cancel this request while it is still being reviewed.' : 'Accept if you would like the SafePaws team to arrange payment and pickup details. Your journey is not confirmed yet.'}</p>
      {error && <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-error"><AlertCircle size={15} />{error}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {amount != null && <button type="button" disabled={loading} onClick={() => void respond('ACCEPTED')} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Accept quote
        </button>}
        <button type="button" disabled={loading} onClick={() => void respond('CANCELLED')} className="inline-flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-2.5 text-sm font-semibold text-violet-900 disabled:opacity-60">
          <X size={15} /> {amount == null ? 'Cancel request' : 'Decline quote'}
        </button>
      </div>
    </section>
  )
}
