import { cn } from '@/lib/utils'

export type BookingStatus =
  | 'REQUESTED'
  | 'QUOTED'
  | 'ACCEPTED'
  | 'CONFIRMED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED'

type StatusConfig = {
  label: string
  badge: string
  dot: string
  pulse?: boolean
}

const STATUS_CONFIG: Record<BookingStatus, StatusConfig> = {
  REQUESTED: {
    label: 'Awaiting review',
    badge: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200',
    dot: 'bg-amber-500',
  },
  QUOTED: {
    label: 'Quote sent',
    badge: 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800/60 dark:bg-violet-950/40 dark:text-violet-200',
    dot: 'bg-violet-500',
  },
  ACCEPTED: {
    label: 'Quote accepted',
    badge: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-200',
    dot: 'bg-blue-500',
  },
  CONFIRMED: {
    label: 'Confirmed',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200',
    dot: 'bg-emerald-500',
  },
  IN_TRANSIT: {
    label: 'In transit',
    badge: 'border-emerald-200 bg-emerald-100 text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-900/50 dark:text-emerald-100',
    dot: 'bg-emerald-600',
    pulse: true,
  },
  DELIVERED: {
    label: 'Delivered',
    badge: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700/60 dark:bg-slate-800/60 dark:text-slate-200',
    dot: 'bg-slate-500',
  },
  CANCELLED: {
    label: 'Cancelled',
    badge: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200',
    dot: 'bg-rose-500',
  },
}

export function statusLabel(status: string): string {
  return STATUS_CONFIG[status as BookingStatus]?.label ?? status
}

type StatusBadgeProps = {
  status: string
  className?: string
  showLabel?: boolean
}

export function StatusBadge({ status, className, showLabel = true }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status as BookingStatus]

  if (!config) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-raised px-2.5 py-1 text-xs font-semibold text-text-sub',
          className,
        )}
      >
        {status}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        config.badge,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 shrink-0 rounded-full', config.dot, config.pulse && 'animate-pulse')}
      />
      {showLabel ? config.label : <span className="sr-only">{config.label}</span>}
    </span>
  )
}

export default StatusBadge
