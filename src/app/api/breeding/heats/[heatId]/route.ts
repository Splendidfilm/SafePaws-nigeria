import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { HeatStatus } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

interface RouteParams {
  params: Promise<{ heatId: string }>
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { heatId } = await params

  const existing = await prisma.heatLog.findFirst({
    where: {
      id: heatId,
      animal: { userId: session.user.id },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Heat log not found' }, { status: 404 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid payload' }, { status: 400 })
  }

  const updateData: Record<string, unknown> = {}

  if (typeof body.status === 'string' && Object.values(HeatStatus).includes(body.status as HeatStatus)) {
    updateData.status = body.status as HeatStatus
  }

  if (body.endDate !== undefined) {
    updateData.endDate = body.endDate ? parseDate(body.endDate) : null
  }

  if (body.signsObserved !== undefined) {
    updateData.signsObserved = typeof body.signsObserved === 'string' ? body.signsObserved.trim() || null : null
  }

  if (body.notes !== undefined) {
    updateData.notes = typeof body.notes === 'string' ? body.notes.trim() || null : null
  }

  const updated = await prisma.heatLog.update({
    where: { id: heatId },
    data: updateData,
  })

  return NextResponse.json({ heatLog: updated })
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { heatId } = await params

  const existing = await prisma.heatLog.findFirst({
    where: {
      id: heatId,
      animal: { userId: session.user.id },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Heat log not found' }, { status: 404 })
  }

  await prisma.heatLog.delete({
    where: { id: heatId },
  })

  return NextResponse.json({ success: true, message: 'Heat log deleted' })
}
