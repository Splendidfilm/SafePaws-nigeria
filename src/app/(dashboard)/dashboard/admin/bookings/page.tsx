import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import BookingOperations from '@/components/dashboard/BookingOperations'
import { redirect } from 'next/navigation'

export default async function AdminBookingsPage() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') redirect('/dashboard')

  const bookings = await prisma.booking.findMany({
    include: {
      customer: { select: { fullName: true, email: true, phoneNumber: true } },
      animal: { select: { name: true, species: true, breed: true } },
    },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    take: 100,
  })

  return (
    <BookingOperations
      initialBookings={bookings.map((booking) => ({
        ...booking,
        journeyDate: booking.journeyDate.toISOString(),
        pet: {
          name: booking.animal.name,
          type: booking.animal.species,
          breed: booking.animal.breed,
        },
      }))}
    />
  )
}
