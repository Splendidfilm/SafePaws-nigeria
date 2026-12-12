import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { TreatmentType } from '@/generated/prisma/enums'

function parseDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+01:00`)
  return Number.isFinite(date.getTime()) ? date : null
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Sign in to perform batch health actions.' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const action = typeof body.action === 'string' ? body.action.toUpperCase() : ''
  const groupId = typeof body.groupId === 'string' && body.groupId.trim() ? body.groupId.trim() : null
  const animalIdsInput = Array.isArray(body.animalIds)
    ? (body.animalIds.filter((id) => typeof id === 'string') as string[])
    : []

  if (!groupId && animalIdsInput.length === 0) {
    return NextResponse.json({ message: 'Select a group or specific animals for batch action.' }, { status: 400 })
  }

  // Find all matching animals owned by this user
  let animals: { id: string; name: string }[] = []
  if (groupId) {
    // Verify group belongs to user
    const group = await prisma.animalGroup.findFirst({
      where: { id: groupId, userId: session.user.id },
      include: {
        animals: {
          where: { status: 'ACTIVE' },
          select: { id: true, name: true },
        },
      },
    })
    if (!group) {
      return NextResponse.json({ message: 'Group not found in your account.' }, { status: 404 })
    }
    animals = group.animals
  } else {
    animals = await prisma.animal.findMany({
      where: {
        id: { in: animalIdsInput },
        userId: session.user.id,
        status: 'ACTIVE',
      },
      select: { id: true, name: true },
    })
  }

  if (animals.length === 0) {
    return NextResponse.json({ message: 'No active animals found in the selected target.' }, { status: 400 })
  }

  const todayInLagos = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  if (action === 'VACCINATION') {
    const vaccineName = typeof body.vaccineName === 'string' ? body.vaccineName.trim() : ''
    const templateId = typeof body.templateId === 'string' && body.templateId.trim() ? body.templateId.trim() : null
    const batchNumber = typeof body.batchNumber === 'string' ? body.batchNumber.trim() : null
    const veterinarianName = typeof body.veterinarianName === 'string' ? body.veterinarianName.trim() : null
    const notes = typeof body.notes === 'string' ? body.notes.trim() : null
    const dateAdministered = parseDate(body.dateAdministered)
    const nextDueDate = body.nextDueDate ? parseDate(body.nextDueDate) : null

    const totalCost = typeof body.costNaira === 'number' && Number.isFinite(body.costNaira) && body.costNaira >= 0
      ? Math.round(body.costNaira)
      : null
    const perHeadCost = totalCost !== null ? Math.round(totalCost / animals.length) : null

    if (!vaccineName || vaccineName.length > 100) {
      return NextResponse.json({ message: 'Enter a valid vaccine name.' }, { status: 400 })
    }

    if (!dateAdministered || (body.dateAdministered as string) > todayInLagos) {
      return NextResponse.json({ message: 'Enter a valid date administered.' }, { status: 400 })
    }

    if (body.nextDueDate && !nextDueDate) {
      return NextResponse.json({ message: 'Enter a valid next due date.' }, { status: 400 })
    }

    await prisma.$transaction(
      animals.map((animal) =>
        prisma.vaccination.create({
          data: {
            animalId: animal.id,
            templateId,
            vaccineName,
            batchNumber,
            costNaira: perHeadCost,
            dateAdministered,
            nextDueDate,
            veterinarianName,
            notes,
          },
        })
      )
    )

    return NextResponse.json({
      success: true,
      count: animals.length,
      message: `Successfully logged vaccination for ${animals.length} animals.`,
    }, { status: 201 })
  } else if (action === 'TREATMENT') {
    const typeString = typeof body.type === 'string' ? body.type.trim() : 'DEWORMING'
    if (!Object.values(TreatmentType).includes(typeString as TreatmentType)) {
      return NextResponse.json({ message: 'Select a valid treatment type.' }, { status: 400 })
    }
    const type = typeString as TreatmentType

    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title || title.length > 150) {
      return NextResponse.json({ message: 'Enter a valid treatment title.' }, { status: 400 })
    }

    const diagnosis = typeof body.diagnosis === 'string' ? body.diagnosis.trim() : null
    const treatmentGiven = typeof body.treatmentGiven === 'string' ? body.treatmentGiven.trim() : null
    const veterinarianName = typeof body.veterinarianName === 'string' ? body.veterinarianName.trim() : null
    const clinicName = typeof body.clinicName === 'string' ? body.clinicName.trim() : null
    const outcome = typeof body.outcome === 'string' ? body.outcome.trim() : null
    const followUpNotes = typeof body.followUpNotes === 'string' ? body.followUpNotes.trim() : null

    const datePerformed = parseDate(body.datePerformed)
    const followUpDate = body.followUpDate ? parseDate(body.followUpDate) : null

    if (!datePerformed || (body.datePerformed as string) > todayInLagos) {
      return NextResponse.json({ message: 'Enter a valid date performed.' }, { status: 400 })
    }

    if (body.followUpDate && !followUpDate) {
      return NextResponse.json({ message: 'Enter a valid follow-up date.' }, { status: 400 })
    }

    const totalCost = typeof body.costNaira === 'number' && Number.isFinite(body.costNaira) && body.costNaira >= 0
      ? Math.round(body.costNaira)
      : null
    const perHeadCost = totalCost !== null ? Math.round(totalCost / animals.length) : null

    await prisma.$transaction(
      animals.map((animal) =>
        prisma.treatment.create({
          data: {
            animalId: animal.id,
            type,
            title,
            diagnosis,
            treatmentGiven,
            veterinarianName,
            clinicName,
            costNaira: perHeadCost,
            outcome,
            datePerformed,
            followUpDate,
            followUpNotes,
          },
        })
      )
    )

    return NextResponse.json({
      success: true,
      count: animals.length,
      message: `Successfully logged treatment for ${animals.length} animals.`,
    }, { status: 201 })
  } else {
    return NextResponse.json({ message: 'Invalid action. Supported: VACCINATION or TREATMENT.' }, { status: 400 })
  }
}
