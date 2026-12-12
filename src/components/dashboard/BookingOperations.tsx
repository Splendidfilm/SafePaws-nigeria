'use client'

import { useState } from 'react'
import { AlertCircle, Loader2, Save } from 'lucide-react'

export type BookingRow = {
  id: string
  status: 'REQUESTED' | 'QUOTED' | 'ACCEPTED' | 'CONFIRMED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED'
  quotedAmountNaira: number | null
  journeyDate: string
  timeWindow: string
  serviceType: string
  pickupAddress: string
  dropoffAddress: string
  medicationDetails: string | null
  dietaryRequirements: string | null
  behaviouralNotes: string | null
  customer: { fullName: string; email: string; phoneNumber: string | null }
  animal?: { name: string; species?: string; breed: string | null }
  pet?: { name: string; type?: string; breed: string | null }
}

const statusLabel: Record<BookingRow['status'], string> = {
  REQUESTED: 'Awaiting review', QUOTED: 'Quote sent', ACCEPTED: 'Quote accepted', CONFIRMED: 'Confirmed', IN_TRANSIT: 'In transit', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
}
const timeWindowLabel: Record<string, string> = {
  morning: 'Morning (8:00 AM - 12:00 PM)',
  afternoon: 'Afternoon (12:00 PM - 4:00 PM)',
  evening: 'Evening (4:00 PM - 8:00 PM)',
}
const allowedNext: Record<BookingRow['status'], BookingRow['status'][]> = {
  REQUESTED: ['QUOTED', 'CANCELLED'],
  QUOTED: ['CANCELLED'],
  ACCEPTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['IN_TRANSIT', 'CANCELLED'],
  IN_TRANSIT: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

export default function BookingOperations({ initialBookings }: { initialBookings: BookingRow[] }) {
  const [bookings, setBookings] = useState(initialBookings)
  const [quotes, setQuotes] = useState<Record<string, string>>(() => Object.fromEntries(initialBookings.map((booking) => [booking.id, booking.quotedAmountNaira?.toString() ?? ''])))
  const [statuses, setStatuses] = useState<Record<string, BookingRow['status']>>(() => Object.fromEntries(initialBookings.map((booking) => [booking.id, booking.status])))
  const [savingId, setSavingId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function save(booking: BookingRow) {
    setSavingId(booking.id)
    setMessage('')
    setError('')
    try {
      const response = await fetch(`/api/admin/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statuses[booking.id],
          quotedAmountNaira: quotes[booking.id] ? Number(quotes[booking.id]) : null,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not update this request.')
      setBookings((items) => items.map((item) => item.id === booking.id ? { ...item, ...data.booking } : item))
      setQuotes((items) => ({ ...items, [booking.id]: data.booking.quotedAmountNaira?.toString() ?? '' }))
      setStatuses((items) => ({ ...items, [booking.id]: data.booking.status }))
      setMessage(`Updated request ${booking.id.slice(-8).toUpperCase()}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update this request.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="w-full space-y-5">
      <div>
        <h1 className="text-3xl font-black text-text">Booking requests</h1>
        <p className="mt-1 text-sm text-text-sub">Review route and care details, set a quote, then update the customer.</p>
      </div>
      {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
      {error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-error/10 px-4 py-3 text-sm text-error"><AlertCircle size={16} />{error}</p>}
      {!bookings.length ? <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-text-sub">There are no booking requests to review.</div> : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const nextOptions = [booking.status, ...allowedNext[booking.status]]
            const animalName = booking.animal?.name || booking.pet?.name || 'Animal'
            const animalBreed = booking.animal?.breed || booking.pet?.breed || booking.animal?.species?.toLowerCase() || booking.pet?.type?.toLowerCase() || ''

            return (
              <article key={booking.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{booking.id.slice(-8).toUpperCase()} · {booking.serviceType.replace('_', ' ').toLowerCase()}</p>
                    <h2 className="mt-1 text-lg font-bold text-text">{animalName} · {booking.customer.fullName}</h2>
                    <p className="text-sm text-text-sub">{booking.customer.email}{booking.customer.phoneNumber ? ` · ${booking.customer.phoneNumber}` : ''}</p>
                  </div>
                  <span className="h-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{statusLabel[booking.status]}</span>
                </div>
                <div className="mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <p><span className="text-text-muted">Date: </span><span className="text-text">{new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(new Date(booking.journeyDate))} · {timeWindowLabel[booking.timeWindow] ?? booking.timeWindow}</span></p>
                  <p><span className="text-text-muted">Animal: </span><span className="capitalize text-text">{animalBreed}</span></p>
                  <p className="sm:col-span-2"><span className="text-text-muted">Route: </span><span className="text-text">{booking.pickupAddress} → {booking.dropoffAddress}</span></p>
                  {(booking.medicationDetails || booking.dietaryRequirements || booking.behaviouralNotes) && <div className="space-y-1 text-text-sub sm:col-span-2"><p className="font-semibold text-text">Care requirements</p>{booking.medicationDetails && <p>Medication: {booking.medicationDetails}</p>}{booking.dietaryRequirements && <p>Dietary: {booking.dietaryRequirements}</p>}{booking.behaviouralNotes && <p>Behaviour: {booking.behaviouralNotes}</p>}</div>}
                </div>
                <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">Final quote (₦)
                    <input type="number" min="1" max="100000000" step="1" value={quotes[booking.id] ?? ''} disabled={booking.status !== 'REQUESTED'} onChange={(event) => setQuotes((items) => ({ ...items, [booking.id]: event.target.value }))} className="h-10 w-40 rounded-lg border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary disabled:opacity-60" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-text-sub">Status
                    <select value={statuses[booking.id] ?? booking.status} onChange={(event) => setStatuses((items) => ({ ...items, [booking.id]: event.target.value as BookingRow['status'] }))} className="h-10 rounded-lg border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary">
                      {nextOptions.map((status) => <option key={status} value={status}>{statusLabel[status as BookingRow['status']]}</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={() => void save(booking)} disabled={savingId === booking.id} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60">
                    {savingId === booking.id ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}{savingId === booking.id ? 'Saving...' : 'Save update'}
                  </button>
                  {booking.status === 'ACCEPTED' && <span className="pb-2 text-xs text-text-muted">Coordinate payment and pickup before confirming.</span>}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
