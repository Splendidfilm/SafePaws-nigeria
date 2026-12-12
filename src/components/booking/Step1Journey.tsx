'use client'
import { MapPin, Flag, CalendarDays, Clock, Zap, Check, ArrowRight, X } from 'lucide-react'
import { BookingData, ServiceType, SERVICE_CONFIG, tomorrowDate } from './types'

const TIME_WINDOWS = [
  { value: 'morning',   label: 'Morning',   time: '8:00 AM – 12:00 PM' },
  { value: 'afternoon', label: 'Afternoon', time: '12:00 PM – 4:00 PM' },
  { value: 'evening',   label: 'Evening',   time: '4:00 PM – 8:00 PM' },
]

interface Step1Props {
  data: BookingData
  onChange: (patch: Partial<BookingData>) => void
  onNext: () => void
  onCancel: () => void
}

// ─── Shared input styles ──────────────────────────────────────────────────────
const inputBase: React.CSSProperties = {
  background: 'var(--color-bg)',
  border: '1px solid var(--color-border)',
  color: 'var(--color-text)',
}

function focusInput(e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
  e.currentTarget.style.borderColor = 'var(--color-primary)'
  e.currentTarget.style.boxShadow = '0 0 0 3px color-mix(in srgb, var(--color-primary) 15%, transparent)'
  e.currentTarget.style.outline = 'none'
}
function blurInput(e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
  e.currentTarget.style.borderColor = 'var(--color-border)'
  e.currentTarget.style.boxShadow = 'none'
}

// ─── Service type card ────────────────────────────────────────────────────────
function ServiceCard({
  type, selected, onSelect,
}: {
  type: ServiceType
  selected: boolean
  onSelect: () => void
}) {
  const cfg = SERVICE_CONFIG[type]
  const isExpress = type === 'express'

  return (
    <button
      type="button"
      onClick={onSelect}
      className="relative flex flex-col h-full p-5 rounded-xl text-left transition-all duration-150 w-full"
      style={{
        background: selected
          ? 'color-mix(in srgb, var(--color-primary) 8%, var(--color-surface))'
          : 'var(--color-surface)',
        border: selected
          ? '2px solid var(--color-primary)'
          : '2px solid var(--color-border)',
      }}
    >
      {/* Badge */}
      {cfg.badge && (
        <span
          className="absolute top-5 right-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{
            background: isExpress
              ? 'color-mix(in srgb, var(--color-warning) 15%, transparent)'
              : 'color-mix(in srgb, var(--color-primary) 15%, transparent)',
            color: isExpress ? 'var(--color-warning)' : 'var(--color-primary)',
          }}
        >
          {cfg.badge}
        </span>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-2 pr-10">
        <span className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>
          {cfg.label}
        </span>
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center transition-all"
          style={{
            background: selected ? 'var(--color-primary)' : 'transparent',
            border: selected
              ? '2px solid var(--color-primary)'
              : '2px solid var(--color-border-strong)',
          }}
        >
          {selected && <Check size={11} strokeWidth={3} style={{ color: 'var(--color-primary-foreground)' }} />}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--color-text-sub)' }}>
        {cfg.tagline} {cfg.detail}
      </p>

      {/* Price */}
      <div className="mt-auto flex items-center justify-between">
        <span className="text-xs font-semibold" style={{ color: 'var(--color-text-sub)' }}>
          Quote after route review
        </span>
        {isExpress && (
          <Zap size={14} style={{ color: 'var(--color-warning)' }} />
        )}
      </div>
    </button>
  )
}

