import Link from 'next/link'
import { ArrowRight, MapPin, Navigation } from 'lucide-react'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const labels: Record<string, string> = { ACCEPTED: 'Quote accepted', CONFIRMED: 'Journey confirmed', IN_TRANSIT: 'In transit', DELIVERED: 'Delivered' }

export default async function TrackingPage() {
  const session = await auth()
  const bookings = await prisma.booking.findMany({
    where: { userId: session!.user.id, status: { in: ['ACCEPTED', 'CONFIRMED', 'IN_TRANSIT', 'DELIVERED'] } },
    include: { animal: { select: { name: true } } },
    orderBy: [{ journeyDate: 'desc' }, { updatedAt: 'desc' }],
    take: 20,
  })
  return <div className="w-full space-y-6">
    <header><h1 className="text-3xl font-black text-text">Trip tracking</h1><p className="mt-1 text-sm text-text-sub">Follow the latest status recorded for your journeys.</p></header>
    <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">Live vehicle location and ETA are not connected yet. These updates show the booking status shared by the SafePaws team.</div>
    {bookings.length ? <div className="space-y-4">{bookings.map((booking) => <article key={booking.id} className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold text-text-sub">{booking.id.slice(-8).toUpperCase()} · {booking.animal.name}</p><h2 className="mt-1 text-lg font-bold text-text">{labels[booking.status] ?? booking.status}</h2></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${booking.status === 'IN_TRANSIT' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>{booking.status === 'IN_TRANSIT' ? 'Currently travelling' : booking.status === 'DELIVERED' ? 'Complete' : 'Upcoming'}</span></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><p className="flex items-start gap-2 text-sm text-text-sub"><MapPin size={16} className="mt-0.5 shrink-0 text-primary" />{booking.pickupAddress}</p><p className="flex items-start gap-2 text-sm text-text-sub"><Navigation size={16} className="mt-0.5 shrink-0 text-primary" />{booking.dropoffAddress}</p></div>
      <p className="mt-3 text-xs text-text-sub">Status last updated {new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' }).format(booking.updatedAt)}</p>
      <Link href={`/dashboard/bookings/${booking.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">View booking details <ArrowRight size={15} /></Link>
    </article>)}</div> : <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-10 text-center"><MapPin size={28} className="mx-auto text-primary" /><h2 className="mt-3 font-bold text-text">No confirmed journeys to track</h2><p className="mt-1 text-sm text-text-sub">When a booking is accepted or confirmed, its latest status will appear here.</p><Link href="/dashboard/bookings" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">View bookings <ArrowRight size={15} /></Link></div>}
  </div>
}
