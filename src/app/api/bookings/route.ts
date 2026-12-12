import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { escapeHtml, getAppUrl, hasEmailConfig, sendEmail } from '@/lib/email'

const serviceTypes: Record<string, 'STANDARD' | 'SAME_DAY' | 'EXPRESS'> = {
  standard: 'STANDARD',
  same_day: 'SAME_DAY',
  express: 'EXPRESS',
}
const timeWindows = ['morning', 'afternoon', 'evening']

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to view your bookings.' }, { status: 401 })
  }

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: {
      animal: { select: { id: true, name: true, species: true, breed: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Map each booking to include 'pet' alias for backward compatibility
  const mapped = bookings.map((b) => ({
    ...b,
    pet: b.animal ? { ...b.animal, type: b.animal.species } : null,
  }))

  return NextResponse.json({ bookings: mapped })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to request a booking.' }, { status: 401 })
  }
  if (process.env.NODE_ENV === 'production' && (!process.env.BOOKING_NOTIFICATION_EMAIL || !hasEmailConfig())) {
    return NextResponse.json(
      { message: 'Booking requests are temporarily unavailable. Please contact SafePaws directly.' },
      { status: 503 },
    )
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Enter valid booking details.' }, { status: 400 })
  }

  const pickupAddress = typeof body.pickupAddress === 'string' ? body.pickupAddress.trim() : ''
  const dropoffAddress = typeof body.dropoffAddress === 'string' ? body.dropoffAddress.trim() : ''
  const journeyDateText = typeof body.journeyDate === 'string' ? body.journeyDate : ''
  const timeWindow = typeof body.timeWindow === 'string' ? body.timeWindow : ''
  const animalId = typeof body.animalId === 'string' && body.animalId ? body.animalId : typeof body.petId === 'string' ? body.petId : ''
  const serviceTypeText = typeof body.serviceType === 'string' ? body.serviceType : ''
  const serviceType = serviceTypes[serviceTypeText]
  const needsMedication = body.needsMedication === true
  const medicationDetails = typeof body.medicationDetails === 'string' ? body.medicationDetails.trim() : ''
  const dietaryRequirements = typeof body.dietaryRequirements === 'string' ? body.dietaryRequirements.trim() : ''
  const behaviouralNotes = typeof body.behaviouralNotes === 'string' ? body.behaviouralNotes.trim() : ''

  if (pickupAddress.length < 4 || pickupAddress.length > 300 || dropoffAddress.length < 4 || dropoffAddress.length > 300) {
    return NextResponse.json({ message: 'Enter valid pickup and drop-off addresses.' }, { status: 400 })
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyDateText)) {
    return NextResponse.json({ message: 'Choose a valid journey date.' }, { status: 400 })
  }
  const todayInLagos = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date())
  const journeyDate = new Date(`${journeyDateText}T12:00:00+01:00`)
  if (journeyDateText <= todayInLagos || !Number.isFinite(journeyDate.getTime())) {
    return NextResponse.json({ message: 'Journey dates must be at least one day ahead.' }, { status: 400 })
  }
  if (!timeWindows.includes(timeWindow) || !serviceType) {
    return NextResponse.json({ message: 'Choose a valid service and pickup time.' }, { status: 400 })
  }
  if (!animalId || body.agreedToTerms !== true) {
    return NextResponse.json({ message: 'Select an animal and agree to the booking terms.' }, { status: 400 })
  }
  if (medicationDetails.length > 1000 || dietaryRequirements.length > 1000 || behaviouralNotes.length > 1000) {
    return NextResponse.json({ message: 'One of the care instructions is too long.' }, { status: 400 })
  }
  if (needsMedication && medicationDetails.length === 0) {
    return NextResponse.json({ message: 'Add details for the medication needed during travel.' }, { status: 400 })
  }

  const animal = await prisma.animal.findFirst({ where: { id: animalId, userId: session.user.id }, select: { id: true, name: true } })
  if (!animal) return NextResponse.json({ message: 'That animal is not in your account.' }, { status: 400 })

  const booking = await prisma.booking.create({
    data: {
      userId: session.user.id,
      animalId: animal.id,
      serviceType,
      pickupAddress,
      dropoffAddress,
      journeyDate,
      timeWindow,
      needsMedication,
      medicationDetails: needsMedication ? medicationDetails : null,
      dietaryRequirements: dietaryRequirements || null,
      behaviouralNotes: behaviouralNotes || null,
      termsAcceptedAt: new Date(),
    },
    include: { animal: { select: { id: true, name: true, species: true, breed: true } } },
  })

  const notificationEmail = process.env.BOOKING_NOTIFICATION_EMAIL
  if (notificationEmail && hasEmailConfig()) {
    try {
      await sendEmail({
        to: notificationEmail,
        subject: `New SafePaws booking request ${booking.id.slice(-8).toUpperCase()}`,
        html: `<p>A new booking request needs review.</p><p><strong>Animal:</strong> ${escapeHtml(booking.animal.name)}</p><p><strong>Service:</strong> ${escapeHtml(serviceTypeText)}</p><p><strong>Date:</strong> ${escapeHtml(journeyDateText)} (${escapeHtml(timeWindow)})</p><p><strong>Pickup:</strong> ${escapeHtml(pickupAddress)}</p><p><strong>Drop-off:</strong> ${escapeHtml(dropoffAddress)}</p><p><a href="${getAppUrl()}/dashboard/admin/bookings">Open booking requests</a></p>`,
        text: `New booking request ${booking.id}\nAnimal: ${booking.animal.name}\nService: ${serviceTypeText}\nDate: ${journeyDateText} (${timeWindow})\nPickup: ${pickupAddress}\nDrop-off: ${dropoffAddress}`,
      })
    } catch {
      console.error('Booking request saved, but the operations email could not be sent:', booking.id)
    }
  }

  return NextResponse.json({
    booking: {
      ...booking,
      pet: { ...booking.animal, type: booking.animal.species },
    },
  }, { status: 201 })
}
