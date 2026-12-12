import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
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

  const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : ''
  const keys = (body.keys && typeof body.keys === 'object') ? (body.keys as Record<string, string>) : null
  const p256dh = keys && typeof keys.p256dh === 'string' ? keys.p256dh.trim() : ''
  const authKey = keys && typeof keys.auth === 'string' ? keys.auth.trim() : ''

  if (!endpoint || !p256dh || !authKey) {
    return NextResponse.json({ message: 'Invalid subscription object' }, { status: 400 })
  }

  const subscription = await prisma.pushSubscription.upsert({
    where: { endpoint },
    update: {
      userId: session.user.id,
      p256dh,
      auth: authKey,
    },
    create: {
      userId: session.user.id,
      endpoint,
      p256dh,
      auth: authKey,
    },
  })

  // Also ensure notification preferences have push enabled
  await prisma.notificationPreference.upsert({
    where: { userId: session.user.id },
    update: { pushNotifications: true },
    create: { userId: session.user.id, pushNotifications: true },
  })

  return NextResponse.json({ success: true, subscription }, { status: 201 })
}

export async function DELETE(request: Request) {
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

  const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : ''
  if (!endpoint) {
    return NextResponse.json({ message: 'Endpoint is required' }, { status: 400 })
  }

  await prisma.pushSubscription.deleteMany({
    where: {
      endpoint,
      userId: session.user.id,
    },
  })

  return NextResponse.json({ success: true, message: 'Push subscription removed' })
}
