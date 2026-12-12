import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import NotificationsHub from '@/components/dashboard/notifications/NotificationsHub'

export default async function NotificationsPage() {
  const session = await auth()
  const userId = session!.user.id

  const [rawNotifications, unreadCount, pref] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      include: {
        animal: {
          select: { id: true, name: true, species: true, photoUrl: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    }),
    prisma.notification.count({
      where: { userId, isRead: false },
    }),
    prisma.notificationPreference.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        emailReminders: true,
        pushNotifications: true,
        healthTips: true,
      },
    }),
  ])

  // Serialize dates for Client Component
  const serializedNotifications = rawNotifications.map((n) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    body: n.body,
    link: n.link,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
    animal: n.animal,
  }))

  const serializedPref = {
    emailReminders: pref.emailReminders,
    pushNotifications: pref.pushNotifications,
    healthTips: pref.healthTips,
  }

  return (
    <NotificationsHub
      initialNotifications={serializedNotifications}
      initialUnreadCount={unreadCount}
      initialPreferences={serializedPref}
    />
  )
}
