import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { PregnancyStatus } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

interface RouteParams {
  params: Promise<{ breedingId: string }>
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { breedingId } = await params

  const existing = await prisma.breedingRecord.findFirst({
    where: {
      id: breedingId,
      dam: { userId: session.user.id },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Breeding record not found' }, { status: 404 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid payload' }, { status: 400 })
  }

  const updateData: Record<string, unknown> = {}

  if (typeof body.pregnancyStatus === 'string' && Object.values(PregnancyStatus).includes(body.pregnancyStatus as PregnancyStatus)) {
    updateData.pregnancyStatus = body.pregnancyStatus as PregnancyStatus
  }

  if (body.actualDeliveryDate !== undefined) {
    updateData.actualDeliveryDate = body.actualDeliveryDate ? parseDate(body.actualDeliveryDate) : null
  }

  if (body.notes !== undefined) {
    updateData.notes = typeof body.notes === 'string' ? body.notes.trim() || null : null
  }

  const updated = await prisma.breedingRecord.update({
    where: { id: breedingId },
    data: updateData,
  })

  return NextResponse.json({ record: updated })
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { breedingId } = await params

  const existing = await prisma.breedingRecord.findFirst({
    where: {
      id: breedingId,
      dam: { userId: session.user.id },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Breeding record not found' }, { status: 404 })
  }

  await prisma.breedingRecord.delete({
    where: { id: breedingId },
  })

  return NextResponse.json({ success: true, message: 'Breeding record deleted' })
}
