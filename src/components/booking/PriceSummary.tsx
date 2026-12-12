import { MapPin, Info, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { ServiceType, SERVICE_CONFIG } from './types'

interface PriceSummaryProps {
  serviceType: ServiceType
  pickupAddress: string
  dropoffAddress: string
}

export function PriceSummary({ serviceType, pickupAddress, dropoffAddress }: PriceSummaryProps) {
  const hasRoute = pickupAddress.length > 2 && dropoffAddress.length > 2

  return (
    <div
      className="rounded-2xl overflow-hidden shadow-sm sticky top-24"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      {/* Map placeholder */}
      <div
        className="h-48 w-full relative flex items-center justify-center"
        style={{ background: 'var(--color-surface-raised)' }}
      >
        {hasRoute ? (
          <>
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2"
                style={{ background: 'color-mix(in srgb, var(--color-primary) 12%, transparent)' }}
              >
                <MapPin size={22} style={{ color: 'var(--color-primary)' }} />
              </div>
              <p className="text-xs font-medium" style={{ color: 'var(--color-text-sub)' }}>
                Route review
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                Your route will be reviewed by the SafePaws team
              </p>
            </div>
            {/* Route info overlay */}
            <div
              className="absolute bottom-0 left-0 right-0 px-4 py-3 flex items-center gap-2"
              style={{
                background: 'linear-gradient(to top, var(--color-surface), transparent)',
              }}
            >
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm"
                style={{
                  background: 'var(--color-surface)',
                  color: 'var(--color-text)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <MapPin size={12} style={{ color: 'var(--color-primary)' }} />
                Route details saved
              </div>
            </div>
          </>
        ) : (
          <div className="text-center px-6">
            <MapPin size={32} className="mx-auto mb-2" style={{ color: 'var(--color-border-strong)' }} />
            <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Your pickup and drop-off will appear here
            </p>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col gap-4">
        <div
          className="pb-4"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>Selected service</p>
          <h3 className="mt-1 text-xl font-black" style={{ color: 'var(--color-text)' }}>{SERVICE_CONFIG[serviceType].label}</h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-sub)' }}>The team will confirm availability and send a route-based quote before you accept.</p>
        </div>

        <div
          className="flex gap-3 items-start rounded-xl p-3 mt-1"
          style={{
            background: 'color-mix(in srgb, var(--color-primary) 8%, transparent)',
          }}
        >
          <Info size={15} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 1 }} />
          <p className="text-xs leading-snug" style={{ color: 'var(--color-text-sub)' }}>
            Sending a request does not book a driver or charge you. After you accept a quote, the team will coordinate payment and pickup before confirming your journey.
          </p>
        </div>

        <div
          className="flex items-center justify-center gap-4 pt-3"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            <ShieldCheck size={14} style={{ color: 'var(--color-primary)' }} />
            Team review
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            <CheckCircle2 size={14} style={{ color: 'var(--color-primary)' }} />
            No charge to request
          </div>
        </div>
      </div>
    </div>
  )
}
