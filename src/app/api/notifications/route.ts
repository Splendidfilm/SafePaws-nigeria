import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { NotificationType } from '@/generated/prisma/enums'

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const categoryParam = searchParams.get('category')

  let typeFilter: NotificationType | undefined = undefined
  if (categoryParam && Object.values(NotificationType).includes(categoryParam as NotificationType)) {
    typeFilter = categoryParam as NotificationType
  }

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: {
        userId: session.user.id,
        ...(typeFilter ? { type: typeFilter } : {}),
      },
      include: {
        animal: {
          select: { id: true, name: true, species: true, photoUrl: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.notification.count({
      where: {
        userId: session.user.id,
        isRead: false,
      },
    }),
  ])

  return NextResponse.json({ notifications, unreadCount })
}

export async function PATCH(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid payload' }, { status: 400 })
  }

  if (body.all === true) {
    await prisma.notification.updateMany({
      where: { userId: session.user.id, isRead: false },
      data: { isRead: true },
    })
    return NextResponse.json({ success: true, message: 'All notifications marked as read' })
  }

  const notificationId = typeof body.notificationId === 'string' ? body.notificationId.trim() : ''
  if (!notificationId) {
    return NextResponse.json({ message: 'Notification ID is required' }, { status: 400 })
  }

  const existing = await prisma.notification.findFirst({
    where: { id: notificationId, userId: session.user.id },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Notification not found' }, { status: 404 })
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  })

  return NextResponse.json({ success: true, notification: updated })
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const notificationId = searchParams.get('id')
  const clearAllRead = searchParams.get('clearRead') === 'true'

  if (clearAllRead) {
    await prisma.notification.deleteMany({
      where: { userId: session.user.id, isRead: true },
    })
    return NextResponse.json({ success: true, message: 'Read notifications cleared' })
  }

  if (!notificationId) {
    return NextResponse.json({ message: 'Notification ID required' }, { status: 400 })
  }

  const existing = await prisma.notification.findFirst({
    where: { id: notificationId, userId: session.user.id },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Notification not found' }, { status: 404 })
  }

  await prisma.notification.delete({
    where: { id: notificationId },
  })

  return NextResponse.json({ success: true, message: 'Notification deleted' })
}
