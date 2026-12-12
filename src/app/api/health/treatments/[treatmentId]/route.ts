import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { TreatmentType } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

interface RouteParams {
  params: Promise<{ treatmentId: string }>
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to update a treatment.' }, { status: 401 })
  }

  const { treatmentId } = await params

  const existing = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      animal: { userId: session.user.id },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Treatment record not found.' }, { status: 404 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const updateData: Record<string, unknown> = {}

  if (typeof body.title === 'string') {
    const title = body.title.trim()
    if (!title || title.length > 150) {
      return NextResponse.json({ message: 'Title must be 1 to 150 characters.' }, { status: 400 })
    }
    updateData.title = title
  }

  if (typeof body.type === 'string') {
    if (!Object.values(TreatmentType).includes(body.type as TreatmentType)) {
      return NextResponse.json({ message: 'Select a valid treatment type.' }, { status: 400 })
    }
    updateData.type = body.type as TreatmentType
  }

  if (body.diagnosis !== undefined) {
    updateData.diagnosis = typeof body.diagnosis === 'string' ? body.diagnosis.trim() || null : null
  }

  if (body.treatmentGiven !== undefined) {
    updateData.treatmentGiven = typeof body.treatmentGiven === 'string' ? body.treatmentGiven.trim() || null : null
  }

  if (body.veterinarianName !== undefined) {
    updateData.veterinarianName = typeof body.veterinarianName === 'string' ? body.veterinarianName.trim() || null : null
  }

  if (body.clinicName !== undefined) {
    updateData.clinicName = typeof body.clinicName === 'string' ? body.clinicName.trim() || null : null
  }

  if (body.outcome !== undefined) {
    updateData.outcome = typeof body.outcome === 'string' ? body.outcome.trim() || null : null
  }

  if (body.followUpNotes !== undefined) {
    updateData.followUpNotes = typeof body.followUpNotes === 'string' ? body.followUpNotes.trim() || null : null
  }

  if (body.costNaira !== undefined) {
    const cost = typeof body.costNaira === 'number' && Number.isFinite(body.costNaira) && body.costNaira >= 0
      ? Math.round(body.costNaira)
      : typeof body.costNaira === 'string' && body.costNaira.trim() && !isNaN(Number(body.costNaira))
        ? Math.round(Number(body.costNaira))
        : null
    updateData.costNaira = cost
  }

  if (body.datePerformed !== undefined) {
    const parsed = parseDate(body.datePerformed)
    if (!parsed) {
      return NextResponse.json({ message: 'Invalid date performed.' }, { status: 400 })
    }
    updateData.datePerformed = parsed
  }

  if (body.followUpDate !== undefined) {
    if (body.followUpDate === null || body.followUpDate === '') {
      updateData.followUpDate = null
    } else {
      const parsed = parseDate(body.followUpDate)
      if (!parsed) {
        return NextResponse.json({ message: 'Invalid follow-up date.' }, { status: 400 })
      }
      updateData.followUpDate = parsed
    }
  }

  const updated = await prisma.treatment.update({
    where: { id: treatmentId },
    data: updateData,
    include: {
      animal: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          groupId: true,
          group: { select: { id: true, name: true } },
        },
      },
    },
  })

  return NextResponse.json({ treatment: updated })
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to delete a treatment.' }, { status: 401 })
  }

  const { treatmentId } = await params

  const existing = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      animal: { userId: session.user.id },
    },
  })

  if (!existing) {
    return NextResponse.json({ message: 'Treatment record not found.' }, { status: 404 })
  }

  await prisma.treatment.delete({
    where: { id: treatmentId },
  })

  return NextResponse.json({ message: 'Treatment deleted successfully.' })
}
