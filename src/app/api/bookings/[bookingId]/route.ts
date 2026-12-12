import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { escapeHtml, hasEmailConfig, sendEmail } from '@/lib/email'

type RouteContext = { params: Promise<{ bookingId: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to update a booking request.' }, { status: 401 })
  }
  const { bookingId } = await params
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter a valid booking update.' }, { status: 400 })
  }

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId: session.user.id },
    include: { animal: { select: { name: true } } },
  })
  if (!booking) return NextResponse.json({ message: 'Booking request not found.' }, { status: 404 })

  const status = body.status
  if (status === 'ACCEPTED' && booking.status !== 'QUOTED') {
    return NextResponse.json({ message: 'This request does not have an open quote to accept.' }, { status: 409 })
  }
  if (status === 'CANCELLED' && !['REQUESTED', 'QUOTED'].includes(booking.status)) {
    return NextResponse.json({ message: 'This booking can no longer be cancelled online. Contact SafePaws for help.' }, { status: 409 })
  }
  if (status !== 'ACCEPTED' && status !== 'CANCELLED') {
    return NextResponse.json({ message: 'Choose an available booking action.' }, { status: 400 })
  }

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: { status },
    select: { id: true, status: true, quotedAmountNaira: true },
  })

  const notificationEmail = process.env.BOOKING_NOTIFICATION_EMAIL
  if (status === 'ACCEPTED' && notificationEmail && hasEmailConfig()) {
    try {
      await sendEmail({
        to: notificationEmail,
        subject: `SafePaws quote accepted · ${booking.id.slice(-8).toUpperCase()}`,
        html: `<p>${escapeHtml(session.user.name || session.user.email || 'The customer')} accepted the ₦${booking.quotedAmountNaira?.toLocaleString('en-NG')} quote for ${escapeHtml(booking.animal.name)}.</p><p>Coordinate payment and pickup details, then mark the journey confirmed.</p>`,
        text: `${session.user.name || session.user.email} accepted the ₦${booking.quotedAmountNaira?.toLocaleString('en-NG')} quote for ${booking.animal.name}. Coordinate payment and pickup details, then mark the journey confirmed.`,
      })
    } catch {
      console.error('Quote acceptance saved, but the operations email could not be sent:', booking.id)
    }
  }

  return NextResponse.json({ booking: updated })
}
