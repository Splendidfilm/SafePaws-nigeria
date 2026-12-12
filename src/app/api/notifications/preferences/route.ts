import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const preference = await prisma.notificationPreference.upsert({
    where: { userId: session.user.id },
    update: {},
    create: {
      userId: session.user.id,
      emailReminders: true,
      pushNotifications: true,
      healthTips: true,
    },
  })

  return NextResponse.json({ preference })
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

  const updateData: Record<string, boolean> = {}
  if (typeof body.emailReminders === 'boolean') updateData.emailReminders = body.emailReminders
  if (typeof body.pushNotifications === 'boolean') updateData.pushNotifications = body.pushNotifications
  if (typeof body.healthTips === 'boolean') updateData.healthTips = body.healthTips

  const updated = await prisma.notificationPreference.upsert({
    where: { userId: session.user.id },
    update: updateData,
    create: {
      userId: session.user.id,
      emailReminders: updateData.emailReminders ?? true,
      pushNotifications: updateData.pushNotifications ?? true,
      healthTips: updateData.healthTips ?? true,
    },
  })

  return NextResponse.json({ success: true, preference: updated })
}
