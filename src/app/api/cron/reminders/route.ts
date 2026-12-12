import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { sendPushToUser } from '@/lib/pushNotifications'
import { getHealthTipForUser } from '@/lib/healthTips'
import { Species } from '@/generated/prisma/enums'

export async function POST(request: Request) {
  const session = await auth()
  // Allow authenticated users to trigger an on-demand check for their account,
  // or verify authorization header for scheduled jobs.
  const authHeader = request.headers.get('authorization')
  const isCronSecretValid = authHeader === `Bearer ${process.env.CRON_SECRET || 'safepaws-cron-secret'}`

  let targetUserId: string | null = null
  if (session?.user?.id) {
    targetUserId = session.user.id
  } else if (!isCronSecretValid) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date()
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

  let createdNotificationsCount = 0
  let pushSentCount = 0

  // 1. Process Due / Overdue Vaccinations
  const dueVaccinations = await prisma.vaccination.findMany({
    where: {
      nextDueDate: { lte: sevenDaysFromNow },
      reminderSent: false,
      ...(targetUserId ? { animal: { userId: targetUserId } } : {}),
    },
    include: {
      animal: {
        select: {
          id: true,
          userId: true,
          name: true,
          species: true,
        },
      },
    },
  })

  for (const v of dueVaccinations) {
    const isOverdue = v.nextDueDate && v.nextDueDate < now
    const formattedDue = v.nextDueDate
      ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(v.nextDueDate)
      : 'Soon'

    const title = isOverdue
      ? `Overdue: ${v.vaccineName} for ${v.animal.name}`
      : `Vaccine Due: ${v.vaccineName} for ${v.animal.name}`

    const body = isOverdue
      ? `${v.animal.name}’s ${v.vaccineName} vaccination booster was due on ${formattedDue}. Please schedule administration.`
      : `${v.animal.name} is due for a ${v.vaccineName} booster on ${formattedDue}.`

    // Create in-app notification
    await prisma.notification.create({
      data: {
        userId: v.animal.userId,
        animalId: v.animal.id,
        type: 'VACCINATION_DUE',
        title,
        body,
        link: '/dashboard/health',
      },
    })
    createdNotificationsCount++

    // Send Web Push notification
    const pushes = await sendPushToUser(v.animal.userId, {
      title,
      body,
      url: '/dashboard/health',
      tag: `vaccine-${v.id}`,
    })
    pushSentCount += pushes

    // Mark reminder as sent
    await prisma.vaccination.update({
      where: { id: v.id },
      data: { reminderSent: true },
    })
  }

  // 2. Process Follow-up Treatment Dates
  const upcomingTreatments = await prisma.treatment.findMany({
    where: {
      followUpDate: {
        gte: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Within yesterday to 3 days ahead
        lte: threeDaysFromNow,
      },
      ...(targetUserId ? { animal: { userId: targetUserId } } : {}),
    },
    include: {
      animal: {
        select: {
          id: true,
          userId: true,
          name: true,
          species: true,
        },
      },
    },
  })

  for (const t of upcomingTreatments) {
    // Avoid duplicate treatment notifications within 48h
    const recentNotif = await prisma.notification.findFirst({
      where: {
        userId: t.animal.userId,
        animalId: t.animal.id,
        type: 'TREATMENT_FOLLOWUP',
        createdAt: { gte: new Date(now.getTime() - 48 * 60 * 60 * 1000) },
      },
    })

    if (!recentNotif && t.followUpDate) {
      const formattedDate = new Intl.DateTimeFormat('en-NG', {
        dateStyle: 'medium',
        timeZone: 'Africa/Lagos',
      }).format(t.followUpDate)

      const title = `Follow-up Due: ${t.title}`
      const body = `Scheduled follow-up for ${t.animal.name} on ${formattedDate}.${t.followUpNotes ? ` Notes: ${t.followUpNotes}` : ''}`

      await prisma.notification.create({
        data: {
          userId: t.animal.userId,
          animalId: t.animal.id,
          type: 'TREATMENT_FOLLOWUP',
          title,
          body,
          link: '/dashboard/health',
        },
      })
      createdNotificationsCount++

      const pushes = await sendPushToUser(t.animal.userId, {
        title,
        body,
        url: '/dashboard/health',
        tag: `treatment-${t.id}`,
      })
      pushSentCount += pushes
    }
  }

  // 3. Deliver Curated Health Tip if none sent in last 7 days
  if (targetUserId) {
    const userPref = await prisma.notificationPreference.findUnique({
      where: { userId: targetUserId },
    })

    if (!userPref || userPref.healthTips) {
      const lastTipNotif = await prisma.notification.findFirst({
        where: {
          userId: targetUserId,
          type: 'HEALTH_TIP',
          createdAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
        },
      })

      if (!lastTipNotif) {
        const userAnimals = await prisma.animal.findMany({
          where: { userId: targetUserId },
          select: { species: true },
        })
        const speciesList = userAnimals.map((a) => a.species as Species)
        const tip = getHealthTipForUser(speciesList)

        await prisma.notification.create({
          data: {
            userId: targetUserId,
            type: 'HEALTH_TIP',
            title: `💡 Health Tip: ${tip.title}`,
            body: tip.content,
            link: '/dashboard/health',
          },
        })
        createdNotificationsCount++
      }
    }
  }

  return NextResponse.json({
    success: true,
    createdNotificationsCount,
    pushSentCount,
    timestamp: now.toISOString(),
  })
}
