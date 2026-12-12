import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, MapPin, PawPrint } from 'lucide-react'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import BookingQuoteAction from '@/components/dashboard/BookingQuoteAction'
import { StatusBadge } from '@/components/ui/StatusBadge'

const timeWindowLabels: Record<string, string> = {
  morning: 'Morning (8:00 AM - 12:00 PM)',
  afternoon: 'Afternoon (12:00 PM - 4:00 PM)',
  evening: 'Evening (4:00 PM - 8:00 PM)',
}

export default async function BookingDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookingId: string }>
  searchParams: Promise<{ created?: string }>
}) {
  const [{ bookingId }, { created }, session] = await Promise.all([params, searchParams, auth()])
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId: session!.user.id },
    include: { animal: { select: { name: true, species: true, breed: true } } },
  })
  if (!booking) notFound()
  const quoteAmount = booking.status === 'REQUESTED'
    ? 'Pending route review'
    : booking.quotedAmountNaira == null
      ? booking.status === 'CANCELLED' ? 'No quote issued' : 'Not available'
      : `₦${booking.quotedAmountNaira.toLocaleString('en-NG')}`
  const quoteNotes: Record<string, string> = {
    REQUESTED: 'The team is reviewing your route. No payment has been taken.',
    QUOTED: 'Accepting the quote does not confirm the journey. The team will coordinate payment and pickup details with you.',
    ACCEPTED: 'Your quote is accepted. The team will coordinate payment and pickup details before confirming the journey.',
    CONFIRMED: 'Your journey is confirmed. The team will share pickup details with you.',
    IN_TRANSIT: 'Your animal is in transit. Contact the team if you need an update.',
    DELIVERED: 'This journey is complete.',
    CANCELLED: 'This booking request is cancelled.',
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <Link href="/dashboard/bookings" className="inline-flex items-center gap-2 text-sm font-semibold text-text-sub hover:text-primary"><ArrowLeft size={16} /> All bookings</Link>
      {created === '1' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
          <h1 className="font-bold">Your request has been sent</h1>
          <p className="mt-1 text-sm">The SafePaws team will review availability and contact you to confirm the journey and final quote. No payment has been taken.</p>
        </div>
      )}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Booking request</p>
            <h2 className="mt-1 text-2xl font-black text-text">{booking.id.slice(-8).toUpperCase()}</h2>
          </div>
          <StatusBadge status={booking.status} />
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="flex gap-3"><PawPrint className="mt-0.5 text-primary" size={18} /><div><p className="text-xs text-text-muted">Animal</p><p className="mt-1 font-semibold text-text">{booking.animal.name}</p><p className="text-sm capitalize text-text-sub">{booking.animal.breed || booking.animal.species.toLowerCase()}</p></div></div>
          <div className="flex gap-3"><CalendarDays className="mt-0.5 text-primary" size={18} /><div><p className="text-xs text-text-muted">Requested date and pickup window</p><p className="mt-1 font-semibold text-text">{new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'Africa/Lagos' }).format(booking.journeyDate)}</p><p className="text-sm text-text-sub">{timeWindowLabels[booking.timeWindow] ?? booking.timeWindow}</p></div></div>
          <div className="flex gap-3 sm:col-span-2"><MapPin className="mt-0.5 text-primary" size={18} /><div className="space-y-2"><div><p className="text-xs text-text-muted">Pickup</p><p className="mt-1 font-medium text-text">{booking.pickupAddress}</p></div><div><p className="text-xs text-text-muted">Drop-off</p><p className="mt-1 font-medium text-text">{booking.dropoffAddress}</p></div></div></div>
        </div>
        <div className="mt-6 rounded-xl bg-surface-raised p-4">
          <div className="flex justify-between gap-3 text-sm"><span className="text-text-sub">Final quote</span><strong className="text-text">{quoteAmount}</strong></div>
          <p className="mt-2 text-xs text-text-muted">{quoteNotes[booking.status] ?? 'Check with SafePaws if you have a question about this request.'}</p>
        </div>
        {(booking.status === 'REQUESTED' || booking.status === 'QUOTED') && <BookingQuoteAction bookingId={booking.id} amount={booking.status === 'QUOTED' ? booking.quotedAmountNaira : null} />}
        {(booking.medicationDetails || booking.dietaryRequirements || booking.behaviouralNotes) && (
          <div className="mt-5 space-y-2 border-t border-border pt-5 text-sm text-text-sub">
            <h3 className="font-bold text-text">Care instructions</h3>
            {booking.medicationDetails && <p><strong className="text-text">Medication:</strong> {booking.medicationDetails}</p>}
            {booking.dietaryRequirements && <p><strong className="text-text">Dietary:</strong> {booking.dietaryRequirements}</p>}
            {booking.behaviouralNotes && <p><strong className="text-text">Behavioural notes:</strong> {booking.behaviouralNotes}</p>}
          </div>
        )}
      </section>
    </div>
  )
}
