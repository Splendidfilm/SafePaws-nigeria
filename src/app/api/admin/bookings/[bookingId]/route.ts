import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { escapeHtml, getAppUrl, hasEmailConfig, sendEmail } from '@/lib/email'

type BookingStatus = 'REQUESTED' | 'QUOTED' | 'ACCEPTED' | 'CONFIRMED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED'
type RouteContext = { params: Promise<{ bookingId: string }> }
const transitions: Record<BookingStatus, BookingStatus[]> = {
  REQUESTED: ['QUOTED', 'CANCELLED'],
  QUOTED: ['CANCELLED'],
  ACCEPTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['IN_TRANSIT', 'CANCELLED'],
  IN_TRANSIT: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Only SafePaws staff can update booking requests.' }, { status: 403 })
  }

  const { bookingId } = await params
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter a valid booking update.' }, { status: 400 })
  }

  const current = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { customer: { select: { email: true, fullName: true } }, animal: { select: { name: true } } },
  })
  if (!current) return NextResponse.json({ message: 'Booking request not found.' }, { status: 404 })

  const nextStatus = typeof body.status === 'string' ? body.status as BookingStatus : current.status
  const isValidStatus = ['REQUESTED', 'QUOTED', 'ACCEPTED', 'CONFIRMED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].includes(nextStatus)
  if (!isValidStatus) return NextResponse.json({ message: 'Choose a valid booking status.' }, { status: 400 })
  if (nextStatus !== current.status && !transitions[current.status].includes(nextStatus)) {
    return NextResponse.json({ message: 'This status change is not allowed.' }, { status: 409 })
  }

  let quotedAmountNaira = current.quotedAmountNaira
  if (body.quotedAmountNaira !== undefined) {
    const amount = body.quotedAmountNaira === null || body.quotedAmountNaira === ''
      ? null
      : Number(body.quotedAmountNaira)
    if (amount !== null && (!Number.isSafeInteger(amount) || amount < 1 || amount > 100_000_000)) {
      return NextResponse.json({ message: 'Enter a valid quote in naira.' }, { status: 400 })
    }
    quotedAmountNaira = amount
  }
  if (nextStatus === 'QUOTED' && quotedAmountNaira == null) {
    return NextResponse.json({ message: 'Add a quote before sending it to the customer.' }, { status: 400 })
  }

  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: nextStatus, quotedAmountNaira },
    select: { id: true, status: true, quotedAmountNaira: true },
  })

  if (nextStatus === 'QUOTED' && current.status !== 'QUOTED' && hasEmailConfig()) {
    try {
      const amount = quotedAmountNaira!.toLocaleString('en-NG')
      await sendEmail({
        to: current.customer.email,
        subject: 'Your SafePaws journey quote is ready',
        html: `<p>Hello ${escapeHtml(current.customer.fullName)},</p><p>Your journey request for ${escapeHtml(current.animal.name)} has been reviewed. The quote is ₦${amount}.</p><p>Review and accept or decline the quote from your SafePaws dashboard. The journey is not confirmed until payment and pickup details are agreed.</p><p><a href="${getAppUrl()}/dashboard/bookings/${current.id}">Review your quote</a></p>`,
        text: `Your SafePaws journey request for ${current.animal.name} has been reviewed. The quote is ₦${amount}. Review and accept or decline from your dashboard. The journey is not confirmed until payment and pickup details are agreed.`,
      })
    } catch {
      console.error('Booking quote was saved, but the customer email could not be sent:', current.id)
    }
  }

  if (nextStatus === 'CONFIRMED' && current.status !== 'CONFIRMED' && hasEmailConfig()) {
    try {
      await sendEmail({
        to: current.customer.email,
        subject: 'Your SafePaws journey is confirmed',
        html: `<p>Hello ${escapeHtml(current.customer.fullName)},</p><p>Your journey for ${escapeHtml(current.animal.name)} is confirmed. The SafePaws team will share pickup and driver details with you.</p><p><a href="${getAppUrl()}/dashboard/bookings/${current.id}">View your booking</a></p>`,
        text: `Your journey for ${current.animal.name} is confirmed. The SafePaws team will share pickup and driver details with you.`,
      })
    } catch {
      console.error('Booking was confirmed, but the customer email could not be sent:', current.id)
    }
  }

  return NextResponse.json({ booking })
}
