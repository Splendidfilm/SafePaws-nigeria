import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin, PawPrint } from 'lucide-react'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { StatusBadge } from '@/components/ui/StatusBadge'

const timeWindowLabels: Record<string, string> = {
  morning: 'Morning (8:00 AM - 12:00 PM)',
  afternoon: 'Afternoon (12:00 PM - 4:00 PM)',
  evening: 'Evening (4:00 PM - 8:00 PM)',
}

export default async function BookingsPage() {
  const session = await auth()
  const bookings = await prisma.booking.findMany({
    where: { userId: session!.user.id },
    include: { animal: { select: { name: true, species: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-text">Bookings</h1>
          <p className="mt-1 text-sm text-text-sub">Review your travel requests and journey status.</p>
        </div>
        <Link href="/dashboard/booking" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary-hover">
          Request a journey <ArrowRight size={16} />
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-10 text-center">
          <CalendarDays size={30} className="mx-auto text-primary" />
          <h2 className="mt-3 font-bold text-text">No booking requests yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-text-sub">When you request transport for one of your animals, your trip details and updates will appear here.</p>
          <Link href="/dashboard/booking" className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary-hover">Start a booking</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="block rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/50">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10"><PawPrint size={20} className="text-primary" /></div>
                  <div>
                    <h2 className="font-bold text-text">{booking.animal.name} · {booking.serviceType.replace('_', ' ').toLowerCase()}</h2>
                    <p className="mt-0.5 text-xs text-text-sub">Request {booking.id.slice(-8).toUpperCase()}</p>
                  </div>
                </div>
                <StatusBadge status={booking.status} />
              </div>
              <div className="mt-4 grid gap-2 text-sm text-text-sub sm:grid-cols-2">
                <p className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-primary" />{booking.pickupAddress} <span aria-hidden="true">→</span> {booking.dropoffAddress}</p>
                <p className="sm:text-right">{new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(booking.journeyDate)} · {timeWindowLabels[booking.timeWindow] ?? booking.timeWindow} · {booking.status === 'REQUESTED' ? 'Quote pending' : booking.quotedAmountNaira == null ? 'No quote' : `₦${booking.quotedAmountNaira.toLocaleString('en-NG')}`}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
