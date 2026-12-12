import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import CustomerDashboardHome from '@/components/dashboard/CustomerDashboardHome'

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user.id
  const todayInLagos = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date())
  const startOfTodayInLagos = new Date(`${todayInLagos}T00:00:00+01:00`)

  const [animals, animalCount, groupCount, bookingCount, openRequests, activeJourneys, vaccinationCount, upcomingJourney, recentBookings] = await Promise.all([
    prisma.animal.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 4,
      select: {
        id: true,
        name: true,
        species: true,
        breed: true,
        weightKg: true,
        allergies: true,
        medicalNotes: true,
        photoUrl: true,
        earTagNumber: true,
        group: { select: { name: true } },
        _count: { select: { vaccinations: true } },
      },
    }),
    prisma.animal.count({ where: { userId } }),
    prisma.animalGroup.count({ where: { userId } }),
    prisma.booking.count({ where: { userId } }),
    prisma.booking.count({ where: { userId, status: { in: ['REQUESTED', 'QUOTED'] } } }),
    prisma.booking.count({ where: { userId, status: { in: ['REQUESTED', 'QUOTED', 'ACCEPTED', 'CONFIRMED', 'IN_TRANSIT'] }, journeyDate: { gte: startOfTodayInLagos } } }),
    prisma.vaccination.count({ where: { animal: { userId } } }),
    prisma.booking.findFirst({
      where: { userId, status: { in: ['REQUESTED', 'QUOTED', 'ACCEPTED', 'CONFIRMED', 'IN_TRANSIT'] }, journeyDate: { gte: startOfTodayInLagos } },
      include: { animal: { select: { id: true, name: true, species: true, breed: true, weightKg: true, photoUrl: true } } },
      orderBy: [{ journeyDate: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.booking.findMany({
      where: { userId },
      include: { animal: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 4,
    }),
  ])

  const now = new Date()
  const hourInLagos = Number(new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', hour: '2-digit', hourCycle: 'h23' }).format(now))
  const greeting = hourInLagos < 12 ? 'Good morning' : hourInLagos < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = session!.user.name?.trim().split(/\s+/)[0] || 'there'

  return <CustomerDashboardHome
    greeting={greeting}
    firstName={firstName}
    counts={{
      animalCount,
      petCount: animalCount, // backward compatibility
      groupCount,
      bookingCount,
      openRequests,
      activeJourneys,
      vaccinationCount,
    }}
    animals={animals}
    pets={animals} // backward compatibility
    upcomingJourney={upcomingJourney}
    recentBookings={recentBookings}
  />
}