// ─── Step 1 ───────────────────────────────────────────────────────────────────
export function Step1Journey({ data, onChange, onNext, onCancel }: Step1Props) {
  const isValid =
    data.pickupAddress.trim().length > 3 &&
    data.dropoffAddress.trim().length > 3 &&
    data.journeyDate !== '' &&
    data.timeWindow !== ''

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div>
        <h1
          className="text-3xl lg:text-4xl font-black leading-tight tracking-tight mb-2"
          style={{ color: 'var(--color-text)' }}
        >
          Where is your animal traveling?
        </h1>
        <p style={{ color: 'var(--color-text-sub)' }}>
          Enter the pickup and drop-off locations for your journey.
        </p>
      </div>

      {/* Locations card */}
      <div
        className="p-6 rounded-2xl shadow-sm"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div className="flex flex-col gap-5">

          {/* Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Pickup */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pickup-address" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                Pickup Address
              </label>
              <div className="relative">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  id="pickup-address"
                  type="text"
                  placeholder="Enter pickup location"
                  value={data.pickupAddress}
                  onChange={(e) => onChange({ pickupAddress: e.target.value })}
                  className="h-12 w-full rounded-xl pl-11 pr-4 text-sm transition-all"
                  style={inputBase}
                  onFocus={focusInput}
                  onBlur={blurInput}
                />
              </div>
            </div>

            {/* Drop-off */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="dropoff-address" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                Drop-off Address
              </label>
              <div className="relative">
                <Flag size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  id="dropoff-address"
                  type="text"
                  placeholder="Enter delivery destination"
                  value={data.dropoffAddress}
                  onChange={(e) => onChange({ dropoffAddress: e.target.value })}
                  className="h-12 w-full rounded-xl pl-11 pr-4 text-sm transition-all"
                  style={inputBase}
                  onFocus={focusInput}
                  onBlur={blurInput}
                />
              </div>
            </div>
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Date */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="journey-date" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                Date of Journey
              </label>
              <div className="relative">
                <CalendarDays size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  id="journey-date"
                  type="date"
                  min={tomorrowDate()}
                  value={data.journeyDate}
                  onChange={(e) => onChange({ journeyDate: e.target.value })}
                  className="h-12 w-full rounded-xl pl-11 pr-4 text-sm transition-all"
                  style={{ ...inputBase, color: data.journeyDate ? 'var(--color-text)' : 'var(--color-text-muted)' }}
                  onFocus={focusInput}
                  onBlur={blurInput}
                />
              </div>
            </div>

            {/* Time window */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pickup-window" className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                Pickup Time Window
              </label>
              <div className="relative">
                <Clock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10" style={{ color: 'var(--color-text-muted)' }} />
                <select
                  id="pickup-window"
                  value={data.timeWindow}
                  onChange={(e) => onChange({ timeWindow: e.target.value })}
                  className="h-12 w-full rounded-xl pl-11 pr-4 text-sm appearance-none transition-all"
                  style={{ ...inputBase, color: data.timeWindow ? 'var(--color-text)' : 'var(--color-text-muted)' }}
                  onFocus={focusInput}
                  onBlur={blurInput}
                >
                  <option value="">Select a time window</option>
                  {TIME_WINDOWS.map((tw) => (
                    <option key={tw.value} value={tw.value}>
                      {tw.label} ({tw.time})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Service type */}
      <div className="flex flex-col gap-3">
        <p className="font-bold text-lg" style={{ color: 'var(--color-text)' }}>
          Select Service Type
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.keys(SERVICE_CONFIG) as ServiceType[]).map((type) => (
            <ServiceCard
              key={type}
              type={type}
              selected={data.serviceType === type}
              onSelect={() => onChange({ serviceType: type })}
            />
          ))}
        </div>
      </div>

      {/* Action row */}
      <div
        className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 mt-2 pt-6"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-error)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)')}
        >
          <X size={15} />
          Cancel request
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!isValid}
          className="flex items-center gap-2 px-6 h-12 rounded-xl font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: 'var(--color-primary)',
            color: 'var(--color-primary-foreground)',
            boxShadow: isValid ? '0 4px 20px color-mix(in srgb, var(--color-primary) 30%, transparent)' : 'none',
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled)
              (e.currentTarget as HTMLElement).style.background = 'var(--color-primary-hover)'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'var(--color-primary)'
          }}
        >
          Next: Pet Info
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
