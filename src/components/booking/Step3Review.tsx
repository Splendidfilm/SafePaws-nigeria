'use client'
import { useState } from 'react'
import {
  MapPin, Flag, CalendarDays, Clock, PawPrint,
  ArrowLeft, ShieldCheck, Loader2, CheckCircle2,
} from 'lucide-react'
import Link from 'next/link'
import { BookingData, PetOption, SERVICE_CONFIG } from './types'

const TIME_LABELS: Record<string, string> = {
  morning:   'Morning (8:00 AM – 12:00 PM)',
  afternoon: 'Afternoon (12:00 PM – 4:00 PM)',
  evening:   'Evening (4:00 PM – 8:00 PM)',
}

interface Step3Props {
  data: BookingData
  onChange: (patch: Partial<BookingData>) => void
  onBack: () => void
  pets: PetOption[]
  onCreated: (bookingId: string) => void
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start gap-4 text-sm">
      <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      <span className="font-medium text-right" style={{ color: 'var(--color-text)' }}>{value}</span>
    </div>
  )
}

export function Step3Review({ data, onChange, onBack, pets, onCreated }: Step3Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const selectedId = data.animalId || data.petId
  const pet = pets.find((item) => item.id === selectedId)
  const svc = SERVICE_CONFIG[data.serviceType]

  async function handleRequest() {
    if (!data.agreedToTerms) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          animalId: selectedId,
          petId: selectedId,
        }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Could not save this booking request.')
      onCreated(result.booking.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this booking request.')
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div>
        <h1
          className="text-3xl lg:text-4xl font-black leading-tight tracking-tight mb-2"
          style={{ color: 'var(--color-text)' }}
        >
          Review your request
        </h1>
        <p style={{ color: 'var(--color-text-sub)' }}>
          Check the details below before sending your booking request.
        </p>
      </div>

      {/* Journey summary */}
      <div
        className="p-6 rounded-2xl shadow-sm"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-text-muted)' }}>
          Journey Details
        </p>
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <MapPin size={15} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Pickup</p>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{data.pickupAddress}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Flag size={15} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Drop-off</p>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{data.dropoffAddress}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 mt-1 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <CalendarDays size={14} style={{ color: 'var(--color-text-muted)' }} />
              <span className="text-sm" style={{ color: 'var(--color-text)' }}>{new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(new Date(`${data.journeyDate}T12:00:00+01:00`))}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} style={{ color: 'var(--color-text-muted)' }} />
              <span className="text-sm" style={{ color: 'var(--color-text)' }}>{TIME_LABELS[data.timeWindow]}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Animal + service */}
      <div
        className="p-6 rounded-2xl shadow-sm"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-text-muted)' }}>
          Animal & Service
        </p>
        <div className="flex flex-col gap-3">
          {pet && (
            <div className="flex items-center gap-3">
              <PawPrint size={15} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                {pet.name}{pet.breed ? ` · ${pet.breed}` : ''}{pet.earTagNumber ? ` (${pet.earTagNumber})` : ''}
              </span>
            </div>
          )}
          <SummaryRow label="Service type" value={svc.label} />
          {data.needsMedication && (
            <SummaryRow label="Medication" value="Required during journey" />
          )}
          {data.dietaryRequirements && (
            <SummaryRow label="Dietary notes" value={data.dietaryRequirements} />
          )}
        </div>
      </div>

      <div
        className="p-6 rounded-2xl shadow-sm"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-text-muted)' }}>
          What happens next
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-sub)' }}>
          A coordinator will review your route, service type, and care notes, then contact you with availability and the final quote. You can accept or decline before anything is confirmed.
        </p>
      </div>

      {/* Terms */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={data.agreedToTerms}
          onChange={(e) => onChange({ agreedToTerms: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded shrink-0"
          style={{ accentColor: 'var(--color-primary)' }}
        />
        <span className="text-sm leading-relaxed" style={{ color: 'var(--color-text-sub)' }}>
          I agree to the{' '}
          <Link href="/terms" className="font-semibold hover:underline" style={{ color: 'var(--color-primary)' }}>
            Terms of Service
          </Link>{' '}
          and confirm that all animal information is accurate and up to date.
        </span>
      </label>

      {/* Actions */}
      <div
        className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 mt-2 pt-6"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: 'var(--color-text-sub)' }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-text)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-text-sub)')}
        >
          <ArrowLeft size={15} />
          Back
        </button>

        <button
          type="button"
          onClick={handleRequest}
          disabled={!data.agreedToTerms || loading}
          className="flex items-center gap-2 px-8 h-12 rounded-xl font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed min-w-[200px] justify-center"
          style={{
            background: 'var(--color-primary)',
            color: 'var(--color-primary-foreground)',
            boxShadow: data.agreedToTerms ? '0 4px 20px color-mix(in srgb, var(--color-primary) 35%, transparent)' : 'none',
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled)
              (e.currentTarget as HTMLElement).style.background = 'var(--color-primary-hover)'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'var(--color-primary)'
          }}
        >
          {loading ? (
            <><Loader2 size={16} className="animate-spin" /> Processing...</>
          ) : (
            <><ShieldCheck size={16} /> Send booking request</>
          )}
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      <div className="flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
        <CheckCircle2 size={13} style={{ color: 'var(--color-success)' }} />
        This is a request. The SafePaws team will confirm availability and the final quote before travel.
      </div>
    </div>
  )
}
